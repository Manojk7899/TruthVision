"""
TruthVision AI/ML Local Entry Point
Allows testing video predictions directly via CLI.
"""

import sys
import json
from pathlib import Path

# Ensure package is discoverable
sys.path.insert(0, str(Path(__file__).resolve().parent))

from truthvision_ml.inference import predict_video


def format_cli_output(result: dict) -> dict:
    """Formats the CLI detection output without modifying core inference."""
    diagnostics = result.get("diagnostics", {})
    return {
        "prediction": result["prediction"],
        "confidence": result["confidence"],
        "probabilities": result["probabilities"],
        "model_version": result.get("model_version", "truthvision_genconvit_ed_v1"),
        "diagnostics": {
            "sampled_frames": 15,
            "faces_detected": diagnostics.get("faces_detected", 0),
        },
    }


def main():
    if len(sys.argv) < 2:
        print("\n[TruthVision AI/ML Inference CLI]")
        print("Usage:")
        print("  python main.py <path_to_video.mp4>\n")
        print("Example:")
        print("  python main.py sample.mp4\n")
        return

    video_path = sys.argv[1]
    print(f"[TruthVision] Analyzing video: {video_path}...", flush=True)

    try:
        result = predict_video(video_path, verbose=True)
        display_result = format_cli_output(result)
        print("\nDetection Result")
        print(json.dumps(display_result, indent=2))
    except Exception as e:
        print(f"\n[Error] Inference failed: {e}")


if __name__ == "__main__":
    main()
