ALTER TABLE comparisons ADD COLUMN owner_id TEXT REFERENCES user(id);
ALTER TABLE comparisons ADD COLUMN status TEXT NOT NULL DEFAULT 'live' CHECK(status IN ('live','retired'));
ALTER TABLE comparisons ADD COLUMN created_at TEXT NOT NULL DEFAULT '';
ALTER TABLE comparisons ADD COLUMN framing TEXT;
ALTER TABLE comparisons ADD COLUMN original_key TEXT;
ALTER TABLE comparisons ADD COLUMN edited_key TEXT;
UPDATE comparisons SET created_at=CURRENT_TIMESTAMP WHERE created_at='';
CREATE UNIQUE INDEX one_live_comparison ON comparisons(owner_id) WHERE owner_id IS NOT NULL AND status='live';
CREATE INDEX comparisons_owner_date ON comparisons(owner_id,created_at);
CREATE TRIGGER comparison_publication_limit BEFORE INSERT ON comparisons
WHEN NEW.owner_id IS NOT NULL
BEGIN
  SELECT CASE WHEN (SELECT COUNT(*) FROM comparisons WHERE owner_id=NEW.owner_id AND created_at>=datetime('now','start of month'))>=4 THEN RAISE(ABORT,'monthly_limit') END;
  SELECT CASE WHEN (SELECT COUNT(*) FROM comparisons WHERE owner_id=NEW.owner_id AND created_at>=datetime('now','-24 hours'))>=3 THEN RAISE(ABORT,'daily_limit') END;
END;
CREATE TRIGGER eligible_vote_insert BEFORE INSERT ON votes
WHEN EXISTS(SELECT 1 FROM comparisons WHERE id=NEW.comparison_id AND (status<>'live' OR owner_id=NEW.user_id))
BEGIN SELECT RAISE(ABORT,'ineligible_vote'); END;
CREATE TRIGGER eligible_vote_update BEFORE UPDATE ON votes
WHEN EXISTS(SELECT 1 FROM comparisons WHERE id=NEW.comparison_id AND (status<>'live' OR owner_id=NEW.user_id))
BEGIN SELECT RAISE(ABORT,'ineligible_vote'); END;
