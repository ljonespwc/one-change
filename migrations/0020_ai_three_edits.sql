-- Preserve existing three-alternative packages; new real packages use one image
-- followed by up to three creator-directed edits, each based on a saved version.
ALTER TABLE test_ai_packages ADD COLUMN format TEXT NOT NULL DEFAULT 'alternatives' CHECK(format IN ('alternatives','edits'));
DROP TRIGGER test_ai_output_guard;
CREATE TRIGGER test_ai_output_guard BEFORE INSERT ON test_ai_outputs
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM test_ai_packages a JOIN test_credit_balances p ON p.id=a.purchase_id WHERE a.id=NEW.package_id AND p.status='paid' AND p.held_units=0)
 THEN RAISE(ABORT,'ai_package_refunded') END;
 SELECT CASE WHEN (SELECT format FROM test_ai_packages WHERE id=NEW.package_id)='alternatives' AND (
  (NEW.slot=4 AND ((SELECT COUNT(*) FROM test_ai_outputs WHERE package_id=NEW.package_id AND slot<4 AND status='delivered')<>3
   OR NOT EXISTS(SELECT 1 FROM test_ai_outputs WHERE id=NEW.parent_id AND package_id=NEW.package_id AND slot<4 AND status='delivered')))
  OR (NEW.slot<4 AND NEW.parent_id IS NOT NULL)) THEN RAISE(ABORT,'invalid_legacy_output') END;
 SELECT CASE WHEN (SELECT format FROM test_ai_packages WHERE id=NEW.package_id)='edits' AND (
  (NEW.slot=1 AND NEW.parent_id IS NOT NULL)
  OR (NEW.slot>1 AND ((SELECT COUNT(*) FROM test_ai_outputs WHERE package_id=NEW.package_id AND slot<NEW.slot AND status='delivered')<>NEW.slot-1
   OR NOT EXISTS(SELECT 1 FROM test_ai_outputs WHERE id=NEW.parent_id AND package_id=NEW.package_id AND slot<NEW.slot AND status='delivered'))))
 THEN RAISE(ABORT,'choose_completed_version') END;
END;
