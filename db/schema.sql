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

-- Failed admin logins, for the per-IP lockout. Old rows are pruned on each failure.
CREATE TABLE IF NOT EXISTS login_failures (
  ip         text NOT NULL,
  at         timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS login_failures_ip_at_idx ON login_failures (ip, at);

-- Added later: extra research fields. ADD COLUMN IF NOT EXISTS upgrades existing databases in place.
ALTER TABLE startups ADD COLUMN IF NOT EXISTS why_now    text;
ALTER TABLE startups ADD COLUMN IF NOT EXISTS successors text[] NOT NULL DEFAULT '{}';
ALTER TABLE startups ADD COLUMN IF NOT EXISTS founders   text[] NOT NULL DEFAULT '{}';
ALTER TABLE startups ADD COLUMN IF NOT EXISTS investors  text[] NOT NULL DEFAULT '{}';
ALTER TABLE startups ADD COLUMN IF NOT EXISTS verified   boolean NOT NULL DEFAULT false;
