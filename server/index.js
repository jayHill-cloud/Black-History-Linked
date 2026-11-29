const express = require("express");
const pool = require("./db");
const path = require("path");

const app = express();
// Render normally places this app behind one trusted reverse proxy.
// Needed for the best-effort per-IP submission limit; revisit if hosting changes.
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);
app.use(express.json({ limit: "16kb" }));
const issuesRouter = require("./routes/issues");
const graphRouter = require("./routes/graph");
const researchSubmissionsRouter = require("./routes/researchSubmissions");

// This tests both the database connection and the events table.
app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT COUNT(*)::int AS event_count FROM events",
    );
    res.json({
      status: "ok",
      database: "connected",
      eventCount: result.rows[0].event_count,
    });
  } catch (error) {
    console.error("Database health check failed:", error.message);
    res.status(500).json({ status: "error", database: "unavailable" });
  }
});

// Future timeline data: only published events are visible to visitors.
app.get("/api/events", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT event_id, title, slug, summary, start_year, end_year,
             exact_start_date, location_name, latitude, longitude
      FROM events
      WHERE status = 'published'
      ORDER BY start_year ASC, title ASC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error("Could not load events:", error.message);
    res.status(500).json({ error: "Could not load events" });
  }
});

/*
  GET /api/events/:id

  Retrieves one published historical event,
  its pathways, historical sources, and
  connections to other published events.
*/

app.get("/api/events/:id", async (req, res) => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isSafeInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        error: "Invalid event ID",
      });
    }

    // 1. Retrieve the historical event
    const eventResult = await pool.query(
      `
      SELECT *
      FROM events
      WHERE event_id = $1
        AND status = 'published'
      `,
      [eventId],
    );

    if (eventResult.rows.length === 0) {
      return res.status(404).json({
        error: "Historical event not found",
      });
    }

    // 2. Retrieve the event's historical pathways
    const pathwaysResult = await pool.query(
      `
      SELECT p.pathway_id, p.title, p.slug, p.description
      FROM pathways p
      JOIN pathway_events pe
        ON pe.pathway_id = p.pathway_id
      WHERE pe.event_id = $1
      ORDER BY p.title
      `,
      [eventId],
    );

    // 3. Retrieve verified sources associated with the event
    const sourcesResult = await pool.query(
      `
      SELECT s.source_id, s.title, s.author,
             s.publisher, s.publication_year,
             s.source_type, s.url, es.citation_note
      FROM sources s
      JOIN event_sources es
        ON es.source_id = s.source_id
      WHERE es.event_id = $1
      ORDER BY s.title
      `,
      [eventId],
    );

    // 4. Retrieve connections to other published events
    const connectionsResult = await pool.query(
      `
      SELECT
        ec.connection_id,
        ec.from_event_id,
        ec.to_event_id,
        ec.relationship_type,
        ec.explanation,
        COALESCE((
          SELECT json_agg(json_build_object(
            'source_id', s.source_id,
            'title', s.title,
            'author', s.author,
            'publisher', s.publisher,
            'publication_year', s.publication_year,
            'source_type', s.source_type,
            'url', s.url,
            'citation_note', cs.citation_note
          ) ORDER BY s.title)
          FROM connection_sources cs
          JOIN sources s ON s.source_id = cs.source_id
          WHERE cs.connection_id = ec.connection_id
        ), '[]'::json) AS sources,
        e.event_id AS related_event_id,
        e.title AS related_event_title,
        e.start_year AS related_event_year
      FROM event_connections ec
      JOIN events e
        ON e.event_id = CASE
          WHEN ec.from_event_id = $1
            THEN ec.to_event_id
          ELSE ec.from_event_id
        END
      WHERE (
        ec.from_event_id = $1
        OR ec.to_event_id = $1
      )
      AND e.status = 'published'
      ORDER BY e.start_year ASC NULLS LAST, e.title
      `,
      [eventId],
    );

    // 5. Combine everything into one response
    res.json({
      ...eventResult.rows[0],
      pathways: pathwaysResult.rows,
      sources: sourcesResult.rows,
      connections: connectionsResult.rows,
    });
  } catch (error) {
    console.error("Could not load event details:", error);

    res.status(500).json({
      error: "Could not load event details",
    });
  }
});

app.get("/api/pathways", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT pathway_id, title, slug, description
      FROM pathways ORDER BY title ASC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error("Could not load pathways:", error.message);
    res.status(500).json({ error: "Could not load pathways" });
  }
});

app.get("/api/sources", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT source_id, title, author, publisher, publication_year, source_type, url
      FROM sources ORDER BY title ASC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error("Could not load sources:", error.message);
    res.status(500).json({ error: "Could not load sources" });
  }
});

app.use("/api/issues", issuesRouter);
app.use("/api/graph", graphRouter);
app.use("/api", researchSubmissionsRouter);

// ==========================================
// SERVE THE REACT WEBSITE IN PRODUCTION
// ==========================================

if (process.env.NODE_ENV === "production") {
  // Vite creates the dist folder at the project root.
  const clientPath = path.resolve(__dirname, "../dist");

  // Serve the production JavaScript, CSS, images,
  // favicon, and other static files.
  app.use(express.static(clientPath));

  // React Router fallback.
  // Allows refreshing /timeline, /connections,
  // /events/1, /issues/1, and other frontend pages.
  app.get(/.*/, (req, res) => {
    // Unknown API endpoints should return JSON 404,
    // not the React homepage.
    if (req.path === "/api" || req.path.startsWith("/api/")) {
      return res.status(404).json({
        error: "API endpoint not found",
      });
    }

    // Missing static assets should return 404.
    if (path.extname(req.path)) {
      return res.sendStatus(404);
    }

    return res.sendFile(path.join(clientPath, "index.html"));
  });
}

// ==========================================
// START THE EXPRESS SERVER
// ==========================================

const port = Number(process.env.PORT || 3001);

app.listen(port, "0.0.0.0", () => {
  console.log(`Black History Linked server running on port ${port}`);
});
