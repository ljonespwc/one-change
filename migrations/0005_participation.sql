ALTER TABLE comparisons ADD COLUMN feed_limit INTEGER NOT NULL DEFAULT 100 CHECK(feed_limit BETWEEN 100 AND 200 AND feed_limit % 10=0);

-- Votes remain the source of truth. Neutral counts; edits do not add rows.
CREATE VIEW qualifying_votes AS
SELECT v.user_id,v.comparison_id FROM votes v
JOIN user u ON u.id=v.user_id AND u.emailVerified=1
JOIN profiles p ON p.user_id=v.user_id
JOIN comparisons c ON c.id=v.comparison_id
WHERE c.owner_id IS NULL OR c.owner_id<>v.user_id;

CREATE TABLE participation (
  user_id TEXT PRIMARY KEY REFERENCES user(id) ON DELETE CASCADE,
  unlocked_at TEXT,
  spent_votes INTEGER NOT NULL DEFAULT 0 CHECK(spent_votes>=0 AND spent_votes%10=0)
);
-- Preserve existing creators' access; backfill genuine earlier participation.
INSERT INTO participation(user_id,unlocked_at)
SELECT u.id,CASE WHEN EXISTS(SELECT 1 FROM comparisons c WHERE c.owner_id=u.id)
  OR (SELECT COUNT(*) FROM qualifying_votes v WHERE v.user_id=u.id)>=10
  THEN CURRENT_TIMESTAMP ELSE NULL END FROM user u;

CREATE TRIGGER participation_vote AFTER INSERT ON votes
BEGIN
  INSERT OR IGNORE INTO participation(user_id) VALUES(NEW.user_id);
  UPDATE participation SET unlocked_at=COALESCE(unlocked_at,CURRENT_TIMESTAMP)
  WHERE user_id=NEW.user_id AND (SELECT COUNT(*) FROM qualifying_votes WHERE user_id=NEW.user_id)>=10;
END;
CREATE TRIGGER publication_unlock BEFORE INSERT ON comparisons
WHEN NEW.owner_id IS NOT NULL
BEGIN
  SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM participation WHERE user_id=NEW.owner_id AND unlocked_at IS NOT NULL)
  THEN RAISE(ABORT,'creation_locked') END;
END;
CREATE TRIGGER extension_guard BEFORE UPDATE OF feed_limit ON comparisons
WHEN NEW.feed_limit<>OLD.feed_limit
BEGIN
  SELECT CASE WHEN NEW.owner_id IS NULL OR OLD.status<>'live' OR NEW.feed_limit<>OLD.feed_limit+10
    OR (SELECT COUNT(*) FROM qualifying_votes WHERE user_id=NEW.owner_id)-COALESCE((SELECT spent_votes FROM participation WHERE user_id=NEW.owner_id),0)<10
  THEN RAISE(ABORT,'extension_unavailable') END;
END;
CREATE TRIGGER extension_spend AFTER UPDATE OF feed_limit ON comparisons
WHEN NEW.feed_limit<>OLD.feed_limit
BEGIN
  UPDATE participation SET spent_votes=spent_votes+10 WHERE user_id=NEW.owner_id;
END;
CREATE TRIGGER first_look_extension AFTER INSERT ON comparisons
WHEN NEW.owner_id IS NOT NULL
  AND (SELECT COUNT(*) FROM comparisons WHERE owner_id=NEW.owner_id)=1
  AND (SELECT COUNT(*) FROM qualifying_votes WHERE user_id=NEW.owner_id)-COALESCE((SELECT spent_votes FROM participation WHERE user_id=NEW.owner_id),0)>=10
BEGIN
  UPDATE comparisons SET feed_limit=110 WHERE id=NEW.id;
END;
