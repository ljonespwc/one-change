import { readFileSync } from 'node:fs';

// Seconds per preference. Together with 20 older opinions these reproduce
// the 35 / 10 / 55 example, exercising real storage and aggregation.
export const exampleTimes = [
  [.8,1.1,1.2,1.4,1.7,1.9,2.1,2.2,2.3,2.4,2.4,2.6,2.8,3,3.1,3.3,3.6,3.9,4.1,4.3,4.5,4.9,5,5.5,6,6.5,7,7.5,9,10],
  [.9,1.3,1.9,2.4,4,4.2,4.8,5,6.3,7],
  [.5,.6,.7,.8,.9,.9,1,1,1.1,1.2,1.2,1.3,1.3,1.4,1.4,1.4,1.5,1.5,1.5,1.6,1.6,2,2.1,2.2,2.3,2.4,2.5,2.6,2.8,3,3.2,3.5,4,4.1,4.5,5.1,5.6,7,9,10],
];

// Called only from the disposable Miniflare browser preview.
export async function seedVoteTimes(db, images) {
  const sample = (a,b,c) => exampleTimes.map((times,i) => times.slice(0,[a,b,c][i]));
  const cases = [
    ['legacy','mike','What about a slimmer me?', [19,10,21], []],
    ['small','lou','Would fuller lips suit me?', [0,0,0], sample(10,4,5)],
    ['partial','alex','Should I lose the beard?', [0,0,0], sample(12,4,8)],
    ['full','dalia','Should I go makeup-free?', [0,0,0], sample(12,10,18)],
    ['copper','maya','Should I try copper curls?', [5,0,15], exampleTimes],
  ];
  const crop = {x:.5,y:.5,zoom:1,width:768,height:1024};
  const framing = JSON.stringify({ratio:.75, original:crop, edited:crop});
  await db.batch(exampleTimes.flat().map((_, index) => db.prepare(
    "INSERT INTO user(id,name,email,emailVerified,createdAt,updatedAt) VALUES(?,'Local voter',?,1,0,0)"
  ).bind('timed-'+index, 'timed-'+index+'@example.test')));
  for (const [i,[key,name,question,baseline,times]] of cases.entries()) {
    const id = 'review-' + key;
    const live = key === 'copper';
    for (const side of ['original','proposed']) {
      const file = name+'-'+side+'.webp';
      await images.put(file, readFileSync(new URL('../public/images/marketing/20261128/'+file, import.meta.url)),
        {httpMetadata:{contentType:'image/webp'}});
    }
    await db.prepare(`INSERT INTO comparisons(id,name,change,description,context,image,baseline,position,owner_id,status,framing,original_key,edited_key,created_at)
      SELECT ?,?,?,?,?, '',?,MAX(position)+1,'review-owner','live',?,?,?,datetime('now',?) FROM comparisons`)
      .bind(id, name[0].toUpperCase()+name.slice(1), question, question, live ? 'I’ve had dark hair forever. Time for something warmer?' : '',
        JSON.stringify(baseline),framing,name+'-original.webp',name+'-proposed.webp', (i+1-cases.length)*2+' days').run();
    const votes = times.flatMap((group,index) => group.map(seconds => ({rating:index-1, ms:Math.round(seconds*1000)})));
    if (votes.length) await db.batch(votes.map(({rating,ms},n) =>
      db.prepare('INSERT INTO votes(user_id,comparison_id,rating,response_ms) VALUES(?,?,?,?)').bind('timed-'+n,id,rating,ms)));
    if (!live) await db.prepare("UPDATE comparisons SET status='retired' WHERE id=?").bind(id).run();
  }
}
