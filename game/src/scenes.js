// Scene painters. Every picture is drawn from canvas primitives — no
// images, no fonts, no network. drawScene(ctx, levelId, variant) paints in
// panel space (560 x 320); variant 1 is the altered twin, and each altered
// element matches a difference circle declared in data.js.

const TAU = Math.PI * 2;

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
function circ(c, x, y, r, col) {
  c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}
function ell(c, x, y, rx, ry, col, rot = 0) {
  c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill();
}
function rr(c, x, y, w, h, r, col) {
  c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}
function poly(c, pts, col) {
  c.fillStyle = col; c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function line(c, x0, y0, x1, y1, col, w = 2) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
}
function cloud(c, x, y, s, col) {
  ell(c, x, y, 34 * s, 13 * s, col);
  ell(c, x - 22 * s, y + 4 * s, 22 * s, 10 * s, col);
  ell(c, x + 24 * s, y + 4 * s, 24 * s, 11 * s, col);
  ell(c, x + 2 * s, y - 9 * s, 22 * s, 12 * s, col);
}
function bird(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = 2.2; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 9 * s, y); c.quadraticCurveTo(x - 3 * s, y - 6 * s, x, y);
  c.quadraticCurveTo(x + 3 * s, y - 6 * s, x + 9 * s, y);
  c.stroke();
}
function star(c, x, y, r, col) {
  c.fillStyle = col; c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fill();
}
// Deterministic scatter so both twins share every decorative speck.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

