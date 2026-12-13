// Canvas rendering: sky and sun by the clock, layered hills, animated
// water with fish shadows, the angler on the dock, rod, line, bobber,
// and the hooked fish thrashing at the surface.
import { SPOTS } from './spots.js';

export const W = 1280, H = 720, WATER_Y = 430;

function lerp(a, b, t) { return a + (b - a) * t; }
function mix(c1, c2, t) {
  const p = c => [parseInt(c.slice(1,3),16), parseInt(c.slice(3,5),16), parseInt(c.slice(5,7),16)];
  const a = p(c1), b = p(c2);
  return `rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],t))).join(',')})`;
}
// 0 = deep night, 1 = full day, from the hour.
export function daylight(hour) {
  if (hour < 5 || hour > 21) return 0.08;
  if (hour < 7.5) return lerp(0.08, 1, (hour - 5) / 2.5);
  if (hour > 18.5) return lerp(1, 0.08, (hour - 18.5) / 2.5);
  return 1;
}

export function drawFishShape(ctx, sp, x, y, len, angle, flip = 1, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(flip, 1);
  ctx.globalAlpha = alpha;
  const hgt = len * (sp.shape === 'deep' ? 0.42 : sp.shape === 'eel' ? 0.14 : sp.shape === 'long' ? 0.24 : 0.3);
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len*0.42, 0); ctx.lineTo(-len*0.66, -hgt*0.62);
  ctx.lineTo(-len*0.6, 0); ctx.lineTo(-len*0.66, hgt*0.62); ctx.closePath(); ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -hgt/2, 0, hgt/2);
  g.addColorStop(0, sp.body); g.addColorStop(1, sp.fin);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-len*0.45, 0);
  ctx.quadraticCurveTo(-len*0.1, -hgt*0.62, len*0.32, -hgt*0.34);
  ctx.quadraticCurveTo(len*0.52, 0, len*0.32, hgt*0.34);
  ctx.quadraticCurveTo(-len*0.1, hgt*0.62, -len*0.45, 0);
  ctx.fill();
  // stripe / markings
  ctx.strokeStyle = sp.stripe; ctx.lineWidth = Math.max(2, len*0.045); ctx.globalAlpha = alpha*0.85;
  for (let i = 0; i < 3; i++) {
    const sx = len*(0.16 - i*0.18);
    ctx.beginPath(); ctx.moveTo(sx, -hgt*0.4); ctx.quadraticCurveTo(sx - len*0.05, 0, sx, hgt*0.4); ctx.stroke();
  }
  ctx.globalAlpha = alpha;
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath(); ctx.moveTo(-len*0.05,-hgt*0.42); ctx.lineTo(len*0.12,-hgt*0.78); ctx.lineTo(len*0.2,-hgt*0.36); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(len*0.18,hgt*0.2); ctx.lineTo(len*0.02,hgt*0.62); ctx.lineTo(len*0.3,hgt*0.34); ctx.closePath(); ctx.fill();
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(len*0.3,-hgt*0.32); ctx.quadraticCurveTo(len*0.22,0,len*0.3,hgt*0.32); ctx.stroke();
  ctx.fillStyle = '#10181c';
  ctx.beginPath(); ctx.arc(len*0.38, -hgt*0.12, Math.max(2.4, len*0.035), 0, 7); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len*0.39, -hgt*0.15, Math.max(1, len*0.014), 0, 7); ctx.fill();
  ctx.restore();
}

