import joblib

model = joblib.load("sentiment_model.joblib")

while True:
    text = input("Feedback (or q to quit): ").strip()
    if text.lower() == "q":
        break
    if not text:
        continue
    label = model.predict([text])[0]
    confidence = model.predict_proba([text]).max()
    print(f"{label} ({confidence:.0%})")
