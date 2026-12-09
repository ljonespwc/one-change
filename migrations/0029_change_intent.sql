-- Keep earlier personal_style and country answers intact; do not infer intent.
ALTER TABLE profiles ADD COLUMN change_intent TEXT
  CHECK (change_intent IS NULL OR change_intent IN ('Yes','Maybe','I’m just here to vote'));

-- Preserve the eight-opinion profile gate, now using the new third question.
-- Existing opinions, creator access and earned progress remain unchanged.
DROP TRIGGER profile_before_ninth_vote;
CREATE TRIGGER profile_before_ninth_vote BEFORE INSERT ON votes
WHEN NOT EXISTS(SELECT 1 FROM votes WHERE user_id=NEW.user_id AND comparison_id=NEW.comparison_id)
  AND (SELECT COUNT(*) FROM qualifying_votes WHERE user_id=NEW.user_id)>=8
  AND NOT EXISTS(SELECT 1 FROM profiles WHERE user_id=NEW.user_id AND gender<>'' AND age_range<>''
    AND change_intent IN ('Yes','Maybe','I’m just here to vote'))
BEGIN SELECT RAISE(ABORT,'profile_required'); END;
