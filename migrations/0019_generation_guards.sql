-- Keep a started package's source and request immutable even across racing saves.
CREATE TRIGGER generation_source_frozen BEFORE UPDATE OF original_key,reference_key,edited_key ON generation_drafts
WHEN (OLD.package_id IS NOT NULL OR EXISTS(SELECT 1 FROM test_ai_packages WHERE id=OLD.id))
 AND (NEW.original_key IS NOT OLD.original_key OR NEW.reference_key IS NOT OLD.reference_key OR NEW.edited_key IS NOT OLD.edited_key)
BEGIN SELECT RAISE(ABORT,'generation_source_frozen'); END;
CREATE TRIGGER generation_request_frozen BEFORE UPDATE OF state ON generation_drafts
WHEN (OLD.package_id IS NOT NULL OR EXISTS(SELECT 1 FROM test_ai_packages WHERE id=OLD.id))
 AND (json_extract(NEW.state,'$.request') IS NOT json_extract(OLD.state,'$.request')
 OR json_extract(NEW.state,'$.referenceNote') IS NOT json_extract(OLD.state,'$.referenceNote')
 OR json_extract(NEW.state,'$.mode') IS NOT json_extract(OLD.state,'$.mode'))
BEGIN SELECT RAISE(ABORT,'generation_request_frozen'); END;
CREATE TRIGGER generation_start_snapshot BEFORE INSERT ON test_ai_packages
WHEN EXISTS(SELECT 1 FROM generation_drafts WHERE id=NEW.id)
 AND NOT EXISTS(SELECT 1 FROM generation_drafts WHERE id=NEW.id AND original_key=NEW.original_ref AND trim(json_extract(state,'$.request'))=NEW.proposed_change)
BEGIN SELECT RAISE(ABORT,'generation_draft_changed'); END;
