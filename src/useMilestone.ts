import { useEffect, useRef, useState } from 'react';
import { readResponse } from './comparison';
import type { MilestoneNotice } from './milestones';

// Claim only when the UI can present it. The database arbitrates parallel tabs.
export function useMilestone(userId: string | undefined, ready: boolean, version: string) {
  const [claimed, setClaimed] = useState<{userId:string;notice:MilestoneNotice} | null>(null);
  const inFlight = useRef(false);
  const notice = claimed && claimed.userId === userId ? claimed.notice : null;
  useEffect(() => {
    if (!userId || !ready || notice) return;
    let stopped = false;
    async function check() {
      if (stopped || document.visibilityState !== 'visible' || inFlight.current) return;
      inFlight.current = true;
      try {
        const value = await fetch('/api/milestones/claim', {method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:'{}'})
          .then(readResponse<MilestoneNotice | null>);
        // Keep claimed notices through same-account navigation; rendering waits
        // for ready and another account can never see this account's payload.
        if (value) setClaimed({userId:userId!,notice:value});
      } catch { /* Voting and results remain usable; a later check can retry. */ }
      finally { inFlight.current = false; }
    }
    const initial = window.setTimeout(check, 500);
    const timer = window.setInterval(check, 30_000);
    window.addEventListener('focus', check);
    document.addEventListener('visibilitychange', check);
    return () => { stopped=true;clearTimeout(initial);clearInterval(timer);window.removeEventListener('focus',check);document.removeEventListener('visibilitychange',check); };
  }, [userId, ready, version, notice]);
  return {notice, dismiss: () => setClaimed(null)};
}
