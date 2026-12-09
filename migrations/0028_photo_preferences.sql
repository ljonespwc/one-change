-- Existing test votes become photo preferences. Counts and participation stay intact.
-- Updating old closed/removed changes is permitted only during this conversion.
DROP TRIGGER eligible_vote_update;
DROP TRIGGER removed_vote_update;
UPDATE votes SET rating=CASE WHEN rating<0 THEN -1 WHEN rating>0 THEN 1 ELSE 0 END;
UPDATE comparisons SET baseline=json_array(
  json_extract(baseline,'$[0]')+json_extract(baseline,'$[1]'),
  json_extract(baseline,'$[2]'),
  json_extract(baseline,'$[3]')+json_extract(baseline,'$[4]')
) WHERE json_array_length(baseline)=5;

CREATE TRIGGER preference_insert BEFORE INSERT ON votes
WHEN NEW.rating NOT IN (-1,0,1)
BEGIN SELECT RAISE(ABORT,'invalid_preference'); END;
CREATE TRIGGER preference_locked BEFORE UPDATE OF rating ON votes
WHEN NEW.rating<>OLD.rating
BEGIN SELECT RAISE(ABORT,'preference_locked'); END;
