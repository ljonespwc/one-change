-- A durable record per change, independent of the in-app celebration.
CREATE TABLE completion_email_preferences (
 user_id TEXT PRIMARY KEY REFERENCES user(id) ON DELETE CASCADE,
 enabled INTEGER NOT NULL DEFAULT 1 CHECK(enabled IN (0,1)),
 unsubscribe_token TEXT NOT NULL UNIQUE DEFAULT (lower(hex(randomblob(32)))),
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE completion_emails (
 comparison_id TEXT PRIMARY KEY REFERENCES comparisons(id),
 user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
 question TEXT NOT NULL,
 opinion_target INTEGER NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','sending','sent','skipped','failed','uncertain')),
 sequence INTEGER,
 template_version TEXT NOT NULL DEFAULT 'founder-v1',
 recipient_email TEXT,
 provider_message_id TEXT,
 attempts INTEGER NOT NULL DEFAULT 0,
 claim_token TEXT,
 claimed_at TEXT,
 next_attempt_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 last_error TEXT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 sent_at TEXT
);
CREATE INDEX completion_emails_queue ON completion_emails(status,next_attempt_at);
CREATE INDEX completion_emails_user ON completion_emails(user_id,created_at);
CREATE UNIQUE INDEX completion_email_sequence ON completion_emails(user_id,sequence)
 WHERE sequence IS NOT NULL AND status IN ('sending','sent','uncertain');
-- Never surprise existing creators with a backlog of historical congratulations.
INSERT INTO completion_emails(comparison_id,user_id,question,opinion_target,status,last_error)
 SELECT c.id,c.owner_id,c.description,c.feed_limit,'skipped','completed_before_email_launch'
 FROM comparisons c WHERE c.owner_id IS NOT NULL AND c.feed_limit <=
 (SELECT COUNT(*) FROM votes WHERE comparison_id=c.id)+COALESCE((SELECT SUM(value) FROM json_each(c.baseline)),0);
-- The qualifying vote and its email record commit together. Editing a vote,
-- later shared-link votes, and later extensions cannot create another record.
CREATE TRIGGER queue_completion_email AFTER INSERT ON votes
BEGIN
 INSERT OR IGNORE INTO completion_emails(comparison_id,user_id,question,opinion_target)
 SELECT c.id,c.owner_id,c.description,c.feed_limit FROM comparisons c
 WHERE c.id=NEW.comparison_id AND c.owner_id IS NOT NULL AND c.status='live' AND c.moderation_status='visible'
 AND c.feed_limit <= (SELECT COUNT(*) FROM votes WHERE comparison_id=c.id)
 + COALESCE((SELECT SUM(value) FROM json_each(c.baseline)),0);
END;
