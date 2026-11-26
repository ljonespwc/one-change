-- Rename the report category without changing the report identity or history.
UPDATE reports
SET reason = 'Too many changes'
WHERE reason = 'More than one change';
