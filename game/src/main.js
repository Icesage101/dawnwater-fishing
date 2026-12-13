// Dawnwater game logic: cast timing, reading the bobber, the tension
// fight, spots and hours that change what bites, gear, quests, the catch
// log and the day ledger. ?shot= stages scenes for screenshots.
import { SPECIES, pickSpecies, rollSize } from './species.js';
import { SPOTS, GEAR, QUESTS, clockLabel } from './spots.js';
import { drawScene, drawFishShape, W, WATER_Y } from './render.js';
import { ensureAudio, sfx } from './audio.js';

const $ = id => document.getElementById(id);
const canvas = $('lake'), ctx = canvas.getContext('2d');
const rand = Math.random;

const s = {
  phase: 'idle', // idle | casting | waiting | bite | fight | landed
  spot: 0, hour: 6.2, day: 1,
  coins: 40, caught: 0, totalKg: 0, bestKg: 0, trophies: 0,
  speciesSeen: new Set(), earnedToday: 0, released: 0,
  log: [], gear: new Set(), questIdx: 0,
  castPower: 0, castDir: 1, castQuality: 0,
  bobber: { x: 820, y: WATER_Y + 96 }, biteDip: 0,
  biteAt: 0, biteWindow: 0, nibbles: 0,
  hooked: null, tension: 0.35, stamina: 1, distance: 18,
  surge: 0, surgeAt: 0, fishDir: -1, lean: 0,
  rodAngle: -0.72, reeling: false, castHeld: false,
  shadows: [], toastUntil: 0,
};
for (let i = 0; i < 7; i++) {
  s.shadows.push({ sp: SPECIES[i % SPECIES.length], x: 420 + rand() * 780,
    y: WATER_Y + 60 + rand() * 170, len: 56 + rand() * 70,
    dir: rand() > 0.5 ? 1 : -1, phase: rand() * 9 });
}

function toast(msg, ms = 2600) {
  const el = $('toast'); el.textContent = msg; el.classList.remove('hidden');
  s.toastUntil = performance.now() + ms;
}
function hint(msg) { $('hint').textContent = msg; }

function refreshHud() {
  $('hud-clock').textContent = `Day ${s.day} · ${clockLabel(s.hour)}`;
  $('hud-spot').textContent = SPOTS[s.spot].name;
  $('hud-coins').textContent = `◉ ${s.coins}`;
  $('hud-catch').textContent = `🐟 Caught ${s.caught} · ${s.totalKg.toFixed(1)} kg`;
  const q = QUESTS[s.questIdx];
  $('hud-quest').textContent = q ? `Quest: ${q.text} (+◉${q.reward})` : 'Quest: the lake is yours';
  document.querySelectorAll('[data-spot]').forEach(b =>
    b.classList.toggle('active', Number(b.dataset.spot) === s.spot));
}

function checkQuest() {
  const q = QUESTS[s.questIdx];
  if (q && q.test(s)) {
    s.coins += q.reward; s.questIdx++;
    toast(`Quest complete: ${q.text} · +◉${q.reward}`); sfx.quest();
  }
}

// ---------- casting ----------
function startCast() {
  if (s.phase !== 'idle') return;
  ensureAudio();
  s.phase = 'casting'; s.castPower = 0; s.castDir = 1;
  $('cast-meter').classList.remove('hidden');
  hint('Release in the gold for a long, quiet cast…');
}
function releaseCast() {
  if (s.phase !== 'casting') return;
  $('cast-meter').classList.add('hidden');
  const p = s.castPower;
  s.castQuality = Math.max(0, 1 - Math.abs(p - 0.79) / 0.45);
  const reach = (s.gear.has('rod2') ? 1.18 : 1) * (0.45 + p * 0.62);
  s.bobber.x = Math.min(1210, 470 + reach * 640);
  s.bobber.y = WATER_Y + 54 + p * 92;
  s.phase = 'waiting'; s.biteDip = 0; s.nibbles = 0;
  const waitBase = s.gear.has('boots') ? 2600 : 4200;
  s.biteAt = performance.now() + waitBase * (0.55 + rand() * 1.15) * (1.25 - s.castQuality * 0.5);
  sfx.cast(); setTimeout(() => sfx.plip(), 420);
  hint(s.castQuality > 0.8 ? 'A beautiful cast. Now watch the bobber…' :
       s.castQuality > 0.45 ? 'A fair cast. Watch for the dip…' : 'Splashy. The fish noticed that.');
  toast(`Cast ${Math.round(reach * 26)} m · ${SPOTS[s.spot].name}`, 1500);
}

