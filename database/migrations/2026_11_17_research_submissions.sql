-- Black History Linked — Phase 2: moderated research contributions.
-- Run once against EACH environment's existing PostgreSQL database.
-- Safe to rerun: no existing historical tables or records are replaced.
-- Accepted submissions are NOT automatically published to the historical archive.

BEGIN;

CREATE TABLE IF NOT EXISTS research_submissions (
  submission_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  submission_type TEXT NOT NULL
    CHECK (submission_type IN ('source', 'correction', 'connection', 'other')),
  related_type TEXT NOT NULL DEFAULT 'general'
    CHECK (related_type IN ('general', 'event', 'issue', 'pathway',
                           'event_connection', 'issue_connection')),
  related_id BIGINT,
  title VARCHAR(200) NOT NULL,
  details TEXT NOT NULL,
  source_url VARCHAR(2048),
  contributor_name VARCHAR(120),
  contributor_email VARCHAR(254),
  contributor_expertise VARCHAR(400),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'investigating', 'accepted', 'declined')),
  -- Editorial notes are only returned by authenticated admin endpoints.
  review_notes TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  CONSTRAINT research_submissions_subject_consistency CHECK (
    (related_type = 'general' AND related_id IS NULL) OR
    (related_type <> 'general' AND related_id IS NOT NULL AND related_id > 0)
  ),
  CONSTRAINT research_submissions_title_length CHECK
    (char_length(btrim(title)) BETWEEN 5 AND 200),
  CONSTRAINT research_submissions_details_length CHECK
    (char_length(btrim(details)) BETWEEN 20 AND 5000)
);

-- Also covers reruns against an early copy of this migration.
ALTER TABLE research_submissions
  ADD COLUMN IF NOT EXISTS contributor_expertise VARCHAR(400);

CREATE INDEX IF NOT EXISTS idx_research_submissions_status_date
  ON research_submissions (status, submitted_at DESC);

COMMIT;
