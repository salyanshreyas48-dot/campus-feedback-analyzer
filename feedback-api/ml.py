from pathlib import Path
import joblib

MODEL_PATH = Path(__file__).parent / "sentiment_model.joblib"
model = joblib.load(MODEL_PATH)


def predict_label(text: str) -> str:
    return str(model.predict([text])[0])
