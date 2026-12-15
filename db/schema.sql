CREATE TABLE IF NOT EXISTS startups (
  id              serial PRIMARY KEY,
  slug            text UNIQUE NOT NULL,
  name            text NOT NULL,
  founded_year    int,
  shutdown_year   int,
  country         text,
  industry        text NOT NULL,
  funding_usd     bigint,
  what_it_did     text NOT NULL,
  why_it_failed   text NOT NULL,
  reasons         text[] NOT NULL DEFAULT '{}',
  opportunity     text NOT NULL,
  sources         text[] NOT NULL DEFAULT '{}',
  status          text NOT NULL DEFAULT 'pending' CHECK (status IN ('approved','pending','rejected')),
  submitter_email text,
  created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS startups_status_idx ON startups (status);
