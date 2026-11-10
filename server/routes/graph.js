/*const express = require("express");
const pool = require("../db");

const router = express.Router();

// GET /api/graph
// Returns published nodes and documented connections.

router.get("/", async (req, res) => {
  try {
    const [eventsResult, issuesResult, eventLinksResult, issueLinksResult] =
      await Promise.all([
        // 1. Published historical events
        pool.query(`
        SELECT
    e.event_id,
    e.title,
    e.slug,
    e.summary,
    e.start_year,

    COALESCE((
      SELECT json_agg(
        json_build_object(
          'pathway_id', p.pathway_id,
          'title', p.title,
          'slug', p.slug
        )
        ORDER BY p.title
      )
      FROM pathway_events pe
      JOIN pathways p
        ON p.pathway_id = pe.pathway_id
      WHERE pe.event_id = e.event_id
    ), '[]'::json) AS pathways

  FROM events e
  WHERE e.status = 'published'
  ORDER BY e.start_year, e.title
      `),

        // 2. Published modern societal issues
        pool.query(`
        SELECT
    i.issue_id,
    i.title,
    i.slug,
    i.summary,

    COALESCE((
      SELECT json_agg(
        json_build_object(
          'pathway_id', p.pathway_id,
          'title', p.title,
          'slug', p.slug
        )
        ORDER BY p.title
      )
      FROM pathway_issues pi
      JOIN pathways p
        ON p.pathway_id = pi.pathway_id
      WHERE pi.issue_id = i.issue_id
    ), '[]'::json) AS pathways

  FROM modern_issues i
  WHERE i.status = 'published'
  ORDER BY i.title
      `),

        // 3. Connections between historical events
        pool.query(`
        SELECT
          c.connection_id,
          c.from_event_id,
          c.to_event_id,
          c.relationship_type,
          c.explanation
        FROM event_connections c
        JOIN events e1
          ON e1.event_id = c.from_event_id
        JOIN events e2
          ON e2.event_id = c.to_event_id
        WHERE e1.status = 'published'
          AND e2.status = 'published'
      `),

        // 4. Connections between events and modern issues
        pool.query(`
        SELECT
          c.connection_id,
          c.event_id,
          c.issue_id,
          c.relationship_type,
          c.explanation
        FROM event_issue_connections c
        JOIN events e
          ON e.event_id = c.event_id
        JOIN modern_issues i
          ON i.issue_id = c.issue_id
        WHERE e.status = 'published'
          AND i.status = 'published'
      `),
      ]);

    // Build historical event nodes.
    const eventNodes = eventsResult.rows.map((event) => ({
      id: `event-${event.event_id}`,
      database_id: event.event_id,
      type: "event",
      title: event.title,
      slug: event.slug,
      summary: event.summary,
      year: event.start_year,
      pathways: event.pathways,
    }));

    // Build modern issue nodes.
    const issueNodes = issuesResult.rows.map((issue) => ({
      id: `issue-${issue.issue_id}`,
      database_id: issue.issue_id,
      type: "issue",
      title: issue.title,
      slug: issue.slug,
      summary: issue.summary,
      pathways: issue.pathways,
    }));

    // Build connections between historical events.
    const eventLinks = eventLinksResult.rows.map((link) => ({
      id: `event-link-${link.connection_id}`,
      source: `event-${link.from_event_id}`,
      target: `event-${link.to_event_id}`,
      type: "event-event",
      relationship_type: link.relationship_type,
      explanation: link.explanation,
    }));

    // Build historical event to modern issue connections.
    const issueLinks = issueLinksResult.rows.map((link) => ({
      id: `issue-link-${link.connection_id}`,
      source: `event-${link.event_id}`,
      target: `issue-${link.issue_id}`,
      type: "event-issue",
      relationship_type: link.relationship_type,
      explanation: link.explanation,
    }));

    const nodes = [...eventNodes, ...issueNodes];
    const links = [...eventLinks, ...issueLinks];

    res.json({
      nodes,
      links,
      counts: {
        events: eventNodes.length,
        issues: issueNodes.length,
        connections: links.length,
      },
    });
  } catch (error) {
    console.error("Could not load graph:", error);

    res.status(500).json({
      error: "Could not load connections graph",
    });
  }
});

module.exports = router;
*/

const express = require("express");
const pool = require("../db");

const router = express.Router();

// GET /api/graph
// Returns published nodes, relationships, pathways,
// and sources supporting individual relationships.

