
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getIssueById } from "../services/api";
import ResearchStatus from "../components/ResearchStatus";
import "./IssueDetails.css";

// Only allow regular web URLs for external sources.
function validSourceUrl(url) {
  if (typeof url !== "string") return null;

  try {
    const parsed = new URL(url);

    return ["http:", "https:"].includes(parsed.protocol)
      ? parsed.href
      : null;
  } catch {
    return null;
  }
}

// Displays a source with optional citation information.
function SourceReference({ source }) {
  const url = validSourceUrl(source.url);

  return (
    <li className="issue-detail-source">
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {source.title}
          <span aria-hidden="true"> ↗</span>
        </a>
      ) : (
        <strong>{source.title}</strong>
      )}

      {[
        source.author,
        source.publisher,
        source.publication_year
      ].some(Boolean) && (
        <p className="issue-detail-source-meta">
          {[
            source.author,
            source.publisher,
            source.publication_year
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}

      {source.citation_note && (
        <p className="issue-detail-citation-note">
          {source.citation_note}
        </p>
      )}
    </li>
  );
}

export default function IssueDetails() {
  const { id } = useParams();

  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Request the selected issue from PostgreSQL via Express.
  useEffect(() => {
    let active = true;

    async function loadIssue() {
      try {
        setLoading(true);
        setError("");
        setIssue(null);

        const data = await getIssueById(id);

        if (active) {
          setIssue(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadIssue();

    return () => {
      active = false;
    };
  }, [id]);

  // Loading
  if (loading) {
    return (
      <main className="issue-detail-page">
        <section className="issue-detail-message">
          <p role="status">Loading modern issue...</p>
        </section>
      </main>
    );
  }

  // Error
  if (error) {
    return (
      <main className="issue-detail-page">
        <section className="issue-detail-message">
          <p className="issue-detail-eyebrow">
            SOMETHING WENT WRONG
          </p>

          <h1>Unable to Load Issue</h1>

          <p role="alert">{error}</p>

          <Link to="/issues" className="issue-detail-back">
            ← Back to Modern Issues
          </Link>
        </section>
      </main>
    );
  }

  // Missing or unpublished issue
  if (!issue) {
    return (
      <main className="issue-detail-page">
        <section className="issue-detail-message">
          <p className="issue-detail-eyebrow">
            ISSUE NOT FOUND
          </p>

          <h1>We couldn't find that issue.</h1>

          <p>
            This modern issue may not exist or may not
            currently be published.
          </p>

          <Link to="/issues" className="issue-detail-back">
            ← Back to Modern Issues
          </Link>
        </section>
      </main>
    );
  }

  const pathways = Array.isArray(issue.pathways)
    ? issue.pathways
    : [];

  const sources = Array.isArray(issue.sources)
    ? issue.sources
    : [];

  const connectedEvents = Array.isArray(issue.connected_events)
    ? issue.connected_events
    : [];

  return (
    <main className="issue-detail-page">

      {/* PAGE HEADER */}
      <section className="issue-detail-hero">
        <Link
          to="/issues"
          className="issue-detail-back"
        >
          ← Back to Modern Issues
        </Link>

        <div className="issue-detail-hero-content">
          <p className="issue-detail-eyebrow">
            UNDERSTANDING MODERN SOCIETY
          </p>

          <h1>{issue.title}</h1>

          {issue.summary && (
            <p className="issue-detail-summary">
              {issue.summary}
            </p>
          )}

          <div className="issue-detail-stats">
            <div>
              <span>HISTORICAL PATHWAYS</span>
              <strong>{pathways.length}</strong>
            </div>

            <div>
              <span>CONNECTED EVENTS</span>
              <strong>{connectedEvents.length}</strong>
            </div>

            <div>
              <span>ISSUE SOURCES</span>
              <strong>{sources.length}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN PAGE CONTENT */}
      <section className="issue-detail-layout">
        <div className="issue-detail-main">

          {/* Understanding the issue */}
          <section className="issue-detail-section">
            <p className="issue-detail-label">
              THE MODERN ISSUE
            </p>

            <h2>Understanding the Issue</h2>

            <p className="issue-detail-description">
              {issue.description ||
                issue.summary ||
                "A detailed explanation has not been added yet."}
            </p>
          </section>

          {/* Historical Pathways */}
          <section className="issue-detail-section">
            <p className="issue-detail-label">
              THEMATIC CONNECTIONS
            </p>

            <h2>Historical Pathways</h2>

            <p className="issue-detail-section-intro">
              This issue is associated with the following
              historical themes.
            </p>

            {pathways.length > 0 ? (
              <div className="issue-detail-pathways">
                {pathways.map((pathway) => (
                  <div
                    className="issue-detail-pathway"
                    key={pathway.pathway_id}
                  >
                    <h3>{pathway.title}</h3>

                    {pathway.description && (
                      <p>{pathway.description}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="issue-detail-empty">
                No historical pathways have been
                assigned to this issue yet.
              </p>
            )}
          </section>

          {/* Historical Events */}
          <section className="issue-detail-section">
            <p className="issue-detail-label">
              TRACING THE HISTORICAL ROOTS
            </p>

            <h2>Connected Historical Events</h2>

            <p className="issue-detail-section-intro">
              Explore proposed relationships between
              historical developments and this modern issue.
              These connections help explain contributing
              factors without assuming any single event
              fully caused the issue.
            </p>

            {connectedEvents.length > 0 ? (
              <div className="issue-detail-connections">
                {connectedEvents.map((connection) => {
                  const connectionSources =
                    Array.isArray(connection.sources)
                      ? connection.sources
                      : [];

                  return (
                    <article
                      className="issue-detail-connection"
                      key={connection.connection_id}
                    >
                      <div className="issue-detail-connection-top">
                        <span className="issue-detail-year">
                          {connection.start_year ?? "DATE UNKNOWN"}
                          {connection.end_year != null &&
                            connection.end_year !==
                              connection.start_year &&
                            `–${connection.end_year}`}
                        </span>

                        {connection.relationship_type && (
                          <span className="issue-detail-relationship">
                            {connection.relationship_type}
                          </span>
                        )}
                      </div>

                      <h3>
                        <Link
                          to={`/events/${connection.event_id}`}
                        >
                          {connection.event_title}
                        </Link>
                      </h3>

                      {connection.explanation && (
                        <p className="issue-detail-explanation">
                          {connection.explanation}
                        </p>
                      )}

                      <ResearchStatus
                        sources={connectionSources}
                        subject="historical relationship"
                        compact
                      />

                      {/* Evidence for this specific connection */}
                      <div className="issue-detail-evidence">
                        <h4>
                          <span aria-hidden="true">◈ </span>
                          Supporting Evidence
                        </h4>

                        {connectionSources.length > 0 ? (
                          <ul>
                            {connectionSources.map((source) => (
                              <SourceReference
                                key={source.source_id}
                                source={source}
                              />
                            ))}
                          </ul>
                        ) : (
                          <p className="issue-detail-empty">
                            No supporting sources are linked
                            to this particular relationship yet.
                          </p>
                        )}
                      </div>

                      <Link
                        to={`/events/${connection.event_id}`}
                        className="issue-detail-event-link"
                      >
                        View Historical Event →
                      </Link>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="issue-detail-empty">
                No published historical events are
                currently connected to this issue.
              </p>
            )}
          </section>

          {/* Citations are tracked separately from independent review. */}
          <ResearchStatus sources={sources} subject="modern issue" />

          {/* Sources supporting the modern issue */}
          <section className="issue-detail-section">
            <p className="issue-detail-label">
              RESEARCH & DOCUMENTATION
            </p>

            <h2>Sources & References</h2>

            <p className="issue-detail-section-intro">
              References supporting information about
              this modern societal issue.
            </p>

            {sources.length > 0 ? (
              <ul className="issue-detail-sources">
                {sources.map((source) => (
                  <SourceReference
                    key={source.source_id}
                    source={source}
                  />
                ))}
              </ul>
            ) : (
              <p className="issue-detail-empty">
                No issue-level sources have been
                linked to this record yet.
              </p>
            )}
          </section>
          <section className="issue-detail-section" aria-label="Suggest a change">
            <h2>Help strengthen this modern issue</h2>
            <p>Have another source or see something that needs correction?</p>
            <Link to={`/contribute?about=issue&id=${issue.issue_id}`}>
              Suggest a source or correction →
            </Link>
          </section>
        </div>

        {/* SIDEBAR */}
        <aside className="issue-detail-sidebar">
          <div className="issue-detail-sidebar-card">
            <p className="issue-detail-label">
              EXPLORE MORE
            </p>

            <h3>History Doesn't Exist in Isolation.</h3>

            <p>
              Explore how past events, movements,
              laws, and institutions relate to
              contemporary society.
            </p>

            <Link to="/timeline">
              Explore Historical Timeline →
            </Link>

            <Link to="/issues">
              View All Modern Issues →
            </Link>
          </div>
        </aside>
      </section>
    </main>
  );
}
