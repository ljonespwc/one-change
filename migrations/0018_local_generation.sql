-- Real-image draft schema. Feature activation is explicitly local-only.
CREATE TABLE generation_drafts (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES user(id),
 state TEXT NOT NULL DEFAULT '{}', original_key TEXT, reference_key TEXT, edited_key TEXT,
 package_id TEXT REFERENCES test_ai_packages(id), published_id TEXT REFERENCES comparisons(id),
 created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX generation_draft_owner ON generation_drafts(user_id,updated_at);
ALTER TABLE test_purchases ADD COLUMN draft_id TEXT REFERENCES generation_drafts(id);
CREATE TABLE generation_jobs (
 id TEXT PRIMARY KEY, draft_id TEXT NOT NULL REFERENCES generation_drafts(id),
 output_id TEXT NOT NULL REFERENCES test_ai_outputs(id), kind TEXT NOT NULL CHECK(kind IN ('normal','repair')),
 prompt TEXT NOT NULL, parent_key TEXT,
 status TEXT NOT NULL CHECK(status IN ('queued','running','completed','failed')),
 result_key TEXT, error TEXT, provider_request_id TEXT, usage TEXT,
 cost_micros INTEGER NOT NULL DEFAULT 2000000 CHECK(cost_micros>=0),
 created_at TEXT NOT NULL DEFAULT (datetime('now')), started_at TEXT, finished_at TEXT
);
CREATE UNIQUE INDEX generation_normal_output ON generation_jobs(output_id) WHERE kind='normal';
CREATE UNIQUE INDEX generation_repair_output ON generation_jobs(output_id) WHERE kind='repair' AND status<>'failed';
CREATE INDEX generation_job_draft ON generation_jobs(draft_id,created_at);
CREATE TABLE generation_reviews (
 output_id TEXT PRIMARY KEY REFERENCES test_ai_outputs(id),
 user_id TEXT NOT NULL REFERENCES user(id), reason TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'requested' CHECK(status IN ('requested','resolved')),
 created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
