"""
TruthVision Model Module
Implements the GenConViT Encoder-Decoder (ED) architecture adapted from erprogs/GenConViT
(MIT License) with timm 1.x state_dict compatibility for CPU inference.
"""

import re
from typing import Any, Dict
import torch
import torch.nn as nn
import timm


class HybridEmbed(nn.Module):
    """CNN Feature Map Embedding wrapper matching GenConViT's backbone.patch_embed."""

    def __init__(
        self,
        backbone: nn.Module,
        img_size: int = 224,
        patch_size: int = 1,
        feature_size=None,
        in_chans: int = 3,
        embed_dim: int = 768,
    ):
        super().__init__()
        assert isinstance(backbone, nn.Module)
        img_size_t = (img_size, img_size)
        patch_size_t = (patch_size, patch_size)
        self.img_size = img_size_t
        self.patch_size = patch_size_t
        self.backbone = backbone

        if feature_size is None:
            with torch.no_grad():
                training = backbone.training
                if training:
                    backbone.eval()
                o = self.backbone(torch.zeros(1, in_chans, img_size_t[0], img_size_t[1]))
                if isinstance(o, (list, tuple)):
                    o = o[-1]
                feat_size = o.shape[-2:]
                feature_dim = o.shape[1]
                backbone.train(training)
        else:
            feat_size = (feature_size, feature_size)
            if hasattr(self.backbone, "feature_info"):
                feature_dim = self.backbone.feature_info.channels()[-1]
            else:
                feature_dim = self.backbone.num_features

        assert feat_size[0] % patch_size_t[0] == 0 and feat_size[1] % patch_size_t[1] == 0
        self.grid_size = (feat_size[0] // patch_size_t[0], feat_size[1] // patch_size_t[1])
        self.num_patches = self.grid_size[0] * self.grid_size[1]
        self.proj = nn.Conv2d(feature_dim, embed_dim, kernel_size=patch_size_t, stride=patch_size_t)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.backbone(x)
        if isinstance(x, (list, tuple)):
            x = x[-1]
        return self.proj(x).flatten(2).transpose(1, 2)


class Encoder(nn.Module):
    """Convolutional Encoder compressing input face crops into latent feature maps."""

    def __init__(self):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 16, kernel_size=(3, 3), stride=(1, 1), padding=(1, 1)),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=(2, 2), stride=(2, 2), padding=0),
            nn.Conv2d(16, 32, kernel_size=(3, 3), stride=(1, 1), padding=(1, 1)),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=(2, 2), stride=(2, 2), padding=0),
            nn.Conv2d(32, 64, kernel_size=(3, 3), stride=(1, 1), padding=(1, 1)),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=(2, 2), stride=(2, 2), padding=0),
            nn.Conv2d(64, 128, kernel_size=(3, 3), stride=(1, 1), padding=(1, 1)),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=(2, 2), stride=(2, 2)),
            nn.Conv2d(128, 256, kernel_size=(3, 3), stride=(1, 1), padding=(1, 1)),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=(2, 2), stride=(2, 2), padding=0),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.features(x)


class Decoder(nn.Module):
    """Transposed-convolution Decoder reconstructing face crops from latent features."""

    def __init__(self):
        super().__init__()
        self.features = nn.Sequential(
            nn.ConvTranspose2d(256, 128, kernel_size=(2, 2), stride=(2, 2)),
            nn.ReLU(inplace=True),
            nn.ConvTranspose2d(128, 64, kernel_size=(2, 2), stride=(2, 2)),
            nn.ReLU(inplace=True),
            nn.ConvTranspose2d(64, 32, kernel_size=(2, 2), stride=(2, 2)),
            nn.ReLU(inplace=True),
            nn.ConvTranspose2d(32, 16, kernel_size=(2, 2), stride=(2, 2)),
            nn.ReLU(inplace=True),
            nn.ConvTranspose2d(16, 3, kernel_size=(2, 2), stride=(2, 2)),
            nn.ReLU(inplace=True),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.features(x)


class GenConViTED(nn.Module):
    """
    GenConViT Encoder-Decoder Deepfake Detector.
    Combines ConvNeXt features of both original and reconstructed face images.
    """

    def __init__(self, config: Dict[str, Any], pretrained_timm: bool = False):
        super().__init__()
        backbone_name = config.get("backbone", "convnext_tiny")
        embedder_name = config.get("embedder", "swin_tiny_patch4_window7_224")
        image_size = config.get("image_size", 224)
        num_classes = config.get("num_classes", 2)

        self.encoder = Encoder()
        self.decoder = Decoder()
        self.backbone = timm.create_model(backbone_name, pretrained=pretrained_timm)
        self.embedder = timm.create_model(embedder_name, pretrained=pretrained_timm)
        self.backbone.patch_embed = HybridEmbed(
            self.embedder,
            img_size=image_size,
            embed_dim=768,
        )

        self.num_features = self.backbone.head.fc.out_features * 2
        self.fc = nn.Linear(self.num_features, self.num_features // 4)
        self.fc2 = nn.Linear(self.num_features // 4, num_classes)
        self.relu = nn.GELU()

    def forward(self, images: torch.Tensor) -> torch.Tensor:
        enc_img = self.encoder(images)
        dec_img = self.decoder(enc_img)

        x1 = self.backbone(dec_img)
        x2 = self.backbone(images)

        x = torch.cat((x1, x2), dim=1)
        return self.fc2(self.relu(self.fc(self.relu(x))))


def remap_genconvit_state_dict(checkpoint: Dict[str, Any]) -> Dict[str, torch.Tensor]:
    """
    Adapts GenConViT checkpoints saved under timm 0.6.x to timm 1.x naming.
    Shifts Swin downsample stage indices (layers.0..2 -> layers.1..3) and
    maps Swin head weights (head.weight -> head.fc.weight).
    """
    sd = checkpoint["state_dict"] if isinstance(checkpoint, dict) and "state_dict" in checkpoint else checkpoint
    remapped: Dict[str, torch.Tensor] = {}

    for key, value in sd.items():
        # Skip non-persistent Swin attention buffers removed in newer timm
        if key.endswith("relative_position_index") or key.endswith("attn_mask"):
            continue

        new_key = re.sub(
            r"layers\.([0-2])\.downsample",
            lambda m: f"layers.{int(m.group(1)) + 1}.downsample",
            key,
        )
        new_key = re.sub(
            r"(embedder|patch_embed\.backbone)\.head\.(weight|bias)$",
            r"\1.head.fc.\2",
            new_key,
        )
        remapped[new_key] = value

    return remapped
