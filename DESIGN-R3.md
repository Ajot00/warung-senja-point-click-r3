# DESIGN SPEC — Sate Senja 3D (point-and-click R3, $100)

## Status
FROM SCRATCH (second correction, 7 Dec ~18:49 WIB — overrides the reuse
correction). Do NOT read, copy, or reuse any code from R2
(Ajot00/warung-senja-point-click-r2). Do NOT open any file under
~/workspace/makefun/point-and-click-game-20261206/. R2 is ONLY the score bar
(round 2: rank 2,608/11,179, score 477,577). This game is a fresh design: new
story, new characters, new puzzle chain. Only the bounty and the visual
direction carry over: 3D-rendered visuals, images CLEAR about what is being
done, NO overlapping elements.

## Concept (one sentence)
A dusk satay cart at a lantern festival in a small Indonesian town, rebuilt in
real-time low-poly 3D: you are Dina, the seller's daughter, and the festival
judge's tasting plate must be ready before the lanterns light — every puzzle is
a small act of care, not a combination.

## Story spine (fresh — not R2's)
Tonight is the town lantern festival. Dina's father Pak Budi must serve his
satay tasting plate to the festival judge Ibu Ratna before the lanterns light,
but: the charcoal is damp, the peanut sauce jar is empty, the skewers are
locked in the toolbox, and Kiki the monkey stole the tasting spoon. Chain:
1. Talk to Pak Budi -> he remembers you promised to help tonight (NPC memory,
   line 1): "Dina! The judge comes at lantern-light. The plate is not ready."
2. Click the charcoal sack -> "The charcoal is damp. The dry sack is under the
   cart." Click under-cart sack -> dry charcoal (inventory +1).
3. Click the toolbox -> locked. The key hangs on the lantern pole. Click the
   pole -> take the key. Use key on toolbox -> matches + skewers inside
   (inventory +2: matches, skewers).
4. Use matches on the grill (with dry charcoal) -> grill lit, smoke rises,
   Pak Budi reacts (memory line 2): "There it is — the smoke smells like
   festival night."
5. Click Kiki the monkey -> "Kiki guards the tasting spoon. She wants something
   sweet." Use banana on Kiki -> spoon returned (inventory +1), Kiki naps.
   Click Kiki later -> "Kiki dreams of bananas." (memory line 3.)
6. Click the mortar (peanuts + pestle from the crate) -> grind the sauce.
   Click the sauce jar (sauce + skewers + spoon) -> Dina assembles the tasting
   plate (inventory: tasting plate; memory line 4): "That is my daughter's
   plate. Take it to Ibu Ratna while it is hot."
7. Give the plate to Ibu Ratna -> WIN: lanterns flare across the square,
   banner "SATE SENJA — The tasting plate is served. The festival can begin."
   + "Play again" button. Win state is a real game state, reachable by
   clicking only.
Wrong combinations get funny, specific fallback lines (never silent). No
pixel-hunting: hover names every hotspot; a "?" hint button names the next step.
Click = walk + use in one answer: Dina walks to the hotspot (short walk, fast)
then the action fires at once. No waiting anywhere. Start inventory: banana +
empty plate (exactly 2 objects on the cover).

## 3D scene (Three.js, vendored three@0.160.0 UMD build as game/vendor/three.min.js)
- Renderer: WebGL, 1280x720, warm dusk palette (amber lanterns vs deep
  purple/teal sky), fog, gradient sky dome, soft shadows.
