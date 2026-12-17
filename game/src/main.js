// Twin Dawn Village: 12 scenes, 96 classic differences, 4 modes, 3 difficulties.
import { SCENES, MODES, DIFFICULTIES, diffsForScene, TOTAL_DIFFERENCES } from './scenes.js';
import { drawScene } from './scene-art.js';
import { sfx, setMuted, isMuted } from './audio-synth.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const W = 1280, H = 720;
const PANEL = { y: 92, w: 600, h: 470, lx: 24, rx: 656 };
const params = new URLSearchParams(location.search);

const save = JSON.parse(localStorage.getItem('twin-dawn-save') || '{"stars":{},"best":0,"cleared":0}');
function persist() { localStorage.setItem('twin-dawn-save', JSON.stringify(save)); }

const G = {
  screen: 'play', scene: 0, mode: MODES[0], diff: DIFFICULTIES[1],
  diffs: [], found: new Set(), score: 0, streak: 0, bestStreak: 0,
  mistakes: 0, hintsLeft: 3, hintsUsed: 0, timeLeft: 180, elapsed: 0,
  message: '', messageUntil: 0, wrong: null, hintMark: null, particles: [],
  cross: { x: 300, y: 235, panel: 0 }, paused: false, finished: false,
  marathonFound: 0, log: [], shake: 0, lastFind: null,
};
let buttons = [];
function announce(text) { statusEl.textContent = text; }
function say(text, ms = 2600) { G.message = text; G.messageUntil = performance.now() + ms; announce(text); }

function startScene(index, keepScore = false) {
  G.scene = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  G.diffs = diffsForScene(G.scene, G.diff.count);
  G.found = new Set(); G.mistakes = 0; G.hintsUsed = 0;
  G.hintsLeft = G.mode.id === 'zen' ? 99 : G.diff.hints;
  G.timeLeft = G.mode.id === 'rush' ? 90 : G.diff.seconds;
  G.elapsed = 0; G.finished = false; G.paused = false; G.wrong = null; G.hintMark = null;
  if (!keepScore) { G.score = 0; G.streak = 0; G.bestStreak = 0; G.marathonFound = 0; G.log = []; }
  G.screen = 'play';
  say(`${SCENES[G.scene].name}: find ${G.diffs.length} differences. ${G.diffs.length} remain.`);
}
function remaining() { return G.diffs.length - G.found.size; }
function starsFor() {
  if (G.mistakes === 0 && G.hintsUsed === 0) return 3;
  if (G.mistakes <= 3 && G.hintsUsed <= 1) return 2;
  return 1;
}
function finishScene(won) {
  G.finished = true;
  if (won) {
    const bonus = Math.max(0, Math.round(G.timeLeft)) * 2 + starsFor() * 150;
    G.score += bonus; sfx.win(); burst(640, 150, 70);
    save.stars[G.scene] = Math.max(save.stars[G.scene] || 0, starsFor());
    save.cleared = Object.keys(save.stars).length;
    say(`Scene complete! ${'★'.repeat(starsFor())} Bonus +${bonus}.`);
  } else { sfx.lose(); say('Time is up. The unfound differences are ringed in blue.'); }
  save.best = Math.max(save.best, G.score); persist();
  G.screen = 'complete';
}
function burst(x, y, n) {
  const colors = ['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#f15bb5'];
  for (let i = 0; i < n; i++) G.particles.push({
    x, y, vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 8 - 2,
    life: 70 + Math.random() * 50, color: colors[i % colors.length], r: 3 + Math.random() * 4,
  });
}
function tryFind(px, py, panel) {
  if (G.screen !== 'play' || G.paused || G.finished) return;
  const hit = G.diffs.find(d => !G.found.has(d.id) && Math.hypot(d.x - px, d.y - py) <= G.diff.radius);
  if (hit) {
    G.found.add(hit.id); G.streak++; G.bestStreak = Math.max(G.bestStreak, G.streak);
    const gain = 100 + G.streak * 15; G.score += gain; G.marathonFound++;
    G.log.unshift(hit.label); G.lastFind = { ...hit, at: performance.now() };
    sfx.found(G.streak);
    burst((panel ? PANEL.rx : PANEL.lx) + hit.x, PANEL.y + hit.y, 26);
    say(`Found: ${hit.label}. +${gain}. ${remaining()} remain.`);
    if (remaining() === 0) setTimeout(() => finishScene(true), 650);
  } else {
    G.mistakes++; G.streak = 0; G.shake = 9; sfx.wrong();
    G.wrong = { x: px, y: py, panel, at: performance.now() };
    if (G.mode.id !== 'zen') G.timeLeft = Math.max(0, G.timeLeft - 5);
    G.score = Math.max(0, G.score - 25);
    say(`Not a difference. ${G.mode.id === 'zen' ? '' : '-5 seconds. '}${remaining()} remain.`);
  }
}
function useHint() {
  if (G.hintsLeft <= 0) { say('No hints left. Trust your eyes.'); return; }
  const left = G.diffs.filter(d => !G.found.has(d.id));
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  G.hintsLeft--; G.hintsUsed++; G.score = Math.max(0, G.score - 40); sfx.hint();
  G.hintMark = { x: d.x, y: d.y, at: performance.now() };
  say(`Hint: look near the ${d.y < 160 ? 'sky' : d.y > 340 ? 'foreground' : 'buildings'}, ${d.x < 200 ? 'left side' : d.x > 400 ? 'right side' : 'centre'}.`);
}

