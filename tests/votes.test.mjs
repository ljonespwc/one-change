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
    "INSERT INTO reports(id,comparison_id,reason) VALUES ('report','maya-fringe','More than one change')",
  );
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM votes").get().n, 0);
  db.close();
});
