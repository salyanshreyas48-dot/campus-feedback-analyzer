# Campus Feedback Analyzer

Students submit feedback about the canteen, hostel, classes or facilities. A small ML model labels it positive, neutral or negative, and a dashboard shows the counts.

## Tech stack

- Frontend: React (Vite)
- Backend: FastAPI, SQLite
- Model: TF-IDF + Logistic Regression (scikit-learn)

## Run locally

Backend:

    cd feedback-api
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
    uvicorn main:app --reload

Frontend (second terminal):

    cd feedback-ui
    npm install
    npm run dev

Open http://localhost:5173

## API

| Method | Path      | Purpose                                   |
| ------ | --------- | ----------------------------------------- |
| POST   | /feedback | Save and label feedback                   |
| GET    | /feedback | List it (filters: category, label, limit) |
| GET    | /stats    | Counts by label and category              |

## Model and limitations

- About 72% accuracy on a test split of 120 lines, from about 480 lines of practice data (some AI-written).
- Often confuses positive and negative, and misses sarcasm.
- On free hosting, the SQLite data is erased when the server restarts.

## Credits

Built with AI help, as a learning project.
