
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getEvents } from "../services/api";
import "./Timeline.css";

export default function Timeline() {
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [startYear, setStartYear] = useState("");
  const [endYear, setEndYear] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadEvents() {
      try {
        setLoading(true);
        setError("");

        const data = await getEvents();

        if (active) {
          setEvents(data);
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

    loadEvents();

    return () => {
      active = false;
    };
  }, []);

  const filteredEvents = events
    .filter((event) => {
      const query = searchTerm.toLowerCase().trim();

      const matchesSearch =
        `${event.title ?? ""} ${event.summary ?? ""} ${event.description ?? ""} ${event.location_name ?? ""}`
          .toLowerCase()
          .includes(query);

      const year = Number(event.start_year);

      const matchesStart =
        startYear === "" ||
        (event.start_year != null &&
          year >= Number(startYear));

      const matchesEnd =
        endYear === "" ||
        (event.start_year != null &&
          year <= Number(endYear));

      return matchesSearch && matchesStart && matchesEnd;
    })
    .sort(
      (a, b) =>
        Number(a.start_year ?? 9999) -
          Number(b.start_year ?? 9999) ||
        Number(a.event_id) - Number(b.event_id)
    );

  return (
    <main className="timeline-page">
      <header className="timeline-header">
        <p className="timeline-eyebrow">
          EXPLORE THE PAST
        </p>

        <h1>
          The Historical <em>Timeline.</em>
        </h1>

        <p className="timeline-intro">
          Explore historical events and developments
          that shaped Black history, from Reconstruction
          to the present day.
        </p>
      </header>

      <section className="timeline-content">
        <div className="timeline-toolbar">
          <div>
            <p className="timeline-section-label">
              HISTORICAL ARCHIVE
            </p>
            <h2>Explore Events</h2>
          </div>

          <div className="timeline-filters">
            <input
              type="search"
              placeholder="Search historical events..."
              aria-label="Search historical events"
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(e.target.value)
              }
            />

            <input
              type="number"
              placeholder="From year"
              aria-label="Starting year"
              value={startYear}
              onChange={(e) =>
                setStartYear(e.target.value)
              }
            />

            <input
              type="number"
              placeholder="To year"
              aria-label="Ending year"
              value={endYear}
              onChange={(e) =>
                setEndYear(e.target.value)
              }
            />
          </div>
        </div>

        {loading && (
          <p role="status">
            Loading historical events...
          </p>
        )}

        {error && (
          <p role="alert" className="timeline-empty">
            {error}
          </p>
        )}

        {!loading && !error && (
          <>
            <p className="timeline-results">
              Showing {filteredEvents.length} historical events
            </p>

            {filteredEvents.length === 0 && (
              <p className="timeline-empty">
                No published historical events match
                your current filters.
              </p>
            )}

            <div className="timeline-list">
              {filteredEvents.map((event) => (
                <article
                  className="timeline-event"
                  key={event.event_id}
                >
                  <div className="timeline-year">
                    <span>
                      {event.start_year ?? "—"}
                    </span>
                  </div>

                  <div
                    className="timeline-marker"
                    aria-hidden="true"
                  >
                    <span className="timeline-dot" />
                  </div>

                  <div className="timeline-event-card">
                    {event.location_name && (
                      <span className="timeline-category">
                        {event.location_name}
                      </span>
                    )}

                    <h3>
                      <Link
                        to={`/events/${event.event_id}`}
                        className="timeline-event-link"
                      >
                        {event.title}
                      </Link>
                    </h3>

                    <p>
                      {event.summary ||
                        event.description ||
                        "Historical details are being prepared."}
                    </p>

                    <Link
                      to={`/events/${event.event_id}`}
                      className="timeline-read-more"
                    >
                      Read Event Details →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
