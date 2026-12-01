import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ConnectionGraph from "../components/ConnectionGraph";
import ResearchStatus from "../components/ResearchStatus";
import { getGraph } from "../services/api";
import "./Connections.css";

// D3 sometimes converts link IDs into node objects.
function endpointId(endpoint) {
  return endpoint && typeof endpoint === "object" ? endpoint.id : endpoint;
}

// Only allow normal web URLs from database records.
function safeSourceUrl(url) {
  if (typeof url !== "string") return null;

  try {
    const parsed = new URL(url);

    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : null;
  } catch {
    return null;
  }
}

// Display the evidence supporting ONE relationship.
function ConnectionEvidence({ sources }) {
  const references = Array.isArray(sources) ? sources : [];

  return (
    <section className="connections-evidence">
      <h3>Sources Supporting This Connection</h3>

      {references.length === 0 ? (
        <p>
          No supporting sources are currently attached to this relationship in
          the database.
        </p>
      ) : (
        <ol className="connections-evidence-list">
          {references.map((source) => {
            const url = safeSourceUrl(source.url);

            const details = [
              source.author,
              source.publisher,
              source.publication_year,
            ]
              .filter(Boolean)
              .join(" · ");

            return (
              <li key={source.source_id}>
                {url ? (
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    {source.title} <span aria-hidden="true">↗</span><span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <strong>{source.title}</strong>
                )}

                {details && (
                  <p className="connections-evidence-meta">{details}</p>
                )}

                {source.citation_note && (
                  <p className="connections-evidence-note">
                    {source.citation_note}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

export default function Connections() {
  const [graph, setGraph] = useState(null);
  const [selected, setSelected] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedPathway, setSelectedPathway] = useState("all");

  const [searchTerm, setSearchTerm] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);

  const graphRef = useRef(null);
  const selectedDetailsRef = useRef(null);
  const [touchActive, setTouchActive] = useState(false);
  const [browseTerm, setBrowseTerm] = useState("");

  // ============================================
  // LOAD GRAPH DATA FROM EXPRESS / POSTGRESQL
  // ============================================

  useEffect(() => {
    let active = true;

    async function loadGraph() {
      try {
        const data = await getGraph();

        if (active) {
          setGraph(data);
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

    loadGraph();

    return () => {
      active = false;
    };
  }, []);

  // ============================================
  // HISTORICAL PATHWAY OPTIONS
  // ============================================

  const pathways = useMemo(() => {
    if (!graph) return [];

    const pathwayMap = new Map();

    graph.nodes.forEach((node) => {
      (node.pathways || []).forEach((pathway) => {
        pathwayMap.set(pathway.pathway_id, pathway);
      });
    });

    return [...pathwayMap.values()].sort((a, b) =>
      a.title.localeCompare(b.title),
    );
  }, [graph]);

  // ============================================
  // FILTER THE GRAPH
  // ============================================

  const filteredGraph = useMemo(() => {
    if (!graph) return null;

    if (selectedPathway === "all") {
      return graph;
    }

    const filteredNodes = graph.nodes.filter((node) =>
      (node.pathways || []).some(
        (pathway) => String(pathway.pathway_id) === selectedPathway,
      ),
    );

    const visibleNodeIds = new Set(filteredNodes.map((node) => node.id));

    const filteredLinks = graph.links.filter((link) => {
      const sourceId = endpointId(link.source);
      const targetId = endpointId(link.target);

      return visibleNodeIds.has(sourceId) && visibleNodeIds.has(targetId);
    });

    return {
      nodes: filteredNodes,
      links: filteredLinks,
      counts: {
        events: filteredNodes.filter((node) => node.type === "event").length,

        issues: filteredNodes.filter((node) => node.type === "issue").length,

        connections: filteredLinks.length,
      },
    };
  }, [graph, selectedPathway]);

  // ============================================
  // SEARCH EVENTS AND MODERN ISSUES
  // ============================================

  const searchResults = useMemo(() => {
    if (!filteredGraph) return [];

    const query = searchTerm.toLowerCase().trim();

    if (!query) return [];

    return filteredGraph.nodes
      .filter((node) => (node.title || "").toLowerCase().includes(query))
      .slice(0, 8);
  }, [filteredGraph, searchTerm]);

  function selectSearchResult(node) {
    setSelected({
      ...node,
      kind: "node",
    });

    setSearchTerm(node.title);
    setShowSearchResults(false);

    graphRef.current?.focusNode(node.id);
  }

  function handleSearchSubmit(event) {
    event.preventDefault();

    if (searchResults.length > 0) {
      selectSearchResult(searchResults[0]);
    }
  }

  // A complete text alternative to the canvas, including relationships.
  // Keeping this separate from the SVG lets keyboard and screen-reader users
  // select every historical topic without navigating hundreds of SVG points.
  const accessibleNodes = useMemo(() => {
    if (!filteredGraph) return [];
    const query = browseTerm.trim().toLowerCase();
    return [...filteredGraph.nodes]
      .filter((node) => !query || (node.title || "").toLowerCase().includes(query))
      .sort((a, b) => (a.title || "").localeCompare(b.title || ""));
  }, [filteredGraph, browseTerm]);

  const accessibleLinks = useMemo(() => {
    if (!filteredGraph) return [];
    const byId = new Map(filteredGraph.nodes.map((node) => [node.id, node]));
    const query = browseTerm.trim().toLowerCase();
    return filteredGraph.links.map((link) => {
      const source = byId.get(endpointId(link.source));
      const target = byId.get(endpointId(link.target));
      return { link, source, target };
    }).filter(({ source, target, link }) => !query ||
      `${source?.title || ""} ${target?.title || ""} ${link.relationship_type || ""}`
        .toLowerCase().includes(query));
  }, [filteredGraph, browseTerm]);

  function selectAccessibleNode(node) {
    setSelected({ ...node, kind: "node" });
    graphRef.current?.focusNode(node.id);
  }

  function moveToSelectedDetails() {
    const target = selectedDetailsRef.current;
    if (!target) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    target.focus({ preventScroll: true });
  }

  function clearPathwayFilter() {
    setSelectedPathway("all");
    setSelected(null);
    setSearchTerm("");
    setShowSearchResults(false);
  }

  // ============================================
  // RELATIONSHIPS FOR THE SELECTED NODE
  // ============================================

  const selectedNodeConnections =
    selected?.kind === "node" && filteredGraph
      ? filteredGraph.links.filter((link) => {
          const sourceId = endpointId(link.source);
          const targetId = endpointId(link.target);

          return sourceId === selected.id || targetId === selected.id;
        })
      : [];

  // ============================================
  // SELECT A SPECIFIC RELATIONSHIP
  // ============================================

  function selectConnection(link) {
    if (!filteredGraph) return;

    const sourceNode = filteredGraph.nodes.find(
      (node) => node.id === endpointId(link.source),
    );

    const targetNode = filteredGraph.nodes.find(
      (node) => node.id === endpointId(link.target),
    );

    setSelected({
      ...link,
      kind: "connection",
      sourceNode,
      targetNode,
    });
  }

  // ============================================
  // PAGE
  // ============================================

  return (
    <main className="connections-page">
      {/* PAGE HERO */}
      <header className="connections-hero">
        <p className="connections-eyebrow">
          INTERACTIVE HISTORICAL EXPLORATION
        </p>

        <h1>
          Explore the <em>Connections.</em>
        </h1>

        <p>
          Explore historical relationships and the research available for each
          connection. Select a node or relationship to learn more.
        </p>
      </header>

      <section className="connections-content" aria-label="Explore historical relationships">
        {loading && <p role="status">Loading historical connections...</p>}

        {error && (
          <p role="alert" className="connections-error">
            {error}
          </p>
        )}

        {!loading && !error && filteredGraph && (
          <>
            {/* HISTORICAL PATHWAY FILTER */}
            <div className="connections-filters">
              <div>
                <label htmlFor="pathway-filter">
                  FILTER BY HISTORICAL PATHWAY
                </label>

                <select
                  id="pathway-filter"
                  value={selectedPathway}
                  onChange={(event) => {
                    setSelectedPathway(event.target.value);
                    setSelected(null);
                    setSearchTerm("");
                    setShowSearchResults(false);
                  }}
                >
                  <option value="all">All Historical Pathways</option>

                  {pathways.map((pathway) => (
                    <option
                      key={pathway.pathway_id}
                      value={String(pathway.pathway_id)}
                    >
                      {pathway.title}
                    </option>
                  ))}
                </select>
              </div>

              {selectedPathway !== "all" && (
                <button
                  type="button"
                  className="connections-reset-filter"
                  onClick={clearPathwayFilter}
                >
                  Clear Filter
                </button>
              )}
            </div>

            {/* SEARCH AND GRAPH CONTROLS */}
            <div className="connections-tools">
              <div className="connections-search-area">
                <form
                  className="connections-search-form"
                  role="search"
                  onSubmit={handleSearchSubmit}
                >
                  <label htmlFor="connections-node-search">
                    FIND A HISTORICAL EVENT OR MODERN ISSUE
                  </label>

                  <div className="connections-search-input-row">
                    <input
                      id="connections-node-search"
                      type="search"
                      placeholder="Search the network..."
                      autoComplete="off"
                      value={searchTerm}
                      onFocus={() => setShowSearchResults(true)}
                      onChange={(event) => {
                        setSearchTerm(event.target.value);
                        setShowSearchResults(true);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          setShowSearchResults(false);
                        }
                      }}
                    />

                    <button type="submit" aria-label="Find node">
                      Search
                    </button>
                  </div>
                </form>

                {/* SEARCH RESULTS */}
                {showSearchResults && searchTerm.trim() !== "" && (
                  <div className="connections-search-results">
                    {searchResults.length > 0 ? (
                      <ul>
                        {searchResults.map((node) => (
                          <li key={node.id}>
                            <button
                              type="button"
                              onClick={() => selectSearchResult(node)}
                            >
                              <span className="connections-result-title">
                                {node.title}
                              </span>

                              <span className="connections-result-type">
                                {node.type === "event"
                                  ? "Historical Event"
                                  : "Modern Issue"}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="connections-no-results">
                        No matching nodes in the current pathway.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* ZOOM CONTROLS */}
              <div className="connections-zoom-controls">
                <span>GRAPH CONTROLS</span>

                <div className="connections-zoom-buttons" role="group" aria-label="Zoom and reset the graph">
                  <button
                    type="button"
                    onClick={() => graphRef.current?.zoomOut()}
                    aria-label="Zoom out"
                    title="Zoom Out"
                  >
                    −
                  </button>

                  <button
                    type="button"
                    onClick={() => graphRef.current?.zoomIn()}
                    aria-label="Zoom in"
                    title="Zoom In"
                  >
                    +
                  </button>

                  <button
                    type="button"
                    className="connections-reset-view"
                    onClick={() => {
                      graphRef.current?.resetView();
                      setSelected(null);
                    }}
                  >
                    Fit Graph
                  </button>
                </div>
                <div className="connections-pan-buttons" role="group" aria-label="Pan the graph using buttons">
                  <button type="button" onClick={() => graphRef.current?.pan(0, 85)} aria-label="Pan graph up">↑</button>
                  <button type="button" onClick={() => graphRef.current?.pan(85, 0)} aria-label="Pan graph left">←</button>
                  <button type="button" onClick={() => graphRef.current?.pan(-85, 0)} aria-label="Pan graph right">→</button>
                  <button type="button" onClick={() => graphRef.current?.pan(0, -85)} aria-label="Pan graph down">↓</button>
                </div>
              </div>
            </div>

            {/* GRAPH STATISTICS */}
            <div className="connections-stats" aria-live="polite">
              <span>{filteredGraph.counts.events} Historical Events</span>

              <span>{filteredGraph.counts.issues} Modern Issues</span>

              <span>{filteredGraph.counts.connections} Connections</span>
            </div>

            {filteredGraph.nodes.length === 0 && (
              <p className="connections-empty" role="status">
                No published events or modern issues are assigned to this
                pathway yet.
              </p>
            )}

            <p className="visually-hidden" role="status">
              {selected
                ? `Selected ${selected.kind === "node" ? selected.title : "a historical relationship"}. Detailed information is available below the graph.`
                : "No historical topic or relationship selected."}
            </p>

            {/* GRAPH AND SIDEBAR */}
            <div className="connections-layout">
              {/* GRAPH */}
              <div className="connections-visualization">
                <div className="connections-graph-header">
                  <strong>Historical Network</strong>

                  <span>
                    Desktop: drag to pan, scroll to zoom. Mobile: turn on touch controls
                    to drag or pinch. Keyboard: use buttons or browse the list below.
                  </span>
                </div>

                <div className="connections-touch-controls">
                  <button
                    type="button"
                    aria-pressed={touchActive}
                    onClick={() => setTouchActive((previous) => !previous)}
                  >
                    {touchActive ? "Exit touch interaction (scroll page)" : "Enable touch interaction"}
                  </button>
                  <p>{touchActive
                    ? "Drag with one finger to pan, pinch to zoom, or tap a point. Exit to scroll the page normally."
                    : "Scroll the page normally, or enable touch interaction to use the graph."}</p>
                </div>
                <div className={`connections-graph-container${touchActive ? " is-touch-enabled" : ""}`}>
                  <ConnectionGraph
                    ref={graphRef}
                    graph={filteredGraph}
                    onSelect={setSelected}
                    selected={selected}
                  />
                </div>
                {selected && (
                  <button className="connections-view-selection" type="button" onClick={moveToSelectedDetails}>
                    Read selected details <span aria-hidden="true">↓</span>
                  </button>
                )}

                <div className="connections-legend">
                  <span>
                    <i className="legend-event" aria-hidden="true" />
                    Historical Event
                  </span>

                  <span>
                    <i className="legend-issue" aria-hidden="true" />
                    Modern Issue
                  </span>

                  <span>
                    <i className="legend-relationship" aria-hidden="true" />
                    Historical Relationship
                  </span>
                </div>

                <details className="connections-accessible-browser">
                  <summary>Browse all topics and relationships as a list (keyboard accessible)</summary>
                  <div className="connections-accessible-content">
                    <label htmlFor="connections-browse-filter">Filter topics and relationships</label>
                    <input
                      id="connections-browse-filter"
                      type="search"
                      value={browseTerm}
                      onChange={(event) => setBrowseTerm(event.target.value)}
                      placeholder="Filter the list by name"
                    />
                    <h3>Historical events and modern issues</h3>
                    <p role="status">{accessibleNodes.length} matching topics</p>
                    {accessibleNodes.length ? (
                      <ul className="connections-accessible-list">
                        {accessibleNodes.map((node) => (
                          <li key={node.id}>
                            <button
                              type="button"
                              aria-pressed={selected?.kind === "node" && selected.id === node.id}
                              onClick={() => selectAccessibleNode(node)}
                            >
                              <strong>{node.title}</strong>
                              <small>{node.type === "event" ? "Historical event" : "Modern issue"}</small>
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : <p>No matching topics in this pathway.</p>}
                    <h3>Historical relationships</h3>
                    <p>{accessibleLinks.length} matching relationships</p>
                    {accessibleLinks.length ? (
                      <ul className="connections-accessible-list">
                        {accessibleLinks.map(({ link, source, target }) => (
                          <li key={link.id}>
                            <button
                              type="button"
                              aria-pressed={selected?.kind === "connection" && selected.id === link.id}
                              onClick={() => selectConnection(link)}
                            >
                              <strong>{source?.title || "Unknown event"} and {target?.title || "Unknown issue"}</strong>
                              <small>{(link.relationship_type || "Historical relationship").replaceAll("_", " ")}</small>
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : <p>No matching relationships in this pathway.</p>}
                    <p>Choose a topic or relationship, then use “Read selected details” to review its description and sources.</p>
                  </div>
                </details>
              </div>

              {/* SIDEBAR */}
              <aside
                ref={selectedDetailsRef}
                tabIndex={-1}
                className="connections-sidebar"
                aria-label="Selected historical information"
              >
                {/* NOTHING SELECTED */}
                {!selected && (
                  <div>
                    <p className="connections-label">EXPLORE THE NETWORK</p>

                    <h2>Select a Connection</h2>

                    <p>
                      Select a historical event or modern issue to highlight its
                      relationships.
                    </p>

                    <p>
                      Select a relationship line to read its explanation and
                      inspect the sources supporting it.
                    </p>
                  </div>
                )}

                {/* NODE SELECTED */}
                {selected?.kind === "node" && (
                  <div>
                    <p className="connections-label">
                      {selected.type === "event"
                        ? "HISTORICAL EVENT"
                        : "MODERN SOCIETAL ISSUE"}
                    </p>

                    <h2>{selected.title}</h2>

                    {selected.year != null && (
                      <p className="connections-selected-year">
                        {selected.year}
                      </p>
                    )}

                    <p>{selected.summary}</p>

                    {/* DIRECT RELATIONSHIPS */}
                    <section className="connections-node-relationships">
                      <h3>
                        Direct Relationships ({selectedNodeConnections.length})
                      </h3>

                      {selectedNodeConnections.length === 0 ? (
                        <p>No visible relationships for this node.</p>
                      ) : (
                        <ul>
                          {selectedNodeConnections.map((link) => {
                            const sourceId = endpointId(link.source);

                            const targetId = endpointId(link.target);

                            const otherId =
                              sourceId === selected.id ? targetId : sourceId;

                            const other = filteredGraph.nodes.find(
                              (node) => node.id === otherId,
                            );

                            const sourceCount = Array.isArray(link.sources)
                              ? link.sources.length
                              : 0;

                            return (
                              <li key={link.id}>
                                <button
                                  type="button"
                                  onClick={() => selectConnection(link)}
                                >
                                  <span>{other?.title || "Related topic"}</span>

                                  <small>
                                    {(
                                      link.relationship_type ||
                                      "historical relationship"
                                    ).replaceAll("_", " ")}
                                    {" · "}
                                    {sourceCount}{" "}
                                    {sourceCount === 1 ? "source" : "sources"}
                                  </small>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </section>

                    <Link
                      to={
                        selected.type === "event"
                          ? `/events/${selected.database_id}`
                          : `/issues/${selected.database_id}`
                      }
                      className="connections-detail-link"
                    >
                      View Full Details →
                    </Link>
                  </div>
                )}

                {/* RELATIONSHIP SELECTED */}
                {selected?.kind === "connection" && (
                  <div>
                    <p className="connections-label">HISTORICAL RELATIONSHIP</p>

                    <h2>Historical Connection</h2>

                    <div className="connections-linked-nodes">
                      <strong>{selected.sourceNode?.title}</strong>

                      <span>↕</span>

                      <strong>{selected.targetNode?.title}</strong>
                    </div>

                    {selected.relationship_type && (
                      <p className="connections-relationship-type">
                        {selected.relationship_type.replaceAll("_", " ")}
                      </p>
                    )}

                    <p>
                      {selected.explanation ||
                        "No explanation is currently available."}
                    </p>

                    <ResearchStatus
                      sources={selected.sources}
                      subject="historical relationship"
                      compact
                    />

                    {/* SOURCES FOR THIS RELATIONSHIP */}
                    <ConnectionEvidence sources={selected.sources} />

                    <div className="connections-related-links">
                      <Link to={`/contribute?about=${selected.id?.startsWith("event-link-") ? "event_connection" : "issue_connection"}&id=${Number(selected.id?.split("-").at(-1))}`}>
                        Suggest research or a correction for this connection →
                      </Link>
                      {[selected.sourceNode, selected.targetNode]
                        .filter(Boolean)
                        .map((node) => (
                          <Link
                            key={node.id}
                            to={
                              node.type === "event"
                                ? `/events/${node.database_id}`
                                : `/issues/${node.database_id}`
                            }
                          >
                            Explore {node.title} →
                          </Link>
                        ))}
                    </div>
                  </div>
                )}

                {/* CLEAR SELECTION */}
                {selected && (
                  <button
                    type="button"
                    className="connections-clear-button"
                    onClick={() => setSelected(null)}
                  >
                    Clear Selection
                  </button>
                )}
              </aside>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
