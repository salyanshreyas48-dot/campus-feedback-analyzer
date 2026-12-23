import { useEffect, useState } from "react";
const API = import.meta.env.VITE_API_URL || "http://localhost:8000";
const CATEGORIES = ["canteen", "hostel", "classes", "facilities"];
const LABELS = ["positive", "neutral", "negative"];

export default function App() {
  const [category, setCategory] = useState("canteen");
  const [text, setText] = useState("");
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [filterCategory, setFilterCategory] = useState("");
  const [filterLabel, setFilterLabel] = useState("");

  // Get the counts and the latest feedback from the backend
  async function loadData() {
    const params = new URLSearchParams({ limit: 10 });
    if (filterCategory) params.set("category", filterCategory);
    if (filterLabel) params.set("label", filterLabel);

    try {
      const [statsRes, listRes] = await Promise.all([
        fetch(`${API}/stats`),
        fetch(`${API}/feedback?${params}`),
      ]);
      if (!statsRes.ok || !listRes.ok) throw new Error();
      setStats(await statsRes.json());
      setItems(await listRes.json());
      setError("");
    } catch {
      setError("Could not load feedback. Check that uvicorn is running.");
    }
  }

  // Run when the page opens and when a filter changes
  useEffect(() => {
    loadData();
  }, [filterCategory, filterLabel]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (text.trim().length < 5) {
      setError("Write at least 5 characters.");
      return;
    }

    setSending(true);
    try {
      const res = await fetch(`${API}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, text }),
      });
      if (!res.ok) throw new Error();
      const saved = await res.json();
      setText("");
      setMessage(`Sent. Marked as ${saved.label}.`);
      await loadData();
    } catch {
      setError("Could not send. Check that uvicorn is running.");
    } finally {
      setSending(false);
    }
  }

  // The backend saves time in UTC, so show it in local time
  function formatTime(utc) {
    return new Date(utc.replace(" ", "T") + "Z").toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <main>
      <style>{css}</style>

      <header>
        <h1>Campus feedback</h1>
        <p>Tell us what is working and what needs fixing.</p>
      </header>

      <form onSubmit={handleSubmit}>
        <label>
          Category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label>
          Your feedback
          <textarea
            rows="4"
            maxLength="500"
            value={text}
            placeholder="The water cooler on the second floor is not working"
            onChange={(e) => setText(e.target.value)}
          />
        </label>

        <div className="row">
          <small>{text.length}/500</small>
          <button disabled={sending}>
            {sending ? "Sending..." : "Send feedback"}
          </button>
        </div>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {message && <p role="status">{message}</p>}
      </form>

      {stats && (
        <section>
          <h2>{stats.total} responses so far</h2>
          <div className="bar" aria-hidden="true">
            {LABELS.map((l) => (
              <span
                key={l}
                className={l}
                style={{ flexGrow: stats.by_label[l] }}
              />
            ))}
          </div>
          <ul className="legend">
            {LABELS.map((l) => (
              <li key={l}>
                <i className={l} /> {l}: {stats.by_label[l]}
              </li>
            ))}
          </ul>

          <table>
            <thead>
              <tr>
                <th>Category</th>
                {LABELS.map((l) => (
                  <th key={l}>{l}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(stats.by_category).map(([name, counts]) => (
                <tr key={name}>
                  <td>{name}</td>
                  {LABELS.map((l) => (
                    <td key={l}>{counts[l]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section>
        <h2>Latest feedback</h2>
        <div className="filters">
          <label>
            Show category
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="">all</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label>
            Show label
            <select
              value={filterLabel}
              onChange={(e) => setFilterLabel(e.target.value)}
            >
              <option value="">all</option>
              {LABELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>
        </div>

        {items.length === 0 && <p>No feedback to show.</p>}
        {items.map((item) => (
          <article key={item.id} className={`edge-${item.label}`}>
            <p>{item.text}</p>
            <small>
              {item.category}, {item.label}, {formatTime(item.created_at)}
            </small>
          </article>
        ))}
      </section>
    </main>
  );
}

const css = `
@import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700&family=Figtree:wght@400;600&display=swap");

* { box-sizing: border-box; }
body { margin: 0; background: #e9efec; color: #17302a; font-family: Figtree, sans-serif; line-height: 1.5; }
main { max-width: 640px; margin: 0 auto; padding: 32px 16px; }
h1, h2 { font-family: "Bricolage Grotesque", sans-serif; line-height: 1.15; }
h1 { font-size: 2.5rem; margin: 0; }
h2 { font-size: 1.35rem; margin: 40px 0 12px; }
header p { margin: 8px 0 24px; }

form { background: #fff; padding: 20px; border: 2px solid #17302a; border-radius: 6px; }
label { display: block; font-weight: 600; margin-bottom: 14px; }
select, textarea { display: block; width: 100%; margin-top: 6px; padding: 10px; font: inherit; font-weight: 400; color: inherit; background: #fff; border: 1px solid #8aa39a; border-radius: 4px; }
textarea { resize: vertical; }
.row { display: flex; justify-content: space-between; align-items: center; }
button { font: inherit; font-weight: 600; padding: 10px 20px; background: #17302a; color: #fff; border: 0; border-radius: 4px; cursor: pointer; }
button:disabled { opacity: 0.6; cursor: wait; }
:focus-visible { outline: 3px solid #e0a100; outline-offset: 2px; }
.error { color: #b3261e; }
.filters { display: flex; flex-wrap: wrap; gap: 12px; }
.filters label { flex: 1; min-width: 160px; }

.bar { display: flex; height: 22px; background: #cfdad5; border-radius: 4px; overflow: hidden; }
.bar span { flex-basis: 0; }
.positive { background: #2e8b57; }
.neutral { background: #d9a520; }
.negative { background: #c2452d; }
.legend { display: flex; flex-wrap: wrap; gap: 16px; padding: 0; list-style: none; }
.legend i { display: inline-block; width: 10px; height: 10px; }

table { width: 100%; border-collapse: collapse; background: #fff; }
th, td { padding: 8px; text-align: left; border-bottom: 1px solid #cfdad5; text-transform: capitalize; }

article { background: #fff; padding: 12px 16px; margin-bottom: 10px; border-left: 6px solid; }
article p { margin: 0 0 4px; overflow-wrap: anywhere; }
.edge-positive { border-color: #2e8b57; }
.edge-neutral { border-color: #d9a520; }
.edge-negative { border-color: #c2452d; }
`;