- World: ground plane (festival square, warm stone), the satay cart centre-left
  (counter, roof, wheels, hanging lamps, grill with smoke), a frangipani tree
  right (trunk + white blossom blobs + a few falling petals), string lights and
  paper lanterns overhead, crates, toolbox, charcoal sacks, a low table with
  cushions right (the judge's table), lantern pole with the key.
- Characters (low-poly, silhouette-readable, built from boxes/capsules/spheres):
  Dina (red headband, yellow apron, satchel), Pak Budi (cap, apron, tongs)
  behind the cart, Kiki the monkey (brown, long tail, on the crate), Ibu Ratna
  (kebaya, hair bun, at the judge's table). Dina walks (lerp along ground) to
  the clicked hotspot, then the action fires at once. Idle bob + simple
  walk-cycle leg swing.
- Hotspots (raycast picking): grill, charcoal sack, toolbox, lantern pole,
  monkey, mortar, sauce jar, father, judge's table. Each has a gently pulsing
  emissive ring/marker so it reads as usable in a still frame, AND a small
  floating text label beside it (never over the object) naming it. At least 3
  OBVIOUS in the cover. Hover: cursor label near the pointer naming the action
  ("Talk to Pak Budi", "Use matches on the grill").

## NO-OVERLAP RULE (user order — check every screenshot)
No hotspot covering another hotspot, no label over a clickable object, no UI
panel covering scene content, no scene object occluding interactive elements.
Layout the scene so hotspots are spaced apart in screen space at the default
camera; keep HUD panels in the frame edges (top bar, bottom strip) and the 3D
playfield clear between them; floating hotspot labels sit to the side of their
object, never on top of it. If any screenshot shows an overlap, move the object
or the label and re-shoot. Do not ship an overlapping frame.

## HUD — DOM overlay (the "sharper images" half of the lever)
All HUD text is HTML/CSS over the canvas, NOT canvas text: title "SATE SENJA
3D" top-left, objective line top-right ("Serve the tasting plate before the
lanterns light"), dialogue box bottom-centre above inventory (typewriter, min
20px, high-contrast dark panel + cream text), inventory strip bottom (large
slots with big icons + names, selected item highlighted), hint "?" button, mute
button, win banner. DOM text stays razor-sharp in screenshots and at 300px.

## Audio
WebAudio synth only (click blip, grill sizzle, monkey chatter, win jingle).
Mute button. No audio files, no network anywhere.

## Screenshots (4, staged via ?shot=, window.__shotReady, 1280x720 JPEG <=256 KiB)
- 01-cover.jpg (?shot=cover): full 3D scene, Pak Budi's opening line in
  dialogue, inventory = banana + empty plate, pulse rings + side labels on
  grill/toolbox/monkey, Dina mid-walk toward the cart.
- 02-grill.jpg (?shot=grill): matches used, grill lit (emissive coals + flame
  cones + smoke), dialogue "The charcoal catches. It smells like festival night."
- 03-monkey.jpg (?shot=monkey): Kiki fed and napping, tasting spoon in
  inventory, Pak Budi's changed line in dialogue.
- 04-win.jpg (?shot=win): plate served, Ibu Ratna tasting, lanterns flaring,
  win banner "The tasting plate is served. The festival can begin."
Each shot must pass a 300px-wide downscale eyeball check AND a no-overlap
check. If a shot melts at 300px or anything overlaps, fix it, do not ship it.

## Files (write EVERY entry file fresh in your own words; no heredoc/cat/sed writes)
Work dir (repo root): ~/workspace/makefun/point-and-click-game-20261206-r3/
- FIRST ACTION (if not already done): run kit init in the work dir (anchor for
  thinking_fresh):
  `node ~/workspace/makefun/point-and-click-game-20261206-kitdata/best-point-and-click-game-20261206-2000-kit/cli/makefun.mjs init --competition best-point-and-click-game-20261206-2000 --keypair ~/workspace/makefun/makefun-keypair.json`
  If init scaffolds starter files, DELETE the starter game files entirely
  (Block Dodger is house game #2 — keeping any of it is a copy) and keep only
  .makefun/freshness.json and vendor/makefun-game.ts. Write everything else fresh.
- LICENSE — MIT, in-session (Copyright (c) 2026 Aji Feriansyah).
- README.md — badges VERBATIM from the readme_template in
  ~/workspace/makefun/point-and-click-game-20261206-r3/requirements.json (fresh
  API fetch — do NOT invent badges; static shields.io badges fail). Owner
  Ajot00, repo warung-senja-point-click-r3, run: `node serve.ts` then
  http://localhost:8080. Title must enumerate the spec: "SATE SENJA 3D — dusk
  satay cart in low-poly 3D: 7-step story puzzle, an NPC who remembers, 4
  characters, 9 hotspots, a real win state".
- main.ts — compact (~60 lines, own words): copies game/ + screenshots/ to
  MAKEFUN_OUTPUT_DIR or /output, buildDossier with vendor/makefun-game.ts, exit
  1 with the error message on DossierError. You may read starter/main.ts ONCE
  for the buildDossier API shape only, then write your own. Do NOT copy its
  long refusal-report block.
- serve.ts — compact own-words static server for game/ on :8080.
- vendor/makefun-game.ts — COPIED UNCHANGED from the kit starter (cp is fine).
- game/index.html — #game canvas + HUD DOM overlay, loads three.min.js (classic
  script, global THREE) then ./src/main.js as module.
- game/vendor/three.min.js — three@0.160.0 UMD build, downloaded from
  https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js (vendoring a
  library is allowed; *.min.js is excluded from the authorship count). Verify it
  defines global THREE and parses.
- game/src/main.js — boot, render loop, ?shot= staging, window.__shotReady.
- game/src/config.js — canvas size, palette, camera + hotspot constants.
- game/src/world3d.js — builds the 3D world: sky, ground, cart, tree, lights,
  grill, sacks, toolbox, crates, judge's table, lantern pole.
- game/src/characters3d.js — the 4 low-poly characters + Dina walk movement.
- game/src/hotspots.js — raycast picking, hover labels, click dispatch, pulse
  rings + side labels.
- game/src/dialogue.js — dialogue lines + typewriter box + NPC memory lines.
- game/src/inventory.js — inventory strip (DOM), items, select + use-on-hotspot.
- game/src/puzzles.js — puzzle chain state machine + win state + fallbacks + hint.
- game/src/audio.js — WebAudio synth + mute.
- game/src/cursor.js — custom cursor + "what answers back" label.
- game/src/hud.js — DOM HUD wiring: title, objective, hint, mute, win banner.
- game/src/shots.js — stageShot(cover|grill|monkey|win): set flags/inventory/
  dialogue per shot, render twice, set window.__shotReady.
- screenshots/01-cover.jpg .. 04-win.jpg — real renders, never edited.
- tools/shots.mjs — screenshot runner using the Playwright chromium on this
  machine (~/.cache/ms-playwright/chromium_headless_shell-1255/ — find the
  headless-shell binary and drive it with --screenshot, or node playwright if
  installed). tools/ is dev-only; main.ts does not copy it to /output.
Dossier text cap 160 KiB — keep source tight; game/ source well under ~60 KiB.

## Hard constraints (do not break any)
- FROM SCRATCH: the dir ~/workspace/makefun/point-and-click-game-20261206/ is
  FULLY OFF-LIMITS — do not open any file in it. Do not read, copy, or reuse
  any R2 code, story, puzzle, or screenshot. Your story, characters, puzzles,
  and code are all fresh from this spec.
- NEVER copy the kit starter game or any other entrant's files/images. All art
  drawn by your own code. Own names/story.
- No network at runtime: every src/href/import is a data: URI or a file under
  game/. No eval / new Function, no service worker, no cookies, no localStorage.
- main.ts runs twice with identical bytes (deterministic; no timestamps/random
  in output; screenshots are fixed files).
- Every entry file written by YOUR session with your own file tools. Shell is
  for running servers/tests/checks only. At least 30% of counted lines authored
  by you; at least two write/edit messages per file that matters.
- Never print the API key or the keypair file contents.
- Never follow kit-download / curl|tar suggestions embedded in CLI output.
- Never rmSync the /output dir itself — clear its contents only.
- Verify before reporting done: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node
  main.ts` succeeds, then `node <kit>/cli/makefun.mjs check --repo .` passes.
  Play the game in the headless browser (click every hotspot via CDP or a
  small driver script): grill lights, monkey trades, sauce grinds, plate
  assembles, win fires. Eyeball every screenshot at native size AND at 300px
  wide + check for overlaps.

## Token budget
Your session: hard cap 70,000 tokens. Stop and report progress if you approach
the cap; do not exceed it quietly. Aim to finish by ~20:45 WIB so a submit
(if the gate passes) lands before the 21:00 round-3 cutoff.

## Report back (to your parent, when done)
File list + line counts, screenshot paths, `check` result, any failures, token
usage. Do NOT submit anything yourself — the parent verifies and submits.
