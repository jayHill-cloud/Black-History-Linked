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

  useEffect(() => {
    let active = true;

    async function loadIssues() {
      try {
        setLoading(true);
        setError("");
        const data = await getIssues();
        if (active) setIssues(data);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to load modern issues.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadIssues();
    return () => { active = false; };
  }, []);

  const pathways = useMemo(() => {
    const names = issues.flatMap((issue) =>
      Array.isArray(issue.pathways)
        ? issue.pathways.map((pathway) => pathway.title)
        : []
    );
    return [...new Set(names.filter(Boolean))].sort();
  }, [issues]);

  const filteredIssues = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();
    return issues.filter((issue) => {
      const searchableText = [issue.title, issue.summary, issue.description]
        .filter(Boolean).join(" ").toLowerCase();
      const matchesSearch = searchableText.includes(query);
      const matchesPathway = selectedPathway === "all" ||
        issue.pathways?.some((pathway) => pathway.title === selectedPathway);
      return matchesSearch && matchesPathway;
    });
  }, [issues, searchTerm, selectedPathway]);

  const hasActiveFilters = searchTerm.trim() !== "" || selectedPathway !== "all";

  function clearFilters() {
    setSearchTerm("");
    setSelectedPathway("all");
  }

  return (
    <main className="issues-page">
      <header className="issues-hero">
        <p className="issues-eyebrow">CONNECTING THE PAST TO THE PRESENT</p>
        <h1>History's Impact <em>Today.</em></h1>
        <p className="issues-intro">
          Explore modern societal issues and discover the historical events,
          movements, institutions, and policies that have contributed to shaping them.
        </p>
      </header>

      <section className="issues-content" aria-labelledby="issues-directory-heading" aria-busy={loading}>
        <div className="issues-heading">
          <p className="issues-section-label">MODERN SOCIETY</p>
          <h2 id="issues-directory-heading">Explore Modern Issues</h2>
          <p>Follow the relationships between historical developments and the challenges facing society today.</p>
        </div>

        <form className="issues-toolbar" role="search" aria-label="Filter modern issues"
          onSubmit={(event) => event.preventDefault()}>
          <div className="issues-filter issues-filter--search">
            <label htmlFor="issues-search">Search modern issues</label>
            <input id="issues-search" type="search" placeholder="Search modern issues..."
              value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
          </div>
          <div className="issues-filter issues-filter--pathway">
            <label htmlFor="issues-pathway">Historical pathway</label>
            <select id="issues-pathway" value={selectedPathway}
              onChange={(event) => setSelectedPathway(event.target.value)}>
              <option value="all">All Historical Pathways</option>
              {pathways.map((pathway) => (
                <option key={pathway} value={pathway}>{pathway}</option>
              ))}
            </select>
          </div>
          {hasActiveFilters && (
            <button type="button" className="issues-clear" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </form>

        {loading && <p className="issues-status" role="status">Loading modern issues...</p>}
        {error && !loading && <p className="issues-status issues-error" role="alert">{error}</p>}

        {!loading && !error && (
          <>
            <p className="issues-count" role="status" aria-live="polite" aria-atomic="true">
              Showing {filteredIssues.length} of {issues.length} {issues.length === 1 ? "issue" : "issues"}
            </p>
            {filteredIssues.length === 0 ? (
              <div className="issues-empty">
                <h3>No issues found</h3>
                <p>Try adjusting your search or historical pathway filter.</p>
              </div>
            ) : (
              <ul className="issues-grid" aria-label="Modern societal issues">
                {filteredIssues.map((issue, index) => {
                  const titleId = `issue-card-title-${issue.issue_id}`;
                  return (
                    <li className="issue-card" key={issue.issue_id}>
                      <article className="issue-card-article">
                        <Link to={`/issues/${issue.issue_id}`} className="issue-card-hit-area"
                          aria-labelledby={titleId}>
                          <div className="issue-card-top">
                            <span className="issue-card-number" aria-hidden="true">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <span className="issue-card-category">MODERN ISSUE</span>
                          </div>
                          <h3 id={titleId}>{issue.title}</h3>
                          <p className="issue-card-description">
                            {issue.summary || issue.description || "Explore this modern societal issue."}
                          </p>
                          {issue.pathways?.length > 0 && (
                            <ul className="issue-card-pathways" aria-label="Related historical pathways">
                              {issue.pathways.map((pathway) => (
                                <li key={pathway.pathway_id}>{pathway.title}</li>
                              ))}
                            </ul>
                          )}
                          <div className="issue-card-bottom">
                            {issue.connection_count != null && (
                              <span className="issue-card-count">
                                {issue.connection_count} historical connections
                              </span>
                            )}
                            <span className="issue-card-action" aria-hidden="true">
                              Explore Issue →
                            </span>
                          </div>
                        </Link>
                      </article>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </section>
    </main>
  );
}
