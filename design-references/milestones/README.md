# Local milestone review

Run `npm run preview:milestones` from the repository. The server binds only to `127.0.0.1:3462` and uses existing dependencies and assets.

- [Ten-opinion unlock](http://localhost:3462/c/maya-fringe?celebrate=unlock)
- [120 opinions received](http://localhost:3462/your-comparisons/jules-copper-hair?celebrate=complete)
- [Persistent results invitation](http://localhost:3462/your-comparisons/jules-copper-hair)
- [Posting allowance used](http://localhost:3462/your-comparisons/jules-copper-hair?celebrate=complete&allowance=used)

This is a replayable visual-review harness, separate from the real milestone integration. It uses the existing app header, native dialog, voting screen, creator flow, comparison photos, result distribution and reaction characters. The same approved card is now integrated into the actual private results flow. Shared reusable visuals live in `src/MilestoneCelebration.tsx` and `src/milestones.css`.

All counts, session data and creator history are fictional. The review server never opens D1/R2, sends mail or saves uploads/votes; the milestone claim returns no event and other non-GET API requests return 405. Clicking the main actions opens the relevant local page. Reloading either celebration URL replays it. No preview route is added to the normal application build.

Automatic triggers, durable delivery markers and real results integration are implemented under SPEC C60. This harness intentionally replays the visuals without using those database markers; RELEASE.md records deployment status.

Validation: `npm run typecheck` and `npx tsc --project design-references/milestones/tsconfig.json`; browser review at default desktop, 390 × 844 and 320 × 568, including Escape dismissal, action destinations, posting-limit variant and reduced motion. The smallest viewport scrolls inside the dialog; the page has no horizontal overflow.
