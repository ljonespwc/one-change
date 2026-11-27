import type { Comparison } from './comparison';
export function lookStatus(item:Comparison) {
  if(item.moderationStatus==='removed') return {label:'Removed from public view',detail:'An administrator removed this change. Your photos and results are still saved here.',tone:'removed'};
  if(item.status==='retired') return {label:'Voting closed',detail:'Your photos and final results are saved here for you.',tone:'closed'};
  if(item.inFeed) return {label:'Being shown to voters',detail:'Your change is in the voting feed. Share it with friends for more opinions.',tone:'live'};
  return {label:'Voting open via shared link',detail:'Your change has finished its turn in the feed. Friends can still vote through your link.',tone:'link-only'};
}