function drawSky(ctx, s, t) {
  const spot = SPOTS[s.spot], day = daylight(s.hour);
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, mix('#101c38', spot.sky[0], day));
  g.addColorStop(1, mix('#2a3450', spot.sky[1], day));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, WATER_Y);
  // sun / moon on an arc
  const sunT = Math.min(1, Math.max(0, (s.hour - 5.5) / 15));
  const sx = lerp(140, 1140, sunT), sy = 330 - Math.sin(sunT * Math.PI) * 250;
  if (day > 0.25) {
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 150);
    glow.addColorStop(0, 'rgba(255,226,150,.95)'); glow.addColorStop(0.25, 'rgba(255,200,110,.45)');
    glow.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = glow; ctx.fillRect(sx-160, sy-160, 320, 320);
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(sx, sy, 34, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#e8ecf4'; ctx.beginPath(); ctx.arc(1060, 96, 26, 0, 7); ctx.fill();
    ctx.fillStyle = mix('#101c38', spot.sky[0], day);
    ctx.beginPath(); ctx.arc(1074, 88, 22, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 70; i++) {
      const x = (i * 173) % W, y = (i * 97) % 300;
      ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 0.001 + i));
      ctx.fillRect(x, y, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
  }
  // clouds
  ctx.fillStyle = `rgba(255,250,238,${0.25 + day * 0.55})`;
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 330 + t * 0.008 * (i + 1)) % (W + 260)) - 130, cy = 56 + i * 34;
    for (const [dx, dy, r] of [[0,0,42],[44,6,32],[-46,8,30],[12,-14,30]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.52, 0, 0, 7); ctx.fill();
    }
  }
  // birds
  ctx.strokeStyle = `rgba(30,44,52,${0.25 + day * 0.6})`; ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 380 + t * 0.03) % (W + 120)) - 60, by = 92 + i * 26 + Math.sin(t*0.002 + i) * 6;
    const flap = Math.sin(t * 0.012 + i * 2) * 6;
    ctx.beginPath(); ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx, by - 5, bx + 1, by);
    ctx.quadraticCurveTo(bx + 3, by - 5, bx + 15, by + flap); ctx.stroke();
  }
}

function drawHills(ctx, s) {
  const spot = SPOTS[s.spot], day = daylight(s.hour);
  ctx.fillStyle = mix('#16222e', spot.hill, 0.25 + day * 0.75);
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, WATER_Y - 66 - Math.sin(x * 0.004 + s.spot * 2) * 44 - Math.sin(x * 0.011) * 16);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  // pine silhouettes
  ctx.fillStyle = mix('#0d1822', '#2e4a34', 0.2 + day * 0.8);
  for (let i = 0; i < 26; i++) {
    const x = (i * 53 + s.spot * 31) % W;
    const base = WATER_Y - 40 - Math.sin(x * 0.004 + s.spot * 2) * 40;
    const hgt = 34 + (i % 5) * 9;
    ctx.beginPath(); ctx.moveTo(x, base - hgt); ctx.lineTo(x - 11, base); ctx.lineTo(x + 11, base); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, base - hgt * 1.25); ctx.lineTo(x - 8, base - hgt * 0.45); ctx.lineTo(x + 8, base - hgt * 0.45); ctx.closePath(); ctx.fill();
  }
  if (s.spot === 1) { // sunken chapel tower
    ctx.fillStyle = mix('#1a2632', '#6b7a72', 0.25 + day * 0.75);
    ctx.fillRect(896, WATER_Y - 150, 62, 152);
    ctx.beginPath(); ctx.moveTo(888, WATER_Y - 150); ctx.lineTo(927, WATER_Y - 212); ctx.lineTo(966, WATER_Y - 150); ctx.closePath(); ctx.fill();
    ctx.fillStyle = day > 0.4 ? '#ffe9a8' : '#ffd76a';
    ctx.beginPath(); ctx.ellipse(927, WATER_Y - 104, 13, 24, 0, 0, 7); ctx.fill();
    ctx.fillRect(924, WATER_Y - 238, 6, 30); ctx.fillRect(914, WATER_Y - 228, 26, 6);
  }
  if (s.spot === 0) { // reeds
    ctx.strokeStyle = mix('#14241c', '#4a7a3e', 0.25 + day * 0.75); ctx.lineWidth = 4;
    for (let i = 0; i < 34; i++) {
      const x = 560 + (i * 37) % 700, sway = Math.sin(performance.now() * 0.0012 + i) * 5;
      ctx.beginPath(); ctx.moveTo(x, WATER_Y + 26);
      ctx.quadraticCurveTo(x + sway, WATER_Y - 26, x + sway * 1.7, WATER_Y - 58 - (i % 4) * 13); ctx.stroke();
    }
  }
}

