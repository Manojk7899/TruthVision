"""
TruthVision Preprocessor Module
Normalizes cropped face frames into tensors matching GenConViT's ImageNet preprocessing.
"""

from typing import List, Sequence
import numpy as np
import torch


class VideoFramePreprocessor:
    """
    Converts RGB uint8 face crops into normalized float32 PyTorch tensors
    of shape (N, 3, image_size, image_size).
    """

    def __init__(
        self,
        image_size: int = 224,
        mean: Sequence[float] = (0.485, 0.456, 0.406),
        std: Sequence[float] = (0.229, 0.224, 0.225),
    ):
        self.image_size = image_size
        self.mean = torch.tensor(mean, dtype=torch.float32).view(1, 3, 1, 1)
        self.std = torch.tensor(std, dtype=torch.float32).view(1, 3, 1, 1)

    def preprocess_frames(
        self,
        frames_rgb: List[np.ndarray],
        device: torch.device = torch.device("cpu"),
    ) -> torch.Tensor:
        """
        Preprocesses a list of RGB frames/crops into a normalized NCHW tensor.

        Args:
            frames_rgb: List of RGB uint8 arrays of shape (H, W, 3).
            device: Target torch device.

        Returns:
            Float tensor of shape (N, 3, image_size, image_size).
        """
        if not frames_rgb:
            raise ValueError("Empty frames list provided to preprocessor.")

        batch_np = np.stack(frames_rgb, axis=0)
        tensor = torch.from_numpy(batch_np).permute(0, 3, 1, 2).float() / 255.0

        if tensor.shape[-2:] != (self.image_size, self.image_size):
            tensor = torch.nn.functional.interpolate(
                tensor,
                size=(self.image_size, self.image_size),
                mode="bilinear",
                align_corners=False,
            )

        mean = self.mean.to(device)
        std = self.std.to(device)
        return (tensor.to(device) - mean) / std
