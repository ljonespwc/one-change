import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { hasCompleteProfile, personalStyles } from '../src/profile.ts';

test('personal style migration preserves earlier answers, votes, unlocks, and earned credit', () => {
  const db = new DatabaseSync(':memory:');
  try {
    for (const name of readdirSync(new URL('../migrations/', import.meta.url)).filter(n => /^000\d.*\.sql$/.test(n)).sort()) {
      db.exec(readFileSync(new URL('../migrations/' + name, import.meta.url), 'utf8'));
    }
    db.exec("INSERT INTO user VALUES('legacy-style','Voter','style@example.com',1,NULL,0,0)");
    db.exec("INSERT INTO profiles VALUES('legacy-style','Woman','35–44','Canada')");
    for (const { id } of db.prepare('SELECT id FROM comparisons LIMIT 10').all()) {
      db.prepare("INSERT INTO votes(user_id,comparison_id,rating) VALUES('legacy-style',?,0)").run(id);
    }
    const votes = db.prepare("SELECT * FROM votes WHERE user_id='legacy-style' ORDER BY comparison_id").all();
    const progress = db.prepare("SELECT * FROM participation WHERE user_id='legacy-style'").get();
    assert.equal(votes.length, 10);
    assert.ok(progress.unlocked_at);
    db.exec(readFileSync(new URL('../migrations/0010_personal_style.sql', import.meta.url), 'utf8'));
    const profile = db.prepare("SELECT gender,age_range AS ageRange,personal_style AS personalStyle FROM profiles WHERE user_id='legacy-style'").get();
    assert.deepEqual({ ...profile }, { gender: 'Woman', ageRange: '35–44', personalStyle: null });
    assert.equal(hasCompleteProfile(profile), false);
    assert.equal(db.prepare("SELECT country FROM profiles WHERE user_id='legacy-style'").get().country, 'Canada');
    assert.deepEqual(db.prepare("SELECT * FROM votes WHERE user_id='legacy-style' ORDER BY comparison_id").all(), votes);
    assert.deepEqual(db.prepare("SELECT * FROM participation WHERE user_id='legacy-style'").get(), progress);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM qualifying_votes WHERE user_id='legacy-style'").get().n, 10);
    for (const style of personalStyles) {
      db.prepare("UPDATE profiles SET personal_style=? WHERE user_id='legacy-style'").run(style);
      assert.equal(hasCompleteProfile({ ...profile, personalStyle: style }), true);
    }
    assert.throws(() => db.exec("UPDATE profiles SET personal_style='Canada' WHERE user_id='legacy-style'"), /CHECK constraint/);
  } finally { db.close(); }
});

test('old, missing, and unknown answers do not count as a completed personal style question', () => {
  for (const profile of [null, undefined, { gender: 'Woman', ageRange: '35–44', country: 'Canada' },
    { gender: 'Woman', ageRange: '35–44', personalStyle: 'Canada' },
    { gender: 'Woman', ageRange: '35–44', personalStyle: '' }]) {
    assert.equal(hasCompleteProfile(profile), false);
  }
});
