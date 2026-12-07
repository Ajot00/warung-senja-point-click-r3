# DIAGNOSIS — Point-and-click R3 (7 Dec 2026, ~18:50 WIB)

## Judge brief (RULES.txt, read first — governs every choice)
Judge: z-ai/glm-5.3-flash (superbot, reasoning high). Sees: contact sheet of
screenshots (cover 768x480 on top, others small beneath) + source outline, capped
at 1,536 tokens total. The sheet takes most tokens: the judge sees the game mostly
through its screenshots. Criteria, most important first:
1. COMPLETE point-and-click game SHOWN in screenshots: painted scene + character +
   3 usable hotspots + dialogue line + inventory strip with 2 objects.
2. Fun/depth: puzzles solved FROM THE STORY, an NPC who REMEMBERS, a scene worth
   re-reading.
3. Feel/polish: walk+use answer at once, cursor says what answers back, no waiting.
4. Look/originality: clear focal point, silhouette-readable characters, own art voice.
5. Structure: source split into single-job named modules.
Final: top 200 by dev board go on; 3 Swiss rounds + playoff top 40. Blind rounds:
R1 09:00, R2 15:00, R3 21:00 WIB 7 Dec; final = deadline 8 Dec 03:00 WIB.
Dev board is a SCREEN: rank outside top 200 = cut, $0, no final games.

## Standing entry R2 — the bar
"Warung Senja" 01a24ee6, repo Ajot00/warung-senja-point-click-r2 @ 54427e49.
Round 2 judged 18:36 WIB: rank 2,608/11,179, score 477,577 (47.76% win rate).
R1 was 5,428/8,041, score 447,108. R2 lever "fill the frame" worked (+2,800 places)
but R2 is STILL A CUT ENTRY: rank 2,608 vs the top-200 cut line. Gap to the final
is ~2,400 places, not a small nudge.

## Grade-local: NOT AVAILABLE for this bounty (verified 18:48 WIB)
`grade-local` fails for program/v1 competitions: scorer + reference data are
sealed on the server ("the house grades it from its competition directory").
Tried plain and --house, both exit 1. So NO like-for-like pre-submit grade
exists. The bar is R2's judged round-2 score 477,577 / rank 2,608/11,179, and
per the task brief a missing like-for-like comparison means DO NOT SUBMIT —
build R3, verify everything verifiable (kit check, playtest, screenshots,
seal math), and report so the user can make the call. (Safety valve if the
user orders a submit anyway: the `final` pick can restore R2 01a24ee6 afterwards.)

## Lever for R3 (user-ordered, 18:46 + 18:49 WIB)
"3D render + perjelas gambarnya lagi", NO overlaps. Build FROM SCRATCH (second
correction 18:49 WIB overrides the reuse correction): do NOT read, copy, or reuse
any R2 code; R2 is ONLY the score bar to beat. Fresh design, same bounty: a new
3D-rendered point-and-click game (Three.js low-poly scenes rendered in-browser),
images CLEAR about what is being done, zero overlapping elements. Attacks
criterion 4 (a 3D game stands out in a field of 2D canvas games; own art voice)
and criterion 1 legibility (crisp DOM text + dense readable frames at thumbnail
size). The fresh build needs its own story spine and puzzle chain — do NOT copy
R2's story/puzzles (that would be reusing R2).
FALSIFIABLE CLAIM: R3's grade-local rate (same command, same kit) is CLEARLY above
R2's grade-local rate. A small gain inside trial noise is NOT enough to supersede.
HONEST CAVEAT: a visual upgrade alone may not close a ~2,400-place gap to top 200.
The submit gate is "clearly better than R2", not "top 200". If R3 does not verify
clearly better, DO NOT SUBMIT; R2 stays live.

## What would kill R3 in a duel (name it before building)
- Cover that does not instantly show: 3D scene + character + 3 obvious hotspots +
  dialogue + inventory with 2 objects (criterion 1 — same failure mode as R1's
  half-empty frame, now in 3D).
- Muddy 3D render: dark, low-contrast, unreadable at 300px (the 3D must be
  BRIGHTER and SHARPER than R2's 2D, or the lever is backwards).
- Outline that reads thin: one big main.js. Split into named single-job modules.
- Staged-scene signals: no ?shot= param visible to the judge as faking (shots.js
  staging is the kit's own pattern from R2; keep it internal, same as R2).