// ---------- bite and fight ----------
function strike() {
  if (s.phase === 'waiting') {
    toast('Too soon — you pulled it away from curious lips.', 2000);
    s.phase = 'idle'; hint('Hold Space to cast again. Strike only on the dip.');
    return;
  }
  if (s.phase !== 'bite') return;
  const luck = s.gear.has('lure2') ? 1.6 : 0.4;
  const sp = pickSpecies(s.spot, Math.floor(s.hour), luck, rand);
  const size = rollSize(sp, s.castQuality, rand);
  s.hooked = { sp, ...size };
  s.phase = 'fight';
  s.tension = 0.42; s.stamina = 1;
  s.distance = 12 + s.castQuality * 12 + size.kg;
  s.surge = 0; s.surgeAt = performance.now() + 1400 + rand() * 1600;
  s.fishDir = rand() > 0.5 ? 1 : -1;
  $('fight').classList.remove('hidden');
  $('fight-name').textContent = `🎣 ${size.kg >= 3 ? 'Something HEAVY' : 'Fish on'} — ${sp.name}?`;
  sfx.bite(); sfx.splash();
  hint('Reel in the green. Ease off on surges or the line snaps.');
}

function endFight(landed, why) {
  $('fight').classList.add('hidden');
  const f = s.hooked; s.hooked = null;
  if (!landed) {
    s.phase = 'idle';
    toast(why, 3000); hint('Hold Space to cast again.');
    return;
  }
  s.phase = 'landed';
  sfx.landed(); sfx.splash();
  const art = $('catch-art').getContext('2d');
  art.clearRect(0, 0, 360, 170);
  const bg = art.createLinearGradient(0, 0, 0, 170);
  bg.addColorStop(0, '#bfe0ea'); bg.addColorStop(1, '#5d97ad');
  art.fillStyle = bg; art.fillRect(0, 0, 360, 170);
  drawFishShape(art, f.sp, 180, 88, Math.min(300, 150 + f.kg * 26), -0.06, 1, 1);
  $('catch-name').textContent = (f.trophy ? '★ Trophy ' : '') + f.sp.name;
  $('catch-meta').textContent = `${f.kg.toFixed(1)} kg · ${f.cm} cm · worth ◉ ${f.worth} · caught ${s.caught + 1} today`;
  $('catch-note').textContent = f.sp.note;
  $('catch-card').classList.remove('hidden');
  s.pendingCatch = f;
}

function settleCatch(keep) {
  const f = s.pendingCatch; if (!f) return;
  $('catch-card').classList.add('hidden');
  s.caught++; s.totalKg += f.kg; s.bestKg = Math.max(s.bestKg, f.kg);
  if (f.trophy) s.trophies++;
  s.speciesSeen.add(f.sp.id);
  let paid = 0;
  if (keep) {
    paid = Math.round(f.worth * (s.gear.has('creel2') ? 1.2 : 1));
    s.coins += paid; s.earnedToday += paid; sfx.coin();
  } else { s.released++; }
  s.log.unshift({ name: f.sp.name, kg: f.kg, cm: f.cm, paid, kept: keep,
    spot: SPOTS[s.spot].name, when: clockLabel(s.hour), trophy: f.trophy });
  s.pendingCatch = null; s.phase = 'idle';
  advanceTime(0.55);
  toast(keep ? `Kept. +◉${paid} · Caught ${s.caught} today` : `Released with thanks. Caught ${s.caught} today`);
  hint('Cast again, move spots (1/2/3), or press T to let an hour pass.');
  checkQuest(); refreshHud();
}

