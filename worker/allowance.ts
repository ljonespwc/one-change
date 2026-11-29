const DAY=24*60*60*1000;
export function publicationAllowance(dates:string[],now=Date.now()) {
  const stamps=dates.map(value=>Date.parse(value.includes('T')?value:value.replace(' ','T')+'Z')).filter(Number.isFinite);
  const recent=stamps.filter(time=>time>=Math.floor(now/1000)*1000-DAY).sort((a,b)=>a-b), dailyUsed=recent.length;
  // SQL timestamps have second precision and include the exact 24-hour boundary.
  const nextPost=dailyUsed>=3?recent[dailyUsed-3]+DAY+1000:0;
  return {dailyLimit:3,dailyUsed,nextPostAt:nextPost?new Date(nextPost).toISOString():null};
}
