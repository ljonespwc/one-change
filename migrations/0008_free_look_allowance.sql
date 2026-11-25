-- Free accounts can publish two looks per UTC calendar month.
-- Closing or replacing a look does not restore publication allowance.
DROP TRIGGER comparison_publication_limit;
CREATE TRIGGER comparison_publication_limit BEFORE INSERT ON comparisons
WHEN NEW.owner_id IS NOT NULL
BEGIN
  SELECT CASE WHEN (SELECT COUNT(*) FROM comparisons WHERE owner_id=NEW.owner_id AND created_at>=datetime('now','start of month'))>=2 THEN RAISE(ABORT,'monthly_limit') END;
  SELECT CASE WHEN (SELECT COUNT(*) FROM comparisons WHERE owner_id=NEW.owner_id AND created_at>=datetime('now','-24 hours'))>=3 THEN RAISE(ABORT,'daily_limit') END;
END;
