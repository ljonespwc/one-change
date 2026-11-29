-- All paid allowances remain sandbox-only; ordinary posts retain their Free limits.
ALTER TABLE test_purchases ADD COLUMN payment_intent_id TEXT;
ALTER TABLE test_purchases ADD COLUMN amount_total INTEGER NOT NULL DEFAULT 0 CHECK(amount_total>=0);
CREATE UNIQUE INDEX test_purchase_payment ON test_purchases(payment_intent_id) WHERE payment_intent_id IS NOT NULL;
ALTER TABLE comparisons ADD COLUMN test_purchase_id TEXT REFERENCES test_purchases(id);
ALTER TABLE comparisons ADD COLUMN replaces_id TEXT REFERENCES comparisons(id);
CREATE INDEX comparison_test_purchase ON comparisons(test_purchase_id);

CREATE TABLE test_refunds (
  id TEXT PRIMARY KEY,
  purchase_id TEXT NOT NULL REFERENCES test_purchases(id),
  stripe_id TEXT UNIQUE,
  amount INTEGER NOT NULL CHECK(amount>0),
  units INTEGER NOT NULL CHECK(units BETWEEN 1 AND 5),
  source TEXT NOT NULL CHECK(source IN ('customer','stripe')),
  status TEXT NOT NULL CHECK(status IN ('requested','pending','requires_action','succeeded','failed','canceled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX test_refunds_purchase ON test_refunds(purchase_id);

CREATE TABLE test_ai_packages (
  id TEXT PRIMARY KEY,
  purchase_id TEXT NOT NULL UNIQUE REFERENCES test_purchases(id),
  original_ref TEXT NOT NULL,
  proposed_change TEXT NOT NULL CHECK(length(proposed_change) BETWEEN 1 AND 300),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE test_ai_outputs (
  id TEXT PRIMARY KEY,
  package_id TEXT NOT NULL REFERENCES test_ai_packages(id),
  slot INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 4),
  parent_id TEXT REFERENCES test_ai_outputs(id),
  status TEXT NOT NULL CHECK(status IN ('processing','delivered','failed')),
  result_key TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE UNIQUE INDEX test_ai_output_slot ON test_ai_outputs(package_id,slot) WHERE status IN ('processing','delivered');

CREATE VIEW test_credit_balances AS
WITH usage AS (
 SELECT p.*, CASE WHEN p.package='ai' THEN 1 ELSE 5 END AS units,
 CASE WHEN p.package='ai' THEN (SELECT COUNT(*) FROM test_ai_packages a WHERE a.purchase_id=p.id)
 ELSE (SELECT COUNT(*) FROM comparisons c WHERE c.test_purchase_id=p.id) END AS used_units,
 COALESCE((SELECT SUM(r.amount) FROM test_refunds r WHERE r.purchase_id=p.id AND r.status IN ('requested','pending','requires_action','succeeded')),0) AS refund_amount,
 (SELECT COUNT(*) FROM test_refunds r WHERE r.purchase_id=p.id AND r.status IN ('requested','pending','requires_action')) AS refund_pending
 FROM test_purchases p
), held AS (
 SELECT *,CASE WHEN refund_amount=0 THEN 0 WHEN amount_total=0 THEN units
 ELSE MIN(units,((2*refund_amount-1)*units+2*amount_total-1)/(2*amount_total)) END AS held_units FROM usage
)
SELECT *,CASE WHEN status='paid' THEN MAX(0,units-used_units-held_units) ELSE 0 END AS available_units FROM held;

-- Reserve every refundable unused unit before contacting Stripe. Publishing and
-- generation see the reservation immediately, including after a lost API response.
CREATE TRIGGER test_refund_reservation BEFORE INSERT ON test_refunds
WHEN NEW.source='customer'
BEGIN
 SELECT CASE WHEN NEW.status<>'requested' OR NOT EXISTS(
  SELECT 1 FROM test_credit_balances p WHERE p.id=NEW.purchase_id AND p.status='paid'
  AND p.paid_at>=datetime('now','-30 days') AND p.payment_intent_id IS NOT NULL
  AND p.available_units=NEW.units AND p.available_units>0 AND p.refund_pending=0
  AND NEW.amount=MIN(p.amount_total-p.refund_amount,CAST(ROUND(1.0*p.amount_total*p.available_units/p.units) AS INTEGER))
 ) THEN RAISE(ABORT,'refund_changed') END;
END;

CREATE TRIGGER test_ai_start BEFORE INSERT ON test_ai_packages
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM test_credit_balances WHERE id=NEW.purchase_id AND package='ai' AND available_units=1)
 THEN RAISE(ABORT,'ai_package_unavailable') END;
END;
CREATE TRIGGER test_ai_output_guard BEFORE INSERT ON test_ai_outputs
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM test_ai_packages a JOIN test_credit_balances p ON p.id=a.purchase_id WHERE a.id=NEW.package_id AND p.status='paid' AND p.held_units=0)
 THEN RAISE(ABORT,'ai_package_refunded') END;
 SELECT CASE WHEN NEW.slot=4 AND ((SELECT COUNT(*) FROM test_ai_outputs WHERE package_id=NEW.package_id AND slot<4 AND status='delivered')<>3
  OR NOT EXISTS(SELECT 1 FROM test_ai_outputs WHERE id=NEW.parent_id AND package_id=NEW.package_id AND slot<4 AND status='delivered'))
 THEN RAISE(ABORT,'choose_delivered_alternative') END;
 SELECT CASE WHEN NEW.slot<4 AND NEW.parent_id IS NOT NULL THEN RAISE(ABORT,'invalid_alternative') END;
END;

DROP INDEX one_live_comparison;
CREATE UNIQUE INDEX one_live_free_comparison ON comparisons(owner_id) WHERE owner_id IS NOT NULL AND status='live' AND test_purchase_id IS NULL;
DROP TRIGGER comparison_publication_limit;
CREATE TRIGGER comparison_publication_limit BEFORE INSERT ON comparisons
WHEN NEW.owner_id IS NOT NULL
BEGIN
 SELECT CASE WHEN NEW.replaces_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM comparisons WHERE id=NEW.replaces_id AND owner_id=NEW.owner_id AND status='live') THEN RAISE(ABORT,'replacement_changed') END;
 UPDATE comparisons SET status='retired' WHERE id=NEW.replaces_id AND owner_id=NEW.owner_id AND status='live';
 SELECT CASE WHEN (SELECT COUNT(*) FROM comparisons WHERE owner_id=NEW.owner_id AND status='live')>=3 THEN RAISE(ABORT,'live_limit') END;
 SELECT CASE WHEN (SELECT COUNT(*) FROM comparisons WHERE owner_id=NEW.owner_id AND created_at>=datetime('now','-24 hours'))>=3 THEN RAISE(ABORT,'daily_limit') END;
 SELECT CASE WHEN NEW.test_purchase_id IS NULL AND (SELECT COUNT(*) FROM comparisons WHERE owner_id=NEW.owner_id AND test_purchase_id IS NULL AND created_at>=datetime('now','start of month'))>=2 THEN RAISE(ABORT,'monthly_limit') END;
 SELECT CASE WHEN NEW.test_purchase_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM test_credit_balances WHERE id=NEW.test_purchase_id AND user_id=NEW.owner_id AND package='posting' AND available_units>0) THEN RAISE(ABORT,'posting_credit_unavailable') END;
 SELECT CASE WHEN NEW.test_purchase_id IS NOT NULL
  AND NOT EXISTS(SELECT 1 FROM comparisons WHERE owner_id=NEW.owner_id AND status='live' AND test_purchase_id IS NULL)
  AND (SELECT COUNT(*) FROM comparisons WHERE owner_id=NEW.owner_id AND test_purchase_id IS NULL AND created_at>=datetime('now','start of month'))<2
  THEN RAISE(ABORT,'free_post_available') END;
END;
CREATE TRIGGER comparison_credit_immutable BEFORE UPDATE OF test_purchase_id ON comparisons
WHEN NEW.test_purchase_id IS NOT OLD.test_purchase_id
BEGIN SELECT RAISE(ABORT,'posting_credit_immutable'); END;
CREATE TRIGGER comparison_live_limit BEFORE UPDATE OF status ON comparisons
WHEN NEW.status='live' AND OLD.status<>'live' AND NEW.owner_id IS NOT NULL
BEGIN
 SELECT CASE WHEN (SELECT COUNT(*) FROM comparisons WHERE owner_id=NEW.owner_id AND status='live')>=3 THEN RAISE(ABORT,'live_limit') END;
END;
