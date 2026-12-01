
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getEventById } from "../services/api";
import ResearchStatus from "../components/ResearchStatus";
import "./EventDetails.css";

function safeCitationUrl(url) {
  if (typeof url !== "string") return null;
  try {
    const parsed = new URL(url);
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : null;
  } catch {
    return null;
  }
}


export default function EventDetails() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadEvent() {
      try {
        setLoading(true);
        setError("");
        setEvent(null);

        const data = await getEventById(id);

        if (active) {
          setEvent(data);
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

    loadEvent();

    return () => {
      active = false;
    };
  }, [id]);

  // Loading state
  if (loading) {
    return (
      <main className="event-details-page">
        <section className="event-not-found">
          <p role="status">
            Loading historical event...
          </p>
        </section>
      </main>
    );
  }

  // Error state
  if (error) {
    return (
      <main className="event-details-page">
        <section className="event-not-found">
          <h1>Unable to Load Event</h1>
          <p role="alert">{error}</p>

          <Link
            to="/timeline"
            className="event-back-link"
          >
            ← Back to Timeline
          </Link>
        </section>
      </main>
    );
  }

  // No matching published event
  if (!event) {
    return (
      <main className="event-details-page">
        <section className="event-not-found">
          <h1>Event Not Found</h1>
          <p>
            This event does not exist or is not
            currently published.
          </p>

          <Link
            to="/timeline"
            className="event-back-link"
          >
            ← Back to Timeline
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="event-details-page">

      {/* EVENT HEADER */}
      <section className="event-hero">
        <Link
          to="/timeline"
          className="event-back-link"
        >
          ← Back to Timeline
        </Link>

        <div className="event-hero-content">

          <p className="event-eyebrow">
            {event.start_year ?? "DATE UNKNOWN"}
            {" — "}
            HISTORICAL ARCHIVE
          </p>

          <h1>{event.title}</h1>

          {event.summary && (
            <p className="event-hero-description">
              {event.summary}
            </p>
          )}

          <div className="event-meta">
            <div>
              <span className="event-meta-label">
                DATE
              </span>

              <strong>
                <time dateTime={event.exact_start_date
                  ? String(event.exact_start_date).slice(0, 10)
                  : event.start_year != null ? String(event.start_year) : undefined}>
                  {event.exact_start_date
                    ? new Date(event.exact_start_date).toLocaleDateString("en-US", {
                        timeZone: "UTC",
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })
                    : event.start_year ?? "Unknown"}
                </time>
              </strong>
            </div>

            {event.location_name && (
              <div>
                <span className="event-meta-label">
                  LOCATION
                </span>
                <strong>{event.location_name}</strong>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="event-body">
        <div className="event-main-content">

          {/* Historical Context */}
          <div className="event-section">
            <p className="event-section-label">
              THE HISTORICAL CONTEXT
            </p>

            <h2>Understanding the Event</h2>

            <p className="event-body-text">
              {event.description ||
                event.summary ||
                "Historical information is being prepared."}
            </p>
          </div>

          {/* Pathways */}
          <div className="event-section">
            <p className="event-section-label">
              HISTORICAL PATHWAYS
            </p>

            <h2>Related Pathways</h2>
            <p>
              These are thematic groupings selected by this project. They are
              not independent historical certifications. <Link to="/research-methodology">How pathways are defined</Link>
            </p>

            {event.pathways?.length > 0 ? (
              <ul className="event-pathways" aria-label="Assigned historical pathways">
                {event.pathways.map((pathway) => (
                  <li key={pathway.pathway_id} className="event-pathway-tag">
                    {pathway.title}
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                No historical pathways have been
                assigned to this event.
              </p>
            )}
          </div>

          {/* Historical Connections */}
          <div className="event-section">
            <p className="event-section-label">
              CONNECTING HISTORY
            </p>

            <h2>Historical Connections</h2>

            {event.connections?.length > 0 ? (
              <div className="event-connections" role="list" aria-label="Connected historical events">
                {event.connections.map(
                  (connection, index) => (
                    <article
                      key={connection.connection_id ?? index}
                      className="event-connection-card"
                      role="listitem"
                    >
                      <span className="event-connection-type">
                        {connection.relationship_type}
                      </span>

                      <h3>
                        {connection.related_event_title}
                      </h3>

                      {connection.explanation && (
                        <p>{connection.explanation}</p>
                      )}

                      <ResearchStatus
                        sources={connection.sources}
                        subject="historical relationship"
                        compact
                      />

                      {connection.sources?.length > 0 && (
                        <div className="event-connection-evidence">
                          <h4>Sources for this relationship</h4>
                          <ul className="event-source-list">
                            {connection.sources.map((source) => {
                              const url = safeCitationUrl(source.url);
                              return (
                                <li key={source.source_id}>
                                  {url ? (
                                    <a href={url} target="_blank" rel="noopener noreferrer">
                                      {source.title} <span aria-hidden="true">↗</span><span className="visually-hidden"> (opens in a new tab)</span>
                                    </a>
                                  ) : (
                                    <strong>{source.title}</strong>
                                  )}
                                  {source.citation_note && (
                                    <p className="event-source-meta">{source.citation_note}</p>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )}

                      <Link
                        to={`/events/${connection.related_event_id}`}
                        className="event-sidebar-link"
                      >
                        Explore Connected Event →
                      </Link>
                    </article>
                  )
                )}
              </div>
            ) : (
              <p>
                No connections have been published
                for this event yet.
              </p>
            )}
          </div>

          {/* Research status reflects citations in this database, not expert approval. */}
          <ResearchStatus sources={event.sources} subject="historical event" />

          {/* Sources */}
          <div className="event-section event-sources">
            <p className="event-section-label">
              HISTORICAL REFERENCES
            </p>

            <h2>Sources & References</h2>

            {event.sources?.length > 0 ? (
              <ul className="event-source-list">
                {event.sources.map((source) => (
                  <li key={source.source_id}>
                    {safeCitationUrl(source.url) ? (
                      <a
                        href={safeCitationUrl(source.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {source.title}<span className="visually-hidden"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      <strong>{source.title}</strong>
                    )}

                    {(source.author ||
                      source.publisher ||
                      source.publication_year) && (
                      <p className="event-source-meta">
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
                      <p className="event-source-meta">{source.citation_note}</p>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="event-sources-empty">
                No historical sources are currently
                linked to this event.
              </p>
            )}
          </div>
          <section className="event-section" aria-label="Suggest a change">
            <h2>Help strengthen this historical entry</h2>
            <p>Have another source or see something that needs correction?</p>
            <Link to={`/contribute?about=event&id=${event.event_id}`} className="event-sidebar-link">
              Suggest a source or correction →
            </Link>
          </section>
        </div>

        {/* SIDEBAR */}
        <aside className="event-sidebar">
          <div className="event-sidebar-card">
            <p className="event-section-label">
              EXPLORE FURTHER
            </p>

            <h3>Continue Exploring</h3>

            <p>
              Discover other events, movements,
              and policies throughout Black history.
            </p>

            <Link
              to="/timeline"
              className="event-sidebar-link"
            >
              Explore Timeline →
            </Link>
          </div>
        </aside>
      </section>

      {/* BOTTOM NAVIGATION */}
      <nav
        className="event-pagination"
        aria-label="Event navigation"
      >
        <Link
          to="/timeline"
          className="event-pagination-link"
        >
          <span>← BACK TO TIMELINE</span>
          <strong>Explore More History</strong>
        </Link>
      </nav>
    </main>
  );
}
