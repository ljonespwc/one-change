-- Posting is free, with one live change and no monthly quota.
-- Keep historical purchases, photos and results; retire no existing rows here.
DROP INDEX one_live_free_comparison;
CREATE UNIQUE INDEX one_live_comparison ON comparisons(owner_id)
 WHERE owner_id IS NOT NULL AND status='live';
DROP TRIGGER comparison_publication_limit;
CREATE TRIGGER comparison_publication_limit BEFORE INSERT ON comparisons
WHEN NEW.owner_id IS NOT NULL
BEGIN
 SELECT CASE WHEN NEW.test_purchase_id IS NOT NULL THEN RAISE(ABORT,'posting_credits_retired') END;
 SELECT CASE WHEN NEW.replaces_id IS NOT NULL AND (NEW.status<>'live' OR NOT EXISTS(
  SELECT 1 FROM comparisons WHERE id=NEW.replaces_id AND owner_id=NEW.owner_id AND status='live'
 )) THEN RAISE(ABORT,'replacement_changed') END;
 SELECT CASE WHEN NEW.status='live' AND NEW.replaces_id IS NULL AND EXISTS(
  SELECT 1 FROM comparisons WHERE owner_id=NEW.owner_id AND status='live'
 ) THEN RAISE(ABORT,'replacement_required') END;
 SELECT CASE WHEN (SELECT COUNT(*) FROM comparisons WHERE owner_id=NEW.owner_id AND created_at>=datetime('now','-24 hours'))>=3
 THEN RAISE(ABORT,'daily_limit') END;
 UPDATE comparisons SET status='retired' WHERE id=NEW.replaces_id AND owner_id=NEW.owner_id AND status='live';
END;
DROP TRIGGER comparison_live_limit;
CREATE TRIGGER comparison_live_limit BEFORE UPDATE OF status ON comparisons
WHEN NEW.status='live' AND OLD.status<>'live' AND NEW.owner_id IS NOT NULL
BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM comparisons WHERE owner_id=NEW.owner_id AND status='live')
 THEN RAISE(ABORT,'live_limit') END;
END;
