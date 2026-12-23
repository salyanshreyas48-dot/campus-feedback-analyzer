import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import database as db
from ml import predict_label
from schemas import FeedbackIn

db.init_db()
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        os.getenv("FRONTEND_URL", ""),
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/feedback", status_code=201)
def create_feedback(data: FeedbackIn):
    label = predict_label(data.text)
    new_id = db.add_feedback(data.category, data.text, label)
    return db.get_feedback(new_id)


@app.get("/feedback")
def list_feedback(
    category: str | None = None, label: str | None = None, limit: int | None = None
):
    return db.list_feedback(category, label, limit)


@app.get("/stats")
def stats():
    return db.get_stats()
