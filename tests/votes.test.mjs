import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
function database() {
  const db = new DatabaseSync(":memory:");
  db.exec(
    readFileSync(
      new URL("../migrations/0001_initial.sql", import.meta.url),
      "utf8",
    ),
  );
  db.exec(
    "INSERT INTO user VALUES ('voter','Voter','voter@example.com',1,NULL,0,0)",
  );
  return db;
}
test("changing a vote preserves one counted vote per account/comparison", () => {
  const db = database();
  const vote = db.prepare(
    "INSERT INTO votes(user_id,comparison_id,rating) VALUES (?,?,?) ON CONFLICT(user_id,comparison_id) DO UPDATE SET rating=excluded.rating",
  );
  vote.run("voter", "nina-shorter-hair", 2);
  vote.run("voter", "nina-shorter-hair", -1);
  const rows = db.prepare("SELECT rating FROM votes").all();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].rating, -1);
  db.close();
});
test("no preference counts; out of range ratings are rejected", () => {
  const db = database();
  db.prepare(
    "INSERT INTO votes(user_id,comparison_id,rating) VALUES (?,?,?)",
  ).run("voter", "maya-fringe", 0);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM votes").get().n, 1);
  assert.throws(() =>
    db
      .prepare("INSERT INTO votes(user_id,comparison_id,rating) VALUES (?,?,?)")
      .run("voter", "theo-glasses", 3),
  );
  db.close();
});
test("reports do not count as ratings", () => {
  const db = database();
  db.exec(
    "INSERT INTO reports(id,comparison_id,reason) VALUES ('report','maya-fringe','Too many changes')",
  );
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM votes").get().n, 0);
  db.close();
});


test("report reason migration preserves reports and leaves other reasons unchanged", () => {
  const db = database();
  db.exec("INSERT INTO reports(id,comparison_id,user_id,reason,created_at) VALUES ('older','maya-fringe','voter','More than one change','2026-11-24 12:00:00'),('other','maya-fringe',NULL,'Other','2026-11-25 12:00:00'),('newer','maya-fringe',NULL,'Too many changes','2026-11-26 12:00:00')");
  const rows = () => db.prepare("SELECT * FROM reports ORDER BY id").all();
  const expected = rows().map(row => ({ ...row, reason: row.reason === "More than one change" ? "Too many changes" : row.reason }));
  const migration = readFileSync(new URL("../migrations/0011_report_reason_too_many_changes.sql", import.meta.url), "utf8");
  db.exec(migration);
  assert.deepEqual(rows().map(row => ({ ...row })), expected);
  db.exec(migration);
  assert.deepEqual(rows().map(row => ({ ...row })), expected);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM votes").get().n, 0);
  db.close();
});
