-- Launch seeds use normal comparisons; keep provenance and retirement targeting internal.
ALTER TABLE comparisons ADD COLUMN is_seed INTEGER NOT NULL DEFAULT 0 CHECK(is_seed IN (0,1));
ALTER TABLE comparisons ADD COLUMN seed_batch TEXT;
ALTER TABLE comparisons ADD COLUMN source_photo_id TEXT;
ALTER TABLE comparisons ADD COLUMN seed_metadata TEXT CHECK(seed_metadata IS NULL OR json_valid(seed_metadata));
CREATE UNIQUE INDEX comparisons_seed_source ON comparisons(seed_batch,source_photo_id) WHERE is_seed=1;
