const DAY=24*60*60*1000;
export function publicationAllowance(dates:string[],now=Date.now()) {
  const current=new Date(now), month=Date.UTC(current.getUTCFullYear(),current.getUTCMonth(),1);
  const monthlyResetsAt=Date.UTC(current.getUTCFullYear(),current.getUTCMonth()+1,1);
  const stamps=dates.map(value=>Date.parse(value.includes('T')?value:value.replace(' ','T')+'Z')).filter(Number.isFinite);
  const monthlyUsed=stamps.filter(time=>time>=month).length;
  const recent=stamps.filter(time=>time>=Math.floor(now/1000)*1000-DAY).sort((a,b)=>a-b), dailyUsed=recent.length;
  // SQL timestamps have second precision and include the exact 24-hour boundary.
  const nextDaily=dailyUsed>=3?recent[dailyUsed-3]+DAY+1000:0;
  const nextPost=Math.max(monthlyUsed>=2?monthlyResetsAt:0,nextDaily);
  return {monthlyLimit:2,monthlyUsed,dailyLimit:3,dailyUsed,monthlyResetsAt:new Date(monthlyResetsAt).toISOString(),nextPostAt:nextPost?new Date(nextPost).toISOString():null};
}
