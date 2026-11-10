// Place at: server/routes/issues.js
// Works with existing server/db.js PostgreSQL pool.
const express = require("express");
const pool = require("../db");
const router = express.Router();

// GET /api/issues -- published modern societal issues, suitable for cards/search.
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT i.issue_id, i.title, i.slug, i.summary,
             COALESCE((
               SELECT json_agg(json_build_object(
                 'pathway_id', p.pathway_id, 'title', p.title, 'slug', p.slug
               ) ORDER BY p.title)
               FROM pathway_issues pi
               JOIN pathways p ON p.pathway_id = pi.pathway_id
               WHERE pi.issue_id = i.issue_id
             ), '[]'::json) AS pathways,
             (
               SELECT COUNT(*)::int
               FROM event_issue_connections c
               JOIN events e ON e.event_id = c.event_id
               WHERE c.issue_id = i.issue_id AND e.status = 'published'
             ) AS connection_count
      FROM modern_issues i
      WHERE i.status = 'published'
      ORDER BY i.title ASC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error("Could not load modern issues:", err);
    res.status(500).json({ error: "Could not load modern issues" });
  }
});

// GET /api/issues/:id -- one published issue, sources, pathways and supported links.
// id is the numeric issue_id. Example: /api/issues/1
router.get("/:id", async (req, res) => {
  const idText = req.params.id;
  const issueId = Number(idText);
  if (!/^\d+$/.test(idText) || !Number.isSafeInteger(issueId) || issueId < 1) {
    return res
      .status(400)
      .json({ error: "Issue ID must be a positive integer" });
  }

  try {
    const issueResult = await pool.query(
      `
      SELECT issue_id, title, slug, summary, description, created_at, updated_at
      FROM modern_issues WHERE issue_id = $1 AND status = 'published'
    `,
      [issueId],
    );

    if (issueResult.rowCount === 0) {
      return res.status(404).json({ error: "Issue not found" });
    }

    const [pathwaysResult, sourcesResult, connectionsResult] =
      await Promise.all([
        pool.query(
          `
        SELECT p.pathway_id, p.title, p.slug, p.description
        FROM pathway_issues pi JOIN pathways p ON p.pathway_id = pi.pathway_id
        WHERE pi.issue_id = $1 ORDER BY p.title ASC
      `,
          [issueId],
        ),
        pool.query(
          `
        SELECT s.source_id, s.title, s.author, s.publisher,
               s.publication_year, s.source_type, s.url, isrc.citation_note
        FROM issue_sources isrc JOIN sources s ON s.source_id = isrc.source_id
        WHERE isrc.issue_id = $1 ORDER BY s.title ASC
      `,
          [issueId],
        ),
        pool.query(
          `
        SELECT c.connection_id, c.relationship_type, c.explanation,
               e.event_id, e.title AS event_title, e.slug AS event_slug,
               e.start_year, e.end_year,
               COALESCE((
                 SELECT json_agg(json_build_object(
                   'source_id', s.source_id, 'title', s.title, 'author', s.author,
                   'publisher', s.publisher, 'url', s.url,
                   'citation_note', cs.citation_note
                 ) ORDER BY s.title)
                 FROM event_issue_connection_sources cs
                 JOIN sources s ON s.source_id = cs.source_id
                 WHERE cs.connection_id = c.connection_id
               ), '[]'::json) AS sources
        FROM event_issue_connections c
        JOIN events e ON e.event_id = c.event_id
        WHERE c.issue_id = $1 AND e.status = 'published'
        ORDER BY e.start_year ASC, e.title ASC
      `,
          [issueId],
        ),
      ]);

    res.json({
      ...issueResult.rows[0],
      pathways: pathwaysResult.rows,
      sources: sourcesResult.rows,
      connected_events: connectionsResult.rows,
    });
  } catch (err) {
    console.error("Could not load modern issue:", err);
    res.status(500).json({ error: "Could not load modern issue" });
  }
});

module.exports = router;
