"""
End-to-end tests for TruthVision universal predict_video() inference pipeline.
Verifies both face deepfake detection (GenConViT-ED) and non-face AI video detection (SigLIP2).
"""

import os
import sys
import tempfile
from pathlib import Path
import cv2
import numpy as np

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

from truthvision_ml import predict_video


def test_non_face_video_uses_siglip2():
    """A video without faces should cleanly route to SigLIP2 full-frame detection."""
    with tempfile.NamedTemporaryFile(suffix=".mp4", delete=False) as tmp:
        tmp_path = tmp.name

    try:
        fourcc = cv2.VideoWriter_fourcc(*"mp4v")
        out = cv2.VideoWriter(tmp_path, fourcc, 15.0, (256, 256))
        for i in range(16):
            frame = np.full((256, 256, 3), fill_value=(i * 15) % 255, dtype=np.uint8)
            cv2.rectangle(frame, (40 + i * 5, 40), (140 + i * 5, 160), (20, 180, 220), -1)
            out.write(frame)
        out.release()

        res = predict_video(tmp_path, verbose=False)
        assert res["prediction"] in {"REAL", "FAKE"}, f"Unexpected prediction: {res}"
        assert 0.0 <= res["confidence"] <= 1.0
        assert abs(res["probabilities"]["real"] + res["probabilities"]["fake"] - 1.0) < 1e-2
        assert res["diagnostics"]["sampled_frames"] == 64
        assert res["diagnostics"]["faces_detected"] == 0
        assert res["diagnostics"]["detector_used"] == "siglip2_full_frame"
        assert "siglip2_breakdown" in res["diagnostics"]
        print(f"[PASS] test_non_face_video_uses_siglip2 -> {res}")
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


def test_face_videos():
    """Tests predict_video() on face deepfake & real samples."""
    local_fake = ROOT_DIR / "test_fake.mp4"
    if local_fake.exists():
        res = predict_video(str(local_fake), verbose=False)
        assert res["prediction"] == "FAKE", f"test_fake.mp4 expected FAKE, got {res}"
        assert res["diagnostics"]["faces_detected"] > 0
        print(f"[PASS] test_fake.mp4 -> {res}")

    sample_dir = Path(
        r"C:\Users\acer\.gemini\antigravity\brain\4f989fee-fab1-4f9d-bbdc-c5114dc9eac5\scratch\GenConViT\sample_prediction_data"
    )
    if not sample_dir.exists():
        print("[SKIP] Scratch sample_prediction_data not present; skipping sample assertions.")
        return

    for fname, expected in [
        ("0017_fake.mp4.mp4", "FAKE"),
        ("28__talking_angry_couch.mp4.mp4", "REAL"),
    ]:
        res = predict_video(str(sample_dir / fname), verbose=False)
        assert res["prediction"] == expected, f"{fname}: expected {expected}, got {res}"
        assert 0.0 <= res["confidence"] <= 1.0
        assert abs(res["probabilities"]["real"] + res["probabilities"]["fake"] - 1.0) < 1e-2
        assert res["diagnostics"]["faces_detected"] > 0
        print(f"[PASS] {fname} -> {res}")


if __name__ == "__main__":
    test_non_face_video_uses_siglip2()
    test_face_videos()
