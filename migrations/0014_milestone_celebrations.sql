-- Guarded UPDATE ... RETURNING claims each celebration once across tabs/devices.
ALTER TABLE participation ADD COLUMN unlock_shown_at TEXT;
ALTER TABLE comparisons ADD COLUMN completion_shown_at TEXT;
