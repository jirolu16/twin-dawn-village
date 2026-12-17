// Procedural storybook art. drawScene paints one panel; the right panel
// passes the active difference ids so exactly those details change.
function rng(seed) { let s = seed * 2654435761 >>> 0; return () => ((s = s * 1664525 + 1013904223 >>> 0) / 4294967296); }
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function circle(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }
function tri(c, x1, y1, x2, y2, x3, y3, fill) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fillStyle = fill; c.fill(); }
function line(c, x1, y1, x2, y2, stroke, w = 2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }

function cloud(c, x, y, s, fill, puff = true) {
  c.fillStyle = fill;
  for (const [dx, dy, r] of [[0, 0, 26], [28, 4, 20], [-28, 6, 18], [8, -12, 20]]) {
    if (!puff && dx === 8) continue;
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill();
  }
  rr(c, x - 44 * s, y - 2 * s, 92 * s, 18 * s, 9 * s); c.fill();
}
function bird(c, x, y, s, color) {
  c.strokeStyle = color; c.lineWidth = 2.4 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 8 * s, y, 8 * s, 3.4, 6.0); c.stroke();
  c.beginPath(); c.arc(x + 8 * s, y, 8 * s, 3.4, 6.0); c.stroke();
}
function tree(c, x, y, s, leaf, fruit, ripe) {
  c.fillStyle = '#6f4e37'; rr(c, x - 5 * s, y - 52 * s, 10 * s, 56 * s, 4 * s); c.fill();
  for (const [dx, dy, r] of [[0, -86, 34], [-26, -64, 24], [26, -64, 24], [0, -58, 28]]) circle(c, x + dx * s, y + dy * s, r * s, leaf);
  const spots = [[-18, -92], [10, -104], [22, -70], [-28, -62], [2, -74], [16, -88]];
  for (const [dx, dy] of spots) circle(c, x + dx * s, y + dy * s, 5 * s, ripe ? '#e63946' : fruit);
}
function house(c, x, y, w, h, wall, roof, opts = {}) {
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x + w / 2, y + h + 6, w * 0.56, 9, 0, 0, 7); c.fill();
  c.fillStyle = wall; rr(c, x, y, w, h, 5); c.fill();
  c.strokeStyle = 'rgba(90,50,20,.25)'; c.lineWidth = 1;
  for (let i = 1; i < 4; i++) line(c, x + 4, y + h * i / 4, x + w - 4, y + h * i / 4, 'rgba(90,50,20,.18)', 1);
  tri(c, x - 12, y + 4, x + w / 2, y - h * 0.52, x + w + 12, y + 4, roof);
  tri(c, x + w / 2, y - h * 0.52, x + w + 12, y + 4, x + w / 2, y + 4, 'rgba(0,0,0,.16)');
  for (let i = 0; i < 5; i++) line(c, x - 6 + i * (w + 12) / 5, y - 2, x + w / 2, y - h * 0.5, 'rgba(255,255,255,.20)', 2);
  // windows
  for (const wx of [x + w * 0.16, x + w * 0.64]) {
    const lit = opts.lit !== false;
    c.fillStyle = lit ? '#ffe66d' : '#33415c'; rr(c, wx, y + h * 0.24, w * 0.2, h * 0.3, 3); c.fill();
    c.strokeStyle = '#5c4033'; c.lineWidth = 3; c.stroke();
    line(c, wx + w * 0.1, y + h * 0.24, wx + w * 0.1, y + h * 0.54, '#5c4033', 2);
    line(c, wx, y + h * 0.39, wx + w * 0.2, y + h * 0.39, '#5c4033', 2);
    c.fillStyle = '#ef476f'; for (let i = 0; i < 3; i++) circle(c, wx + 5 + i * 9, y + h * 0.58, 3.4, i % 2 ? '#ffd166' : '#ef476f');
  }
  c.fillStyle = opts.door || '#7f5539'; rr(c, x + w * 0.42, y + h * 0.48, w * 0.18, h * 0.52, 7); c.fill();
  circle(c, x + w * 0.55, y + h * 0.74, 3, '#ffd60a');
  if (opts.awning) {
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#ffffff' : opts.awning; c.beginPath(); c.moveTo(x + 2 + i * w / 6, y + h * 0.2); c.lineTo(x + 2 + (i + 1) * w / 6, y + h * 0.2); c.lineTo(x - 2 + (i + 1) * w / 6, y + h * 0.34); c.lineTo(x - 2 + i * w / 6, y + h * 0.34); c.fill(); }
  }
}
function person(c, x, y, s, shirt, hat) {
  circle(c, x, y - 34 * s, 9 * s, '#f2c29b');
  c.fillStyle = hat; c.beginPath(); c.ellipse(x, y - 41 * s, 15 * s, 5 * s, 0, 0, 7); c.fill();
  rr(c, x - 8 * s, y - 50 * s, 16 * s, 10 * s, 4 * s); c.fill();
  c.fillStyle = shirt; rr(c, x - 10 * s, y - 26 * s, 20 * s, 26 * s, 7 * s); c.fill();
  line(c, x - 6 * s, y, x - 8 * s, y + 20 * s, '#33415c', 6 * s);
  line(c, x + 6 * s, y, x + 9 * s, y + 20 * s, '#33415c', 6 * s);
  line(c, x - 10 * s, y - 20 * s, x - 20 * s, y - 4 * s, shirt, 6 * s);
  line(c, x + 10 * s, y - 20 * s, x + 20 * s, y - 10 * s, shirt, 6 * s);
}
function cat(c, x, y, s, color) {
  c.fillStyle = color;
  c.beginPath(); c.ellipse(x, y, 20 * s, 12 * s, 0, 0, 7); c.fill();
  circle(c, x + 18 * s, y - 10 * s, 10 * s, color);
  tri(c, x + 11 * s, y - 17 * s, x + 14 * s, y - 27 * s, x + 18 * s, y - 18 * s, color);
  tri(c, x + 20 * s, y - 18 * s, x + 25 * s, y - 27 * s, x + 27 * s, y - 16 * s, color);
  c.strokeStyle = color; c.lineWidth = 5 * s; c.beginPath(); c.arc(x - 22 * s, y - 8 * s, 12 * s, 2.6, 5.6); c.stroke();
  circle(c, x + 21 * s, y - 11 * s, 1.8 * s, '#17202a'); circle(c, x + 27 * s, y - 11 * s, 1.8 * s, '#17202a');
  c.fillStyle = '#e63946'; rr(c, x + 10 * s, y - 3 * s, 14 * s, 4 * s, 2 * s); c.fill();
  circle(c, x + 17 * s, y + 3 * s, 3 * s, '#ffd60a');
}
function lamp(c, x, y, on) {
  line(c, x, y, x, y - 78, '#263238', 5);
  c.fillStyle = '#263238'; rr(c, x - 11, y - 102, 22, 28, 6); c.fill();
  if (on) { const g = c.createRadialGradient(x, y - 88, 2, x, y - 88, 44); g.addColorStop(0, 'rgba(255,230,109,.85)'); g.addColorStop(1, 'rgba(255,230,109,0)'); c.fillStyle = g; circle(c, x, y - 88, 44, g); }
  circle(c, x, y - 88, 8, on ? '#ffe66d' : '#546e7a');
}
function boat(c, x, y, s, hull) {
  c.fillStyle = hull; c.beginPath(); c.moveTo(x - 42 * s, y); c.lineTo(x + 42 * s, y); c.lineTo(x + 28 * s, y + 18 * s); c.lineTo(x - 28 * s, y + 18 * s); c.closePath(); c.fill();
  line(c, x, y, x, y - 52 * s, '#6f4e37', 4 * s);
  tri(c, x + 3 * s, y - 50 * s, x + 3 * s, y - 6 * s, x + 34 * s, y - 6 * s, '#fff8e7');
  tri(c, x - 3 * s, y - 44 * s, x - 3 * s, y - 6 * s, x - 26 * s, y - 6 * s, '#ffd166');
  circle(c, x, y - 56 * s, 4 * s, '#e63946');
}
function kite(c, x, y, s, color) {
  line(c, x, y + 26 * s, x - 26 * s, y + 92 * s, 'rgba(255,255,255,.75)', 1.6);
  tri(c, x, y - 30 * s, x + 24 * s, y, x, y + 34 * s, color);
  tri(c, x, y - 30 * s, x - 24 * s, y, x, y + 34 * s, '#ffd166');
  for (let i = 0; i < 4; i++) circle(c, x - 8 * s - i * 5 * s, y + 44 * s + i * 13 * s, 4 * s, i % 2 ? '#06d6a0' : '#ef476f');
}