router.get("/", async (req, res) => {
  try {
    const [eventsResult, issuesResult, eventLinksResult, issueLinksResult] =
      await Promise.all([
        // 1. Historical event nodes and their pathways
        pool.query(`
        SELECT
          e.event_id,
          e.title,
          e.slug,
          e.summary,
          e.start_year,

          COALESCE((
            SELECT json_agg(
              json_build_object(
                'pathway_id', p.pathway_id,
                'title', p.title,
                'slug', p.slug
              )
              ORDER BY p.title
            )
            FROM pathway_events pe
            JOIN pathways p
              ON p.pathway_id = pe.pathway_id
            WHERE pe.event_id = e.event_id
          ), '[]'::json) AS pathways

        FROM events e
        WHERE e.status = 'published'
        ORDER BY e.start_year, e.title
      `),

        // 2. Modern issue nodes and their pathways
        pool.query(`
        SELECT
          i.issue_id,
          i.title,
          i.slug,
          i.summary,

          COALESCE((
            SELECT json_agg(
              json_build_object(
                'pathway_id', p.pathway_id,
                'title', p.title,
                'slug', p.slug
              )
              ORDER BY p.title
            )
            FROM pathway_issues pi
            JOIN pathways p
              ON p.pathway_id = pi.pathway_id
            WHERE pi.issue_id = i.issue_id
          ), '[]'::json) AS pathways

        FROM modern_issues i
        WHERE i.status = 'published'
        ORDER BY i.title
      `),

        // 3. Connections between historical events
        // Includes sources specifically linked to each connection.
        pool.query(`
        SELECT
          c.connection_id,
          c.from_event_id,
          c.to_event_id,
          c.relationship_type,
          c.explanation,

          COALESCE((
            SELECT json_agg(
              json_build_object(
                'source_id', s.source_id,
                'title', s.title,
                'author', s.author,
                'publisher', s.publisher,
                'publication_year', s.publication_year,
                'source_type', s.source_type,
                'url', s.url
              )
              ORDER BY s.title
            )
            FROM connection_sources cs
            JOIN sources s
              ON s.source_id = cs.source_id
            WHERE cs.connection_id = c.connection_id
          ), '[]'::json) AS sources

        FROM event_connections c

        JOIN events e1
          ON e1.event_id = c.from_event_id

        JOIN events e2
          ON e2.event_id = c.to_event_id

        WHERE e1.status = 'published'
          AND e2.status = 'published'
      `),

        // 4. Connections between events and modern issues
        // Includes relationship-specific citation notes.
        pool.query(`
        SELECT
          c.connection_id,
          c.event_id,
          c.issue_id,
          c.relationship_type,
          c.explanation,

          COALESCE((
            SELECT json_agg(
              json_build_object(
                'source_id', s.source_id,
                'title', s.title,
                'author', s.author,
                'publisher', s.publisher,
                'publication_year', s.publication_year,
                'source_type', s.source_type,
                'url', s.url,
                'citation_note', cs.citation_note
              )
              ORDER BY s.title
            )
            FROM event_issue_connection_sources cs
            JOIN sources s
              ON s.source_id = cs.source_id
            WHERE cs.connection_id = c.connection_id
          ), '[]'::json) AS sources

        FROM event_issue_connections c

        JOIN events e
          ON e.event_id = c.event_id

        JOIN modern_issues i
          ON i.issue_id = c.issue_id

        WHERE e.status = 'published'
          AND i.status = 'published'
      `),
      ]);

    // Convert historical events into graph nodes
    const eventNodes = eventsResult.rows.map((event) => ({
      id: `event-${event.event_id}`,
      database_id: event.event_id,
      type: "event",
      title: event.title,
      slug: event.slug,
      summary: event.summary,
      year: event.start_year,
      pathways: event.pathways,
    }));

    // Convert modern issues into graph nodes
    const issueNodes = issuesResult.rows.map((issue) => ({
      id: `issue-${issue.issue_id}`,
      database_id: issue.issue_id,
      type: "issue",
      title: issue.title,
      slug: issue.slug,
      summary: issue.summary,
      pathways: issue.pathways,
    }));

    // Convert event-to-event relationships into links
    const eventLinks = eventLinksResult.rows.map((link) => ({
      id: `event-link-${link.connection_id}`,
      source: `event-${link.from_event_id}`,
      target: `event-${link.to_event_id}`,
      type: "event-event",
      relationship_type: link.relationship_type,
      explanation: link.explanation,
      sources: link.sources,
    }));

    // Convert event-to-issue relationships into links
    const issueLinks = issueLinksResult.rows.map((link) => ({
      id: `issue-link-${link.connection_id}`,
      source: `event-${link.event_id}`,
      target: `issue-${link.issue_id}`,
      type: "event-issue",
      relationship_type: link.relationship_type,
      explanation: link.explanation,
      sources: link.sources,
    }));

    const nodes = [...eventNodes, ...issueNodes];
    const links = [...eventLinks, ...issueLinks];

    res.json({
      nodes,
      links,
      counts: {
        events: eventNodes.length,
        issues: issueNodes.length,
        connections: links.length,
      },
    });
  } catch (error) {
    console.error("Could not load connections graph:", error);

    res.status(500).json({
      error: "Could not load connections graph",
    });
  }
});

module.exports = router;
