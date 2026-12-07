"""
TruthVision AI/ML Package
Universal Deepfake & AI-Generated Video Detection Pipeline.
"""

from truthvision_ml.inference import (
    TruthVisionInferenceEngine,
    get_inference_engine,
    predict_video,
)
from truthvision_ml.face_detector import YuNetFaceDetector, FaceNotDetectedError
from truthvision_ml.ai_detector import SigLIP2AIDetector
from truthvision_ml.frame_extractor import extract_frames, FrameExtractionError
from truthvision_ml.preprocessor import VideoFramePreprocessor
from truthvision_ml.model import GenConViTED

__all__ = [
    "predict_video",
    "get_inference_engine",
    "TruthVisionInferenceEngine",
    "GenConViTED",
    "SigLIP2AIDetector",
    "YuNetFaceDetector",
    "FaceNotDetectedError",
    "extract_frames",
    "FrameExtractionError",
    "VideoFramePreprocessor",
]
