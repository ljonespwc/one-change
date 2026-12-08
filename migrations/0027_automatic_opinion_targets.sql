-- Keep saved targets and spent participation, changing only their five-vote granularity.
-- Swap the two constrained columns in place; do not rebuild parent tables or their data.
DROP TRIGGER extension_guard;
DROP TRIGGER extension_spend;
DROP TRIGGER first_look_extension;
DROP TRIGGER removed_extension_guard;
DROP TRIGGER queue_completion_email;

ALTER TABLE comparisons ADD COLUMN next_feed_limit INTEGER NOT NULL DEFAULT 100
 CHECK(next_feed_limit BETWEEN 100 AND 200 AND next_feed_limit % 5=0);
UPDATE comparisons SET next_feed_limit=feed_limit;
ALTER TABLE comparisons DROP COLUMN feed_limit;
ALTER TABLE comparisons RENAME COLUMN next_feed_limit TO feed_limit;

ALTER TABLE participation ADD COLUMN next_spent_votes INTEGER NOT NULL DEFAULT 0
 CHECK(next_spent_votes>=0 AND next_spent_votes % 5=0);
UPDATE participation SET next_spent_votes=spent_votes;
ALTER TABLE participation DROP COLUMN spent_votes;
ALTER TABLE participation RENAME COLUMN next_spent_votes TO spent_votes;

CREATE TRIGGER extension_guard BEFORE UPDATE OF feed_limit ON comparisons
WHEN NEW.feed_limit<>OLD.feed_limit
BEGIN
 SELECT CASE WHEN NEW.owner_id IS NULL OR OLD.status<>'live' OR OLD.moderation_status<>'visible'
  OR NEW.feed_limit<=OLD.feed_limit OR (NEW.feed_limit-OLD.feed_limit)%5<>0
  OR NOT EXISTS(SELECT 1 FROM participation WHERE user_id=NEW.owner_id AND unlocked_at IS NOT NULL)
  OR (SELECT COUNT(*) FROM qualifying_votes WHERE user_id=NEW.owner_id)
    -COALESCE((SELECT spent_votes FROM participation WHERE user_id=NEW.owner_id),0)<NEW.feed_limit-OLD.feed_limit
 THEN RAISE(ABORT,'extension_unavailable') END;
END;
CREATE TRIGGER extension_spend AFTER UPDATE OF feed_limit ON comparisons
WHEN NEW.feed_limit<>OLD.feed_limit
BEGIN
 UPDATE participation SET spent_votes=spent_votes+NEW.feed_limit-OLD.feed_limit WHERE user_id=NEW.owner_id;
END;

-- The saved vote and earned target commit together. Edits/retries earn nothing extra.
CREATE TRIGGER automatic_opinion_target AFTER INSERT ON votes
BEGIN
 UPDATE comparisons SET feed_limit=MIN(200,feed_limit+5*((
  (SELECT COUNT(*) FROM qualifying_votes WHERE user_id=NEW.user_id)
  -COALESCE((SELECT spent_votes FROM participation WHERE user_id=NEW.user_id),0))/5))
 WHERE owner_id=NEW.user_id AND status='live' AND moderation_status='visible' AND feed_limit<200
  AND EXISTS(SELECT 1 FROM participation WHERE user_id=NEW.user_id AND unlocked_at IS NOT NULL)
  AND (SELECT COUNT(*) FROM qualifying_votes WHERE user_id=NEW.user_id)
    -COALESCE((SELECT spent_votes FROM participation WHERE user_id=NEW.user_id),0)>=5;
END;

-- Banked contributions follow the account; already-spent contributions are never reused.
CREATE TRIGGER publication_opinion_target AFTER INSERT ON comparisons
WHEN NEW.owner_id IS NOT NULL AND NEW.status='live' AND NEW.moderation_status='visible'
BEGIN
 UPDATE comparisons SET feed_limit=MIN(200,feed_limit+5*((
  (SELECT COUNT(*) FROM qualifying_votes WHERE user_id=NEW.owner_id)
  -COALESCE((SELECT spent_votes FROM participation WHERE user_id=NEW.owner_id),0))/5))
 WHERE id=NEW.id AND feed_limit<200
  AND (SELECT COUNT(*) FROM qualifying_votes WHERE user_id=NEW.owner_id)
    -COALESCE((SELECT spent_votes FROM participation WHERE user_id=NEW.owner_id),0)>=5;
END;
CREATE TRIGGER restored_opinion_target AFTER UPDATE OF moderation_status ON comparisons
WHEN OLD.moderation_status='removed' AND NEW.moderation_status='visible' AND NEW.status='live'
BEGIN
 UPDATE comparisons SET feed_limit=MIN(200,feed_limit+5*((
  (SELECT COUNT(*) FROM qualifying_votes WHERE user_id=NEW.owner_id)
  -COALESCE((SELECT spent_votes FROM participation WHERE user_id=NEW.owner_id),0))/5))
 WHERE id=NEW.id AND feed_limit<200
  AND (SELECT COUNT(*) FROM qualifying_votes WHERE user_id=NEW.owner_id)
    -COALESCE((SELECT spent_votes FROM participation WHERE user_id=NEW.owner_id),0)>=5;
END;

-- Apply existing unclaimed groups once, including partial tens; preserve closed history.
UPDATE comparisons SET feed_limit=MIN(200,feed_limit+5*((
 (SELECT COUNT(*) FROM qualifying_votes WHERE user_id=comparisons.owner_id)
 -COALESCE((SELECT spent_votes FROM participation WHERE user_id=comparisons.owner_id),0))/5))
WHERE owner_id IS NOT NULL AND status='live' AND moderation_status='visible' AND feed_limit<200
 AND EXISTS(SELECT 1 FROM participation WHERE user_id=comparisons.owner_id AND unlocked_at IS NOT NULL)
 AND (SELECT COUNT(*) FROM qualifying_votes WHERE user_id=comparisons.owner_id)
   -COALESCE((SELECT spent_votes FROM participation WHERE user_id=comparisons.owner_id),0)>=5;

CREATE TRIGGER queue_completion_email AFTER INSERT ON votes
BEGIN
 INSERT OR IGNORE INTO completion_emails(comparison_id,user_id,question,opinion_target)
 SELECT c.id,c.owner_id,c.description,c.feed_limit FROM comparisons c
 WHERE c.id=NEW.comparison_id AND c.owner_id IS NOT NULL AND c.status='live' AND c.moderation_status='visible'
 AND c.feed_limit <= (SELECT COUNT(*) FROM votes WHERE comparison_id=c.id)
 + COALESCE((SELECT SUM(value) FROM json_each(c.baseline)),0);
END;
