-- Local sandbox offer: one image plus one optional edit. Keep saved outputs.
-- Preserve actual historical receipt values for accurate refunds/reconciliation.
ALTER TABLE test_purchases ADD COLUMN amount_subtotal INTEGER NOT NULL DEFAULT 499
 CHECK(amount_subtotal=499 OR (package='ai' AND amount_subtotal=399));
CREATE TRIGGER test_purchase_amount_immutable BEFORE UPDATE OF amount_subtotal ON test_purchases
WHEN NEW.amount_subtotal IS NOT OLD.amount_subtotal
BEGIN SELECT RAISE(ABORT,'purchase_amount_immutable'); END;
CREATE TRIGGER test_ai_single_edit_limit BEFORE INSERT ON test_ai_outputs
WHEN NEW.slot>2 AND EXISTS(SELECT 1 FROM test_ai_packages WHERE id=NEW.package_id AND format='edits')
BEGIN SELECT RAISE(ABORT,'included_edit_used'); END;
CREATE TRIGGER test_ai_current_format BEFORE INSERT ON test_ai_packages
WHEN NEW.format<>'edits' AND EXISTS(SELECT 1 FROM test_purchases WHERE id=NEW.purchase_id AND amount_subtotal=399)
BEGIN SELECT RAISE(ABORT,'invalid_package_format'); END;
