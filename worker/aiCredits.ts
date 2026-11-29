type PackageRow={id:string;purchase_id:string;original_ref:string;proposed_change:string;format:'alternatives'|'edits'};
type OutputRow={id:string;package_id:string;slot:number;parent_id:string|null;status:'processing'|'delivered'|'failed';result_key:string|null};
export async function aiPackages(db:D1Database,userId:string) {
  await db.prepare("UPDATE test_ai_outputs SET status='failed' WHERE status='processing' AND created_at<datetime('now','-15 minutes') AND package_id IN (SELECT a.id FROM test_ai_packages a JOIN test_purchases p ON p.id=a.purchase_id WHERE p.user_id=?)").bind(userId).run();
  const packages=(await db.prepare('SELECT a.*,p.held_units AS blocked,(SELECT id FROM generation_drafts WHERE package_id=a.id ORDER BY updated_at DESC LIMIT 1) AS draft_id FROM test_ai_packages a JOIN test_credit_balances p ON p.id=a.purchase_id WHERE p.user_id=? ORDER BY a.created_at DESC').bind(userId).all<PackageRow & {blocked:number}>()).results;
  return Promise.all(packages.map(async pack=>({...pack,outputs:(await db.prepare('SELECT id,slot,parent_id,status FROM test_ai_outputs WHERE package_id=? ORDER BY created_at,id').bind(pack.id).all()).results})));
}
export async function startAiPackage(db:D1Database,userId:string,id:string,purchaseId:string,original:string,change:string,format:'alternatives'|'edits'='edits') {
  const purchase=await db.prepare("SELECT id FROM test_purchases WHERE id=? AND user_id=? AND package='ai'").bind(purchaseId,userId).first();
  if(!purchase)throw Error('purchase_not_found');
  const existing=await db.prepare('SELECT * FROM test_ai_packages WHERE id=? OR purchase_id=?').bind(id,purchaseId).first<PackageRow>();
  if(existing) {
    if(existing.purchase_id!==purchaseId || existing.original_ref!==original || existing.proposed_change!==change || existing.format!==format)throw Error('ai_context_changed');
    return existing;
  }
  await db.prepare('INSERT INTO test_ai_packages(id,purchase_id,original_ref,proposed_change,format) VALUES(?,?,?,?,?)').bind(id,purchaseId,original,change,format).run();
  return {id,purchase_id:purchaseId,original_ref:original,proposed_change:change,format};
}
export async function reserveAiOutput(db:D1Database,userId:string,packageId:string,id:string,slot:number,parentId:string|null) {
  const pack=await db.prepare('SELECT a.* FROM test_ai_packages a JOIN test_purchases p ON p.id=a.purchase_id WHERE a.id=? AND p.user_id=?').bind(packageId,userId).first<PackageRow>();
  if(!pack)throw Error('purchase_not_found');
  const existing=await db.prepare('SELECT * FROM test_ai_outputs WHERE id=?').bind(id).first<OutputRow>();
  if(existing) {
    if(existing.package_id!==packageId || existing.slot!==slot || existing.parent_id!==parentId)throw Error('ai_request_changed');
    return {output:existing,created:false};
  }
  await db.prepare("UPDATE test_ai_outputs SET status='failed' WHERE package_id=? AND status='processing' AND created_at<datetime('now','-15 minutes')").bind(packageId).run();
  await db.prepare("INSERT INTO test_ai_outputs(id,package_id,slot,parent_id,status) VALUES(?,?,?,?,'processing')").bind(id,packageId,slot,parentId).run();
  return {output:{id,package_id:packageId,slot,parent_id:parentId,status:'processing',result_key:null} as OutputRow,created:true};
}
export async function finishAiOutput(db:D1Database,id:string,resultKey:string|null) {
  if(resultKey) {
    const result=await db.prepare("UPDATE test_ai_outputs SET status='delivered',result_key=? WHERE id=? AND status='processing' AND EXISTS(SELECT 1 FROM test_ai_packages a JOIN test_credit_balances p ON p.id=a.purchase_id WHERE a.id=test_ai_outputs.package_id AND p.status='paid' AND p.held_units=0)").bind(resultKey,id).run();
    if(result.meta.changes)return true;
  }
  await db.prepare("UPDATE test_ai_outputs SET status='failed' WHERE id=? AND status='processing'").bind(id).run();
  return false;
}

// Explicitly local test-only adapter. It saves a labelled SVG test artifact,
// exercises the same reservations/storage/failure path, and makes no model call.
export async function simulateAiOutput(db:D1Database,images:R2Bucket,userId:string,packageId:string,id:string,slot:number,parentId:string|null,fail:boolean) {
  const reservation=await reserveAiOutput(db,userId,packageId,id,slot,parentId);
  if(!reservation.created)return reservation.output;
  const key=`test-ai/${userId}/${packageId}/${id}.svg`;
  try {
    if(fail)throw Error('Simulated generation failure');
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320"><rect width="480" height="320" fill="#f1edf9"/><text x="240" y="140" text-anchor="middle" font-family="sans-serif" font-size="24" fill="#422c72">Sandbox output ${slot}</text><text x="240" y="185" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#422c72">No AI image was generated</text></svg>`;
    await images.put(key,svg,{httpMetadata:{contentType:'image/svg+xml'}});
    if(!await finishAiOutput(db,id,key))await images.delete(key);
  } catch {
    await finishAiOutput(db,id,null);
    await images.delete(key);
  }
  return await db.prepare('SELECT id,slot,parent_id,status FROM test_ai_outputs WHERE id=?').bind(id).first();
}
