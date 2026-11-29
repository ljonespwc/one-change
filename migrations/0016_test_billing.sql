-- Sandbox purchases only. Spending rules and live billing are separate work.
CREATE TABLE test_purchases (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES user(id),
  package TEXT NOT NULL CHECK(package IN ('ai', 'posting')),
  session_id TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'paid', 'failed', 'expired')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  paid_at TEXT
);
CREATE INDEX test_purchases_user ON test_purchases(user_id, created_at);
