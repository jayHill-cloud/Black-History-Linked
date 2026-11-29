import { useState } from "react";
import { Link } from "react-router-dom";
import "./ReviewSubmissions.css";

const STATUSES = ["pending", "investigating", "accepted", "declined"];
const SUBJECT_NAMES = {
  general: "General suggestion",
  event: "Historical event",
  issue: "Modern issue",
  pathway: "Historical pathway",
  event_connection: "Historical event relationship",
  issue_connection: "Event–issue relationship",
};

function publicRecordLink(item) {
  if (item.related_type === "event") return `/events/${item.related_id}`;
  if (item.related_type === "issue") return `/issues/${item.related_id}`;
  return null;
}
function sourceLink(value) {
  try {
    const parsed = new URL(value);
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : null;
  } catch { return null; }
}

export default function ReviewSubmissions() {
  // Held in memory only; never persisted to localStorage or included in the bundle.
  const [token, setToken] = useState("");
  const [statusFilter, setStatusFilter] = useState("pending");
  const [items, setItems] = useState([]);
  const [changes, setChanges] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load(filter = statusFilter) {
    if (!token || loading) return;
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/admin/research-submissions?status=${encodeURIComponent(filter)}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Unable to load submissions.");
      setItems(result);
      setChanges({});
      setLoaded(true);
    } catch (cause) {
      setError(cause.message || "Unable to load submissions.");
      setLoaded(false);
    } finally {
      setLoading(false);
    }
  }

  async function save(item) {
    const updated = changes[item.submission_id] || {};
    setSavingId(item.submission_id);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/admin/research-submissions/${item.submission_id}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: updated.status ?? item.status,
          review_notes: updated.review_notes ?? item.review_notes ?? "",
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Unable to save decision.");
      setMessage(`Editorial decision saved for submission #${item.submission_id}. No public content was changed.`);
      setItems((list) => list.map((entry) => entry.submission_id === item.submission_id
        ? { ...entry, ...result.submission }
        : entry));
      setChanges((old) => {
        const next = { ...old };
        delete next[item.submission_id];
        return next;
      });
    } catch (cause) {
      setError(cause.message || "Unable to save decision.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <main className="review-page">
      <header className="review-hero">
        <p className="review-eyebrow">PRIVATE EDITORIAL WORKSPACE</p>
        <h1>Research submissions</h1>
        <p>Access to submission details requires the server-side admin token. This dashboard does not publish historical content or confer expert-reviewed status.</p>
      </header>
      <div className="review-layout">
        <section className="review-login" aria-labelledby="review-access-heading">
          <h2 id="review-access-heading">Review access</h2>
          <label htmlFor="review-token">Admin token</label>
          <input id="review-token" type="password" autoComplete="off" value={token}
            onChange={(e) => { setToken(e.target.value); setLoaded(false); setItems([]); }}
            placeholder="Enter BHL_ADMIN_TOKEN" />
          <label htmlFor="review-filter">Submission status</label>
          <select id="review-filter" value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setLoaded(false); setItems([]); }}>
            <option value="pending">Pending</option>
            <option value="investigating">Investigating</option>
            <option value="accepted">Accepted for editorial follow-up</option>
            <option value="declined">Declined</option>
            <option value="all">All (latest 100)</option>
          </select>
          <button type="button" disabled={!token || loading} onClick={() => load()}>
            {loading ? "Loading…" : "Load submissions"}
          </button>
          <p>The token stays in this browser tab's memory and is not saved to local storage. Do not use the dashboard on shared devices.</p>
          <p><Link to="/research-methodology">View public research methodology →</Link></p>
        </section>
        <section className="review-results" aria-labelledby="review-results-heading">
          <h2 id="review-results-heading">Editorial queue</h2>
          {error && <p className="review-alert" role="alert">{error}</p>}
          {message && <p className="review-message" role="status">{message}</p>}
          {!loaded && <p>Enter your admin token and choose “Load submissions.”</p>}
          {loaded && items.length === 0 && <p>No submissions found for this status.</p>}
          {loaded && items.length > 0 && <p className="review-count">Showing {items.length} submissions (up to the latest 100).</p>}
          <div className="review-items">
            {loaded && items.map((item) => {
              const draft = changes[item.submission_id] || {};
              const detailsLink = publicRecordLink(item);
              const citation = sourceLink(item.source_url);
              return (
                <article key={item.submission_id} className="review-item">
                  <p className="review-item-tag">#{item.submission_id} · {item.submission_type} · {item.status}</p>
                  <h3>{item.title}</h3>
                  <p className="review-item-meta">Submitted {new Date(item.submitted_at).toLocaleString()} · {SUBJECT_NAMES[item.related_type] || item.related_type}{item.related_id ? ` #${item.related_id}` : ""}</p>
                  {detailsLink && <p><Link to={detailsLink} target="_blank" rel="noopener noreferrer">Open related entry ↗</Link></p>}
                  <p className="review-item-details">{item.details}</p>
                  {citation && <p><a href={citation} target="_blank" rel="noopener noreferrer">Submitted source ↗</a></p>}
                  {item.contributor_name && <p><strong>From:</strong> {item.contributor_name}</p>}
                  {item.contributor_email && <p><strong>Contact:</strong> {item.contributor_email}</p>}
                  {item.contributor_expertise && <p><strong>Self-reported expertise:</strong> {item.contributor_expertise} (not verified)</p>}
                  <div className="review-controls">
                    <label htmlFor={`review-status-${item.submission_id}`}>Editorial status</label>
                    <select id={`review-status-${item.submission_id}`}
                      value={draft.status ?? item.status}
                      onChange={(e) => setChanges((old) => ({ ...old, [item.submission_id]: {
                        ...old[item.submission_id], status: e.target.value,
                      } }))}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <label htmlFor={`review-notes-${item.submission_id}`}>Private editorial notes (max 3,000 characters)</label>
                    <textarea id={`review-notes-${item.submission_id}`} rows={4} maxLength={3000}
                      value={draft.review_notes ?? item.review_notes ?? ""}
                      onChange={(e) => setChanges((old) => ({ ...old, [item.submission_id]: {
                        ...old[item.submission_id], review_notes: e.target.value,
                      } }))} />
                    <button type="button" disabled={savingId !== null} onClick={() => save(item)}>
                      {savingId === item.submission_id ? "Saving…" : "Save editorial decision"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
