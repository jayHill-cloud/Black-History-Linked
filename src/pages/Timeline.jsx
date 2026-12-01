import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getEvents } from "../services/api";
import "./Timeline.css";

export default function Timeline() {
  const [searchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get("q") ?? "");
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
          setError(
            err instanceof Error
              ? err.message
              : "Unable to retrieve historical events."
          );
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

  const hasActiveFilters =
    searchTerm.trim() !== "" || startYear !== "" || endYear !== "";

  const invalidYearRange =
    startYear !== "" &&
    endYear !== "" &&
    Number(startYear) > Number(endYear);

  const filteredEvents = useMemo(() => {
    if (invalidYearRange) return [];

    const query = searchTerm.toLowerCase().trim();

    return events
      .filter((event) => {
        const searchableText =
          `${event.title ?? ""} ${event.summary ?? ""} ` +
          `${event.description ?? ""} ${event.location_name ?? ""}`;

        const matchesSearch = searchableText
          .toLowerCase()
          .includes(query);

        const year = Number(event.start_year);

        const matchesStart =
          startYear === "" ||
          (event.start_year != null && year >= Number(startYear));

        const matchesEnd =
          endYear === "" ||
          (event.start_year != null && year <= Number(endYear));

        return matchesSearch && matchesStart && matchesEnd;
      })
      .sort(
        (a, b) =>
          Number(a.start_year ?? 9999) -
            Number(b.start_year ?? 9999) ||
          Number(a.event_id) - Number(b.event_id)
      );
  }, [events, searchTerm, startYear, endYear, invalidYearRange]);

  function clearFilters() {
    setSearchTerm("");
    setStartYear("");
    setEndYear("");
  }

  const totalEvents = events.length;
  const resultCount = filteredEvents.length;

  return (
    <main className="timeline-page">
      <header className="timeline-header">
        <p className="timeline-eyebrow">EXPLORE THE PAST</p>

        <h1>
          The Historical <em>Timeline.</em>
        </h1>

        <p className="timeline-intro">
          Explore significant events and developments across Black history,
          and discover how their legacies continue to shape the present.
        </p>
      </header>

      <section
        className="timeline-content"
        aria-labelledby="timeline-events-heading"
      >
        <div className="timeline-toolbar">
          <div className="timeline-toolbar-heading">
            <p className="timeline-section-label">HISTORICAL ARCHIVE</p>
            <h2 id="timeline-events-heading" tabIndex={-1}>Explore Events</h2>
          </div>

          <form
            className="timeline-filters"
            role="search"
            aria-label="Filter historical events"
            onSubmit={(event) => event.preventDefault()}
          >
            <div className="timeline-filter timeline-filter--search">
              <label htmlFor="timeline-search">Search events</label>
              <input
                id="timeline-search"
                type="search"
                placeholder="Search historical events..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>

            <div className="timeline-filter">
              <label htmlFor="timeline-start-year">From year</label>
              <input
                id="timeline-start-year"
                type="number"
                inputMode="numeric"
                step="1"
                placeholder="e.g., 1865"
                value={startYear}
                aria-invalid={invalidYearRange ? "true" : undefined}
                aria-describedby={
                  invalidYearRange ? "timeline-year-error" : undefined
                }
                onChange={(event) => setStartYear(event.target.value)}
              />
            </div>

            <div className="timeline-filter">
              <label htmlFor="timeline-end-year">To year</label>
              <input
                id="timeline-end-year"
                type="number"
                inputMode="numeric"
                step="1"
                placeholder="e.g., 2020"
                value={endYear}
                aria-invalid={invalidYearRange ? "true" : undefined}
                aria-describedby={
                  invalidYearRange ? "timeline-year-error" : undefined
                }
                onChange={(event) => setEndYear(event.target.value)}
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                className="timeline-clear-filters"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            )}
          </form>
        </div>

        {invalidYearRange && !loading && !error && (
          <p
            id="timeline-year-error"
            className="timeline-filter-error"
            role="alert"
          >
            The starting year must be earlier than or equal to the ending year.
          </p>
        )}

        {loading && (
          <p className="timeline-message" role="status">
            Loading historical events...
          </p>
        )}

        {error && !loading && (
          <p role="alert" className="timeline-empty">
            {error}
          </p>
        )}

        {!loading && !error && !invalidYearRange && (
          <>
            <p
              className="timeline-results"
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              {hasActiveFilters
                ? `Showing ${resultCount} of ${totalEvents} historical ${
                    totalEvents === 1 ? "event" : "events"
                  }`
                : `Showing ${resultCount} historical ${
                    resultCount === 1 ? "event" : "events"
                  }`}
            </p>

            {resultCount === 0 ? (
              <p className="timeline-empty">
                No published historical events match your current filters.
              </p>
            ) : (
              <ol
                className="timeline-list"
                aria-label="Historical events in chronological order"
              >
                {filteredEvents.map((event) => {
                  const titleId = `timeline-event-title-${event.event_id}`;
                  const descriptionId = `timeline-event-description-${event.event_id}`;

                  return (
                    <li className="timeline-event" key={event.event_id}>
                      <div className="timeline-year">
                        <span
                          aria-label={
                            event.start_year == null
                              ? "Year unknown"
                              : `Year ${event.start_year}`
                          }
                        >
                          {event.start_year ?? "—"}
                        </span>
                      </div>

                      <div className="timeline-marker" aria-hidden="true">
                        <span className="timeline-dot" />
                      </div>

                      <article className="timeline-event-card">
                        <Link
                          to={`/events/${event.event_id}`}
                          className="timeline-card-link"
                          aria-labelledby={titleId}
                          aria-describedby={descriptionId}
                        >
                          {event.location_name && (
                            <span className="timeline-category">
                              {event.location_name}
                            </span>
                          )}

                          <h3 id={titleId}>{event.title}</h3>

                          <p id={descriptionId}>
                            {event.summary ||
                              event.description ||
                              "Historical details are being prepared."}
                          </p>

                          <span
                            className="timeline-read-more"
                            aria-hidden="true"
                          >
                            Read Event Details <span aria-hidden="true">→</span>
                          </span>
                        </Link>
                      </article>
                    </li>
                  );
                })}
              </ol>
            )}
          </>
        )}
      </section>
    </main>
  );
}