function drawWater(ctx, s, t) {
  const spot = SPOTS[s.spot], day = daylight(s.hour);
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, mix('#12283c', spot.water[0], 0.3 + day * 0.7));
  g.addColorStop(1, mix('#081826', spot.water[1], 0.3 + day * 0.7));
  ctx.fillStyle = g; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  const sunT = Math.min(1, Math.max(0, (s.hour - 5.5) / 15));
  const sx = lerp(140, 1140, sunT);
  ctx.fillStyle = day > 0.25 ? 'rgba(255,226,150,.5)' : 'rgba(220,232,255,.35)';
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 10 + i * 6.2;
    const wob = Math.sin(t * 0.003 + i * 1.7) * (10 + i * 0.7);
    const wdt = 16 + i * 2.6 + Math.sin(t * 0.005 + i) * 12;
    ctx.globalAlpha = 0.16 + 0.3 * Math.abs(Math.sin(t * 0.002 + i * 2.3));
    ctx.fillRect(sx + wob - wdt / 2, y, wdt, 3);
  }
  ctx.globalAlpha = 1;
  // wavelets
  ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 2;
  for (let i = 0; i < 30; i++) {
    const y = WATER_Y + 16 + (i % 9) * 30;
    const x = ((i * 211 + t * (0.012 + (i % 4) * 0.006)) % (W + 90)) - 45;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 18, y - 4, x + 38, y); ctx.stroke();
  }
  // cruising fish shadows
  for (const f of s.shadows) {
    drawFishShape(ctx, f.sp, f.x, f.y, f.len, Math.sin(t * 0.004 + f.phase) * 0.08, f.dir, 0.34);
  }
  // lily pads at the reeds
  if (s.spot === 0) {
    for (let i = 0; i < 9; i++) {
      const x = 620 + (i * 83) % 590, y = WATER_Y + 42 + (i % 3) * 34;
      ctx.fillStyle = mix('#16301f', '#3e7a44', 0.3 + day * 0.7);
      ctx.beginPath(); ctx.ellipse(x, y, 30, 10, 0, 0.4, 6.6); ctx.fill();
      if (i % 3 === 0) { ctx.fillStyle = '#f2a8c4'; ctx.beginPath(); ctx.arc(x + 8, y - 6, 6, 0, 7); ctx.fill(); }
    }
  }
}

function drawDockAndAngler(ctx, s, t) {
  // dock
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(0, 548, 330, 20);
  ctx.fillStyle = '#7d5836';
  for (let x = 6; x < 330; x += 42) ctx.fillRect(x, 548, 36, 20);
  ctx.fillStyle = '#54381f';
  ctx.fillRect(36, 568, 18, 110); ctx.fillRect(268, 568, 18, 110);
  // creel + lantern on the dock
  ctx.fillStyle = '#a87c44'; ctx.fillRect(58, 508, 52, 42);
  ctx.strokeStyle = '#7a5a2a'; ctx.lineWidth = 3; ctx.strokeRect(58, 508, 52, 42);
  ctx.beginPath(); ctx.moveTo(58, 522); ctx.lineTo(110, 522); ctx.moveTo(58, 536); ctx.lineTo(110, 536); ctx.stroke();
  const flick = 0.85 + Math.sin(t * 0.02) * 0.15;
  const lg = ctx.createRadialGradient(150, 522, 4, 150, 522, 74);
  lg.addColorStop(0, `rgba(255,205,110,${0.75 * flick})`); lg.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = lg; ctx.fillRect(70, 442, 160, 160);
  ctx.fillStyle = '#2c2c34'; ctx.fillRect(140, 500, 20, 30);
  ctx.fillStyle = '#ffd76a'; ctx.fillRect(144, 506, 12, 17);

  // angler: seated figure, rod arm follows the cast/fight pose
  const ax = 232, ay = 548;
  const lean = s.lean * 14 + (s.phase === 'fight' ? -8 : 0);
  ctx.strokeStyle = '#24343e'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax, ay - 6); ctx.lineTo(ax + 44, ay - 2); ctx.lineTo(ax + 52, ay + 34); ctx.stroke(); // legs
  ctx.strokeStyle = '#b96a1e'; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.moveTo(ax, ay - 4); ctx.lineTo(ax + lean, ay - 66); ctx.stroke(); // torso coat
  ctx.fillStyle = '#e8b88a'; ctx.beginPath(); ctx.arc(ax + lean + 3, ay - 84, 15, 0, 7); ctx.fill(); // head
  ctx.fillStyle = '#31556b'; // hat
  ctx.beginPath(); ctx.ellipse(ax + lean + 3, ay - 94, 27, 7, -0.08, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + lean + 1, ay - 102, 15, 11, 0, 3.1, 6.4); ctx.fill();
  const handX = ax + lean + 34, handY = ay - 56;
  ctx.strokeStyle = '#9a5518'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(ax + lean, ay - 58); ctx.lineTo(handX, handY); ctx.stroke(); // arm
  // rod: angle from pose; bends under tension
  const rodAngle = s.rodAngle;
  const rodLen = 300;
  const bend = s.phase === 'fight' ? s.tension * 46 : s.phase === 'casting' ? s.castPower * 26 : 8;
  const tipX = handX + Math.cos(rodAngle) * rodLen;
  const tipY = handY + Math.sin(rodAngle) * rodLen + bend * 0.4;
  const midX = handX + Math.cos(rodAngle) * rodLen * 0.55;
  const midY = handY + Math.sin(rodAngle) * rodLen * 0.55 - bend * 0.35;
  ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(handX - Math.cos(rodAngle) * 34, handY - Math.sin(rodAngle) * 34);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
  ctx.fillStyle = '#c9a84c'; ctx.beginPath(); ctx.arc(handX + 6, handY + 10, 9, 0, 7); ctx.fill(); // reel
  return { tipX, tipY };
}

