import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
const hash=s=>createHash('sha256').update(s).digest('hex');
function fixture(){
 const folder=mkdtempSync(join(tmpdir(),'onechange-import-test-'));
 const cfg=JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url))).env.staging;
 const bytes=Buffer.from('local guard-test fixture, never uploaded');
 const assetPath=join(folder,'fixture');writeFileSync(assetPath,bytes);
 const copy={status:'approved_by_user_for_staging_and_production',marketing_collection:'bold-changes-12',marketing_candidate:true,
  rows:Array.from({length:12},(_,i)=>({id:String(151+i),name:'Test '+i,question:'Change '+i+'?',context:i<8?'Context '+i:''}))};
 const copyPath=join(folder,'copy.json');writeFileSync(copyPath,JSON.stringify(copy));
 const manifest={seed_batch:'adventurous-2026-12-07',migration:'0023_seed_comparisons.sql',copy_source:copyPath,copy_source_sha256:hash(readFileSync(copyPath)),account_id:cfg.account_id,database_id:cfg.d1_databases[0].database_id,database_name:cfg.d1_databases[0].database_name,bucket:cfg.r2_buckets[0].bucket_name,origin:cfg.vars.APP_ORIGIN,
  rows:copy.rows.map(c=>{const id=randomUUID(),assets=Object.fromEntries(['original','edited'].map(side=>[side,{path:assetPath,approved_path:assetPath,sha256:hash(bytes),approved_sha256:hash(bytes),width:900,height:1200,key:'comparisons/'+id+'/'+side+'.jpg'}]));const crop={x:.5,y:.3,zoom:1,width:900,height:1200};return {values:{id,name:c.name,description:c.question,context:c.context,is_seed:1,seed_batch:'adventurous-2026-12-07',source_photo_id:c.id,owner_id:null,baseline:'[0,0,0,0,0]',feed_limit:100,status:'live',moderation_status:'visible',review_version:0,image:'',original_key:assets.original.key,edited_key:assets.edited.key,framing:JSON.stringify({ratio:.75,original:crop,edited:crop}),seed_metadata:JSON.stringify({marketing_collection:'bold-changes-12',marketing_candidate:true,source:{source_photo_id:c.id}})},assets};})};
 return {folder,manifest,copyPath,assetPath};
}
function run(mutate=()=>{},extraArgs=[]){const f=fixture();try{mutate(f);writeFileSync(join(f.folder,'manifest.json'),JSON.stringify(f.manifest));return spawnSync(process.execPath,[new URL('../scripts/import-adventurous-seeds.mjs',import.meta.url).pathname,'validate','--env','staging',...extraArgs],{encoding:'utf8',env:{...process.env,ONECHANGE_SEED_MANIFEST_DIR:f.folder}});}finally{rmSync(f.folder,{recursive:true,force:true});}}
test('approved twelve-pair manifest validates without credentials or a network request',()=>{const r=run();assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/no network requests/);});
for(const [name,mutate,error] of [
 ['wrong database',f=>f.manifest.database_id='other-db',/Unexpected manifest target/],
 ['legacy batch',f=>f.manifest.seed_batch='launch-2026-11-27',/Unexpected launch batch/],
 ['missing pair',f=>f.manifest.rows.pop(),/exactly 12/],
 ['duplicate public ID',f=>f.manifest.rows[1].values.id=f.manifest.rows[0].values.id,/exactly 12/],
 ['duplicate source',f=>f.manifest.rows[1].values.source_photo_id='151',/151 through 162/],
 ['owner account',f=>f.manifest.rows[0].values.owner_id='user',/Invalid seed record/],
 ['starter votes',f=>f.manifest.rows[0].values.baseline='[1,0,0,0,0]',/Invalid seed record/],
 ['changed copy',f=>writeFileSync(f.copyPath,'{}'),/Final copy changed/],
 ['wrong collection',f=>{const p=f.manifest.rows[0].values;p.seed_metadata=p.seed_metadata.replace('bold-changes-12','other');},/Invalid private marketing markers/],
 ['public tag in image key',f=>{const r=f.manifest.rows[0];r.assets.original.key='comparisons/'+r.values.id+'/seed.jpg';r.values.original_key=r.assets.original.key;},/Invalid neutral asset key/],
 ['unmatched crops',f=>{const v=f.manifest.rows[0].values;const p=JSON.parse(v.framing);p.edited.zoom=2;v.framing=JSON.stringify(p);},/Unmatched framing/],
 ['changed approved asset',f=>writeFileSync(f.assetPath,'different'),/Approved original\/edit changed/]
])test('import refuses '+name,()=>{const r=run(mutate);assert.notEqual(r.status,0);assert.match(r.stderr,error);});
