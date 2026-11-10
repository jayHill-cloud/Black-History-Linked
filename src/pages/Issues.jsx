
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getIssues } from "../services/api";
import "./Issues.css";

export default function Issues() {
  const [issues, setIssues] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPathway, setSelectedPathway] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Retrieve modern issues from PostgreSQL through Express
  useEffect(() => {
    let active = true;

    async function loadIssues() {
      try {
        setLoading(true);
        setError("");

        const data = await getIssues();

        if (active) {
          setIssues(data);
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

    loadIssues();

    return () => {
      active = false;
    };
  }, []);

  // Collect the historical pathways linked to the issues
  const pathways = useMemo(() => {
    const names = issues.flatMap((issue) =>
      Array.isArray(issue.pathways)
        ? issue.pathways.map((pathway) => pathway.title)
        : []
    );

    return [...new Set(names.filter(Boolean))].sort();
  }, [issues]);

  // Search and filter the database records
  const filteredIssues = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();

    return issues.filter((issue) => {
      const searchableText = [
        issue.title,
        issue.summary,
        issue.description
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(query);

      const matchesPathway =
        selectedPathway === "all" ||
        issue.pathways?.some(
          (pathway) => pathway.title === selectedPathway
        );

      return matchesSearch && matchesPathway;
    });
  }, [issues, searchTerm, selectedPathway]);

  return (
    <main className="issues-page">

      {/* PAGE HERO */}
      <header className="issues-hero">
        <p className="issues-eyebrow">
          CONNECTING THE PAST TO THE PRESENT
        </p>

        <h1>
          History's Impact <em>Today.</em>
        </h1>

        <p className="issues-intro">
          Explore modern societal issues and discover the
          historical events, movements, institutions, and
          policies that have contributed to shaping them.
        </p>
      </header>

      {/* ISSUES DIRECTORY */}
      <section className="issues-content">

        <div className="issues-heading">
          <div>
            <p className="issues-section-label">
              MODERN SOCIETY
            </p>

            <h2>Explore Modern Issues</h2>

            <p>
              Follow the relationships between historical
              developments and the challenges facing
              society today.
            </p>
          </div>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="issues-toolbar">

          <input
            type="search"
            placeholder="Search modern issues..."
            aria-label="Search modern societal issues"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            value={selectedPathway}
            aria-label="Filter issues by historical pathway"
            onChange={(e) =>
              setSelectedPathway(e.target.value)
            }
          >
            <option value="all">All Historical Pathways</option>

            {pathways.map((pathway) => (
              <option key={pathway} value={pathway}>
                {pathway}
              </option>
            ))}
          </select>

        </div>

        {/* LOADING STATE */}
        {loading && (
          <p className="issues-status" role="status">
            Loading modern issues...
          </p>
        )}

        {/* ERROR STATE */}
        {error && (
          <p className="issues-status issues-error" role="alert">
            {error}
          </p>
        )}

        {/* ISSUE RESULTS */}
        {!loading && !error && (
          <>
            <p className="issues-count">
              Showing {filteredIssues.length} of {issues.length} issues
            </p>

            {filteredIssues.length === 0 ? (
              <div className="issues-empty">
                <h3>No issues found</h3>
                <p>
                  Try adjusting your search or historical
                  pathway filter.
                </p>
              </div>
            ) : (
              <div className="issues-grid">
                {filteredIssues.map((issue, index) => (
                  <article
                    className="issue-card"
                    key={issue.issue_id}
                  >
                    <div className="issue-card-top">
                      <span className="issue-card-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className="issue-card-category">
                        MODERN ISSUE
                      </span>
                    </div>

                    <h3>{issue.title}</h3>

                    <p className="issue-card-description">
                      {issue.summary ||
                        issue.description ||
                        "Explore this modern societal issue."}
                    </p>

                    {issue.pathways?.length > 0 && (
                      <div className="issue-card-pathways">
                        {issue.pathways.map((pathway) => (
                          <span key={pathway.pathway_id}>
                            {pathway.title}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="issue-card-bottom">
                      {issue.connection_count != null && (
                        <span className="issue-card-count">
                          {issue.connection_count} historical connections
                        </span>
                      )}

                      <Link
                        to={`/issues/${issue.issue_id}`}
                        className="issue-card-link"
                      >
                        Explore Issue →
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
