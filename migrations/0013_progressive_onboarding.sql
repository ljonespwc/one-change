-- Profile answers enrich results; they no longer determine earned vote credit.
DROP VIEW qualifying_votes;
CREATE VIEW qualifying_votes AS
SELECT v.user_id,v.comparison_id FROM votes v
JOIN user u ON u.id=v.user_id AND u.emailVerified=1
JOIN comparisons c ON c.id=v.comparison_id
WHERE c.owner_id IS NULL OR c.owner_id<>v.user_id;

-- Enforce the fourth-distinct-vote gate atomically, including parallel tabs.
-- Editing an existing opinion never consumes another onboarding turn.
CREATE TRIGGER profile_before_fourth_vote BEFORE INSERT ON votes
WHEN NOT EXISTS(SELECT 1 FROM votes WHERE user_id=NEW.user_id AND comparison_id=NEW.comparison_id)
  AND (SELECT COUNT(*) FROM qualifying_votes WHERE user_id=NEW.user_id)>=3
  AND NOT EXISTS(SELECT 1 FROM profiles WHERE user_id=NEW.user_id AND gender<>'' AND age_range<>''
    AND personal_style IN ('Mostly understated','A mix of understated and bold','Mostly bold','Prefer not to say'))
BEGIN SELECT RAISE(ABORT,'profile_required'); END;