/* ---------------- Level 1 · Harbor Dawn ---------------- */
function harbor(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, 320, [[0, '#7fb2e5'], [0.42, '#f6c98b'], [0.66, '#f9e3b8'], [0.67, '#3e7fa8'], [1, '#265d84']]);
  c.fillRect(0, 0, 560, 320);
  // sun (difference: colour)
  const sunCol = v ? '#ff7d9c' : '#ffd94d';
  circ(c, 478, 54, 40, v ? 'rgba(255,125,156,.28)' : 'rgba(255,217,77,.30)');
  circ(c, 478, 54, 27, sunCol);
  circ(c, 478, 54, 21, v ? '#ffa4ba' : '#ffe98a');
  // clouds (difference: one cloud gone)
  if (!v) cloud(c, 148, 46, 1.05, 'rgba(255,252,246,.95)');
  cloud(c, 330, 34, 0.8, 'rgba(255,250,240,.85)');
  cloud(c, 60, 88, 0.65, 'rgba(255,246,235,.75)');
  cloud(c, 520, 112, 0.6, 'rgba(255,246,235,.7)');
  // gulls (difference: flock of three vs two)
  bird(c, 244, 66, 1, '#33506e'); bird(c, 268, 78, 0.85, '#33506e');
  if (!v) bird(c, 290, 62, 0.75, '#33506e');
  bird(c, 392, 96, 0.7, '#41627f');
  // far headland
  poly(c, [[0, 196], [90, 148], [190, 178], [300, 150], [430, 182], [560, 158], [560, 214], [0, 214]], '#6d8fb0');
  poly(c, [[0, 206], [140, 172], [300, 198], [470, 176], [560, 196], [560, 220], [0, 220]], '#527b9c');
  // quay
  rr(c, 0, 202, 560, 18, 0, '#8a6f52');
  rr(c, 0, 202, 560, 5, 0, '#a98a64');
  // lighthouse (difference: stripe colour)
  poly(c, [[58, 206], [66, 104], [88, 104], [96, 206]], '#f4efe4');
  poly(c, [[62, 168], [65, 138], [90, 138], [93, 168]], v ? '#1f9e97' : '#d94f43');
  poly(c, [[60, 196], [61, 182], [94, 182], [95, 196]], v ? '#1f9e97' : '#d94f43');
  rr(c, 63, 88, 28, 18, 3, '#33475e');
  rr(c, 69, 92, 16, 11, 2, '#ffe98a');
  poly(c, [[58, 90], [77, 72], [96, 90]], '#b03a32');
  rr(c, 72, 188, 10, 18, 4, '#33475e');
  ell(c, 77, 210, 34, 6, 'rgba(0,0,0,.18)');
  // cottages
  const cottage = (x, w, wall, roof) => {
    rr(c, x, 158, w, 46, 2, wall);
    poly(c, [[x - 5, 160], [x + w / 2, 132], [x + w + 5, 160]], roof);
    rr(c, x + w / 2 - 6, 180, 12, 24, 2, '#5d4632');
  };
  cottage(150, 76, '#f7e8c9', v ? '#3f7fbf' : '#c65b45'); // difference: roof
  cottage(238, 64, '#f2d7c4', '#8a5a44');
  cottage(398, 80, '#eef0da', '#b0523f');
  cottage(488, 58, '#f7e3d0', '#7a6a9e');
  // windows (difference: the lit one at 438,182)
  const win = (x, y, lit) => { rr(c, x, y, 13, 15, 2, lit ? '#ffd94d' : '#33506e'); line(c, x + 6.5, y, x + 6.5, y + 15, '#5d4632', 1.4); };
  win(162, 170, true); win(202, 170, false); win(252, 170, false); win(278, 170, true);
  win(412, 170, false); win(432, 174, !v); win(500, 172, true); win(522, 172, false);
  // bunting between cottages
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = 232 + t * 160, y = 146 + Math.sin(t * Math.PI) * 12;
    poly(c, [[x, y], [x + 11, y + 1], [x + 5, y + 12]], ['#e4572e', '#f2b134', '#2a9d8f', '#e76f9a'][i % 4]);
  }
  // crates + barrels on the quay
  rr(c, 112, 186, 20, 18, 2, '#b0824f'); rr(c, 116, 172, 16, 15, 2, '#c1915a');
  ell(c, 356, 196, 10, 12, '#8a5a44'); ell(c, 376, 196, 10, 12, '#9c6a4e');
  // big fishing boat (difference: sail)
  line(c, 316, 138, 316, 248, '#5d4632', 4);
  poly(c, [[322, 146], [322, 232], [372, 232]], v ? '#f07f3c' : '#fdf3d8');
  if (v) { line(c, 330, 176, 348, 176, '#c75a24', 5); line(c, 330, 204, 360, 204, '#c75a24', 5); }
  poly(c, [[310, 152], [310, 232], [272, 232]], '#f6e7c8');
  poly(c, [[316, 138], [340, 144], [316, 152]], '#d94f43');
  poly(c, [[262, 238], [382, 238], [362, 264], [282, 264]], '#7a4a34');
  rr(c, 262, 234, 120, 8, 3, '#9c6a4e');
  circ(c, 300, 250, 5, '#ffd94d'); circ(c, 326, 250, 5, '#ffd94d'); circ(c, 350, 250, 5, '#ffd94d');
  ell(c, 322, 272, 66, 7, 'rgba(255,255,255,.20)');
  // little rowboat
  poly(c, [[128, 262], [206, 262], [190, 280], [144, 280]], '#2a7f8f');
  rr(c, 128, 258, 78, 7, 3, '#3b9db0');
  line(c, 168, 262, 196, 244, '#8a6f52', 4);
  circ(c, 160, 254, 7, '#e4572e');
  // buoy (difference: colour)
  poly(c, [[496, 288], [508, 258], [520, 288]], v ? '#2fbf71' : '#e23b3b');
  rr(c, 500, 272, 16, 7, 2, '#ffffff');
  circ(c, 508, 254, 5, v ? '#2fbf71' : '#e23b3b');
  ell(c, 508, 292, 22, 5, 'rgba(255,255,255,.25)');
  // water sparkle + sun path
  const r = rng(41);
  for (let i = 0; i < 70; i++) {
    const x = r() * 560, y = 224 + r() * 90;
    line(c, x, y, x + 8 + r() * 14, y, `rgba(255,255,255,${0.10 + r() * 0.22})`, 2);
  }
  for (let i = 0; i < 16; i++) {
    const y = 226 + i * 6, w = 14 + i * 2.4;
    line(c, 478 - w / 2 + (r() - 0.5) * 10, y, 478 + w / 2, y, v ? 'rgba(255,140,170,.35)' : 'rgba(255,220,120,.4)', 3);
  }
}