// ---------- time, log, shop, day ----------
function advanceTime(hours) {
  s.hour += hours;
  if (s.hour >= 22) { showDayLedger(); }
  refreshHud();
}
function showDayLedger() {
  s.phase = 'idle';
  const rows = [
    `Fish landed: <b>${s.caught}</b> (${s.totalKg.toFixed(1)} kg, best ${s.bestKg.toFixed(1)} kg)`,
    `Species met: <b>${s.speciesSeen.size}</b> of ${SPECIES.length}`,
    `Earned today: <b>◉ ${s.earnedToday}</b> · Released: ${s.released}`,
    `Purse: <b>◉ ${s.coins}</b>`,
    s.caught >= 8 ? 'Mara nods: “A proper day. The lake approves.”' :
    s.caught >= 4 ? 'Mara shrugs happily: “The lake gave. Come back at dawn.”' :
    'Mara pours tea: “Slow days teach the water. Tomorrow, dawn.”',
  ];
  $('day-rows').innerHTML = rows.map(r => `<div>${r}</div>`).join('');
  $('day-panel').classList.remove('hidden');
}
function showLog() {
  const rows = s.log.length ? s.log.map(e =>
    `<div class="log-row"><span>${e.trophy ? '★' : '🐟'}</span><span class="grow"><b>${e.name}</b>
     <small>${e.spot} · ${e.when} · ${e.cm} cm</small></span>
     <span>${e.kg.toFixed(1)} kg</span><b>${e.kept ? '+◉' + e.paid : 'released'}</b></div>`).join('')
    : '<div class="log-row">Nothing yet. The first cast is waiting.</div>';
  $('log-rows').innerHTML = rows;
  $('log-total').textContent =
    `Caught ${s.caught} · ${s.totalKg.toFixed(1)} kg · earned ◉${s.earnedToday} today · purse ◉${s.coins}`;
  $('log-panel').classList.remove('hidden');
}
function showShop() {
  $('shop-rows').innerHTML = GEAR.map(g => {
    const owned = s.gear.has(g.id);
    return `<div class="shop-row"><span class="grow"><b>${g.name}</b><small>${g.desc}</small></span>
      <button data-buy="${g.id}" ${owned || s.coins < g.cost ? 'disabled' : ''}>
      ${owned ? 'Owned' : '◉ ' + g.cost}</button></div>`;
  }).join('') + `<div class="log-row"><span class="grow">Your purse</span><b>◉ ${s.coins}</b></div>`;
  $('shop-panel').classList.remove('hidden');
  document.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
    const g = GEAR.find(x => x.id === b.dataset.buy);
    if (g && s.coins >= g.cost && !s.gear.has(g.id)) {
      s.coins -= g.cost; s.gear.add(g.id); sfx.coin();
      toast(`${g.name} is yours.`); showShop(); refreshHud();
    }
  });
}

// ---------- input ----------
function pressDown() {
  ensureAudio();
  if (s.phase === 'idle') { s.castHeld = true; startCast(); }
  else if (s.phase === 'waiting' || s.phase === 'bite') strike();
  else if (s.phase === 'fight') s.reeling = true;
}
function pressUp() {
  if (s.phase === 'casting' && s.castHeld) { s.castHeld = false; releaseCast(); }
  s.reeling = false;
}
window.addEventListener('keydown', e => {
  if (e.repeat) return;
  if (e.code === 'Space') { e.preventDefault(); pressDown(); }
  if (e.key === '1' || e.key === '2' || e.key === '3') setSpot(Number(e.key) - 1);
  if (e.key === 'ArrowLeft') s.lean = -1;
  if (e.key === 'ArrowRight') s.lean = 1;
  if (e.key.toLowerCase() === 'l') showLog();
  if (e.key.toLowerCase() === 'b') showShop();
  if (e.key.toLowerCase() === 't' && s.phase === 'idle') { advanceTime(1); toast(clockLabel(s.hour)); }
  if (e.key === 'Escape') document.querySelectorAll('.panel').forEach(p => p.classList.add('hidden'));
});
window.addEventListener('keyup', e => {
  if (e.code === 'Space') pressUp();
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') s.lean = 0;
});
canvas.addEventListener('mousedown', pressDown);
window.addEventListener('mouseup', pressUp);
document.querySelectorAll('[data-spot]').forEach(b =>
  b.onclick = () => setSpot(Number(b.dataset.spot)));
