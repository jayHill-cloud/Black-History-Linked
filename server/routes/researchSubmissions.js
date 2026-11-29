const express = require("express");
const crypto = require("node:crypto");
const pool = require("../db");

const router = express.Router();
router.use((_req, res, next) => {
  // Form submissions and contributor contact details must never be cached.
  res.set("Cache-Control", "no-store");
  next();
});

const TYPES = new Set(["source", "correction", "connection", "other"]);
const SUBJECT_TABLES = {
  event: ["events", "event_id"],
  issue: ["modern_issues", "issue_id"],
  pathway: ["pathways", "pathway_id"],
  event_connection: ["event_connections", "connection_id"],
  issue_connection: ["event_issue_connections", "connection_id"],
};
const STATUSES = new Set(["pending", "investigating", "accepted", "declined"]);

const trimmed = (value) => typeof value === "string" ? value.trim() : "";
const validText = (value, min, max) => value.length >= min && value.length <= max;
const validEmail = (value) => !value || (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254);
const validUrl = (value) => {
  if (!value) return true;
  if (value.length > 2048) return false;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && Boolean(url.hostname);
  } catch {
    return false;
  }
};

// Lightweight best-effort limit, scoped to this server instance.
// For high-traffic production use a shared rate limit and bot protection.
const submissionAttempts = new Map();
function isRateLimited(req) {
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  if (submissionAttempts.size > 10000) {
    for (const [key, value] of submissionAttempts) {
      if (value.until <= now) submissionAttempts.delete(key);
    }
  }
  const key = req.ip || "unknown";
  const record = submissionAttempts.get(key);
  if (!record || record.until <= now) {
    submissionAttempts.set(key, { count: 1, until: now + windowMs });
    return false;
  }
  record.count += 1;
  return record.count > 8;
}

async function subjectExists(type, id) {
  if (type === "general") return true;
  // The identifiers in the query come only from the trusted fixed mapping.
  const [table, primaryKey] = SUBJECT_TABLES[type];
  const result = await pool.query(
    `SELECT 1 FROM ${table} WHERE ${primaryKey} = $1 LIMIT 1`,
    [id],
  );
  return result.rowCount > 0;
}

// POST /api/research-submissions (public)
router.post("/research-submissions", async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "Please submit a valid form." });
  }
  // Honeypot field is not visible to real visitors.
  if (trimmed(body.website)) {
    return res.status(200).json({ message: "Thank you for your contribution." });
  }
  const submissionType = trimmed(body.submission_type);
  const relatedType = trimmed(body.related_type) || "general";
  const relatedId = Number(body.related_id);
  const title = trimmed(body.title);
  const details = trimmed(body.details);
  const sourceUrl = trimmed(body.source_url);
  const name = trimmed(body.contributor_name);
  const email = trimmed(body.contributor_email);
  const expertise = trimmed(body.contributor_expertise);

  if (
    !TYPES.has(submissionType) ||
    (relatedType !== "general" && !Object.hasOwn(SUBJECT_TABLES, relatedType)) ||
    (relatedType !== "general" && (!Number.isSafeInteger(relatedId) || relatedId <= 0)) ||
    (relatedType === "general" && body.related_id != null && body.related_id !== "") ||
    !validText(title, 5, 200) ||
    !validText(details, 20, 5000) ||
    !validText(name, 0, 120) ||
    !validEmail(email) ||
    expertise.length > 400 ||
    !validUrl(sourceUrl) ||
    body.agree_to_review_process !== true
  ) {
    return res.status(400).json({ error: "Check the required fields, lengths, source URL, and consent checkbox." });
  }
  if (isRateLimited(req)) {
    res.set("Retry-After", "3600");
    return res.status(429).json({ error: "Too many submissions. Please try again later." });
  }
  try {
    if (!(await subjectExists(relatedType, relatedId))) {
      return res.status(400).json({ error: "The linked historical entry or relationship could not be found." });
    }
    const result = await pool.query(
      `INSERT INTO research_submissions (
        submission_type, related_type, related_id, title, details, source_url,
        contributor_name, contributor_email, contributor_expertise
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING submission_id`,
      [submissionType, relatedType, relatedType === "general" ? null : relatedId,
        title, details, sourceUrl || null, name || null, email || null, expertise || null],
    );
    return res.status(201).json({
      message: "Your suggestion has been received for editorial review.",
      submission_id: result.rows[0].submission_id,
    });
  } catch (error) {
    console.error("Could not save research submission:", error.message);
    return res.status(500).json({ error: "Could not save the suggestion. Please try again." });
  }
});

// Admin authentication: token is supplied at runtime, never shipped in React.
// Protect the review endpoints even if the dashboard route is publicly guessable.
function requireAdmin(req, res, next) {
  const secret = process.env.BHL_ADMIN_TOKEN || "";
  if (secret.length < 32) {
    return res.status(503).json({ error: "Admin review access has not been configured on the server." });
  }
  const authorization = req.get("authorization") || "";
  const provided = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  const expectedHash = crypto.createHash("sha256").update(secret).digest();
  const providedHash = crypto.createHash("sha256").update(provided).digest();
  if (!provided || !crypto.timingSafeEqual(expectedHash, providedHash)) {
    return res.status(401).json({ error: "Incorrect admin access token." });
  }
  next();
}

// GET /api/admin/research-submissions?status=pending|...|all
router.get("/admin/research-submissions", requireAdmin, async (req, res) => {
  const status = typeof req.query.status === "string" ? req.query.status : "pending";
  if (status !== "all" && !STATUSES.has(status)) {
    return res.status(400).json({ error: "Unknown submission status." });
  }
  try {
    const result = await pool.query(
      `SELECT submission_id, submission_type, related_type, related_id, title,
              details, source_url, contributor_name, contributor_email, contributor_expertise,
              status, review_notes, submitted_at, updated_at, reviewed_at
       FROM research_submissions
       WHERE ($1::text = 'all' OR status = $1)
       ORDER BY submitted_at DESC, submission_id DESC
       LIMIT 100`,
      [status],
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Could not list research submissions:", error.message);
    res.status(500).json({ error: "Could not load submissions." });
  }
});

// PATCH /api/admin/research-submissions/:id
// Decisions do NOT change published events, sources, pathways or relationships.
router.patch("/admin/research-submissions/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const status = trimmed(req.body?.status);
  const notes = trimmed(req.body?.review_notes);
  if (!Number.isSafeInteger(id) || id <= 0 || !STATUSES.has(status) || notes.length > 3000) {
    return res.status(400).json({ error: "Enter a valid decision and notes (up to 3,000 characters)." });
  }
  try {
    const result = await pool.query(
      `UPDATE research_submissions
       SET status = $2, review_notes = $3, updated_at = NOW(),
           reviewed_at = CASE WHEN $2 IN ('accepted','declined') THEN NOW() ELSE NULL END
       WHERE submission_id = $1
       RETURNING submission_id, status, review_notes, reviewed_at`,
      [id, status, notes || null],
    );
    if (!result.rowCount) return res.status(404).json({ error: "Submission not found." });
    return res.json({ message: "Editorial decision saved.", submission: result.rows[0] });
  } catch (error) {
    console.error("Could not update research submission:", error.message);
    return res.status(500).json({ error: "Could not save the decision." });
  }
});

module.exports = router;
