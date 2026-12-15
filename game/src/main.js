// Mirror Meadow — an original spot-the-difference game.
// Two near-identical pictures sit side by side; click either picture where
// they differ. Four hand-painted (in code) scenes, 37 differences, a
// countdown, combos, limited hints, keyboard crosshair and synthesized
// sound. No libraries, no images, no network.
import { LEVELS, PANEL_W, PANEL_H, gradeFor } from './data.js';
import { drawScene } from './scenes.js';
import { sfx, setMuted, isMuted } from './sounds.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280, H = 480;
const PANELS = [{ x: 36, y: 92 }, { x: 684, y: 92 }];
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const store = {
  get(k, d) { try { const v = localStorage.getItem('mirror-meadow-' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mirror-meadow-' + k, JSON.stringify(v)); } catch { /* private mode */ } },
};

const G = {
  screen: 'menu',           // menu | playing | clear | over | victory
  level: 0,
  found: new Set(),
  score: 0,
  levelStartScore: 0,
  timeLeft: 0,
  hintsLeft: 0,
  hintsUsed: 0,
  mistakes: 0,
  combo: 0,
  bestCombo: 0,
  paused: false,
  message: '',
  messageUntil: 0,
  hintId: null,
  hintUntil: 0,
  wrong: null,              // {panel,x,y,until}
  particles: [],
  cross: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  mouse: { x: -99, y: -99 },
  unlocked: store.get('unlocked', 0),
  best: store.get('best', 0),
  lastBonus: 0,
  startedAt: 0,
};
let buttons = [];
let lastTickSecond = -1;

const level = () => LEVELS[G.level];
const remaining = () => level().diffs.length - G.found.size;
const now = () => performance.now();

function say(text, ms = 2600) { G.message = text; G.messageUntil = now() + ms; }

function startLevel(i, keepScore = true) {
  G.level = i;
  if (!keepScore) { G.score = 0; G.mistakes = 0; G.hintsUsed = 0; G.bestCombo = 0; }
  G.levelStartScore = G.score;
  G.found = new Set();
  G.timeLeft = level().time;
  G.hintsLeft = level().hints;
  G.combo = 0;
  G.paused = false;
  G.hintId = null;
  G.wrong = null;
  G.particles = [];
  G.screen = 'playing';
  G.cross = { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
  say(`${level().name} — find ${level().diffs.length} differences!`, 3200);
  document.getElementById('status').textContent = `${level().name}: find ${level().diffs.length} differences.`;
}

function burst(panel, x, y) {
  const px = PANELS[panel].x + x, py = PANELS[panel].y + y;
  const cols = ['#ffd94d', '#3fe0a8', '#ff8fa3', '#7fe0d4', '#ffffff'];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, sp = 40 + (i % 5) * 26;
    G.particles.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, life: 0.75, col: cols[i % cols.length] });
  }
}

function guess(panel, x, y) {
  if (G.screen !== 'playing' || G.paused) return;
  const hit = level().diffs.find(d => !G.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 6);
  if (hit) {
    G.found.add(hit.id);
    G.combo++;
    G.bestCombo = Math.max(G.bestCombo, G.combo);
    const pts = 100 + (G.combo - 1) * 25;
    G.score += pts;
    if (G.hintId === hit.id) G.hintId = null;
    burst(0, hit.x, hit.y); burst(1, hit.x, hit.y);
    sfx.found(G.combo);
    say(`Found it — ${hit.label}!  +${pts}${G.combo > 1 ? `  ·  combo ×${G.combo}` : ''}  ·  ${remaining()} left`);
    document.getElementById('status').textContent = `Found: ${hit.label}. ${remaining()} remaining.`;
    if (remaining() === 0) levelClear();
  } else {
    G.combo = 0;
    G.mistakes++;
    G.score = Math.max(0, G.score - 50);
    G.timeLeft = Math.max(0, G.timeLeft - 5);
    G.wrong = { panel, x, y, until: now() + 650 };
    sfx.wrong();
    say('Not there — −50 points, −5 seconds. Look again…');
    if (G.timeLeft <= 0) gameOver();
  }
}

function useHint() {
  if (G.screen !== 'playing' || G.paused) return;
  if (G.hintsLeft <= 0) { say('No hints left in this scene!'); sfx.wrong(); return; }
  const left = level().diffs.filter(d => !G.found.has(d.id));
  if (!left.length) return;
  const pick = left[Math.floor(Math.random() * left.length)];
  G.hintsLeft--; G.hintsUsed++;
  G.score = Math.max(0, G.score - 30);
  G.hintId = pick.id;
  G.hintUntil = now() + 4200;
  sfx.hint();
  say('Hint: watch the pulsing ring… (−30)');
}

function levelClear() {
  G.lastBonus = Math.round(G.timeLeft) * 10;
  G.score += G.lastBonus;
  G.unlocked = Math.max(G.unlocked, Math.min(LEVELS.length - 1, G.level + 1));
  store.set('unlocked', G.unlocked);
  if (G.level === LEVELS.length - 1) {
    G.screen = 'victory';
    if (G.score > G.best) { G.best = G.score; store.set('best', G.best); }
    sfx.win();
  } else {
    G.screen = 'clear';
    sfx.clear();
  }
}

function gameOver() {
  G.screen = 'over';
  sfx.lose();
}

/* ---------------- drawing helpers ---------------- */
function rr(x, y, w, h, r, col) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function text(str, x, y, size, col, align = 'left', weight = 700) {
  ctx.fillStyle = col;
  ctx.font = `${weight} ${size}px system-ui, "Segoe UI", sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function button(id, x, y, w, h, label, col = '#2a9d8f') {
  const hot = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  rr(x, y, w, h, h / 2, hot ? '#35b8a6' : col);
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, 16, '#ffffff', 'center');
  buttons.push({ id, x, y, w, h });
}
function backdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b2145'); g.addColorStop(0.6, '#2b2a5e'); g.addColorStop(1, '#3d2f63');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % W, y = (i * 97) % 84;
    ctx.globalAlpha = 0.12 + (i % 5) * 0.07;
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPanel(panel) {
  const { x, y } = PANELS[panel];
  // frame + shadow
  rr(x - 6, y - 6, PANEL_W + 12, PANEL_H + 12, 18, 'rgba(0,0,0,.35)');
  rr(x - 6, y - 6, PANEL_W + 12, PANEL_H + 12, 18, panel ? '#7b61c9' : '#2a9d8f');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, PANEL_W, PANEL_H, 12); ctx.clip();
  ctx.translate(x, y);
  drawScene(ctx, level().id, panel);
  ctx.restore();
  // label pill
  rr(x + 12, y + 10, 104, 26, 13, 'rgba(18,20,44,.72)');
  text(panel ? '◆ TWIN' : '◆ ORIGINAL', x + 64, y + 24, 13, '#ffffff', 'center');
  // found markers on both pictures
  for (const d of level().diffs) {
    if (!G.found.has(d.id)) continue;
    const cx = x + d.x, cy = y + d.y;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, d.r * 0.82, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, d.r * 0.82, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.arc(cx + d.r * 0.58, cy - d.r * 0.58, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + d.r * 0.58 - 5, cy - d.r * 0.58);
    ctx.lineTo(cx + d.r * 0.58 - 1.5, cy - d.r * 0.58 + 4);
    ctx.lineTo(cx + d.r * 0.58 + 5.5, cy - d.r * 0.58 - 4);
    ctx.stroke();
  }
  // hint ring
  if (G.hintId && now() < G.hintUntil) {
    const d = level().diffs.find(dd => dd.id === G.hintId);
    if (d && !G.found.has(d.id)) {
      const pulse = 1 + Math.sin(now() / 160) * 0.16;
      ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 4; ctx.setLineDash([9, 7]);
      ctx.beginPath(); ctx.arc(x + d.x, y + d.y, d.r * 1.25 * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // wrong-click X
  if (G.wrong && G.wrong.panel === panel && now() < G.wrong.until) {
    const cx = x + G.wrong.x, cy = y + G.wrong.y;
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - 14); ctx.lineTo(cx + 14, cy + 14);
    ctx.moveTo(cx + 14, cy - 14); ctx.lineTo(cx - 14, cy + 14);
    ctx.stroke();
  }
  // keyboard crosshair
  if (G.cross.visible && G.cross.panel === panel && G.screen === 'playing') {
    const cx = x + G.cross.x, cy = y + G.cross.y;
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy); ctx.lineTo(cx - 10, cy);
    ctx.moveTo(cx + 10, cy); ctx.lineTo(cx + 30, cy);
    ctx.moveTo(cx, cy - 30); ctx.lineTo(cx, cy - 10);
    ctx.moveTo(cx, cy + 10); ctx.lineTo(cx, cy + 30);
    ctx.stroke();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawHUD() {
  text('MIRROR MEADOW', 36, 26, 21, '#ffffff');
  text(level().sub, 36, 54, 14, '#b9c2e8', 'left', 500);
  // big remaining counter, centre — the heart of the game
  const left = remaining(), total = level().diffs.length;
  rr(496, 10, 288, 62, 16, 'rgba(255,255,255,.10)');
  ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(496, 10, 288, 62, 16); ctx.stroke();
  text(`${left}`, 560, 42, 44, left <= 2 ? '#ffd94d' : '#ffffff', 'center', 800);
  text(left === 1 ? 'DIFFERENCE LEFT' : 'DIFFERENCES LEFT', 668, 32, 15, '#ffffff', 'center');
  text(`found ${total - left} of ${total}`, 668, 55, 14, '#b9c2e8', 'center', 500);
  // progress dots
  for (let i = 0; i < total; i++) {
    ctx.fillStyle = i < total - left ? '#22c55e' : 'rgba(255,255,255,.28)';
    ctx.beginPath(); ctx.arc(640 - (total - 1) * 11 + i * 22, 82, 6, 0, Math.PI * 2); ctx.fill();
  }
  // score / time / hints, right
  const t = Math.max(0, Math.ceil(G.timeLeft));
  const mm = Math.floor(t / 60), ss = String(t % 60).padStart(2, '0');
  text(`SCORE  ${G.score}`, 1244, 26, 20, '#ffffff', 'right', 800);
  text(`⏱ ${mm}:${ss}`, 1078, 56, 19, t <= 20 ? '#ff8fa3' : '#b9c2e8', 'right');
  text(`💡 hints × ${G.hintsLeft}`, 1244, 56, 17, '#ffd98a', 'right');
  if (G.combo > 1) text(`combo ×${G.combo} 🔥`, 900, 56, 16, '#ffb347', 'right');
  // centre divider
  text('≠', 640, 252, 40, '#ffd94d', 'center', 800);
  text('spot', 640, 218, 14, '#b9c2e8', 'center', 600);
  text('them!', 640, 284, 14, '#b9c2e8', 'center', 600);
}

function drawFooter() {
  const msg = now() < G.messageUntil ? G.message : 'Click either picture where the twins differ.';
  text(msg, 36, 440, 17, '#ffffff');
  text('Arrows move crosshair · Enter guess · Tab switch picture · H hint · P pause · M mute', 36, 464, 13, '#9aa6d8', 'left', 500);
  if (G.screen === 'playing') {
    button('hint', 896, 424, 104, 40, `💡 Hint (${G.hintsLeft})`, '#b8860b');
    button('pause', 1012, 424, 104, 40, G.paused ? '▶ Resume' : '⏸ Pause', '#4a4a7a');
    button('restart', 1128, 424, 116, 40, '↺ Restart', '#4a4a7a');
  }
}

function overlayCard(title, lines, btns) {
  rr(0, 0, W, H, 0, 'rgba(14,16,38,.55)');
  rr(390, 96, 500, 288, 22, 'rgba(28,32,68,.96)');
  ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(390, 96, 500, 288, 22); ctx.stroke();
  text(title, 640, 142, 34, '#ffffff', 'center', 800);
  lines.forEach((ln, i) => text(ln, 640, 188 + i * 30, 18, '#d6dcf5', 'center', 500));
  btns.forEach((b, i) => button(b.id, 640 - 110, 306 + i * 0, 220, 46, b.label));
  if (btns.length > 1) {
    // second button sits under the first
    buttons.pop();
    button(btns[1].id, 640 - 110, 306, 220, 46, btns[1].label, '#4a4a7a');
  }
}

function drawMenu() {
  text('MIRROR MEADOW', 640, 52, 46, '#ffffff', 'center', 800);
  text('Spot the difference — two near-identical pictures, a handful of sneaky changes.', 640, 90, 17, '#b9c2e8', 'center', 500);
  LEVELS.forEach((lv, i) => {
    const x = 52 + i * 302, y = 116, w = 276, h = 196;
    const locked = i > G.unlocked && !shot;
    rr(x - 4, y - 4, w + 8, h + 8, 16, i === 0 ? '#2a9d8f' : '#4a4a7a');
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.clip();
    ctx.translate(x, y); ctx.scale(w / PANEL_W, h / PANEL_H);
    drawScene(ctx, lv.id, 0);
    ctx.restore();
    if (locked) { rr(x, y, w, h, 12, 'rgba(14,16,38,.62)'); text('🔒', x + w / 2, y + h / 2, 40, '#fff', 'center'); }
    text(`${i + 1}. ${lv.name}`, x + w / 2, y + h + 24, 19, '#ffffff', 'center');
    text(`${lv.diffs.length} differences · ${lv.time}s`, x + w / 2, y + h + 48, 14, '#9aa6d8', 'center', 500);
    if (!locked) buttons.push({ id: 'level' + i, x, y, w, h: h + 58 });
  });
  button('play', 530, 400, 220, 48, '▶  Play from Level 1');
  text(G.best ? `Best score ${G.best} · click a scene or press 1–4 · wrong clicks cost 5 seconds` : 'Click a scene or press 1–4 · wrong clicks cost 5 seconds · hints are precious',
    640, 464, 14, '#9aa6d8', 'center', 500);
}

function draw() {
  buttons = [];
  backdrop();
  if (G.screen === 'menu') { drawMenu(); return; }
  drawHUD();
  drawPanel(0);
  drawPanel(1);
  drawFooter();
  // particles
  for (const p of G.particles) {
    ctx.globalAlpha = Math.max(0, p.life / 0.75);
    ctx.fillStyle = p.col;
    ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (G.paused && G.screen === 'playing') {
    overlayCard('⏸ Paused', ['The twins are holding still…', 'Press P or Resume when ready.'], [{ id: 'resume', label: '▶ Resume' }]);
  } else if (G.screen === 'clear') {
    overlayCard('🎉 Scene complete!', [
      `${level().name} — every difference found!`,
      `Time bonus +${G.lastBonus}  ·  Score ${G.score}`,
      `Next: ${LEVELS[G.level + 1].name} (${LEVELS[G.level + 1].diffs.length} differences)`,
    ], [{ id: 'next', label: 'Next scene ▶' }]);
  } else if (G.screen === 'over') {
    overlayCard('⏰ Out of time!', [
      `${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding in ${level().name}.`,
      `Score ${G.score} — the twins win this round.`,
    ], [{ id: 'retry', label: '↺ Try again' }]);
  } else if (G.screen === 'victory') {
    overlayCard('🏆 Master Spotter!', [
      'All four scenes solved — 37 differences found!',
      `Final score ${G.score}  ·  Best ${G.best}`,
      `Mistakes ${G.mistakes} · Hints used ${G.hintsUsed} · Best combo ×${G.bestCombo}`,
      `Grade: ${gradeFor(G.score, G.mistakes, G.hintsUsed)}`,
    ], [{ id: 'again', label: '▶ Play again' }]);
  }
}

/* ---------------- input ---------------- */
function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
}
canvas.addEventListener('pointermove', e => { G.mouse = canvasPos(e); });
canvas.addEventListener('pointerdown', e => {
  const p = canvasPos(e);
  G.mouse = p;
  for (const b of buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { press(b.id); return; }
  }
  if (G.screen !== 'playing' || G.paused) return;
  for (let i = 0; i < 2; i++) {
    const { x, y } = PANELS[i];
    if (p.x >= x && p.x <= x + PANEL_W && p.y >= y && p.y <= y + PANEL_H) {
      G.cross = { panel: i, x: p.x - x, y: p.y - y, visible: false };
      guess(i, p.x - x, p.y - y);
      return;
    }
  }
});

function press(id) {
  sfx.click();
  if (id === 'play') startLevel(0, false);
  else if (id.startsWith('level')) startLevel(Number(id.slice(5)), false);
  else if (id === 'hint') useHint();
  else if (id === 'pause' || id === 'resume') G.paused = !G.paused;
  else if (id === 'restart' || id === 'retry') { G.score = G.levelStartScore; startLevel(G.level); }
  else if (id === 'next') startLevel(G.level + 1);
  else if (id === 'again') { G.screen = 'menu'; }
}

window.addEventListener('keydown', e => {
  const k = e.key;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', ' '].includes(k)) e.preventDefault();
  if (k === 'm' || k === 'M') { setMuted(!isMuted()); say(isMuted() ? 'Sound off' : 'Sound on'); return; }
  if (G.screen === 'menu') {
    if (k >= '1' && k <= '4') { const i = Number(k) - 1; if (i <= G.unlocked || shot) startLevel(i, false); }
    if (k === 'Enter' || k === ' ') startLevel(0, false);
    return;
  }
  if (G.screen === 'clear' && (k === 'Enter' || k === ' ')) { startLevel(G.level + 1); return; }
  if (G.screen === 'over' && (k === 'Enter' || k === ' ')) { G.score = G.levelStartScore; startLevel(G.level); return; }
  if (G.screen === 'victory' && (k === 'Enter' || k === ' ')) { G.screen = 'menu'; return; }
  if (k === 'p' || k === 'P' || k === 'Escape') { if (G.screen === 'playing') G.paused = !G.paused; return; }
  if (G.screen !== 'playing' || G.paused) return;
  const step = e.shiftKey ? 42 : 16;
  G.cross.visible = true;
  if (k === 'ArrowLeft' || k === 'a') G.cross.x = Math.max(8, G.cross.x - step);
  else if (k === 'ArrowRight' || k === 'd') G.cross.x = Math.min(PANEL_W - 8, G.cross.x + step);
  else if (k === 'ArrowUp' || k === 'w') G.cross.y = Math.max(8, G.cross.y - step);
  else if (k === 'ArrowDown' || k === 's') G.cross.y = Math.min(PANEL_H - 8, G.cross.y + step);
  else if (k === 'Tab') G.cross.panel = 1 - G.cross.panel;
  else if (k === 'Enter' || k === ' ') guess(G.cross.panel, G.cross.x, G.cross.y);
  else if (k === 'h' || k === 'H') useHint();
  else if (k === 'r' || k === 'R') { G.score = G.levelStartScore; startLevel(G.level); }
});

/* ---------------- screenshot poses ---------------- */
// ?shot=harbor|garden|market|aurora|menu poses a mid-game state: a few
// differences already ringed, several still hiding, counter mid-count.
function poseShot() {
  if (!shot) return;
  if (shot === 'menu') { G.screen = 'menu'; G.unlocked = 3; return; }
  const idx = LEVELS.findIndex(l => l.id === shot);
  if (idx < 0) return;
  startLevel(idx, false);
  const preset = { harbor: [0, 3, 5], garden: [0, 2, 6, 8], market: [1, 4, 5, 8], aurora: [2, 3, 6, 7, 9] }[shot] || [0, 1, 2];
  for (const i of preset) G.found.add(level().diffs[i].id);
  G.score = 340 + idx * 620;
  G.combo = 3;
  G.timeLeft = level().time - 47 - idx * 9;
  G.hintsLeft = level().hints - (idx === 2 ? 1 : 0);
  if (shot === 'garden') { G.hintId = 'butterfly'; G.hintUntil = now() + 60000; }
  G.cross = { panel: 1, x: 352, y: 108, visible: shot === 'garden' };
  say(`Found it — ${level().diffs[preset[preset.length - 1]].label}!  ·  ${remaining()} left`, 60000);
}

/* ---------------- main loop ---------------- */
let prev = now();
function frame() {
  const t = now();
  const dt = Math.min(0.05, (t - prev) / 1000);
  prev = t;
  if (G.screen === 'playing' && !G.paused && !shot) {
    G.timeLeft -= dt;
    const sec = Math.ceil(G.timeLeft);
    if (sec <= 10 && sec !== lastTickSecond && sec > 0) { lastTickSecond = sec; sfx.tick(); }
    if (G.timeLeft <= 0) { G.timeLeft = 0; gameOver(); }
  }
  for (const p of G.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; p.life -= dt; }
  G.particles = G.particles.filter(p => p.life > 0);
  draw();
  if (!window.__shotReady) window.__shotReady = true;
  requestAnimationFrame(frame);
}

poseShot();
window.__game = G;
window.__guess = guess;
window.__startLevel = startLevel;
requestAnimationFrame(frame);