document.querySelector('[data-act="cast"]').addEventListener('mousedown', pressDown);
document.querySelector('[data-act="log"]').onclick = showLog;
document.querySelector('[data-act="shop"]').onclick = showShop;
document.querySelector('[data-act="wait"]').onclick = () => {
  if (s.phase === 'idle') { advanceTime(1); toast(clockLabel(s.hour) + ' — different fish wake now.'); }
};
function setSpot(i) {
  if (s.phase === 'fight' || s.phase === 'casting') return;
  s.spot = i; s.phase = 'idle';
  toast(`${SPOTS[i].name} — ${SPOTS[i].blurb}`, 3400);
  refreshHud();
}
$('btn-keep').onclick = () => settleCatch(true);
$('btn-release').onclick = () => settleCatch(false);
$('btn-log-close').onclick = () => $('log-panel').classList.add('hidden');
$('btn-shop-close').onclick = () => $('shop-panel').classList.add('hidden');
$('btn-new-day').onclick = () => {
  $('day-panel').classList.add('hidden');
  s.day++; s.hour = 6.1; s.caught = 0; s.totalKg = 0; s.earnedToday = 0;
  s.log = []; s.phase = 'idle';
  toast(`Day ${s.day}. Dawn, and the reeds are moving.`); refreshHud();
};

// ---------- per-frame update ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  for (const f of s.shadows) {
    f.x += f.dir * dt * 26;
    if (f.x > W + 90) { f.x = -90; } if (f.x < -90) { f.x = W + 90; }
  }
  if (s.phase === 'casting') {
    s.castPower += s.castDir * dt * 0.85;
    if (s.castPower >= 1) { s.castPower = 1; s.castDir = -1; }
    if (s.castPower <= 0) { s.castPower = 0; s.castDir = 1; }
    $('cast-fill').style.width = `${s.castPower * 100}%`;
    s.rodAngle = -0.72 - s.castPower * 0.55;
  } else if (s.phase === 'waiting') {
    s.rodAngle += (-0.62 - s.rodAngle) * dt * 4;
    const tLeft = s.biteAt - now;
    // teasing nibbles before the real dip
    s.biteDip = tLeft < 1400 && tLeft > 500 ? Math.max(0, Math.sin(now * 0.02)) * 0.35 : 0;
    if (tLeft <= 0) {
      s.phase = 'bite'; s.biteWindow = now + (s.gear.has('boots') ? 1150 : 900);
      sfx.plip();
    }
  } else if (s.phase === 'bite') {
    s.biteDip = Math.min(1, s.biteDip + dt * 7);
    if (now > s.biteWindow) {
      s.phase = 'idle'; s.biteDip = 0;
      toast('It felt the hook and left. Strike on the dip!', 2400);
      hint('Hold Space to cast again.');
    }
  } else if (s.phase === 'fight') {
    const f = s.hooked;
    if (now > s.surgeAt) {
      s.surge = 0.7 + rand() * 0.6; s.fishDir = rand() > 0.5 ? 1 : -1;
      s.surgeAt = now + 1500 + rand() * 1900;
      sfx.surge(); toast(s.fishDir > 0 ? 'It surges right — lean ← against it!' : 'It surges left — lean → against it!', 1300);
    }
    s.surge = Math.max(0, s.surge - dt * 0.55);
    const leanHelp = (s.lean === -s.fishDir) ? 0.16 : (s.lean === s.fishDir ? -0.1 : 0);
    const rodHelp = s.gear.has('rod2') ? 0.78 : 1;
    let dT = (s.surge * f.sp.fight * 0.5 * rodHelp) - 0.16 - leanHelp;
    if (s.reeling) { dT += 0.34; s.distance -= dt * (2.6 - f.sp.fight); if (rand() < 0.3) sfx.reel(); }
    else s.distance += dt * s.surge * 1.7;
    s.tension = Math.min(1.15, Math.max(0, s.tension + dT * dt));
    // stamina drains fastest with tension held in the green band
    const inGreen = s.tension > 0.38 && s.tension < 0.72;
    s.stamina -= dt * (inGreen ? 0.085 : s.tension >= 0.72 ? 0.03 : 0.012) / f.sp.fight;
    s.bobber.x = 470 + s.distance * 26 + s.fishDir * s.surge * 42;
    s.bobber.y = WATER_Y + 44 + Math.sin(now * 0.006) * 6;
    s.rodAngle = -0.95 + s.tension * 0.35;
    $('tension-fill').style.width = `${Math.min(100, s.tension * 100)}%`;
    $('stamina-fill').style.width = `${Math.max(0, s.stamina * 100)}%`;
    $('tension-word').textContent = s.tension > 0.9 ? '⚠ SNAPPING!' : s.tension > 0.72 ? 'too tight!' :
      inGreen ? 'in the green ✓' : 'too slack';
    $('distance-word').textContent = `${Math.max(0, s.distance).toFixed(0)} m out`;
    const breakAt = s.gear.has('line2') ? 1.12 : 1.0;
    if (s.tension >= breakAt) { sfx.snap(); endFight(false, '💥 The line snapped on the surge. Ease off next time.'); }
    else if (s.tension <= 0.02 && s.surge > 0.4) endFight(false, 'Slack line — it shook the hook free.');
    else if (s.stamina <= 0 || s.distance <= 1.5) endFight(true);
  } else {
    s.rodAngle += (-0.72 - s.rodAngle) * dt * 3;
    s.biteDip = Math.max(0, s.biteDip - dt * 3);
  }
  if (now > s.toastUntil) $('toast').classList.add('hidden');
  drawScene(ctx, s, now);
  requestAnimationFrame(frame);
}