export function drawScene(c, scene, sceneIndex, active /* Set of diff ids */, t = 0) {
  const W = 600, H = 470, R = rng(sceneIndex + 7), has = id => active.has(id);
  const sky = c.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, scene.sky[0]); sky.addColorStop(0.62, scene.sky[1]); sky.addColorStop(1, scene.sky[2]);
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  // stars / sparkles in darker skies
  c.fillStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 42; i++) { const x = R() * W, y = R() * 170; c.globalAlpha = 0.25 + R() * 0.6; c.fillRect(x, y, 2, 2); }
  c.globalAlpha = 1;
  // sun (difference: colour)
  const sunColor = has('sun') ? '#ff5d8f' : '#ffd60a';
  const glow = c.createRadialGradient(512, 62, 4, 512, 62, 78);
  glow.addColorStop(0, has('sun') ? 'rgba(255,93,143,.8)' : 'rgba(255,214,10,.85)'); glow.addColorStop(1, 'rgba(255,214,10,0)');
  c.fillStyle = glow; circle(c, 512, 62, 78, glow);
  circle(c, 512, 62, 30, sunColor); circle(c, 502, 52, 7, 'rgba(255,255,255,.55)');
  cloud(c, 110, 66, 0.9, 'rgba(255,255,255,.88)');
  cloud(c, 330, 58, 1.05, 'rgba(255,255,255,.92)', !has('cloud'));
  cloud(c, 452, 118, 0.62, 'rgba(255,255,255,.65)');
  // birds (difference: one vanishes)
  bird(c, 120, 92, 1, '#263238'); if (!has('bird')) bird(c, 150, 74, 1.15, '#263238');
  bird(c, 186, 104, 0.8, '#37474f'); bird(c, 392, 128, 0.75, '#37474f');
  kite(c, 430, 96, 0.85, has('kite') ? '#06d6a0' : '#ef476f');
  // hills and distant rooftops
  c.fillStyle = scene.hill; c.beginPath(); c.moveTo(0, 252);
  c.quadraticCurveTo(120, 168, 260, 232); c.quadraticCurveTo(400, 150, 600, 238); c.lineTo(600, 340); c.lineTo(0, 340); c.fill();
  c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.moveTo(0, 252); c.quadraticCurveTo(120, 168, 260, 232); c.lineTo(260, 340); c.lineTo(0, 340); c.fill();
  for (let i = 0; i < 9; i++) { const x = 18 + i * 66 + R() * 14, y = 226 + R() * 26; c.fillStyle = 'rgba(38,50,56,.55)'; c.fillRect(x, y, 26, 20); tri(c, x - 3, y, x + 13, y - 13, x + 29, y, 'rgba(38,50,56,.7)'); c.fillStyle = '#ffe66d'; c.fillRect(x + 9, y + 7, 6, 7); }
  // bunting across the street (difference: a flag missing)
  c.strokeStyle = 'rgba(38,50,56,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(24, 138); c.quadraticCurveTo(300, 182, 576, 132); c.stroke();
  const flagColors = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f15bb5'];
  for (let i = 0; i < 13; i++) {
    if (has('bunting') && i === 5) continue;
    const x = 48 + i * 42, y = 146 + Math.sin(i / 12 * Math.PI) * 22;
    tri(c, x - 11, y, x + 11, y, x, y + 24, flagColors[(i + sceneIndex) % 5]);
  }
  // ground, path and water strip
  c.fillStyle = scene.ground; c.fillRect(0, 330, W, 140);
  c.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i < 5; i++) c.fillRect(0, 338 + i * 27, W, 9);
  c.fillStyle = scene.water; c.beginPath(); c.moveTo(0, 438); c.quadraticCurveTo(180, 420, 360, 438); c.quadraticCurveTo(500, 452, 600, 438); c.lineTo(600, 470); c.lineTo(0, 470); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2;
  for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(52 + i * 82 + Math.sin(t / 700 + i) * 3, 452 + (i % 2) * 8, 17, 3.4, 5.9); c.stroke(); }
  c.fillStyle = '#e9d8a6'; c.beginPath(); c.moveTo(252, 470); c.lineTo(318, 338); c.lineTo(366, 338); c.lineTo(452, 470); c.fill();
  c.fillStyle = 'rgba(160,120,70,.35)'; for (let i = 0; i < 8; i++) c.beginPath(), c.ellipse(292 + i * 13, 356 + i * 14, 16 + i * 2, 5, 0, 0, 7), c.fill();
  // three hero buildings; middle roof + left window + right door are differences
  house(c, 38, 218, 148, 122, '#fff1d6', scene.roof, { lit: !has('window'), awning: scene.accent });
  house(c, 226, 202, 150, 138, '#ffe5ec', has('roof') ? '#118ab2' : scene.roof, { awning: '#ffd166' });
  house(c, 414, 222, 146, 118, '#e0fbfc', scene.roof, { door: has('door') ? '#06d6a0' : '#7f5539', awning: scene.accent });
  // shop sign (difference: symbol)
  c.fillStyle = '#5c4033'; rr(c, 272, 240, 56, 40, 7); c.fill();
  c.fillStyle = '#fff8e7'; rr(c, 277, 245, 46, 30, 5); c.fill();
  c.fillStyle = '#e63946'; c.font = 'bold 24px Georgia, serif'; c.textAlign = 'center';
  c.fillText(has('sign') ? '★' : '☕', 300, 270);
  tree(c, 66, 330, 1.05, '#2d6a4f', '#ffd166', has('fruit'));
  tree(c, 566, 336, 0.82, '#40916c', '#ffd166', false);
  tree(c, 196, 344, 0.62, '#74c69d', '#ffb703', false);
  lamp(c, 548, 326, !has('lamp'));
  lamp(c, 24, 338, true);
  // fence, crates, baskets (difference: basket contents)
  c.fillStyle = '#8d6e63'; for (let i = 0; i < 7; i++) c.fillRect(392 + i * 22, 356, 7, 34);
  c.fillRect(388, 364, 142, 6); c.fillRect(388, 380, 142, 6);
  for (const [x, y] of [[150, 356], [176, 356], [163, 332]]) { c.fillStyle = '#b08968'; rr(c, x, y, 26, 24, 3); c.fill(); c.strokeStyle = '#7f5539'; c.strokeRect(x + 2, y + 2, 22, 20); }
  c.fillStyle = '#a9714b'; c.beginPath(); c.moveTo(94, 404); c.lineTo(142, 404); c.lineTo(134, 434); c.lineTo(102, 434); c.closePath(); c.fill();
  c.strokeStyle = '#7f5539'; for (let i = 0; i < 4; i++) line(c, 98 + i * 11, 406, 104 + i * 9, 432, '#7f5539', 2);
  const basketFruit = has('basket') ? '#9d4edd' : '#ef476f';
  for (const [dx, dy] of [[104, 398], [118, 392], [132, 398], [111, 404], [126, 404]]) circle(c, dx, dy, 8, basketFruit);
  // people, cat (difference: colour), hat (difference: colour)
  person(c, 352, 356, 1, '#118ab2', has('hat') ? '#06d6a0' : '#ffd166');
  person(c, 248, 372, 0.86, '#ef476f', '#ffffff');
  person(c, 472, 368, 0.8, '#06d6a0', '#ff8500');
  cat(c, 205, 402, 1, has('cat') ? '#8d99ae' : '#f4a261');
  // flowers and grass (difference: patch colour)
  const flower = has('flowers') ? '#118ab2' : '#ff70a6';
  for (let i = 0; i < 46; i++) {
    const x = R() * W, y = 356 + R() * 76;
    if (x > 260 && x < 440 && y > 390) continue;
    line(c, x, y, x - 2, y - 9, '#2d6a4f', 2);
    circle(c, x, y - 11, 3.6, (x > 380 && x < 470 && y > 400) ? flower : flagColors[i % 5]);
  }
  for (let i = 0; i < 60; i++) { const x = R() * W, y = 348 + R() * 92; line(c, x, y, x + 3, y - 10, 'rgba(27,67,50,.7)', 2); }
  boat(c, has('boat') ? 468 : 520, 392, 0.72, '#e63946');
  // kind-specific dressing so scenes do not feel like recolours
  c.font = 'bold 15px Georgia, serif'; c.textAlign = 'left';
  if (scene.kind === 'market' || scene.kind === 'festival') {
    for (let i = 0; i < 5; i++) { const x = 52 + i * 112; tri(c, x, 318, x + 34, 292, x + 68, 318, flagColors[i % 5]); c.fillStyle = '#fff8e7'; c.fillRect(x + 6, 318, 56, 8); }
  } else if (scene.kind === 'train') {
    c.fillStyle = '#37474f'; c.fillRect(0, 318, W, 7); for (let i = 0; i < 16; i++) c.fillRect(8 + i * 38, 312, 8, 20);
    c.fillStyle = '#e63946'; rr(c, 428, 272, 132, 42, 9); c.fill(); c.fillStyle = '#fff8e7'; for (let i = 0; i < 4; i++) c.fillRect(440 + i * 30, 282, 20, 16);
    circle(c, 452, 320, 11, '#263238'); circle(c, 530, 320, 11, '#263238');
  } else if (scene.kind === 'beach' || scene.kind === 'harbor') {
    for (const [x, col] of [[92, '#ff595e'], [300, '#ffca3a'], [492, '#1982c4']]) { tri(c, x - 44, 352, x, 312, x + 44, 352, col); line(c, x, 352, x + 6, 392, '#6f4e37', 4); }
  } else if (scene.kind === 'rice' || scene.kind === 'garden' || scene.kind === 'forest') {
    c.strokeStyle = 'rgba(255,241,118,.8)'; c.lineWidth = 3;
    for (let i = 0; i < 26; i++) { const x = 20 + i * 23; line(c, x, 430, x + 8, 398, 'rgba(255,241,118,.75)', 3); }
  }
  // soft vignette
  const v = c.createRadialGradient(300, 220, 180, 300, 235, 430);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,10,40,.28)');
  c.fillStyle = v; c.fillRect(0, 0, W, H);
}