/* ---------------- Level 2 · Paper Garden ---------------- */
function garden(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, 320, [[0, '#bfe8d8'], [0.5, '#eaf6df'], [0.72, '#a8d8a0'], [1, '#7fb069']]);
  c.fillRect(0, 0, 560, 320);
  circ(c, 512, 40, 20, '#fff3b0'); circ(c, 512, 40, 30, 'rgba(255,243,176,.35)');
  cloud(c, 250, 38, 0.85, 'rgba(255,255,255,.9)');
  cloud(c, 96, 30, 0.65, 'rgba(255,255,255,.8)');
  // hills
  ell(c, 90, 196, 190, 74, '#9ccc8f'); ell(c, 470, 200, 210, 82, '#8fc487');
  ell(c, 280, 214, 260, 70, '#a5d69b');
  // pagoda (difference: window light)
  const px = 132;
  rr(c, px - 26, 168, 52, 44, 3, '#f3e2c7');
  rr(c, px - 20, 132, 40, 38, 3, '#f7ead2');
  rr(c, px - 14, 102, 28, 32, 3, '#f3e2c7');
  poly(c, [[px - 34, 170], [px, 148], [px + 34, 170]], '#b03a32');
  poly(c, [[px - 28, 134], [px, 114], [px + 28, 134]], '#c1443c');
  poly(c, [[px - 22, 104], [px, 84], [px + 22, 104]], '#b03a32');
  line(c, px, 84, px, 68, '#8a6f52', 3); circ(c, px, 64, 5, '#f2b134');
  rr(c, px - 7, 134, 14, 16, 2, v ? '#33506e' : '#ffd94d');
  rr(c, px - 8, 184, 16, 28, 6, '#7a4a34');
  win2(c, px - 19, 182); win2(c, px + 9, 182);
  function win2(cc, x, y) { rr(cc, x, y, 10, 12, 2, '#33506e'); }
  // stone lantern (difference: glow colour)
  rr(c, 58, 150, 16, 52, 3, '#9aa5a1');
  rr(c, 50, 112, 32, 30, 4, '#aeb8b3');
  rr(c, 57, 118, 18, 18, 3, v ? '#b388ff' : '#ffb347');
  poly(c, [[44, 114], [66, 94], [88, 114]], '#7d8a85');
  circ(c, 66, 90, 6, '#7d8a85');
  ell(c, 66, 206, 30, 6, 'rgba(0,0,0,.15)');
  // cherry tree (difference: blossom colour)
  line(c, 452, 226, 446, 140, '#6b4a35', 13);
  line(c, 448, 160, 410, 118, '#6b4a35', 8);
  line(c, 448, 150, 492, 112, '#6b4a35', 8);
  const blossom = v ? '#ffffff' : '#f7a8c4';
  const blossom2 = v ? '#eef2f5' : '#f28bb4';
  const r = rng(7);
  for (let i = 0; i < 46; i++) {
    const a = r() * TAU, d = r() * 62;
    circ(c, 452 + Math.cos(a) * d, 76 + Math.sin(a) * d * 0.55, 13 + r() * 15, i % 3 ? blossom : blossom2);
  }
  for (let i = 0; i < 26; i++) ell(c, 390 + r() * 140, 150 + r() * 90, 4, 2.4, blossom, r() * 3);
  // bamboo (difference: one shoot taller)
  for (let i = 0; i < 4; i++) {
    const x = 508 + i * 13, h = i === 1 && v ? 128 : 92 + (i % 2) * 18;
    rr(c, x, 252 - h, 7, h, 3, i % 2 ? '#5da85f' : '#4c9950');
    for (let y = 252 - h + 18; y < 248; y += 24) line(c, x, y, x + 7, y, '#3c7a40', 2);
    ell(c, x - 8, 252 - h + 8, 11, 4, '#6fbf73', -0.6);
    ell(c, x + 15, 252 - h + 20, 11, 4, '#6fbf73', 0.6);
  }
  // butterfly (difference: present vs gone)
  if (!v) {
    ell(c, 343, 102, 11, 7, '#7b61c9', -0.7); ell(c, 361, 102, 11, 7, '#9d86e0', 0.7);
    ell(c, 345, 114, 8, 5, '#5e48a8', 0.6); ell(c, 359, 114, 8, 5, '#7b61c9', -0.6);
    ell(c, 352, 108, 3, 9, '#33304d');
  }
  bird(c, 300, 66, 0.8, '#4a7a5e'); bird(c, 326, 54, 0.65, '#4a7a5e');
  // pond
  ell(c, 292, 272, 238, 52, '#7fc8bc');
  ell(c, 292, 266, 224, 46, '#93d6c9');
  const r2 = rng(19);
  for (let i = 0; i < 34; i++) {
    const x = 90 + r2() * 410, y = 238 + r2() * 66;
    line(c, x, y, x + 10 + r2() * 16, y, `rgba(255,255,255,${0.15 + r2() * 0.25})`, 2);
  }
  // arched bridge
  c.strokeStyle = '#b0523f'; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(196, 262); c.quadraticCurveTo(292, 206, 388, 262); c.stroke();
  c.strokeStyle = '#8a3d2e'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(196, 248); c.quadraticCurveTo(292, 192, 388, 248); c.stroke();
  for (let i = 0; i <= 6; i++) {
    const t = i / 6, x = 196 + t * 192, y = 262 - Math.sin(t * Math.PI) * 30;
    line(c, x, y - 14, x, y + 2, '#8a3d2e', 4);
  }
  // stepping stones (difference: one stone shifted / tinted)
  ell(c, 168, 262, 24, 9, '#aeb8b3');
  ell(c, v ? 232 : 214, 248, 26, 10, v ? '#8d9a94' : '#bcc6c0');
  ell(c, 392, 252, 24, 9, '#aeb8b3');
  // koi (difference: orange koi vs blue)
  const koi = (x, y, col, flip) => {
    ell(c, x, y, 24, 9, col, flip * 0.25);
    poly(c, [[x - flip * 22, y], [x - flip * 38, y - 10], [x - flip * 38, y + 10]], col);
    circ(c, x + flip * 14, y - 3, 2.6, '#223');
    ell(c, x, y - 2, 9, 4, 'rgba(255,255,255,.55)', flip * 0.25);
  };
  koi(316, 268, v ? '#4a7fd4' : '#f07f3c', 1);
  koi(150, 288, '#f4f1e6', -1);
  koi(428, 292, '#e4572e', 1);
  // lily pads
  ell(c, 238, 296, 20, 8, '#4c9950'); ell(c, 356, 300, 16, 7, '#5da85f');
  circ(c, 238, 290, 6, '#f7a8c4'); circ(c, 356, 295, 5, '#fdf3d8');
  // tulips (difference: colour)
  const tulipCol = v ? '#7b61c9' : '#e23b6e';
  for (let i = 0; i < 7; i++) {
    const x = 92 + i * 13, y = 300 - (i % 3) * 5;
    line(c, x, y + 14, x, y, '#3c7a40', 3);
    poly(c, [[x - 6, y - 8], [x - 2, y + 2], [x + 2, y - 8], [x + 6, y + 2], [x + 6, y - 10], [x, y - 4], [x - 6, y - 10]], i % 2 ? tulipCol : '#f2b134');
  }
  // frog (difference: hat)
  ell(c, 486, 292, 24, 15, '#58b368');
  circ(c, 474, 278, 8, '#58b368'); circ(c, 498, 278, 8, '#58b368');
  circ(c, 474, 277, 3.4, '#223'); circ(c, 498, 277, 3.4, '#223');
  c.strokeStyle = '#2f6b3a'; c.lineWidth = 2.4;
  c.beginPath(); c.arc(486, 290, 10, 0.25, Math.PI - 0.25); c.stroke();
  ell(c, 486, 300, 13, 7, '#d9f2c2');
  if (!v) { ell(c, 486, 268, 17, 5, '#f2b134'); rr(c, 474, 252, 24, 16, 4, '#e4572e'); }
  // grass tufts + flowers
  const r3 = rng(23);
  for (let i = 0; i < 60; i++) {
    const x = r3() * 560, y = 216 + r3() * 26;
    line(c, x, y, x - 3, y - 9, '#5da85f', 2); line(c, x, y, x + 3, y - 10, '#4c9950', 2);
  }
  for (let i = 0; i < 18; i++) circ(c, 20 + r3() * 520, 220 + r3() * 22, 3, ['#fff', '#ffd94d', '#f7a8c4'][i % 3]);
}

