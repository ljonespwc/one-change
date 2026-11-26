import type { Comparison } from './comparison';
export function lookStatus(item:Comparison) {
  if(item.status==='retired') return {label:'Voting closed',detail:'Your photos and final results are saved here for you.',tone:'closed'};
  if(item.inFeed) return {label:'Being shown to voters',detail:'Your change is in the voting feed. Share it with friends for more opinions.',tone:'live'};
  return {label:'Still open through your link',detail:'Your change has finished its turn in the feed. Friends can still vote through your link.',tone:'link-only'};
}
