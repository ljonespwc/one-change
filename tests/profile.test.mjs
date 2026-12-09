import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { hasCompleteProfile, changeIntents } from '../src/profile.ts';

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
    for (const style of ['Mostly understated','A mix of understated and bold','Mostly bold','Prefer not to say']) {
      db.prepare("UPDATE profiles SET personal_style=? WHERE user_id='legacy-style'").run(style);
      assert.equal(hasCompleteProfile({ ...profile, personalStyle: style }), false);
    }
    assert.throws(() => db.exec("UPDATE profiles SET personal_style='Canada' WHERE user_id='legacy-style'"), /CHECK constraint/);
  } finally { db.close(); }
});

test('old, missing, and unknown answers do not count as a completed intent question', () => {
  for (const profile of [null, undefined, { gender: 'Woman', ageRange: '35–44', country: 'Canada' },
    { gender: 'Woman', ageRange: '35–44', personalStyle: 'Canada' },
    { gender: 'Woman', ageRange: '35–44', personalStyle: '' },
    { gender: 'Woman', ageRange: '35–44', changeIntent: 'Mostly bold' },
    { gender: 'Woman', ageRange: '35–44', changeIntent: '' },
    { gender: '', ageRange: '35–44', changeIntent: 'Yes' },
    { gender: 'Woman', ageRange: '', changeIntent: 'Yes' }]) {
    assert.equal(hasCompleteProfile(profile), false);
  }
});

test('intent migration preserves legacy answers and saved work, with no invented intent or lost unlock', () => {
  const db = new DatabaseSync(':memory:');
  try {
    const migrations = new URL('../migrations/', import.meta.url);
    for (const name of readdirSync(migrations).filter(n => n.endsWith('.sql') && n < '0029').sort()) {
      db.exec(readFileSync(new URL(name, migrations), 'utf8'));
    }
    db.exec("INSERT INTO user VALUES('legacy-intent','Voter','intent@example.test',1,NULL,0,0)");
    db.exec("INSERT INTO profiles(user_id,gender,age_range,country,personal_style) VALUES('legacy-intent','Woman','35–44','Canada','Mostly bold')");
    for (const {id} of db.prepare('SELECT id FROM comparisons LIMIT 10').all()) {
      db.prepare("INSERT INTO votes(user_id,comparison_id,rating) VALUES('legacy-intent',?,0)").run(id);
    }
    const oldProfiles = db.prepare('SELECT * FROM profiles').all();
    const snapshot = () => ['user','votes','comparisons','participation','qualifying_votes'].map(table => db.prepare('SELECT * FROM '+table+' ORDER BY '+(table==='qualifying_votes'?'user_id,comparison_id':'rowid')).all());
    const before = snapshot();
    assert.ok(db.prepare("SELECT unlocked_at FROM participation WHERE user_id='legacy-intent'").get().unlocked_at);
    db.exec(readFileSync(new URL('0029_change_intent.sql', migrations), 'utf8'));
    assert.deepEqual(snapshot(), before);
    assert.deepEqual(db.prepare('SELECT * FROM profiles').all().map(({change_intent,...rest}) => {
      assert.equal(change_intent, null);
      return Object.assign(Object.create(null), rest);
    }), oldProfiles);
    const profile = () => db.prepare("SELECT gender,age_range AS ageRange,change_intent AS changeIntent FROM profiles WHERE user_id='legacy-intent'").get();
    assert.equal(hasCompleteProfile(profile()), false);
    db.exec("INSERT INTO comparisons(id,name,change,description,image,baseline,position) SELECT 'next-intent','Person','Hair','Question','','[0,0,0]',MAX(position)+1 FROM comparisons");
    const vote = db.prepare("INSERT INTO votes(user_id,comparison_id,rating) VALUES('legacy-intent','next-intent',0)");
    assert.throws(() => vote.run(), /profile_required/);
    for (const intent of changeIntents) {
      db.prepare("UPDATE profiles SET change_intent=? WHERE user_id='legacy-intent'").run(intent);
      assert.equal(hasCompleteProfile(profile()), true);
    }
    assert.throws(() => db.prepare("UPDATE profiles SET change_intent=? WHERE user_id='legacy-intent'").run('Mostly bold'), /CHECK constraint/);
    vote.run();
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM qualifying_votes WHERE user_id='legacy-intent'").get().n, 11);
    assert.equal(db.prepare("SELECT personal_style FROM profiles WHERE user_id='legacy-intent'").get().personal_style, 'Mostly bold');
    assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
  } finally { db.close(); }
});
