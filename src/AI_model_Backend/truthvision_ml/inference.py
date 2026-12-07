"""
TruthVision Universal Inference Engine Module
Combines pretrained GenConViT-ED (for face deepfake detection) and SigLIP2
(for full-frame AI-generated video detection, including videos without faces).
"""

import json
from pathlib import Path
from typing import Any, Dict, Optional
import torch
import torch.nn.functional as F

from truthvision_ml.frame_extractor import extract_frames
from truthvision_ml.face_detector import YuNetFaceDetector
from truthvision_ml.preprocessor import VideoFramePreprocessor
from truthvision_ml.model import GenConViTED, remap_genconvit_state_dict
from truthvision_ml.ai_detector import SigLIP2AIDetector

DEFAULT_ARTIFACTS_DIR = Path(__file__).resolve().parent.parent / "artifacts"


class TruthVisionInferenceEngine:
    """
    Singleton-style CPU inference engine supporting both:
    - Face deepfake detection (GenConViT-ED on cropped faces)
    - Non-face & full-frame AI-generated video detection (SigLIP2)
    """

    def __init__(
        self,
        artifacts_dir: Optional[str | Path] = None,
        device: str = "cpu",
    ):
        self.device = torch.device(device)
        self.artifacts_dir = Path(artifacts_dir) if artifacts_dir else DEFAULT_ARTIFACTS_DIR

        # 1. Load configuration
        config_path = self.artifacts_dir / "config.json"
        if not config_path.exists():
            raise FileNotFoundError(f"Model configuration missing at: {config_path}")
        with open(config_path, "r", encoding="utf-8") as f:
            self.config = json.load(f)

        # 2. Load GenConViT label mapping (0: FAKE, 1: REAL)
        labels_path = self.artifacts_dir / "labels.json"
        if not labels_path.exists():
            raise FileNotFoundError(f"Label mapping missing at: {labels_path}")
        with open(labels_path, "r", encoding="utf-8") as f:
            raw_labels = json.load(f)
            self.label_map = {int(k): str(v).upper() for k, v in raw_labels.items()}

        # 3. Validate GenConViT weights
        weights_name = self.config.get("weights_file", "genconvit_ed_inference.pth")
        self.weights_path = self.artifacts_dir / weights_name
        if not self.weights_path.exists():
            raise FileNotFoundError(
                f"Pretrained weights missing at: {self.weights_path}. "
                "Download genconvit_ed_inference.pth into artifacts/."
            )

        # 4. Initialize face detector
        face_model_name = self.config.get("face_detector_model", "face_detection_yunet_2023mar.onnx")
        self.face_detector = YuNetFaceDetector(
            model_path=self.artifacts_dir / face_model_name,
            score_threshold=float(self.config.get("face_score_threshold", 0.5)),
        )

        # 5. Initialize GenConViT preprocessor and model
        norm_cfg = self.config.get("normalization", {})
        self.preprocessor = VideoFramePreprocessor(
            image_size=int(self.config.get("image_size", 224)),
            mean=norm_cfg.get("mean", [0.485, 0.456, 0.406]),
            std=norm_cfg.get("std", [0.229, 0.224, 0.225]),
        )
        self.model = GenConViTED(self.config, pretrained_timm=False)
        self._load_genconvit_weights(self.weights_path)
        self.model.to(self.device)
        self.model.eval()

        # 6. Initialize SigLIP2 full-frame AI-generated detector
        siglip2_dir = self.artifacts_dir / self.config.get("siglip2_model_dir", "siglip2_ai_detector")
        self.ai_detector = SigLIP2AIDetector(model_dir=siglip2_dir, device=self.device)

    def _load_genconvit_weights(self, weights_path: Path) -> None:
        checkpoint = torch.load(weights_path, map_location=self.device, weights_only=False)
        state_dict = remap_genconvit_state_dict(checkpoint)
        result = self.model.load_state_dict(state_dict, strict=True)
        if result.missing_keys or result.unexpected_keys:
            raise RuntimeError(
                f"Checkpoint key mismatch: missing={result.missing_keys}, "
                f"unexpected={result.unexpected_keys}"
            )

    def _predict_genconvit(
        self,
        face_crops,
        batch_size: int = 8,
        verbose: bool = False,
    ) -> Dict[str, float]:
        total = len(face_crops)
        num_batches = (total + batch_size - 1) // batch_size
        all_frame_probs = []

        with torch.no_grad():
            for batch_idx, start in enumerate(range(0, total, batch_size), start=1):
                chunk = face_crops[start : start + batch_size]
                if verbose:
                    print(
                        f"[TruthVision] GenConViT-ED batch {batch_idx}/{num_batches} "
                        f"({min(start + len(chunk), total)}/{total} faces)...",
                        flush=True,
                    )
                input_tensor = self.preprocessor.preprocess_frames(chunk, device=self.device)
                logits = self.model(input_tensor)
                if logits.dim() != 2 or logits.shape[1] != len(self.label_map):
                    raise RuntimeError(
                        f"Unexpected model output shape {tuple(logits.shape)}; "
                        f"expected (N, {len(self.label_map)})."
                    )
                all_frame_probs.append(F.softmax(logits, dim=-1).cpu())

        avg_probs = torch.cat(all_frame_probs, dim=0).mean(dim=0).numpy()

        probs: Dict[str, float] = {}
        for idx, score in enumerate(avg_probs):
            label = self.label_map.get(idx, f"CLASS_{idx}").lower()
            probs[label] = round(float(score), 4)
        return probs

    def predict(self, video_path: str, verbose: bool = True) -> Dict[str, Any]:
        """
        Runs universal authenticity prediction on CPU.
        - If faces are found: runs GenConViT-ED on face crops and SigLIP2 on full frames.
        - If no faces are found: runs SigLIP2 on full frames (AI-generated / synthetic check).
        """
        num_frames = int(self.config.get("num_frames", 64))
        image_size = int(self.config.get("image_size", 224))
        ai_override_threshold = float(self.config.get("ai_override_threshold", 0.75))

        if verbose:
            print(f"[TruthVision] Extracting {num_frames} frames...", flush=True)
        frames = extract_frames(video_path, target_frames=num_frames)

        if verbose:
            print("[TruthVision] Checking frames for faces...", flush=True)
        face_crops = self.face_detector.extract_face_crops(frames, target_size=image_size)

        if verbose:
            print(f"[TruthVision] Running full-frame AI-generation detector (SigLIP2 on {len(frames)} frames)...", flush=True)
        siglip_scores = self.ai_detector.predict_frames(frames)

        if face_crops:
            if verbose:
                print(
                    f"[TruthVision] Detected {len(face_crops)} face(s); "
                    "running face-deepfake detector (GenConViT-ED on CPU)...",
                    flush=True,
                )
            gen_probs = self._predict_genconvit(face_crops, verbose=verbose)

            # Use GenConViT-ED as primary on face videos; allow strong full-frame AI signal to flag AI-generated people
            if gen_probs["real"] > gen_probs["fake"] and siglip_scores["ai"] >= ai_override_threshold:
                fake_prob = round(float(siglip_scores["ai"]), 4)
                real_prob = round(1.0 - fake_prob, 4)
                detector_used = "siglip2_ai_override"
            else:
                fake_prob = gen_probs["fake"]
                real_prob = gen_probs["real"]
                detector_used = "genconvit_ed_face"
        else:
            if verbose:
                print(
                    "[TruthVision] No faces detected; using full-frame AI-generation result (SigLIP2)...",
                    flush=True,
                )
            fake_prob = siglip_scores["fake"]
            real_prob = siglip_scores["real"]
            detector_used = "siglip2_full_frame"

        prediction = "FAKE" if fake_prob >= real_prob else "REAL"
        confidence = round(max(fake_prob, real_prob), 4)

        return {
            "prediction": prediction,
            "confidence": confidence,
            "probabilities": {
                "fake": round(fake_prob, 4),
                "real": round(real_prob, 4),
            },
            "model_version": self.config.get("model_version", "truthvision_universal_v1"),
            "diagnostics": {
                "sampled_frames": len(frames),
                "faces_detected": len(face_crops),
                "detector_used": detector_used,
                "siglip2_breakdown": {
                    "ai": siglip_scores["ai"],
                    "deepfake": siglip_scores["deepfake"],
                    "real": siglip_scores["real"],
                },
            },
        }


_ENGINE_INSTANCE: Optional[TruthVisionInferenceEngine] = None


def get_inference_engine() -> TruthVisionInferenceEngine:
    """Returns the cached singleton instance of TruthVisionInferenceEngine."""
    global _ENGINE_INSTANCE
    if _ENGINE_INSTANCE is None:
        _ENGINE_INSTANCE = TruthVisionInferenceEngine()
    return _ENGINE_INSTANCE


def predict_video(video_path: str, verbose: bool = True) -> Dict[str, Any]:
    """
    Standard TruthVision prediction entry point for FastAPI integration.

    Example:
        from truthvision_ml import predict_video
        result = predict_video("sample.mp4")
    """
    engine = get_inference_engine()
    return engine.predict(video_path, verbose=verbose)