/* ---------------- Level 3 · Night Market ---------------- */
function market(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, 320, [[0, '#1d2447'], [0.55, '#3a3568'], [0.78, '#6b4a6e'], [1, '#4a3a52']]);
  c.fillRect(0, 0, 560, 320);
  const r = rng(31);
  for (let i = 0; i < 70; i++) circ(c, r() * 560, r() * 130, r() * 1.6 + 0.5, `rgba(255,255,255,${0.35 + r() * 0.6})`);
  // moon (difference: crescent vs full)
  circ(c, 502, 46, 30, 'rgba(255,240,190,.18)');
  circ(c, 502, 46, 20, '#f7e8b8');
  if (!v) circ(c, 492, 40, 17, '#232a52');
  else { circ(c, 495, 40, 4, '#e3d09a'); circ(c, 510, 54, 3, '#e3d09a'); }
  // rooftops
  poly(c, [[0, 150], [70, 104], [150, 150]], '#2a2f55');
  poly(c, [[150, 150], [280, 96], [410, 150]], '#232a4d');
  poly(c, [[400, 150], [490, 108], [560, 150]], '#2a2f55');
  rr(c, 0, 148, 560, 70, 0, '#33305c');
  for (let i = 0; i < 12; i++) rr(c, 18 + i * 46, 162 + (i % 2) * 22, 16, 20, 2, i % 3 ? '#ffd98a' : '#4a4a7a');
  // string lights (difference: one bulb out at 338,74)
  const wire = (x0, y0, x1, y1, sag, n, skipAt) => {
    c.strokeStyle = 'rgba(20,18,40,.8)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x0, y0);
    c.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1); c.stroke();
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
      const col = ['#ffd94d', '#ff8fa3', '#7fe0d4', '#ffb347'][i % 4];
      if (!(v && Math.abs(x - skipAt) < 16)) { circ(c, x, y + 7, 9, 'rgba(255,220,140,.20)'); circ(c, x, y + 7, 4.6, col); }
      else circ(c, x, y + 7, 4.6, '#3a3a55');
    }
  };
  wire(6, 44, 280, 30, 52, 11, -999);
  wire(280, 30, 554, 48, 52, 11, 338);
  // bunting (difference: one flag gone at 222,92)
  for (let i = 0; i < 10; i++) {
    const t = i / 9, x = 150 + t * 260, y = 84 + Math.sin(t * Math.PI) * 16;
    if (v && Math.abs(x - 222) < 15) continue;
    poly(c, [[x, y], [x + 16, y + 1], [x + 8, y + 17]], ['#e4572e', '#f2b134', '#2a9d8f', '#e76f9a', '#7b61c9'][i % 5]);
  }
  line(c, 146, 82, 414, 84, 'rgba(20,18,40,.7)', 2);
  // balloons (difference: red one gone)
  line(c, 80, 196, 66, 116, 'rgba(255,255,255,.5)', 1.6);
  line(c, 80, 196, 94, 122, 'rgba(255,255,255,.5)', 1.6);
  if (!v) { ell(c, 80, 90, 19, 24, '#e23b3b'); ell(c, 73, 80, 6, 9, 'rgba(255,255,255,.45)'); }
  ell(c, 56, 108, 15, 19, '#2a9d8f'); ell(c, 106, 114, 15, 19, '#f2b134');
  // parasol stall left (difference: parasol colour)
  line(c, 118, 286, 118, 196, '#5d4632', 5);
  poly(c, [[52, 212], [118, 168], [184, 212], [152, 200], [118, 212], [84, 200]], v ? '#2a9d8f' : '#e76f9a');
  poly(c, [[84, 200], [118, 168], [118, 212]], v ? '#35b8a6' : '#f28bb4');
  rr(c, 58, 252, 122, 14, 3, '#8a5a44');
  rr(c, 64, 266, 10, 34, 2, '#6b4a35'); rr(c, 162, 266, 10, 34, 2, '#6b4a35');
  for (let i = 0; i < 6; i++) { circ(c, 76 + i * 18, 246, 8, ['#ffd94d', '#ff8fa3', '#7fe0d4'][i % 3]); }
  // centre stall (difference: awning stripes)
  rr(c, 208, 196, 150, 104, 4, '#4a3560');
  rr(c, 208, 252, 150, 16, 3, '#8a5a44');
  const stripeA = v ? '#3f7fbf' : '#d94f43';
  for (let i = 0; i < 8; i++) {
    poly(c, [[200 + i * 21, 158], [221 + i * 21, 158], [226 + i * 21, 124], [205 + i * 21, 124]], i % 2 ? '#fdf3d8' : stripeA);
    circ(c, 210 + i * 21, 160, 10, i % 2 ? '#fdf3d8' : stripeA);
  }
  line(c, 214, 158, 214, 300, '#5d4632', 5); line(c, 352, 158, 352, 300, '#5d4632', 5);
  // jars + bowls on the counter
  for (let i = 0; i < 5; i++) {
    rr(c, 224 + i * 27, 226, 18, 26, 5, ['#e4572e', '#f2b134', '#2a9d8f', '#e76f9a', '#7b61c9'][i]);
    rr(c, 228 + i * 27, 220, 10, 7, 2, '#5d4632');
  }
  ell(c, 283, 212, 34, 10, '#ffd98a');
  circ(c, 262, 204, 9, '#ffb347'); circ(c, 283, 200, 10, '#ffb347'); circ(c, 304, 204, 9, '#ffb347');
  // fruit crate (difference: oranges vs green apples)
  rr(c, 150, 282, 78, 30, 3, '#9c6a4e');
  line(c, 150, 292, 228, 292, '#7a4a34', 3); line(c, 150, 302, 228, 302, '#7a4a34', 3);
  for (let i = 0; i < 6; i++) circ(c, 164 + i * 13, 280 - (i % 2) * 7, 8.5, v ? '#8fd14f' : '#f07f3c');
  // right stall + sign (difference: star vs moon on the sign)
  rr(c, 392, 206, 128, 94, 4, '#3d2f56');
  poly(c, [[384, 210], [456, 168], [528, 210]], '#7b61c9');
  rr(c, 392, 254, 128, 14, 3, '#8a5a44');
  line(c, 414, 150, 414, 100, '#5d4632', 3);
  rr(c, 392, 98, 44, 44, 8, '#fdf3d8');
  rr(c, 392, 98, 44, 44, 8, 'rgba(0,0,0,0)');
  c.strokeStyle = '#b0523f'; c.lineWidth = 3; c.beginPath(); c.roundRect(392, 98, 44, 44, 8); c.stroke();
  if (!v) star(c, 414, 120, 14, '#e4572e');
  else { circ(c, 414, 120, 12, '#3f7fbf'); circ(c, 420, 115, 10, '#fdf3d8'); }
  // hanging lanterns
  const lantern = (x, y, col) => {
    line(c, x, y - 26, x, y - 12, 'rgba(0,0,0,.6)', 2);
    ell(c, x, y, 14, 17, col); ell(c, x, y, 7, 17, 'rgba(255,255,255,.28)');
    line(c, x, y + 17, x, y + 27, '#f2b134', 3);
  };
  lantern(382, 196, '#e4572e'); lantern(524, 192, v ? '#2a9d8f' : '#ffb347'); // difference: jar/lantern
  lantern(196, 188, '#e76f9a');
  // cat on the right counter (difference: orange vs grey + scarf)
  ell(c, 458, 246, 22, 13, v ? '#8d99ae' : '#f2994a');
  circ(c, 478, 234, 12, v ? '#8d99ae' : '#f2994a');
  poly(c, [[468, 226], [470, 212], [478, 222]], v ? '#8d99ae' : '#f2994a');
  poly(c, [[480, 222], [488, 212], [490, 226]], v ? '#8d99ae' : '#f2994a');
  circ(c, 474, 233, 2, '#223'); circ(c, 483, 233, 2, '#223');
  c.strokeStyle = v ? '#8d99ae' : '#f2994a'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(438, 248); c.quadraticCurveTo(424, 232, 434, 218); c.stroke();
  if (!v) rr(c, 466, 242, 22, 7, 3, '#2a9d8f');
  // cobbles
  c.fillStyle = '#3f3350'; c.fillRect(0, 300, 560, 20);
  const r2 = rng(37);
  for (let i = 0; i < 40; i++) ell(c, r2() * 560, 303 + r2() * 14, 12 + r2() * 10, 4, 'rgba(255,255,255,.08)');
}