// ---------- drawing helpers ----------
function rr(x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function text(str, x, y, size = 20, color = '#fff8e7', align = 'left', weight = 'bold', font = 'Georgia, serif') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function button(id, x, y, w, h, label, opts = {}) {
  const active = opts.active;
  rr(x, y, w, h, 13, active ? '#ffd166' : (opts.fill || 'rgba(255,248,231,.13)'), active ? '#fff3c4' : 'rgba(255,248,231,.4)');
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 18, active ? '#3a2200' : '#fff8e7', 'center');
  buttons.push({ id, x, y, w, h, action: opts.action });
}
function drawBackground(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#17102b'); g.addColorStop(0.55, '#2b1b4e'); g.addColorStop(1, '#47235f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 70; i++) { const x = (i * 173) % W, y = (i * 97) % 180; ctx.globalAlpha = 0.25 + ((i * 37) % 10) / 16; ctx.fillRect(x, y, 2, 2); }
  ctx.globalAlpha = 1;
}
function drawPanel(x, activeIds, t, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  rr(x - 5, PANEL.y - 5, PANEL.w + 10, PANEL.h + 10, 20, '#fff8e7');
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, PANEL.y, PANEL.w, PANEL.h, 15); ctx.clip();
  ctx.translate(x, PANEL.y);
  drawScene(ctx, SCENES[G.scene], G.scene, activeIds, t);
  ctx.restore();
  rr(x + 14, PANEL.y + 12, 118, 30, 15, 'rgba(23,16,43,.72)');
  text(label, x + 73, PANEL.y + 28, 16, '#ffe9b8', 'center');
}
function ring(x, y, r, color, width = 4, dash = []) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 7); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.stroke();
}
function drawMarkers(t) {
  for (const d of G.diffs) {
    if (G.found.has(d.id)) {
      const pop = G.lastFind && G.lastFind.id === d.id ? Math.max(0, 1 - (t - G.lastFind.at) / 450) : 0;
      for (const x of [PANEL.lx, PANEL.rx]) ring(x + d.x, PANEL.y + d.y, 27 + pop * 16, '#06d6a0', 5);
      text('✓', PANEL.lx + d.x + 24, PANEL.y + d.y - 24, 24, '#06d6a0', 'center');
      text('✓', PANEL.rx + d.x + 24, PANEL.y + d.y - 24, 24, '#06d6a0', 'center');
    } else if (G.screen === 'complete' && remaining() > 0) {
      for (const x of [PANEL.lx, PANEL.rx]) ring(x + d.x, PANEL.y + d.y, 27, '#48cae4', 4, [7, 6]);
    }
  }
  if (G.hintMark && t - G.hintMark.at < 2400) {
    const p = 44 + Math.sin(t / 130) * 10;
    for (const x of [PANEL.lx, PANEL.rx]) ring(x + G.hintMark.x, PANEL.y + G.hintMark.y, p, '#ffd166', 4, [10, 8]);
  }
  if (G.wrong && t - G.wrong.at < 700) {
    const x = (G.wrong.panel ? PANEL.rx : PANEL.lx) + G.wrong.x, y = PANEL.y + G.wrong.y;
    ctx.strokeStyle = '#ff595e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y + 15); ctx.moveTo(x + 15, y - 15); ctx.lineTo(x - 15, y + 15); ctx.stroke();
  }
  // keyboard crosshair
  if (G.screen === 'play' && !params.get('shot')) {
    const x = (G.cross.panel ? PANEL.rx : PANEL.lx) + G.cross.x, y = PANEL.y + G.cross.y;
    ring(x, y, 17, 'rgba(255,209,102,.95)', 3);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 26, y); ctx.lineTo(x - 8, y); ctx.moveTo(x + 8, y); ctx.lineTo(x + 26, y);
    ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 8); ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 26); ctx.stroke();
  }
}
function fmtTime(s) { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
function drawHeader(t) {
  text('TWIN DAWN VILLAGE', 26, 34, 30, '#ffd166', 'left');
  text(`${SCENES[G.scene].name}  ·  Scene ${G.scene + 1}/12  ·  ${G.mode.name}  ·  ${G.diff.name}`, 26, 66, 17, '#e9d8ff', 'left', 'normal');
  // remaining counter: the number the whole game turns on
  rr(512, 12, 256, 66, 18, remaining() ? '#e63946' : '#06d6a0', '#fff8e7');
  text(`${remaining()} REMAIN`, 640, 38, 34, '#ffffff', 'center');
  text(`found ${G.found.size} of ${G.diffs.length}`, 640, 66, 15, '#ffe9ec', 'center', 'normal');
  const urgent = G.mode.id !== 'zen' && G.timeLeft < 30;
  rr(792, 12, 150, 66, 18, urgent && Math.floor(t / 350) % 2 ? '#ff595e' : 'rgba(255,248,231,.14)', 'rgba(255,248,231,.45)');
  text(G.mode.id === 'zen' ? '∞ ZEN' : fmtTime(G.timeLeft), 867, 38, 32, '#ffffff', 'center');
  text(G.mode.id === 'zen' ? 'no timer' : 'time left', 867, 66, 14, '#e9d8ff', 'center', 'normal');
  rr(956, 12, 196, 66, 18, 'rgba(255,248,231,.14)', 'rgba(255,248,231,.45)');
  text(`SCORE ${G.score}`, 1054, 36, 25, '#ffd166', 'center');
  text(G.streak > 1 ? `🔥 streak x${G.streak}` : `best ${save.best}`, 1054, 64, 15, '#e9d8ff', 'center', 'normal');
  button('mute', 1166, 12, 88, 42, isMuted() ? '🔇' : '🔊', { size: 20, action: () => setMuted(!isMuted()) });
  // timer bar
  const total = G.mode.id === 'rush' ? 90 : G.diff.seconds;
  rr(24, 82, 1232, 6, 3, 'rgba(255,255,255,.18)');
  if (G.mode.id !== 'zen') rr(24, 82, 1232 * Math.max(0, G.timeLeft / total), 6, 3, urgent ? '#ff595e' : '#06d6a0');
}
function drawFooter(t) {
  const y = 580;
  button('menu', 24, y, 150, 52, '☰ Scenes', { action: () => { G.screen = 'menu'; sfx.click(); } });
  button('hint', 186, y, 190, 52, `💡 Hint (${G.hintsLeft > 90 ? '∞' : G.hintsLeft})`, { action: useHint });
  button('pause', 388, y, 150, 52, G.paused ? '▶ Resume' : '⏸ Pause', { action: () => { G.paused = !G.paused; } });
  button('restart', 550, y, 150, 52, '↺ Restart', { action: () => startScene(G.scene, true) });
  button('next', 712, y, 170, 52, 'Next scene ▶', { action: () => startScene(G.scene + 1, G.mode.id === 'marathon') });
  // found pips
  for (let i = 0; i < G.diffs.length; i++) {
    const x = 922 + i * 34;
    ctx.beginPath(); ctx.arc(x, y + 26, 13, 0, 7);
    ctx.fillStyle = i < G.found.size ? '#06d6a0' : 'rgba(255,248,231,.18)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,248,231,.6)'; ctx.lineWidth = 2; ctx.stroke();
    if (i < G.found.size) text('✓', x, y + 27, 15, '#073b2d', 'center');
  }
  const msg = performance.now() < G.messageUntil ? G.message : 'Click a difference in either picture. Arrows + Enter also work. H = hint, P = pause.';
  text(msg, 640, 668, 19, '#ffe9b8', 'center', 'normal');
  text(`12 scenes · ${TOTAL_DIFFERENCES} differences · 4 modes · 3 difficulties · cleared ${save.cleared}/12`, 640, 698, 15, '#b8a6d9', 'center', 'normal');
}
function drawPlay(t) {
  drawHeader(t);
  const shakeX = G.shake > 0 ? (Math.random() - 0.5) * G.shake : 0;
  ctx.save(); ctx.translate(shakeX, 0);
  drawPanel(PANEL.lx, new Set(), t, 'ORIGINAL');
  drawPanel(PANEL.rx, new Set(G.diffs.map(d => d.id)), t, 'CHANGED');
  drawMarkers(t);
  ctx.restore();
  if (G.paused) {
    ctx.fillStyle = 'rgba(16,8,36,.78)'; ctx.fillRect(0, 84, W, 490);
    text('PAUSED', 640, 300, 64, '#ffd166', 'center');
    text('Take a breath. The village waits.', 640, 352, 22, '#fff8e7', 'center', 'normal');
  }
  drawFooter(t);
}
function drawMenu(t) {
  text('TWIN DAWN VILLAGE', 640, 58, 52, '#ffd166', 'center');
  text('Spot the difference across 12 storybook scenes · 96 differences · 4 modes · 3 difficulties', 640, 98, 20, '#e9d8ff', 'center', 'normal');
  MODES.forEach((m, i) => {
    const x = 70 + i * 292;
    button('mode' + m.id, x, 124, 272, 76, '', { active: G.mode.id === m.id, action: () => { G.mode = m; sfx.click(); } });
    text(m.name, x + 136, 150, 24, G.mode.id === m.id ? '#3a2200' : '#ffd166', 'center');
    text(m.desc, x + 136, 180, 15, G.mode.id === m.id ? '#5c4033' : '#e9d8ff', 'center', 'normal');
  });
  DIFFICULTIES.forEach((d, i) => {
    button('diff' + d.id, 330 + i * 220, 216, 200, 48, `${d.name} · ${d.count} diffs`, { active: G.diff.id === d.id, action: () => { G.diff = d; sfx.click(); } });
  });
  SCENES.forEach((s, i) => {
    const x = 52 + (i % 4) * 302, y = 284 + Math.floor(i / 4) * 118;
    rr(x, y, 282, 102, 16, 'rgba(255,248,231,.10)', 'rgba(255,248,231,.35)');
    ctx.save(); ctx.beginPath(); ctx.roundRect(x + 8, y + 8, 120, 86, 10); ctx.clip();
    ctx.translate(x + 8, y + 8); ctx.scale(120 / 600, 86 / 470);
    drawScene(ctx, s, i, new Set(), t);
    ctx.restore();
    const short = s.name.length > 21 ? s.name.slice(0, 20) + '…' : s.name;
    text(`${i + 1}. ${short}`, x + 138, y + 30, 15, '#fff8e7', 'left');
    const stars = save.stars[i] || 0;
    text(stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : 'not cleared yet', x + 140, y + 58, 17, stars ? '#ffd166' : '#b8a6d9', 'left', 'normal');
    text('8 differences', x + 140, y + 82, 14, '#e9d8ff', 'left', 'normal');
    buttons.push({ id: 'scene' + i, x, y, w: 282, h: 102, action: () => startScene(i) });
  });
  button('back', 490, 650, 300, 52, '▶ Back to the hunt', { active: true, action: () => { G.screen = 'play'; } });
}
function drawComplete(t) {
  drawPlay(t);
  ctx.fillStyle = 'rgba(16,8,36,.72)'; ctx.fillRect(0, 84, W, 490);
  const won = remaining() === 0;
  rr(390, 170, 500, 300, 26, '#fff8e7', '#ffd166');
  text(won ? 'SCENE COMPLETE!' : 'TIME UP', 640, 222, 42, won ? '#1b7a4d' : '#c1121f', 'center');
  if (won) text('★'.repeat(starsFor()) + '☆'.repeat(3 - starsFor()), 640, 272, 44, '#ffb703', 'center');
  text(`Found ${G.found.size}/${G.diffs.length} · mistakes ${G.mistakes} · hints ${G.hintsUsed}`, 640, 318, 20, '#3a2e2e', 'center', 'normal');
  text(`Score ${G.score} · best streak x${G.bestStreak} · time ${fmtTime(G.elapsed)}`, 640, 350, 20, '#3a2e2e', 'center', 'normal');
  if (G.log.length) text(`Last finds: ${G.log.slice(0, 3).join(' · ')}`, 640, 384, 16, '#6d597a', 'center', 'normal');
  button('again', 440, 404, 180, 50, '↺ Replay', { fill: '#6d597a', action: () => startScene(G.scene, true) });
  button('nextc', 640, 404, 200, 50, G.scene === 11 ? '🏆 Finish trail' : 'Next scene ▶', {
    active: true, action: () => startScene(G.scene + 1, G.mode.id === 'marathon' || G.mode.id === 'story'),
  });
}
function drawParticles() {
  for (const p of G.particles) {
    ctx.globalAlpha = Math.min(1, p.life / 40);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fillStyle = p.color; ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---------- input ----------
function toDesign(e) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  return {
    x: (e.clientX - r.left - (r.width - W * scale) / 2) / scale,
    y: (e.clientY - r.top - (r.height - H * scale) / 2) / scale,
  };
}
canvas.addEventListener('pointerdown', e => {
  const { x, y } = toDesign(e);
  for (const b of [...buttons].reverse()) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.action && b.action(); return; }
  }
  if (G.screen !== 'play') return;
  for (const [panel, px] of [[0, PANEL.lx], [1, PANEL.rx]]) {
    if (x >= px && x <= px + PANEL.w && y >= PANEL.y && y <= PANEL.y + PANEL.h) {
      G.cross = { x: x - px, y: y - PANEL.y, panel };
      tryFind(x - px, y - PANEL.y, panel);
      return;
    }
  }
});
window.addEventListener('keydown', e => {
  const step = e.shiftKey ? 28 : 12;
  if (e.key === 'ArrowLeft') G.cross.x = Math.max(8, G.cross.x - step);
  else if (e.key === 'ArrowRight') G.cross.x = Math.min(PANEL.w - 8, G.cross.x + step);
  else if (e.key === 'ArrowUp') G.cross.y = Math.max(8, G.cross.y - step);
  else if (e.key === 'ArrowDown') G.cross.y = Math.min(PANEL.h - 8, G.cross.y + step);
  else if (e.key === 'Tab') { G.cross.panel = 1 - G.cross.panel; e.preventDefault(); }
  else if (e.key === 'Enter' || e.key === ' ') { tryFind(G.cross.x, G.cross.y, G.cross.panel); e.preventDefault(); }
  else if (e.key.toLowerCase() === 'h') useHint();
  else if (e.key.toLowerCase() === 'p') G.paused = !G.paused;
  else if (e.key.toLowerCase() === 'm') setMuted(!isMuted());
  else if (e.key === 'Escape') G.screen = G.screen === 'menu' ? 'play' : 'menu';
});

