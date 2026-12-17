-- Missing or interrupted observations stay null, including every historical vote.
ALTER TABLE votes ADD COLUMN response_ms INTEGER
  CHECK (response_ms IS NULL OR (typeof(response_ms) = 'integer' AND response_ms BETWEEN 1 AND 300000));
