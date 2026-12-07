"""
TruthVision Face Detector Module
Detects and crops faces from sampled RGB video frames using OpenCV YuNet (CPU-friendly).
"""

import threading
from pathlib import Path
from typing import List
import cv2
import numpy as np


class FaceNotDetectedError(Exception):
    """Raised when no detectable faces are found in the sampled video frames."""
    pass


class YuNetFaceDetector:
    """
    Lightweight CNN face detector backed by OpenCV's FaceDetectorYN (YuNet).
    Avoids dlib/C++ compilation issues on Windows while providing reliable face crops.
    """

    def __init__(
        self,
        model_path: str | Path,
        score_threshold: float = 0.5,
        nms_threshold: float = 0.3,
        top_k: int = 5000,
    ):
        model_path = Path(model_path)
        if not model_path.exists():
            raise FileNotFoundError(f"YuNet face detector ONNX model missing at: {model_path}")

        self._lock = threading.Lock()
        self.detector = cv2.FaceDetectorYN.create(
            str(model_path),
            "",
            (320, 320),
            score_threshold,
            nms_threshold,
            top_k,
        )

    def extract_face_crops(
        self,
        frames_rgb: List[np.ndarray],
        target_size: int = 224,
    ) -> List[np.ndarray]:
        """
        Detects the primary face in each RGB frame and returns resized crops.

        Args:
            frames_rgb: List of RGB uint8 frames of shape (H, W, 3).
            target_size: Output square crop dimension (default: 224 for GenConViT).

        Returns:
            List of RGB uint8 face crops, each of shape (target_size, target_size, 3).
        """
        crops: List[np.ndarray] = []

        for frame_rgb in frames_rgb:
            if frame_rgb is None or frame_rgb.size == 0:
                continue

            fh, fw = frame_rgb.shape[:2]
            frame_bgr = cv2.cvtColor(frame_rgb, cv2.COLOR_RGB2BGR)

            with self._lock:
                self.detector.setInputSize((fw, fh))
                _, detections = self.detector.detect(frame_bgr)

            if detections is None or len(detections) == 0:
                continue

            # Pick the highest-confidence face detection
            best = max(detections, key=lambda d: float(d[-1]))
            x, y, w, h = [int(v) for v in best[:4]]

            x1 = max(0, x)
            y1 = max(0, y)
            x2 = min(fw, x + w)
            y2 = min(fh, y + h)

            if x2 <= x1 or y2 <= y1:
                continue

            face_crop = frame_rgb[y1:y2, x1:x2]
            resized_crop = cv2.resize(
                face_crop,
                (target_size, target_size),
                interpolation=cv2.INTER_AREA,
            )
            crops.append(resized_crop)

        return crops
