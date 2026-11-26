-- Use the OneChange brand in future account-change notices.
-- Preserve existing messages, account guards and credential cleanup.
DROP TRIGGER email_change_cleanup;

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
    'Your OneChange sign-in email is now ' || NEW.email || '. Your photos, votes, and results are right where you left them.');
END;
