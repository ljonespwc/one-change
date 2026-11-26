-- Preserve existing change labels and questions; background context is optional.
ALTER TABLE comparisons ADD COLUMN context TEXT NOT NULL DEFAULT '' CHECK (length(context) <= 250);
