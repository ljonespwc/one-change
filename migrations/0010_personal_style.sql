-- Do not infer style from an earlier country answer. Preserve accounts and votes.
-- country remains unused legacy data so this migration does not destroy answers.
ALTER TABLE profiles ADD COLUMN personal_style TEXT
  CHECK (personal_style IS NULL OR personal_style IN (
    'Mostly understated',
    'A mix of understated and bold',
    'Mostly bold',
    'Prefer not to say'
  ));
