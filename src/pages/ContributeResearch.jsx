import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./ContributeResearch.css";

const SUBJECT_LABELS = {
  event: "historical event",
  issue: "modern issue",
  pathway: "historical pathway",
  event_connection: "event-to-event relationship",
  issue_connection: "event-to-issue relationship",
};

function linkedSubject(search) {
  const params = new URLSearchParams(search);
  const type = params.get("about");
  const id = Number(params.get("id"));
  return Object.hasOwn(SUBJECT_LABELS, type) &&
    Number.isSafeInteger(id) && id > 0
    ? { type, id, label: `${SUBJECT_LABELS[type]} #${id}` }
    : null;
}

const EMPTY_FORM = {
  submission_type: "source",
  title: "",
  details: "",
  source_url: "",
  contributor_name: "",
  contributor_email: "",
  contributor_expertise: "",
  agree_to_review_process: false,
  website: "",
};

export default function ContributeResearch() {
  const location = useLocation();
  const subject = linkedSubject(location.search);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);

  function update(field, value) {
    setForm((old) => ({ ...old, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/research-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          related_type: subject?.type || "general",
          related_id: subject?.id ?? null,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Could not send your suggestion.");
      setReceipt(result.submission_id || true);
      setForm(EMPTY_FORM);
    } catch (cause) {
      setError(cause.message || "Could not send your suggestion.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="contribute-page">
      <header className="contribute-hero">
        <p className="contribute-eyebrow">RESEARCH COLLABORATION</p>
        <h1>Contribute <em>to the record.</em></h1>
        <p>
          Suggest a source, flag an error, or propose a historical connection.
          Your contribution goes to a private editorial queue and does not
          automatically appear on the website.
        </p>
      </header>
      <div className="contribute-layout">
        <section className="contribute-card" aria-labelledby="contribute-form-heading">
          {receipt ? (
            <div className="contribute-success" role="status">
              <h2 id="contribute-form-heading">Suggestion received</h2>
              <p>Thank you. Your submission has been saved for editorial review.
                This is not confirmation that the suggestion has been adopted or expert-reviewed.</p>
              {receipt !== true && <p><strong>Reference number:</strong> {receipt}</p>}
              <button type="button" onClick={() => setReceipt(null)}>
                Send another suggestion
              </button>
            </div>
          ) : (
            <>
              <h2 id="contribute-form-heading">Share your research</h2>
              <p className="contribute-helper">Fields marked * are required.</p>
              {subject && (
                <p className="contribute-context">
                  <strong>About:</strong> {subject.label}. This context will be attached
                  to your submission.
                </p>
              )}
              <form onSubmit={submit} className="contribute-form">
                <div className="contribute-field">
                  <label htmlFor="submission-type">What are you submitting? *</label>
                  <select id="submission-type" required value={form.submission_type}
                    onChange={(e) => update("submission_type", e.target.value)}>
                    <option value="source">A historical source</option>
                    <option value="correction">A correction</option>
                    <option value="connection">A suggested connection</option>
                    <option value="other">Another research suggestion</option>
                  </select>
                </div>
                <div className="contribute-field">
                  <label htmlFor="contribution-title">Short title *</label>
                  <input id="contribution-title" type="text" required minLength={5} maxLength={200}
                    value={form.title} onChange={(e) => update("title", e.target.value)}
                    placeholder="E.g., Additional source on Reconstruction" />
                </div>
                <div className="contribute-field">
                  <label htmlFor="contribution-details">Details and historical reasoning *</label>
                  <textarea id="contribution-details" required minLength={20} maxLength={5000}
                    rows={7} value={form.details}
                    onChange={(e) => update("details", e.target.value)}
                    aria-describedby="contribution-details-help"
                    placeholder="Explain what should be added or changed, and what evidence supports it." />
                  <small id="contribution-details-help">20–5,000 characters. Include dates, source titles, or page numbers where possible.</small>
                </div>
                <div className="contribute-field">
                  <label htmlFor="contribution-source">Source link (optional)</label>
                  <input id="contribution-source" type="url" maxLength={2048}
                    value={form.source_url} onChange={(e) => update("source_url", e.target.value)}
                    placeholder="https://..." />
                </div>
                <div className="contribute-grid">
                  <div className="contribute-field">
                    <label htmlFor="contributor-name">Your name (optional)</label>
                    <input id="contributor-name" autoComplete="name" maxLength={120}
                      value={form.contributor_name} onChange={(e) => update("contributor_name", e.target.value)} />
                  </div>
                  <div className="contribute-field">
                    <label htmlFor="contributor-email">Email (optional)</label>
                    <input id="contributor-email" type="email" autoComplete="email" maxLength={254}
                      value={form.contributor_email} onChange={(e) => update("contributor_email", e.target.value)} />
                  </div>
                </div>
                <div className="contribute-field">
                  <label htmlFor="contributor-expertise">Relevant experience or expertise (optional)</label>
                  <textarea id="contributor-expertise" rows={3} maxLength={400}
                    value={form.contributor_expertise}
                    onChange={(e) => update("contributor_expertise", e.target.value)}
                    placeholder="E.g., research focus, institution, archival experience, or community history work" />
                  <small>Self-reported credentials are not independently verified by this form.</small>
                </div>
                {/* A honeypot helps reject simple automated submissions. */}
                <div className="contribute-honeypot" aria-hidden="true">
                  <label htmlFor="contribute-website">Leave this blank</label>
                  <input id="contribute-website" name="website" tabIndex={-1}
                    autoComplete="off" value={form.website}
                    onChange={(e) => update("website", e.target.value)} />
                </div>
                <label className="contribute-consent" htmlFor="contribution-consent">
                  <input id="contribution-consent" type="checkbox" required
                    checked={form.agree_to_review_process}
                    onChange={(e) => update("agree_to_review_process", e.target.checked)} />
                  <span>I understand that my submission, including any optional contact details,
                    will be stored for private editorial review. It will not be published automatically. *</span>
                </label>
                {error && <p className="contribute-error" role="alert">{error}</p>}
                <button className="contribute-submit" type="submit" disabled={submitting}>
                  {submitting ? "Submitting…" : "Submit research suggestion"}
                </button>
              </form>
            </>
          )}
        </section>
        <aside className="contribute-aside" aria-label="Submission guidance">
          <h2>What happens next?</h2>
          <ol>
            <li>Your suggestion is recorded privately.</li>
            <li>The project editor can examine your claim and supporting evidence.</li>
            <li>The submission may be accepted for further work, declined, or investigated further.</li>
          </ol>
          <p>Acceptance is an editorial decision, not independent historical verification. No content changes automatically.</p>
          <p>Your optional email is available only to the project editor for potential follow-up; this form does not send automatic replies. Please avoid including sensitive personal information.</p>
          <Link to="/research-methodology">Read our research methodology →</Link>
        </aside>
      </div>
    </main>
  );
}
