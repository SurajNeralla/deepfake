import numpy as np
from typing import Dict, Any, List
from backend.app.ml.base_detector import BaseDetector
from backend.app.ml.image_detector import predict_image_fake_prob
from backend.app.preprocessing.video_processor import (
    extract_video_metadata,
    sample_video_frames,
    cleanup_sampled_frames,
)
from backend.app.preprocessing.image_processor import perform_ela, analyze_fft_spectrum


class VideoDetector(BaseDetector):
    @property
    def detector_name(self) -> str:
        return "video_detector"

    def predict(self, media_path: str) -> Dict[str, Any]:
        metadata = extract_video_metadata(media_path)
        sample_fps = self.config.get("video_forensics", {}).get("default_fps_sample", 2.0)
        max_frames = min(12, self.config.get("video_forensics", {}).get("max_sampled_frames", 12))

        sampled_frames = sample_video_frames(media_path, sample_fps=sample_fps, max_frames=max_frames)

        frame_scores = []
        suspicious_timestamps = []
        nn_scores: List[float] = []
        ela_scores = []
        fft_scores = []

        # Run pretrained ViT on up to 6 evenly spaced frames for speed & accuracy
        nn_indices = set(np.linspace(0, max(0, len(sampled_frames) - 1), min(6, len(sampled_frames)), dtype=int)) if sampled_frames else set()

        for idx, frame in enumerate(sampled_frames):
            p = frame["temp_path"]
            ts = frame["timestamp"]

            ela, _ = perform_ela(p)
            fft = analyze_fft_spectrum(p)
            ela_scores.append(ela)
            fft_scores.append(fft)

            nn_prob = predict_image_fake_prob(p) if idx in nn_indices else None
            if nn_prob is not None:
                nn_scores.append(nn_prob)
                frame_score = nn_prob
            else:
                frame_score = (ela * 0.5) + (fft * 0.5)

            frame_scores.append({
                "timestamp": ts,
                "frame_idx": frame["frame_idx"],
                "score": round(float(frame_score), 4),
            })

            if frame_score > 0.55:
                suspicious_timestamps.append(ts)

        cleanup_sampled_frames(sampled_frames, media_path)

        used_nn = len(nn_scores) > 0

        if len(ela_scores) > 1:
            temporal_variance = float(np.std(ela_scores)) + float(np.std(fft_scores))
            temporal_consistency = max(0.1, min(1.0, 1.0 - (temporal_variance * 2.0)))
        else:
            temporal_consistency = 0.85

        mean_ela = float(np.mean(ela_scores)) if ela_scores else 0.2
        mean_fft = float(np.mean(fft_scores)) if fft_scores else 0.2
        heuristic_artifact = (mean_ela * 0.5) + (mean_fft * 0.5)

        if used_nn:
            # Blend mean and peak frame fake score so localized deepfake frames aren't washed out
            mean_nn = float(np.mean(nn_scores))
            max_nn = float(np.max(nn_scores))
            raw_confidence = max(0.03, min(0.97, (mean_nn * 0.65) + (max_nn * 0.35)))
            artifact_score = raw_confidence
            is_demo = False
        else:
            artifact_score = heuristic_artifact
            raw_confidence = max(0.03, min(0.97, (artifact_score * 0.5) + ((1.0 - temporal_consistency) * 0.5)))
            is_demo = self.is_demo_fallback

        visual_consistency = max(0.05, min(1.0, 1.0 - artifact_score))
        metadata_score = 0.90 if metadata.get("duration", 0) > 0 else 0.40

        if raw_confidence < 0.30:
            classification = "REAL"
        elif raw_confidence < 0.55:
            classification = "LIKELY REAL"
        elif raw_confidence < 0.78:
            classification = "SUSPICIOUS"
        else:
            classification = "LIKELY FAKE"

        explanations = []

        if used_nn:
            explanations.append({
                "reason": f"Evaluated {len(nn_scores)} sampled video frames with pretrained ViT deepfake detector (Peak fake score: {round(max(nn_scores) * 100, 1)}%).",
                "severity": "high" if raw_confidence >= 0.72 else ("medium" if raw_confidence >= 0.50 else "low"),
                "timestamp": None,
                "region": None,
            })

        if suspicious_timestamps:
            first_ts = suspicious_timestamps[0]
            explanations.append({
                "reason": f"Detected frame manipulation anomalies at {len(suspicious_timestamps)} timestamp(s), starting at {first_ts}s.",
                "severity": "high" if len(suspicious_timestamps) > 2 else "medium",
                "timestamp": first_ts,
                "region": None,
            })

        if temporal_consistency < 0.60:
            explanations.append({
                "reason": "High temporal frame-to-frame flicker and noise variance observed across sequence.",
                "severity": "high",
                "timestamp": round(metadata.get("duration", 0) / 2.0, 2),
                "region": None,
            })

        return {
            "classification": classification,
            "confidence": round(float(raw_confidence), 4),
            "is_demo_fallback": is_demo,
            "video_metadata": {
                "duration": metadata.get("duration", 0.0),
                "fps": metadata.get("fps", 0.0),
                "total_frames": metadata.get("total_frames", 0),
                "analyzed_frames": len(sampled_frames),
                "suspicious_timestamps": suspicious_timestamps,
            },
            "frame_scores": frame_scores,
            "metrics": {
                "visual_consistency": round(float(visual_consistency), 4),
                "artifact_score": round(float(artifact_score), 4),
                "temporal_consistency": round(float(temporal_consistency), 4),
                "metadata_score": round(float(metadata_score), 4),
            },
            "explanations": explanations,
        }
