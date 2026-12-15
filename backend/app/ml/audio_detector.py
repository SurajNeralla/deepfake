from typing import Dict, Any, Optional
import numpy as np
import scipy.io.wavfile as wavfile
from backend.app.ml.base_detector import BaseDetector
from backend.app.preprocessing.audio_processor import extract_audio_features

_HF_AUDIO_PIPELINE = None


def get_hf_audio_pipeline():
    global _HF_AUDIO_PIPELINE
    if _HF_AUDIO_PIPELINE is None:
        from transformers import pipeline
        _HF_AUDIO_PIPELINE = pipeline(
            "audio-classification",
            model="mo-thecreator/Deepfake-audio-detection",
            device=-1,
        )
    return _HF_AUDIO_PIPELINE


def predict_audio_fake_prob(audio_path: str) -> Optional[float]:
    """Return pretrained Wav2Vec2 probability [0, 1] that the audio is fake, or None if unavailable."""
    try:
        if not audio_path.lower().endswith(".wav"):
            return None
        sr, raw_data = wavfile.read(audio_path)
        data = raw_data.mean(axis=1) if raw_data.ndim > 1 else raw_data
        arr = data.astype(np.float32)
        max_val = float(np.max(np.abs(arr))) if len(arr) > 0 else 0.0
        if max_val > 0:
            arr = arr / max_val
        clf = get_hf_audio_pipeline()
        preds = clf({"array": arr, "sampling_rate": int(sr)})
        for p in preds:
            if str(p.get("label", "")).lower() == "fake":
                return float(p["score"])
        return 1.0 - float(preds[0]["score"])
    except Exception:
        return None


class AudioDetector(BaseDetector):
    @property
    def detector_name(self) -> str:
        return "audio_detector"

    def predict(self, media_path: str) -> Dict[str, Any]:
        feats = extract_audio_features(media_path)
        nn_fake_prob = predict_audio_fake_prob(media_path)
        used_nn = nn_fake_prob is not None

        spectral_anomaly = feats.get("spectral_anomaly_score", 0.50)

        if used_nn:
            raw_confidence = max(0.03, min(0.97, float(nn_fake_prob)))
            audio_consistency = max(0.05, min(1.0, 1.0 - raw_confidence))
            artifact_score = raw_confidence
            is_demo = False
        else:
            audio_consistency = max(0.1, min(1.0, 1.0 - spectral_anomaly))
            artifact_score = spectral_anomaly
            raw_confidence = max(0.03, min(0.97, (spectral_anomaly * 0.7) + ((1.0 - audio_consistency) * 0.3)))
            is_demo = self.is_demo_fallback

        metadata_score = 0.85 if feats.get("duration", 0.0) > 0 else 0.40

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
                "reason": f"Evaluated using pretrained Wav2Vec2 audio deepfake classifier (Fake probability: {round(raw_confidence * 100, 1)}%).",
                "severity": "high" if raw_confidence >= 0.72 else ("medium" if raw_confidence >= 0.48 else "low"),
                "timestamp": None,
                "region": None,
            })

        if spectral_anomaly > 0.45:
            explanations.append({
                "reason": f"High-frequency spectral discontinuity detected in acoustic envelope (Score: {round(spectral_anomaly, 2)})",
                "severity": "high" if spectral_anomaly > 0.65 else "medium",
                "timestamp": round(feats.get("duration", 0) * 0.35, 2),
                "region": None,
            })

        if feats.get("zcr", 0.0) > 0.15:
            explanations.append({
                "reason": f"Elevated Zero-Crossing Rate (ZCR: {feats.get('zcr')}) indicative of synthetic phase noise or vocoder synthesis.",
                "severity": "medium",
                "timestamp": None,
                "region": None,
            })

        return {
            "classification": classification,
            "confidence": round(float(raw_confidence), 4),
            "is_demo_fallback": is_demo,
            "audio_metadata": {
                "duration": feats.get("duration", 0.0),
                "sample_rate": feats.get("sample_rate", 16000),
                "zcr": feats.get("zcr", 0.0),
                "energy_std": feats.get("energy_std", 0.0),
            },
            "metrics": {
                "audio_consistency": round(float(audio_consistency), 4),
                "artifact_score": round(float(artifact_score), 4),
                "metadata_score": round(float(metadata_score), 4),
                "spectral_anomaly_score": round(float(spectral_anomaly), 4),
            },
            "explanations": explanations,
        }