// ---------- boot / screenshot states ----------
function boot() {
  const shot = params.get('shot');
  const scene = Number(params.get('scene') || 0);
  if (params.get('mode')) G.mode = MODES.find(m => m.id === params.get('mode')) || G.mode;
  if (params.get('diff')) G.diff = DIFFICULTIES.find(d => d.id === params.get('diff')) || G.diff;
  startScene(scene);
  if (shot === 'menu') G.screen = 'menu';
  const found = Number(params.get('found') || (shot ? 3 : 0));
  for (let i = 0; i < Math.min(found, G.diffs.length - 2); i++) {
    G.found.add(G.diffs[i].id); G.log.unshift(G.diffs[i].label);
  }
  if (found) { G.score = found * 130; G.streak = found; G.bestStreak = found; G.timeLeft -= 47; G.elapsed = 47; }
  if (shot === 'complete') { G.found = new Set(G.diffs.map(d => d.id)); G.score = 1240; finishScene(true); }
  if (shot) say(`${SCENES[G.scene].name}: ${remaining()} differences remain.`, 60000);
}
boot();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(r.width * dpr) || canvas.height !== Math.round(r.height * dpr)) {
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
  }
  if (G.screen === 'play' && !G.paused && !G.finished && !params.get('shot')) {
    G.elapsed += dt;
    if (G.mode.id !== 'zen') {
      G.timeLeft -= dt;
      if (G.timeLeft <= 0) { G.timeLeft = 0; finishScene(false); }
    }
  }
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 26);
  G.particles = G.particles.filter(p => (p.life -= 1) > 0);
  for (const p of G.particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.22; }
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#17102b'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  buttons = [];
  drawBackground(now);
  if (G.screen === 'menu') drawMenu(now);
  else if (G.screen === 'complete') drawComplete(now);
  else drawPlay(now);
  drawParticles();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
