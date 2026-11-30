-- Eight distinct saved opinions before profile completion; the ninth requires it.
-- Existing opinions, profiles, upload unlocks and spent credits are unchanged.
DROP TRIGGER profile_before_fourth_vote;
CREATE TRIGGER profile_before_ninth_vote BEFORE INSERT ON votes
WHEN NOT EXISTS(SELECT 1 FROM votes WHERE user_id=NEW.user_id AND comparison_id=NEW.comparison_id)
  AND (SELECT COUNT(*) FROM qualifying_votes WHERE user_id=NEW.user_id)>=8
  AND NOT EXISTS(SELECT 1 FROM profiles WHERE user_id=NEW.user_id AND gender<>'' AND age_range<>''
    AND personal_style IN ('Mostly understated','A mix of understated and bold','Mostly bold','Prefer not to say'))
BEGIN SELECT RAISE(ABORT,'profile_required'); END;
