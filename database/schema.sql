-- Black History Linked: initial PostgreSQL schema
-- Run in pgAdmin Query Tool while connected to black_history_linked.
-- No historical records are inserted by this script.

BEGIN;

CREATE TABLE IF NOT EXISTS events (
    event_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title VARCHAR(250) NOT NULL,
    slug VARCHAR(260) NOT NULL UNIQUE,
    summary TEXT,
    description TEXT,
    start_year INTEGER NOT NULL,
    end_year INTEGER,
    exact_start_date DATE,
    exact_end_date DATE,
    location_name VARCHAR(255),
    latitude NUMERIC(9, 6),
    longitude NUMERIC(9, 6),
    status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (end_year IS NULL OR end_year >= start_year),
    CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
    CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180)
);

CREATE TABLE IF NOT EXISTS sources (
    source_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title VARCHAR(350) NOT NULL,
    author VARCHAR(255),
    publisher VARCHAR(255),
    publication_year INTEGER,
    source_type VARCHAR(80),
    url TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pathways (
    pathway_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(220) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- One event can cite many sources; one source can support many events.
CREATE TABLE IF NOT EXISTS event_sources (
    event_id INTEGER NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    source_id INTEGER NOT NULL REFERENCES sources(source_id) ON DELETE CASCADE,
    citation_note TEXT,
    PRIMARY KEY (event_id, source_id)
);

-- An event can appear in more than one pathway.
CREATE TABLE IF NOT EXISTS pathway_events (
    pathway_id INTEGER NOT NULL REFERENCES pathways(pathway_id) ON DELETE CASCADE,
    event_id INTEGER NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    display_order INTEGER,
    PRIMARY KEY (pathway_id, event_id)
);

-- Directed connections, each with an explanation of the relationship.
CREATE TABLE IF NOT EXISTS event_connections (
    connection_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    from_event_id INTEGER NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    to_event_id INTEGER NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    relationship_type VARCHAR(100) NOT NULL,
    explanation TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (from_event_id <> to_event_id),
    UNIQUE (from_event_id, to_event_id, relationship_type)
);

-- Evidence specifically supporting a historical connection.
CREATE TABLE IF NOT EXISTS connection_sources (
    connection_id INTEGER NOT NULL REFERENCES event_connections(connection_id) ON DELETE CASCADE,
    source_id INTEGER NOT NULL REFERENCES sources(source_id) ON DELETE CASCADE,
    citation_note TEXT,
    PRIMARY KEY (connection_id, source_id)
);

CREATE INDEX IF NOT EXISTS idx_events_timeline ON events(start_year);
CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_event_sources_source ON event_sources(source_id);
CREATE INDEX IF NOT EXISTS idx_pathway_events_event ON pathway_events(event_id);
CREATE INDEX IF NOT EXISTS idx_connections_target ON event_connections(to_event_id);
CREATE INDEX IF NOT EXISTS idx_connection_sources_source ON connection_sources(source_id);

COMMIT;
