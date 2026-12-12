const { neon } = require('@neondatabase/serverless');
const sql = neon(process.env.DATABASE_URL);

async function setup() {
  await sql`CREATE TABLE IF NOT EXISTS amazon_events (
    id BIGSERIAL PRIMARY KEY,
    session_id TEXT,
    event_type TEXT NOT NULL,
    path TEXT,
    source TEXT,
    medium TEXT,
    campaign TEXT,
    content TEXT,
    term TEXT,
    fbclid TEXT,
    response_id TEXT,
    device TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE TABLE IF NOT EXISTS amazon_leads (
    id BIGSERIAL PRIMARY KEY,
    response_id TEXT UNIQUE,
    form_id TEXT,
    name TEXT,
    email TEXT,
    phone TEXT,
    status TEXT NOT NULL DEFAULT 'submitted',
    answers JSONB NOT NULL DEFAULT '[]'::jsonb,
    hidden_fields JSONB NOT NULL DEFAULT '{}'::jsonb,
    raw_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    submitted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE INDEX IF NOT EXISTS amazon_events_created_idx ON amazon_events(created_at)`;
  await sql`CREATE INDEX IF NOT EXISTS amazon_leads_created_idx ON amazon_leads(created_at)`;
}

module.exports = { sql, setup };
