-- Reports remain visible until the administrator explicitly removes a change.
ALTER TABLE comparisons ADD COLUMN moderation_status TEXT NOT NULL DEFAULT 'visible' CHECK(moderation_status IN ('visible','removed'));
ALTER TABLE comparisons ADD COLUMN review_version INTEGER NOT NULL DEFAULT 0;
ALTER TABLE reports ADD COLUMN resolution TEXT NOT NULL DEFAULT 'open' CHECK(resolution IN ('open','dismissed','removed'));
ALTER TABLE reports ADD COLUMN reviewed_at TEXT;
ALTER TABLE reports ADD COLUMN reviewed_by TEXT REFERENCES user(id);
CREATE INDEX reports_review_queue ON reports(resolution,comparison_id,created_at);
CREATE TABLE report_actions (
  id TEXT PRIMARY KEY,
  comparison_id TEXT NOT NULL REFERENCES comparisons(id),
  admin_id TEXT NOT NULL REFERENCES user(id),
  action TEXT NOT NULL CHECK(action IN ('dismiss','remove','restore')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX report_actions_comparison ON report_actions(comparison_id,created_at);

-- Protect concurrent requests that fetched a change just before its removal.
CREATE TRIGGER removed_vote_insert BEFORE INSERT ON votes
WHEN EXISTS(SELECT 1 FROM comparisons WHERE id=NEW.comparison_id AND moderation_status='removed')
BEGIN SELECT RAISE(ABORT,'ineligible_vote'); END;
CREATE TRIGGER removed_vote_update BEFORE UPDATE ON votes
WHEN EXISTS(SELECT 1 FROM comparisons WHERE id=NEW.comparison_id AND moderation_status='removed')
BEGIN SELECT RAISE(ABORT,'ineligible_vote'); END;
CREATE TRIGGER removed_extension_guard BEFORE UPDATE OF feed_limit ON comparisons
WHEN NEW.feed_limit<>OLD.feed_limit AND OLD.moderation_status='removed'
BEGIN SELECT RAISE(ABORT,'extension_unavailable'); END;
