"""
TruthVision Full-Frame AI-Generated Content Detector Module
Uses local SigLIP2 (AI-vs-Deepfake-vs-Real-Siglip2, Apache-2.0) to analyze
full video frames—supporting videos both with and without faces.
"""

from pathlib import Path
from typing import Dict, List
import numpy as np
import torch
import torch.nn.functional as F
from PIL import Image
from transformers import AutoImageProcessor, SiglipForImageClassification


class SigLIP2AIDetector:
    """
    Full-frame AI-generated and synthetic media classifier backed by
    prithivMLmods/AI-vs-Deepfake-vs-Real-Siglip2 loaded offline from artifacts.
    """

    def __init__(
        self,
        model_dir: str | Path,
        device: torch.device = torch.device("cpu"),
    ):
        self.model_dir = Path(model_dir)
        weights_file = self.model_dir / "model.safetensors"
        if not weights_file.exists():
            raise FileNotFoundError(
                f"SigLIP2 detector weights missing at: {weights_file}"
            )

        self.device = device
        self.processor = AutoImageProcessor.from_pretrained(
            str(self.model_dir),
            local_files_only=True,
        )
        self.model = SiglipForImageClassification.from_pretrained(
            str(self.model_dir),
            local_files_only=True,
        )
        self.model.to(self.device)
        self.model.eval()

        # Normalize label lookup from model.config.id2label
        self.id2label = {
            int(k): str(v).lower()
            for k, v in self.model.config.id2label.items()
        }

    def predict_frames(
        self,
        frames_rgb: List[np.ndarray],
        batch_size: int = 16,
    ) -> Dict[str, float]:
        """
        Classifies a list of full RGB frames in chunks and returns averaged class probabilities.

        Returns:
            Dictionary with keys 'ai', 'deepfake', 'real', and 'fake' (ai + deepfake).
        """
        if not frames_rgb:
            raise ValueError("Empty frames list provided to SigLIP2AIDetector.")

        all_frame_probs = []
        with torch.no_grad():
            for start in range(0, len(frames_rgb), batch_size):
                chunk = frames_rgb[start : start + batch_size]
                pil_images = [Image.fromarray(frame) for frame in chunk]
                inputs = self.processor(images=pil_images, return_tensors="pt")
                inputs = {k: v.to(self.device) for k, v in inputs.items()}
                logits = self.model(**inputs).logits
                all_frame_probs.append(F.softmax(logits, dim=-1).cpu())

        probs = torch.cat(all_frame_probs, dim=0).mean(dim=0).numpy()

        scores: Dict[str, float] = {"ai": 0.0, "deepfake": 0.0, "real": 0.0}
        for idx, val in enumerate(probs):
            label = self.id2label.get(idx, f"class_{idx}")
            scores[label] = float(val)

        fake_prob = min(1.0, max(0.0, scores.get("ai", 0.0) + scores.get("deepfake", 0.0)))
        real_prob = min(1.0, max(0.0, scores.get("real", 1.0 - fake_prob)))

        # Renormalize binary pair cleanly to sum to 1.0
        total = fake_prob + real_prob
        if total > 0:
            fake_prob /= total
            real_prob /= total

        return {
            "ai": round(scores.get("ai", 0.0), 4),
            "deepfake": round(scores.get("deepfake", 0.0), 4),
            "real": round(real_prob, 4),
            "fake": round(fake_prob, 4),
        }
