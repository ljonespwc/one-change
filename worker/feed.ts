export type FeedCandidate = {id:string;owner_id:string|null;change:string;created_at:string;total:number;feed_limit:number;myVote:number|null;status:string};
export function changeCategory(change:string) {
  if (/glasses|frames|spectacles/i.test(change)) return 'glasses';
  if (/beard|shave|moustache|mustache|stubble/i.test(change)) return 'facial hair';
  if (/hair|fringe|bob|bangs|braids/i.test(change)) return 'hair';
  if (/shirt|jacket|dress|coat|outfit|sweater|top|clothes/i.test(change)) return 'clothing';
  if (/earrings|necklace|hat|accessor/i.test(change)) return 'accessories';
  if (/makeup|lipstick|brow/i.test(change)) return 'makeup';
  return 'other';
}
export function orderFeed<T extends FeedCandidate>(candidates:T[], userId:string|undefined, seen:string[], recent:T[], now=Date.now(), random=Math.random, preview=false):T[] {
  const excluded=new Set(seen);
  return candidates.filter(c=>c.status==='live' && (preview || ((!userId || c.owner_id!==userId) && c.myVote===null)) && c.total<c.feed_limit && !excluded.has(c.id))
    .map(c=>{
      const timestamp=Date.parse(c.created_at.includes('T')?c.created_at:c.created_at.replace(' ','T')+'Z');
      const ageHours=Number.isFinite(timestamp)?Math.max(0,(now-timestamp)/3600000):0;
      // Initial-100 needs come first. Within that group, age prevents newer low totals monopolizing exposure.
      let score=Math.max(0,100-c.total)+Math.min(80,ageHours*80/48);
      const category=changeCategory(c.change);
      if (recent.at(-1) && changeCategory(recent.at(-1)!.change)===category) score-=35;
      score-=recent.slice(-3).filter(r=>changeCategory(r.change)===category).length*10;
      if (c.owner_id && recent.slice(-3).some(r=>r.owner_id===c.owner_id)) score-=40;
      return {item:c,tier:c.total<100?0:1,score:score+random()*4};
    }).sort((a,b)=>a.tier-b.tier || b.score-a.score || a.item.id.localeCompare(b.item.id)).map(c=>c.item);
}
