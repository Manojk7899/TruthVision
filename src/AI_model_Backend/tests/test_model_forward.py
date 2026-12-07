"""
Unit test for GenConViT-ED Model Forward Pass and Checkpoint Compatibility.
"""

import json
import sys
from pathlib import Path
import numpy as np
import torch

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

from truthvision_ml.model import GenConViTED, remap_genconvit_state_dict
from truthvision_ml.preprocessor import VideoFramePreprocessor


def test_genconvit_forward_and_checkpoint():
    artifacts_dir = ROOT_DIR / "artifacts"
    with open(artifacts_dir / "config.json", "r", encoding="utf-8") as f:
        config = json.load(f)

    model = GenConViTED(config, pretrained_timm=False)
    weights_path = artifacts_dir / config["weights_file"]
    assert weights_path.exists(), f"Missing pretrained weights at {weights_path}"

    ckpt = torch.load(weights_path, map_location="cpu", weights_only=False)
    state_dict = remap_genconvit_state_dict(ckpt)
    load_res = model.load_state_dict(state_dict, strict=True)
    assert not load_res.missing_keys and not load_res.unexpected_keys

    model.eval()

    preprocessor = VideoFramePreprocessor(image_size=config["image_size"])
    dummy_crops = [np.full((224, 224, 3), 128, dtype=np.uint8) for _ in range(3)]
    batch = preprocessor.preprocess_frames(dummy_crops, device=torch.device("cpu"))
    assert batch.shape == (3, 3, 224, 224)

    with torch.no_grad():
        logits = model(batch)

    assert logits.shape == (3, 2), f"Expected logits shape (3, 2), got {logits.shape}"
    assert not torch.isnan(logits).any(), "Logits contain NaN"
    print("[PASS] test_genconvit_forward_and_checkpoint passed successfully!")


if __name__ == "__main__":
    test_genconvit_forward_and_checkpoint()
