// Scoped twelve-pair operator, adapted from the verified 110-pair import: explicit environment, matching manifest, fixed existing resource IDs.
// No deployment, account/vote transfer, overwrites or deletion. Production import requires launch authorization.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
import {isDeepStrictEqual} from 'node:util';
const args=process.argv.slice(2),mode=args[0]||'check';
const env=args.includes('--env')?args[args.indexOf('--env')+1]:undefined;
if(!['staging','production'].includes(env))throw Error('Explicit --env staging or --env production is required.');
const expectZeroVotes=args.includes('--expect-zero-votes');
if(!['validate','check','upload','import','verify'].includes(mode))throw Error('Use validate, check, upload, import or verify; this release cannot migrate schema.');
const root=process.env.ONECHANGE_IMPORT_ROOT||resolve(dirname(fileURLToPath(import.meta.url)),'..');
if(!process.env.ONECHANGE_SEED_MANIFEST_DIR)throw Error('Explicit private manifest folder is required.');
const folder=resolve(process.env.ONECHANGE_SEED_MANIFEST_DIR);
const manifestBytes=readFileSync(folder+'/manifest.json'),m=JSON.parse(manifestBytes),hash=b=>createHash('sha256').update(b).digest('hex');
const config=JSON.parse(readFileSync(root+'/wrangler.jsonc','utf8')),target=config.env[env];
const expected=env==='production'?{account_id:'d797a92605515e2f17988d4ce8ced066',database_id:'0385e20c-90bd-480a-bad4-4383d3004413',database_name:'one-change-production',bucket:'one-change-production-images',origin:'https://onechange.me'}:{account_id:'d797a92605515e2f17988d4ce8ced066',database_id:'fb313b39-17cf-4f9a-a1bb-609f305fe6e9',database_name:'one-change-staging',bucket:'one-change-staging-images',origin:'https://one-change-staging.lancecj-github.workers.dev'};
for(const [k,v] of Object.entries(expected))if(m[k]!==v)throw Error('Unexpected manifest target '+k);
if(target.name!=='one-change-'+env||target.account_id!==expected.account_id||target.d1_databases[0].database_id!==expected.database_id||target.r2_buckets[0].bucket_name!==expected.bucket||target.vars.APP_ORIGIN!==expected.origin)throw Error('Environment bindings changed. Stop and review.');
if(m.migration!=='0023_seed_comparisons.sql'||m.seed_batch!=='adventurous-2026-12-07')throw Error('Unexpected launch batch or migration.');
if(m.rows.length!==12||new Set(m.rows.map(r=>r.values.id)).size!==12)throw Error('Expected exactly 12 unique approved pairs.');
if(hash(readFileSync(m.copy_source))!==m.copy_source_sha256)throw Error('Final copy changed; rebuild and reverify manifest.');
const finalRows=new Map(JSON.parse(readFileSync(m.copy_source,'utf8')).rows.map(r=>[r.id,r]));
const approvedCopy=JSON.parse(readFileSync(m.copy_source,'utf8'));
if(approvedCopy.status!=='approved_by_user_for_staging_and_production'||approvedCopy.marketing_collection!=='bold-changes-12'||approvedCopy.marketing_candidate!==true)throw Error('Approved copy and collection markers required.');
if(JSON.stringify(m.rows.map(r=>r.values.source_photo_id).sort())!==JSON.stringify(Array.from({length:12},(_,i)=>String(151+i))))throw Error('Expected source photos 151 through 162 exactly once.');
if(m.rows.filter(r=>r.values.context).length!==8)throw Error('Expected eight approved comments.');
for(const row of m.rows){
 const v=row.values,p=finalRows.get(v.source_photo_id);
 if(!p||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v.id)||v.name!==p.name||v.description!==p.question||v.context!==p.context||v.is_seed!==1||v.seed_batch!==m.seed_batch||v.owner_id!==null||v.baseline!=='[0,0,0,0,0]')throw Error('Invalid seed record '+v.id);
 const metadata=JSON.parse(v.seed_metadata),framing=JSON.parse(v.framing);
 if(metadata.marketing_collection!=='bold-changes-12'||metadata.marketing_candidate!==true||metadata.source.source_photo_id!==v.source_photo_id)throw Error('Invalid private marketing markers '+v.id);
 if(v.feed_limit!==100||v.status!=='live'||v.moderation_status!=='visible'||v.review_version!==0||v.image!=='')throw Error('Unexpected publishing state '+v.id);
 if(framing.ratio!==0.75)throw Error('Expected approved 3:4 crop '+v.id);
 for(const side of ['original','edited']){
  const a=row.assets[side],f=framing[side];
  if(!a||v[side+'_key']!==a.key||!a.key.startsWith('comparisons/'+v.id+'/')||/seed|marketing|adventurous|bold-changes/.test(a.key))throw Error('Invalid neutral asset key '+v.id);
  if(a.width!==f.width||a.height!==f.height||f.x<0||f.x>1||f.y<0||f.y>1||f.zoom<1||f.zoom>3)throw Error('Invalid framing '+v.id);
  if(hash(readFileSync(a.approved_path))!==a.approved_sha256)throw Error('Approved original/edit changed '+v.id);
 }
 if(['x','y','zoom'].some(k=>framing.original[k]!==framing.edited[k]))throw Error('Unmatched framing '+v.id);
 for(const asset of Object.values(row.assets))if(hash(readFileSync(asset.path))!==asset.sha256)throw Error('Local image changed '+asset.key);
}
if(mode==='validate'){console.log('Validated twelve approved pairs and private markers; no network requests.');process.exit(0);}
const credential=JSON.parse(execFileSync(root+'/node_modules/.bin/wrangler',['auth','token','--json','--config',root+'/wrangler.jsonc','--env',env],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']}));
if(!credential.token)throw Error('Existing Wrangler token unavailable');
const apiRoot='https://api.cloudflare.com/client/v4/accounts/'+m.account_id;
async function request(path,init={}){
 const response=await fetch(apiRoot+path,{...init,headers:{Authorization:'Bearer '+credential.token,...init.headers},signal:AbortSignal.timeout(120000)});
 return response;
}
async function api(path,init={}){
 const response=await request(path,init),data=await response.json();
 if(!response.ok||data.success===false)throw Error('Cloudflare API '+response.status+' '+JSON.stringify(data.errors));
 return data.result;
}
async function queries(batch){
 const result=await api('/d1/database/'+m.database_id+'/query',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({batch})});
 if(result.some(r=>r.success===false))throw Error('D1 query failed');return result;
}
async function query(sql,params=[]){return (await queries([{sql,params}]))[0].results;}
function save(name,data){writeFileSync(folder+'/'+name+'.json',JSON.stringify(data,null,2)+'\n');}
async function mapLimit(items,limit,fn){let next=0;const output=new Array(items.length);const settled=await Promise.allSettled(Array.from({length:Math.min(limit,items.length)},async()=>{while(next<items.length){const index=next++;output[index]=await fn(items[index],index);}}));const failed=settled.find(r=>r.status==='rejected');if(failed)throw failed.reason;return output;}
function verifyExisting(rows){const map=new Map(rows.map(r=>[r.id,r]));for(const row of m.rows){const old=map.get(row.values.id);if(old)for(const [k,v] of Object.entries(row.values))if(old[k]!==v)throw Error('Existing row conflicts: '+row.values.id+' '+k);}return map;}
const schema=await query('PRAGMA table_info(comparisons)'),columnNames=new Set(schema.map(r=>r.name));
const oldRows=await query('SELECT * FROM comparisons ORDER BY id');
const foreignBatch=oldRows.filter(r=>r.seed_batch===m.seed_batch&&!m.rows.some(p=>p.values.id===r.id));
if(foreignBatch.length)throw Error('Batch already exists under other IDs; refusing duplicates.');
if(!['is_seed','seed_batch','source_photo_id','seed_metadata'].every(k=>columnNames.has(k)))throw Error('Existing seed schema required; no migration is authorized by this operator.');

if(mode==='check'){
 if(columnNames.has('is_seed'))verifyExisting(oldRows);
 else if(oldRows.some(r=>m.rows.some(p=>p.values.id===r.id)))throw Error('Seed IDs already exist without seed schema.');
 console.log(JSON.stringify({mode,target:m.database_name,pairs:12,backgrounds:m.counts.backgrounds,files:24,bytes:m.counts.delivery_bytes,existing_rows:oldRows.length,seed_schema:columnNames.has('is_seed'),copy_sha256:m.copy_source_sha256}));
}else if(mode==='upload'){
 verifyExisting(oldRows);
 const assets=m.rows.flatMap(r=>Object.values(r.assets));let completed=0;
 const results=await mapLimit(assets,4,async asset=>{
  const path='/r2/buckets/'+m.bucket+'/objects/'+asset.key.split('/').map(encodeURIComponent).join('/');
  const existing=await request(path);let action='already_present';
  if(existing.status===404){
   action='uploaded';const bytes=readFileSync(asset.path);
   const result=await request(path,{method:'PUT',headers:{'Content-Type':asset.mime,'Content-Length':String(bytes.length),'cf-r2-data-catalog-check':'true'},body:bytes});
   if(!result.ok)throw Error('R2 put failed '+result.status+' '+asset.key);
   await result.arrayBuffer();
  }else{
   if(!existing.ok)throw Error('R2 existence check failed '+existing.status+' '+asset.key);
   if(hash(Buffer.from(await existing.arrayBuffer()))!==asset.sha256)throw Error('Existing object differs; refusing overwrite '+asset.key);
  }
  const verified=await request(path);if(!verified.ok)throw Error('R2 readback failed '+asset.key);
  const bytes=Buffer.from(await verified.arrayBuffer());if(hash(bytes)!==asset.sha256)throw Error('R2 hash mismatch '+asset.key);
  completed++;if(completed%20===0)console.log('Verified '+completed+'/24 uploaded images');
  return {key:asset.key,sha256:asset.sha256,bytes:bytes.length,action};
 });
 save('uploaded-images',{at:new Date().toISOString(),manifest_sha256:hash(manifestBytes),bucket:m.bucket,files:results});
 console.log(JSON.stringify({mode,verified:results.length,uploaded:results.filter(r=>r.action==='uploaded').length}));
}else if(mode==='import'){
 if(!columnNames.has('is_seed'))throw Error('Apply only seed migration first.');
 const uploaded=JSON.parse(readFileSync(folder+'/uploaded-images.json','utf8'));
 if(uploaded.manifest_sha256!==hash(manifestBytes)||uploaded.files.length!==24)throw Error('Matching 24-image upload verification required.');
 for(const row of m.rows)for(const a of Object.values(row.assets))if(!uploaded.files.some(f=>f.key===a.key&&f.sha256===a.sha256))throw Error('Missing verified asset '+a.key);
 const existing=verifyExisting(oldRows),pending=m.rows.filter(r=>!existing.has(r.values.id));
 const beforeRowsFile=folder+'/before-import-comparisons.json';
 if(!existsSync(beforeRowsFile))writeFileSync(beforeRowsFile,JSON.stringify(oldRows,null,2)+'\n');
 if(pending.length){
  save('import-recovery',await api('/d1/database/'+m.database_id+'/time_travel/bookmark'));
  for(let i=0;i<pending.length;i+=20){
   await queries(pending.slice(i,i+20).map(({values:v})=>{const cols=Object.keys(v);return {sql:'INSERT INTO comparisons('+cols.join(',')+',position,created_at) SELECT '+cols.map(()=>'?').join(',')+",COALESCE(MAX(position),0)+1,CURRENT_TIMESTAMP FROM comparisons",params:cols.map(k=>k==='baseline'?'[0,0,0]':v[k])};}));
   console.log('Imported '+Math.min(i+20,pending.length)+'/'+pending.length+' new comparisons');
  }
 }
 const after=await query('SELECT * FROM comparisons ORDER BY id');verifyExisting(after);
 for(const old of oldRows){const current=after.find(r=>r.id===old.id);if(!current||Object.entries(old).some(([k,v])=>current[k]!==v))throw Error('Pre-existing row changed '+old.id);}
 if(m.rows.some(r=>!after.some(a=>a.id===r.values.id)))throw Error('Missing seed after import');
 save(pending.length?'import-receipt':'import-recheck',{at:new Date().toISOString(),manifest_sha256:hash(manifestBytes),imported:pending.length,already_present:12-pending.length,seed_ids:m.rows.map(r=>r.values.id),preexisting_rows_preserved:true,target:m.database_name});
 console.log(JSON.stringify({mode,imported:pending.length,already_present:12-pending.length,preexisting_rows_preserved:true}));
}else if(mode==='verify'){
 verifyExisting(oldRows);
 if(m.rows.some(r=>!oldRows.some(a=>a.id===r.values.id)))throw Error('Missing seed');
 const publicResponse=await fetch(m.origin+'/api/comparisons',{signal:AbortSignal.timeout(120000)});
 if(!publicResponse.ok)throw Error('Public comparison API failed '+publicResponse.status);
 const publicRows=await publicResponse.json();
 const forbidden=['is_seed','seed_batch','source_photo_id','seed_metadata','marketing_collection','marketing_candidate'];
 if(publicRows.some(r=>forbidden.some(k=>k in r)))throw Error('Private markers leaked through public API.');
 for(const row of m.rows){const v=row.values,p=publicRows.find(r=>r.id===v.id);if(!p||p.name!==v.name||p.description!==v.description||p.context!==v.context||!isDeepStrictEqual(p.framing,JSON.parse(v.framing))||(expectZeroVotes&&(p.total!==0||p.counts.some(n=>n!==0)))||p.inFeed!==(p.total<v.feed_limit))throw Error('Public comparison mismatch '+v.id);}
 let count=0;
 const media=await mapLimit(m.rows.flatMap(r=>Object.entries(r.assets).map(([side,asset])=>({id:r.values.id,side,asset}))),4,async ({id,side,asset})=>{
  const response=await fetch(m.origin+'/api/comparisons/'+id+'/image/'+side,{signal:AbortSignal.timeout(120000)});if(!response.ok)throw Error('App image failed '+id+' '+side+' '+response.status);
  const bytes=Buffer.from(await response.arrayBuffer()),digest=hash(bytes);if(digest!==asset.sha256||response.headers.get('content-type')!==asset.mime)throw Error('App image differs '+id+' '+side);
  if(++count%20===0)console.log('Verified '+count+'/24 app-served images');return {id,side,sha256:digest,mime:asset.mime};
 });
 const checks=await queries([{sql:'PRAGMA foreign_key_check',params:[]},{sql:'SELECT COUNT(*) AS votes FROM votes',params:[]},{sql:'SELECT COUNT(*) AS accounts FROM user',params:[]},{sql:'SELECT COUNT(*) AS emails FROM completion_emails',params:[]},{sql:'SELECT is_seed,seed_batch,COUNT(*) AS total FROM comparisons GROUP BY is_seed,seed_batch',params:[]}]);
 if(checks[0].results.length)throw Error('Foreign key violations');
 const feedResponse=await fetch(m.origin+'/api/feed');if(!feedResponse.ok)throw Error('Feed unavailable');const feed=await feedResponse.json();if(!feed.length||feed.some(r=>!r.inFeed))throw Error('Feed eligibility failed');
 if(feed.some(r=>forbidden.some(k=>k in r)))throw Error('Private markers leaked through feed API.');
 save(env+'-verification',{at:new Date().toISOString(),copy_sha256:m.copy_source_sha256,public_comparisons:12,all_copy_and_framing_match:true,all_counts_zero:m.rows.every(r=>publicRows.find(p=>p.id===r.values.id).total===0),all_seed_rows_match:true,media_verified:media,checks,feed_count:feed.length,feed_ids:feed.map(r=>r.id)});
 console.log(JSON.stringify({mode,comparisons:12,app_images:24,copy_and_framing_match:true,zero_votes:m.rows.every(r=>publicRows.find(p=>p.id===r.values.id).total===0),feed_count:feed.length,counts:checks.slice(1).map(c=>c.results)}));
}
