export type FeedCandidate = {id:string;owner_id:string|null;change:string;created_at:string;total:number;feed_limit:number;myVote:number|null;status:string;is_seed?:number};
export function changeCategory(change:string) {
  const text=change.replace(/[‐‑‒–—]/g,'-');
  // Match the changed feature before incidental words such as "chin-length" or "curly top".
  if (/\b(tattoos?|ink)\b/i.test(text)) return 'tattoos';
  if (/\b(pierc(?:e|ed|ing|ings)|septum|nostril|earrings?|(?:nose|ear|lip|eyebrow)\s+(?:rings?|hoops?|studs?))\b/i.test(text)) return 'piercings';
  if (/\b(glasses|eyeglasses|sunglasses|frames|spectacles|contacts|contact lenses)\b/i.test(text)) return 'glasses';
  if (/\b(beards?|moustaches?|mustaches?|stubble|goatees?|sideburns?)\b/i.test(text)) return 'facial hair';
  if (/\b(hair(?:s|cuts?|styles?|lines?|pieces?)?|fringes?|bobs?|bangs|braids?|plaits?|pixies?|curls?|curly|waves?|wavy|locs|dreadlocks|buzz(?:cuts?)?|quiffs?|fades?|bald|balding|toup[eé]e|hairpeice|scalp micropigmentation|smp|split[- ]dye|textured (?:crop|top)|top[- ]?knot)\b/i.test(text)
    || /\bshav(?:e|ed|ing)\b[^.!?]*\bhead\b/i.test(text)) return 'hair';
  if (/\b(shave|shaved|shaven|shaving)\b/i.test(text)) return 'facial hair';
  if (/\b(make[- ]?up|lipstick|lip (?:colou?r|gloss)|eye[- ]?liner|eye[- ]?shadow|mascara|eyebrows?|brows?|bare[- ]faced)\b/i.test(text)) return 'makeup';
  if (/\blips?\b/i.test(text)) return 'lips';
  if (/\b(nose|chin|jaw(?:line)?|cheeks?|forehead|face[- ]?lift|neck[- ]?lift|botox|fillers?|rhinoplasty|otoplasty|blepharoplasty|eyelids?|under[- ]eye|smile lines|wrinkles?)\b/i.test(text)) return 'cosmetic';
  if (/\b(teeth|tooth|dental|veneers?|smile|braces)\b/i.test(text)) return 'teeth';
  if (/\b(glp[- ]?1|ozempic|wegovy|weight|slimmer|leaner|waist|muscles?|muscular|abs|toned)\b/i.test(text)) return 'body';
  if (/\b(shirts?|jackets?|dress(?:es)?|coats?|outfits?|sweaters?|tops?|clothes|clothing)\b/i.test(text)) return 'clothing';
  if (/\b(necklaces?|hats?|accessor(?:y|ies))\b/i.test(text)) return 'accessories';
  return 'other';
}
export function orderFeed<T extends FeedCandidate>(candidates:T[], userId:string|undefined, seen:string[], recent:T[], now=Date.now(), random=Math.random, preview=false):T[] {
  const excluded=new Set(seen);
  const lastThree=recent.slice(-3);
  const categories=lastThree.map(r=>changeCategory(r.change));
  return candidates.filter(c=>c.status==='live' && (preview || ((!userId || c.owner_id!==userId) && c.myVote===null)) && c.total<c.feed_limit && !excluded.has(c.id))
    .map(c=>{
      const timestamp=Date.parse(c.created_at.includes('T')?c.created_at:c.created_at.replace(' ','T')+'Z');
      const ageHours=Number.isFinite(timestamp)?Math.max(0,(now-timestamp)/3600000):0;
      // Within members and seeds separately, keep initial-100 needs and existing urgency/variety scoring.
      let score=Math.max(0,100-c.total)+Math.min(80,ageHours*80/48);
      const category=changeCategory(c.change);
      if (categories.at(-1)===category) score-=35;
      score-=categories.filter(value=>value===category).length*10;
      if (c.owner_id && lastThree.some(r=>r.owner_id===c.owner_id)) score-=40;
      // Untagged legacy rows retain normal priority; only the explicit seed flag demotes a row.
      return {item:c,seedTier:c.is_seed===1?1:0,tier:c.total<100?0:1,score:score+random()*4};
    }).sort((a,b)=>a.seedTier-b.seedTier || a.tier-b.tier || b.score-a.score || a.item.id.localeCompare(b.item.id)).map(c=>c.item);
}