// ---------- screenshot staging ----------
function stageShot(name) {
  if (name === 'fight') {
    s.spot = 1; s.hour = 7.4; s.caught = 4; s.totalKg = 6.3; s.coins = 128;
    s.earnedToday = 88; s.questIdx = 1;
    const sp = SPECIES.find(x => x.id === 'pike');
    s.hooked = { sp, kg: 4.6, cm: 78, worth: 34, trophy: false };
    s.phase = 'fight'; s.tension = 0.58; s.stamina = 0.46; s.distance = 14;
    s.surge = 0.75; s.fishDir = -1; s.lean = 1; s.rodAngle = -0.78;
    s.bobber = { x: 920, y: WATER_Y + 40 };
    s.surgeAt = performance.now() + 60000;
    $('fight').classList.remove('hidden');
    $('fight-name').textContent = '🎣 Something HEAVY — Chapel Pike?';
    $('tension-fill').style.width = '58%';
    $('stamina-fill').style.width = '46%';
    $('tension-word').textContent = 'in the green ✓';
    $('distance-word').textContent = '14 m out';
    toast('It surges left — lean → against it!', 60000);
  } else if (name === 'cast') {
    s.spot = 0; s.hour = 6.3; s.caught = 1; s.totalKg = 0.9; s.coins = 52;
    s.phase = 'bite'; s.biteDip = 1; s.biteWindow = performance.now() + 60000;
    s.bobber = { x: 940, y: WATER_Y + 118 }; s.rodAngle = -0.62;
    toast('The bobber dips — STRIKE!', 60000);
  } else if (name === 'log') {
    s.spot = 0; s.hour = 17.6; s.caught = 6; s.totalKg = 11.4; s.coins = 214;
    s.earnedToday = 174; s.bestKg = 4.6; s.questIdx = 2;
    s.log = [
      { name:'Chapel Pike', kg:4.6, cm:78, paid:34, kept:true, spot:'Sunken Chapel', when:'Morning · 07:40', trophy:false },
      { name:'★ King Carp', kg:3.9, cm:66, paid:44, kept:true, spot:'Reed Shelf', when:'Midday · 12:15', trophy:true },
      { name:'Glasswater Trout', kg:1.8, cm:48, paid:26, kept:true, spot:'Sunken Chapel', when:'Dawn · 06:50', trophy:false },
      { name:'Ghost Koi', kg:2.2, cm:54, paid:0, kept:false, spot:'Sunken Chapel', when:'Dusk · 18:20', trophy:false },
      { name:'Ember Perch', kg:1.1, cm:36, paid:14, kept:true, spot:'Reed Shelf', when:'Morning · 08:05', trophy:false },
      { name:'Silver Dace', kg:0.7, cm:29, paid:9, kept:true, spot:'Reed Shelf', when:'Dawn · 06:20', trophy:false },
    ];
    showLog();
  } else if (name === 'shop') {
    s.spot = 2; s.hour = 19.4; s.caught = 5; s.totalKg = 9.8; s.coins = 186;
    s.gear.add('rod2'); s.questIdx = 2;
    s.phase = 'waiting'; s.bobber = { x: 990, y: WATER_Y + 130 };
    s.biteAt = performance.now() + 60000;
    showShop();
  }
  refreshHud();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot); else { refreshHud(); toast('Dawn on the Reed Shelf. Hold Space to cast!', 3600); }
requestAnimationFrame(frame);
