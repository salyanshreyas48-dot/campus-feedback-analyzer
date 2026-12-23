import sqlite3

DB_NAME = "feedback.db"


def get_connection():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_connection()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS feedback (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category TEXT NOT NULL,
            text TEXT NOT NULL,
            label TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()


def add_feedback(category, text, label):
    conn = get_connection()
    cur = conn.execute(
        "INSERT INTO feedback (category, text, label) VALUES (?, ?, ?)",
        (category, text, label),
    )
    conn.commit()
    new_id = cur.lastrowid
    conn.close()
    return new_id


def get_feedback(feedback_id):
    conn = get_connection()
    row = conn.execute("SELECT * FROM feedback WHERE id = ?", (feedback_id,)).fetchone()
    conn.close()
    return dict(row) if row else None


def list_feedback(category=None, label=None, limit=None):
    query = "SELECT * FROM feedback"
    conditions = []
    params = []

    if category:
        conditions.append("category = ?")
        params.append(category)
    if label:
        conditions.append("label = ?")
        params.append(label)

    if conditions:
        query += " WHERE " + " AND ".join(conditions)

    query += " ORDER BY id DESC"

    if limit:
        query += " LIMIT ?"
        params.append(limit)

    conn = get_connection()
    rows = conn.execute(query, params).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_stats():
    conn = get_connection()
    label_rows = conn.execute(
        "SELECT label, COUNT(*) AS count FROM feedback GROUP BY label"
    ).fetchall()
    cat_rows = conn.execute(
        "SELECT category, label, COUNT(*) AS count "
        "FROM feedback GROUP BY category, label"
    ).fetchall()
    conn.close()

    by_label = {"positive": 0, "negative": 0, "neutral": 0}
    for r in label_rows:
        by_label[r["label"]] = r["count"]

    by_category = {}
    for r in cat_rows:
        counts = by_category.setdefault(
            r["category"], {"positive": 0, "negative": 0, "neutral": 0}
        )
        counts[r["label"]] = r["count"]

    return {
        "total": sum(by_label.values()),
        "by_label": by_label,
        "by_category": by_category,
    }
