-- A pending change is tied to both addresses and the stable account ID.
-- The guard is written only after Better Auth verifies the current mailbox.
CREATE TRIGGER email_change_guard BEFORE UPDATE OF email ON user
WHEN NEW.email <> OLD.email
BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM verification
    WHERE identifier='one-change-email:' || OLD.id
      AND expiresAt > strftime('%Y-%m-%dT%H:%M:%fZ','now')
      AND json_extract(value,'$.oldEmail')=OLD.email
      AND json_extract(value,'$.newEmail')=NEW.email
  ) THEN RAISE(ABORT,'email_change_expired') END;
END;

CREATE TRIGGER email_change_cleanup AFTER UPDATE OF email ON user
WHEN NEW.email <> OLD.email
BEGIN
  DELETE FROM verification WHERE identifier='one-change-email:' || OLD.id
    OR substr(identifier,1,length('change-email-otp-' || OLD.id || ':'))='change-email-otp-' || OLD.id || ':'
    OR identifier IN ('sign-in-otp-' || OLD.email,'sign-in-otp-' || NEW.email,
      'email-verification-otp-' || OLD.email,'email-verification-otp-' || NEW.email)
    OR (CASE WHEN json_valid(value) THEN json_extract(value,'$.type') END='magic-link'
      AND CASE WHEN json_valid(value) THEN json_extract(value,'$.email') END IN (OLD.email,NEW.email));
  -- Current local email delivery, in the same transaction as the change.
  INSERT INTO local_mail(id,email,kind,body) VALUES (
    lower(hex(randomblob(16))),OLD.email,'notice',
    'Your One Change sign-in email is now ' || NEW.email || '. Your comparisons, votes, and history are still on the same account.');
END;
