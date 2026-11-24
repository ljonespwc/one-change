-- Delivery state for atomic account-change notices; local email stays local.
ALTER TABLE local_mail ADD COLUMN delivery_attempt_at TEXT;
ALTER TABLE local_mail ADD COLUMN delivered_at TEXT;