function drawLineAndBobber(ctx, s, tip, t) {
  if (s.phase === 'idle' || s.phase === 'casting') return;
  const bx = s.bobber.x, by = s.bobber.y;
  const sag = s.phase === 'fight' ? 4 : 46;
  ctx.strokeStyle = s.phase === 'fight' && s.tension > 0.82 ? 'rgba(255,120,90,.95)' : 'rgba(240,248,255,.85)';
  ctx.lineWidth = s.phase === 'fight' ? 2.4 : 1.6;
  ctx.beginPath(); ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo((tip.tipX + bx) / 2, Math.max(tip.tipY, by) + sag, bx, by);
  ctx.stroke();
  if (s.phase !== 'fight') {
    // ripples + bobber
    for (let i = 0; i < 3; i++) {
      const r = 12 + ((t * 0.02 + i * 16) % 48);
      ctx.strokeStyle = `rgba(255,255,255,${0.4 - r / 140})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(bx, by + 6, r, r * 0.3, 0, 0, 7); ctx.stroke();
    }
    const dip = s.biteDip * 13;
    ctx.fillStyle = '#e4572e'; ctx.beginPath(); ctx.arc(bx, by + dip, 9, 3.1, 6.4); ctx.fill();
    ctx.fillStyle = '#fdf6dd'; ctx.beginPath(); ctx.arc(bx, by + dip, 9, 0, 3.1); ctx.fill();
    ctx.strokeStyle = '#24343e'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(bx, by + dip - 8); ctx.lineTo(bx, by + dip - 24); ctx.stroke();
    ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(bx, by + dip - 27, 4.5, 0, 7); ctx.fill();
    if (s.biteDip > 0.55) {
      ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 44px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('!', bx, by - 52 - Math.sin(t * 0.02) * 4);
    }
  }
}

function drawHookedFish(ctx, s, t) {
  if (s.phase !== 'fight' || !s.hooked) return;
  const f = s.hooked;
  const fx = s.bobber.x, fy = s.bobber.y + 16 + Math.sin(t * 0.01) * 5;
  const len = 120 + f.kg * 16;
  const thrash = Math.sin(t * 0.03) * (0.16 + s.surge * 0.3);
  drawFishShape(ctx, f.sp, fx, fy, len, thrash - 0.25, s.fishDir, 0.96);
  // splash droplets
  ctx.fillStyle = 'rgba(235,248,255,.9)';
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI, r = 34 + ((t * 0.14 + i * 29) % 64);
    const dx = Math.cos(a) * r * 1.5, dy = -Math.sin(a) * r * (0.5 + s.surge * 0.6);
    ctx.beginPath(); ctx.arc(fx + dx, fy - 8 + dy, 2.6, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(fx, fy + 16, len * 0.62, 15, 0, 0, 7); ctx.stroke();
}

export function drawScene(ctx, s, t) {
  drawSky(ctx, s, t);
  drawHills(ctx, s);
  drawWater(ctx, s, t);
  const tip = drawDockAndAngler(ctx, s, t);
  drawLineAndBobber(ctx, s, tip, t);
  drawHookedFish(ctx, s, t);
  // vignette
  const v = ctx.createRadialGradient(W/2, H/2, 420, W/2, H/2, 880);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,12,20,.38)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
