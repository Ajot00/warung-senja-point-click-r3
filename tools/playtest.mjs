// Sate Senja 3D — full puzzle-chain play-test: loads the game with no ?shot=
// and plays it ONLY by clicking on screen, exactly as a player would.
// Hotspot clicks use the anchors' projected screen positions; inventory
// slots are clicked through their real DOM buttons. Asserts each flag and
// inventory change along the way.
// Usage: node tools/playtest.mjs   (expects `node serve.ts` running)

import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/makefun/best-gardening-game-20261201-2200/node_modules/playwright-core');
const EXE = join(homedir(), '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
function check(name, cond) {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`);
  if (!cond) failures++;
}

const browser = await chromium.launch({
  executablePath: EXE,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle' });
await sleep(1000);

const g = () => page.evaluate(() => ({
  flags: window.__game.state.flags,
  inv: window.__game.state.inv,
  dlg: window.__game.dlg.text,
  who: window.__game.dlg.who,
}));
// Project a hotspot anchor to screen pixels, then click it.
const clickHotspot = async (id) => {
  const pos = await page.evaluate((hid) => {
    const g = window.__game;
    const def = g.hotSys.rings.find((r) => r.def.id === hid).def;
    const v = new THREE.Vector3(def.anchor[0], def.anchor[1], def.anchor[2]).project(g.camera);
    return { x: (v.x * 0.5 + 0.5) * 1280, y: (-v.y * 0.5 + 0.5) * 720 };
  }, id);
  await page.mouse.click(pos.x, pos.y);
  await sleep(250);
};
// Click an inventory slot by item id (real DOM button click).
const clickSlot = async (id) => {
  const idx = await page.evaluate((iid) => window.__game.state.inv.indexOf(iid), id);
  await page.locator('#slots button').nth(idx).click();
  await sleep(250);
};
// Wait for Dina to finish walking, then for the typewriter.
const waitWalk = async () => {
  for (let i = 0; i < 60; i++) {
    await sleep(100);
    const s = await page.evaluate(() => !window.__game.state.dina.walking);
    if (s) break;
  }
  for (let i = 0; i < 40; i++) {
    await sleep(100);
    const done = await page.evaluate(() => window.__game.dlg.done);
    if (done) return;
  }
};

// 0. Start: banana + empty plate, Pak Budi's opening line showing.
let s = await g();
check('start inventory banana+plate', JSON.stringify(s.inv) === '["banana","plate"]');
check('start dialogue is Pak Budi opening line', s.who === 'Pak Budi' && s.dlg.includes('lantern-light'));

// 1. Talk to Pak Budi -> he remembers the damp charcoal.
await clickHotspot('father'); await waitWalk();
s = await g();
check('father idle line mentions damp charcoal', s.dlg.includes('Charcoal damp'));

// 2. Click the sack twice: damp line, then dry charcoal.
await clickHotspot('sack'); await waitWalk();
s = await g();
check('sack damp line', s.dlg.includes('damp'));
await clickHotspot('sack'); await waitWalk();
s = await g();
check('dry charcoal in inventory', s.inv.includes('charcoal'));

// 3. Click the lantern pole -> the key.
await clickHotspot('pole'); await waitWalk();
s = await g();
check('toolbox key in inventory', s.inv.includes('key'));

// 4. Select the key, click the toolbox -> matches + skewers.
await clickSlot('key');
await clickHotspot('toolbox'); await waitWalk();
s = await g();
check('matches in inventory', s.inv.includes('matches'));
check('skewers in inventory', s.inv.includes('skewers'));

// 5. Select matches, click the grill -> lit.
await clickSlot('matches');
await clickHotspot('grill'); await waitWalk();
s = await g();
check('grill lit flag', s.flags.grillLit === true);
check('grill lit line', s.dlg.includes('festival night'));

// 6. Click Kiki -> guard line; select banana, click Kiki -> fed + spoon.
await clickHotspot('monkey'); await waitWalk();
s = await g();
check('monkey guard line', s.dlg.includes('something sweet'));
await clickSlot('banana');
await clickHotspot('monkey'); await waitWalk();
s = await g();
check('monkey fed flag', s.flags.monkeyFed === true);
check('tasting spoon in inventory', s.inv.includes('spoon'));

// 7. Click the mortar twice: fetch peanuts, then grind the sauce.
await clickHotspot('mortar'); await waitWalk();
s = await g();
check('mortar fetch line', s.dlg.includes('crate by the tree'));
await clickHotspot('mortar'); await waitWalk();
s = await g();
check('sauce made flag', s.flags.sauceMade === true);
check('mortar grind line', s.dlg.includes('Peanut sauce'));

// 8. Click the sauce jar -> the tasting plate.
await clickHotspot('jar'); await waitWalk();
s = await g();
check('tasting plate in inventory', s.inv.includes('tastePlate'));
check('plate line is Pak Budi memory line', s.who === 'Pak Budi' && s.dlg.includes("daughter's plate"));

// 9. Click Ibu Ratna -> win.
await clickHotspot('judge'); await waitWalk();
s = await g();
check('win flag', s.flags.won === true);
check('win line', s.dlg.includes('lanterns may light'));
const bannerVisible = await page.evaluate(() => !document.getElementById('win').hidden);
check('win banner visible', bannerVisible === true);

// 10. Hint + mute buttons still respond after the win.
await page.locator('#hintBtn').click();
s = await page.evaluate(() => window.__game.state.hint);
check('hint toggles on', s === true);
await page.locator('#muteBtn').click();
s = await page.evaluate(() => window.__game.state.muted);
check('mute toggles on', s === true);

check('no console errors', errors.length === 0);
if (errors.length) console.log('errors:', errors.join('\n'));
await browser.close();
console.log(failures === 0 ? 'PLAYTEST ALL PASS' : `PLAYTEST ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