/* ---------------- Level 4 · Aurora Observatory ---------------- */
function aurora(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, 320, [[0, '#0e1a3a'], [0.5, '#1d3260'], [0.74, '#33507e'], [1, '#dfeaf5']]);
  c.fillRect(0, 0, 560, 320);
  const r = rng(53);
  for (let i = 0; i < 110; i++) circ(c, r() * 560, r() * 150, r() * 1.5 + 0.4, `rgba(255,255,255,${0.3 + r() * 0.7})`);
  // bright star (difference: missing)
  if (!v) { star(c, 214, 68, 11, '#fff7cc'); circ(c, 214, 68, 17, 'rgba(255,247,204,.22)'); }
  star(c, 150, 110, 6, '#e8f2ff'); star(c, 470, 96, 6, '#e8f2ff');
  // aurora ribbons (difference: green vs violet)
  const band = (yBase, col, alpha) => {
    c.fillStyle = col; c.globalAlpha = alpha; c.beginPath();
    c.moveTo(120, yBase + 26);
    c.bezierCurveTo(240, yBase - 34, 360, yBase + 30, 540, yBase - 22);
    c.lineTo(540, yBase + 8);
    c.bezierCurveTo(380, yBase + 58, 250, yBase - 2, 120, yBase + 52);
    c.closePath(); c.fill(); c.globalAlpha = 1;
  };
  band(38, v ? '#b388ff' : '#3fe0a8', 0.5);
  band(58, v ? '#7b61c9' : '#2a9d8f', 0.38);
  band(20, v ? '#e76f9a' : '#7fe0d4', 0.3);
  // moon (difference: phase)
  circ(c, 68, 50, 28, 'rgba(255,240,190,.16)');
  circ(c, 68, 50, 18, '#f7e8b8');
  if (v) circ(c, 78, 44, 15, '#13224a');
  else { circ(c, 62, 44, 3.6, '#e3d09a'); circ(c, 74, 58, 2.8, '#e3d09a'); }
  // mountains + snowfield
  poly(c, [[0, 210], [90, 132], [180, 196], [270, 124], [380, 200], [470, 140], [560, 204], [560, 320], [0, 320]], '#49688f');
  poly(c, [[72, 150], [90, 132], [110, 152], [96, 146], [84, 156]], '#eef6fc');
  poly(c, [[250, 144], [270, 124], [292, 146], [276, 140], [262, 152]], '#eef6fc');
  poly(c, [[452, 158], [470, 140], [490, 160], [476, 154], [464, 164]], '#eef6fc');
  ell(c, 280, 322, 360, 86, '#e8f1f9');
  ell(c, 90, 318, 180, 58, '#f4f9fd');
  // cabin (difference: window)
  rr(c, 126, 196, 104, 62, 4, '#7a4a34');
  for (let y = 206; y < 256; y += 12) line(c, 126, y, 230, y, '#65402c', 2);
  poly(c, [[114, 200], [178, 162], [242, 200]], '#5d3a28');
  poly(c, [[114, 200], [178, 162], [242, 200], [228, 200], [178, 172], [128, 200]], '#f4f9fd');
  rr(c, 204, 168, 16, 30, 2, '#8d99ae');
  ell(c, 212, 158, 9, 7, 'rgba(255,255,255,.75)');
  ell(c, 220, 146, 12, 8, 'rgba(255,255,255,.55)');
  rr(c, 164, 196, 24, 20, 3, v ? '#22355c' : '#ffd94d');
  line(c, 176, 196, 176, 216, '#5d3a28', 2); line(c, 164, 206, 188, 206, '#5d3a28', 2);
  rr(c, 196, 216, 22, 42, 8, '#4a2f20');
  circ(c, 212, 238, 2.6, '#ffd94d');
  star(c, 178, 184, 7, '#ffd94d');
  // observatory (difference: dome slit light)
  rr(c, 348, 168, 104, 92, 5, '#c9d6e4');
  rr(c, 348, 168, 104, 14, 5, '#a9bccd');
  c.fillStyle = '#8fa9c4'; c.beginPath(); c.arc(400, 168, 54, Math.PI, 0); c.fill();
  c.fillStyle = '#a9c2da'; c.beginPath(); c.arc(400, 168, 54, Math.PI, Math.PI * 1.55); c.lineTo(400, 168); c.fill();
  rr(c, 390, 108, 20, 62, 8, v ? '#ffd94d' : '#33475e');
  if (v) circ(c, 400, 112, 26, 'rgba(255,217,77,.30)');
  rr(c, 386, 216, 28, 44, 10, '#33475e');
  rr(c, 360, 192, 18, 18, 3, '#ffd98a'); rr(c, 424, 192, 18, 18, 3, '#5b7a9e');
  // telescope (difference: tube colour)
  line(c, 330, 252, 312, 296, '#33475e', 5); line(c, 330, 252, 350, 296, '#33475e', 5); line(c, 330, 252, 330, 298, '#33475e', 5);
  c.save(); c.translate(330, 216); c.rotate(-0.62);
  rr(c, -14, -52, 28, 78, 10, v ? '#e4572e' : '#2a9d8f');
  rr(c, -17, -58, 34, 14, 5, '#33475e');
  rr(c, -9, 24, 18, 16, 4, '#33475e');
  circ(c, 0, -52, 9, '#bfe8ff');
  c.restore();
  // big pine (difference: star on top)
  const pine = (x, base, s) => {
    rr(c, x - 5 * s, base - 22 * s, 10 * s, 24 * s, 3, '#5d3a28');
    for (let i = 0; i < 3; i++) {
      const w = (52 - i * 13) * s, y = base - (18 + i * 30) * s;
      poly(c, [[x - w, y], [x, y - 44 * s], [x + w, y]], i % 2 ? '#2f6b4f' : '#35785a');
      poly(c, [[x - w * 0.5, y - 20 * s], [x, y - 44 * s], [x + w * 0.5, y - 20 * s]], 'rgba(244,249,253,.75)');
    }
  };
  pine(492, 262, 1.15);
  pine(52, 252, 0.8); pine(272, 238, 0.62);
  if (!v) star(c, 492, 140, 12, '#ffd94d');
  else circ(c, 492, 142, 7, '#e23b3b');
  for (let i = 0; i < 8; i++) circ(c, 468 + (i % 4) * 16, 196 + Math.floor(i / 4) * 26, 4, ['#e23b3b', '#ffd94d', '#7fe0d4', '#ff8fa3'][i % 4]);
  // snowman (difference: hat vs earmuffs)
  circ(c, 104, 286, 27, '#ffffff'); circ(c, 104, 246, 19, '#ffffff');
  circ(c, 98, 242, 2.6, '#223'); circ(c, 110, 242, 2.6, '#223');
  poly(c, [[104, 246], [124, 250], [104, 252]], '#f07f3c');
  circ(c, 104, 278, 3, '#33475e'); circ(c, 104, 292, 3, '#33475e');
  line(c, 84, 268, 58, 248, '#6b4a35', 4); line(c, 124, 268, 148, 252, '#6b4a35', 4);
  rr(c, 88, 258, 32, 9, 4, '#d94f43');
  if (!v) { ell(c, 104, 230, 20, 5, '#22304d'); rr(c, 90, 208, 28, 23, 4, '#22304d'); rr(c, 90, 224, 28, 6, 2, '#d94f43'); }
  else { circ(c, 86, 240, 8, '#e76f9a'); circ(c, 122, 240, 8, '#e76f9a'); c.strokeStyle = '#e76f9a'; c.lineWidth = 4; c.beginPath(); c.arc(104, 242, 19, Math.PI, 0); c.stroke(); }
  // sled + gift (difference: gift colour / ribbon)
  line(c, 238, 304, 330, 304, '#8a5a44', 5);
  line(c, 330, 304, 342, 292, '#8a5a44', 5);
  rr(c, 248, 288, 74, 10, 4, '#b0523f');
  line(c, 258, 298, 258, 304, '#8a5a44', 4); line(c, 310, 298, 310, 304, '#8a5a44', 4);
  rr(c, 262, 258, 40, 32, 4, v ? '#2a9d8f' : '#e23b6e');
  line(c, 282, 258, 282, 290, '#ffd94d', 6); line(c, 262, 274, 302, 274, '#ffd94d', 6);
  circ(c, 274, 254, 7, '#ffd94d'); circ(c, 290, 254, 7, '#ffd94d');
  // fox (difference: scarf)
  ell(c, 498, 296, 26, 14, '#e8762d');
  circ(c, 522, 284, 13, '#e8762d');
  poly(c, [[512, 276], [513, 262], [521, 272]], '#e8762d');
  poly(c, [[524, 272], [532, 262], [533, 276]], '#e8762d');
  ell(c, 528, 290, 9, 6, '#fdf3d8');
  circ(c, 520, 282, 2.2, '#223');
  ell(c, 468, 292, 18, 9, '#e8762d', -0.5);
  ell(c, 456, 286, 9, 6, '#fdf3d8', -0.5);
  if (!v) rr(c, 506, 292, 22, 8, 4, '#2a9d8f');
  // footprints + sparkle snow
  const r2 = rng(61);
  for (let i = 0; i < 26; i++) star(c, r2() * 560, 250 + r2() * 62, 3.4, 'rgba(255,255,255,.8)');
  for (let i = 0; i < 6; i++) ell(c, 150 + i * 22, 302 - (i % 2) * 7, 6, 3, 'rgba(140,170,200,.5)', 0.4);
}

export function drawScene(c, levelId, variant) {
  if (levelId === 'harbor') harbor(c, variant);
  else if (levelId === 'garden') garden(c, variant);
  else if (levelId === 'market') market(c, variant);
  else aurora(c, variant);
}
