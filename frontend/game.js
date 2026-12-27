const $ = id => document.getElementById(id);
const canvas = $("game"), ctx = canvas.getContext("2d");
const API = window.LUMORA_API, WORLD = 2400;
const PEOPLE = [
  ["Grandmother Lin", "May my family share one table next spring.", "#c65b7c"],
  ["Little Bo", "I wish my paper rabbit could see the moon.", "#4fae9b"],
  ["Baker Zhou", "May no one in town go hungry tonight.", "#d98b45"],
  ["Scholar Mei", "Give me courage to share my poems.", "#7d79d6"],
  ["Boatman Hai", "Guide my old friend safely home.", "#4a8fc7"],
  ["Gardener Yu", "Let the plum tree bloom once more.", "#86a852"]
];
let W, H, G, keys = {}, audio, muted = false, toastTimer;
const stars = Array.from({ length: 110 }, () => [Math.random(), Math.random() * .55, Math.random() * 6]);

function fresh(state) {
  return { state, x: 100, face: 1, score: 0, done: 0, start: Date.now(), seconds: 0,
    lanterns: [], timer: 0, current: null, saved: false,
    people: PEOPLE.map((p, i) => ({ name: p[0], wish: p[1], color: p[2], x: 300 + i * 370, done: false })) };
}
G = fresh("menu");

function resize() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  canvas.width = W * d; canvas.height = H * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener("resize", resize); resize();

function tone(freq, length = .25, delay = 0) {
  if (muted || !audio) return;
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + delay;
  o.frequency.value = freq;
  g.gain.setValueAtTime(.12, t);
  g.gain.exponentialRampToValueAtTime(.001, t + length);
  o.connect(g).connect(audio.destination);
  o.start(t); o.stop(t + length);
}
const chime = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .6, i * .12));

function toast(text) {
  $("toast").textContent = text; $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").hidden = true, 3500);
}

function hud() {
  $("progress").textContent = `Wishes ${G.done}/6`;
  $("score").textContent = `Score ${G.score}`;
}

function begin() {
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {}
  G = fresh("play"); keys = {}; hud(); chime();
  $("start").hidden = $("end").hidden = true;
  $("hud").hidden = $("touch").hidden = false;
  toast("Walk to a glowing wish and talk.");
}

const nearby = () => G.people.find(p => !p.done && Math.abs(p.x - G.x) < 70);

let cells, scramble, moves;
function talk() {
  if (G.state !== "play") return;
  const p = nearby();
  if (!p) return toast("Move closer to someone with a glowing wish.");
  G.current = p; G.state = "puzzle"; keys = {};
  const spots = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - .5);
  scramble = spots.slice(0, 2 + Math.floor(G.done / 2));
  $("wisher").textContent = p.name;
  $("wish").textContent = `“${p.wish}”`;
  $("puzzle").hidden = false; $("touch").hidden = $("toast").hidden = true;
  resetPuzzle();
}

function flip(i) {
  cells.forEach((v, j) => {
    const dist = Math.abs(i % 3 - j % 3) + Math.abs(Math.floor(i / 3) - Math.floor(j / 3));
    if (dist <= 1) cells[j] = !v;
  });
}

function resetPuzzle() {
  cells = Array(9).fill(true); moves = 0; scramble.forEach(flip); drawGrid();
}

function drawGrid() {
  [...$("grid").children].forEach((b, i) => {
    b.classList.toggle("lit", cells[i]);
    b.textContent = cells[i] ? "福" : "";
    b.setAttribute("aria-label", `Panel ${i + 1}, ${cells[i] ? "lit" : "dark"}`);
  });
  $("moves").textContent = `Taps ${moves}. Best possible: ${scramble.length}.`;
}

for (let i = 0; i < 9; i++) {
  const b = document.createElement("button");
  b.onclick = () => {
    if (G.state !== "puzzle") return;
    flip(i); moves++; tone(330 + i * 55); drawGrid();
    if (cells.every(Boolean)) release();
  };
  $("grid").append(b);
}

function release() {
  const p = G.current;
  p.done = true; G.done++;
  G.score += 100 + Math.max(0, 100 - 10 * (moves - scramble.length));
  G.state = "release"; G.timer = 3;
  G.lanterns.push({ x: p.x, y: H * .72, v: 70, s: 1.8, phase: 0 });
  $("puzzle").hidden = true; hud(); chime();
  toast(`${p.name}’s wish takes flight.`);
}

function finale() {
  G.state = "finale"; G.timer = 9;
  G.seconds = Math.max(1, Math.round((Date.now() - G.start) / 1000));
  G.score += Math.max(0, 300 - G.seconds); hud(); chime();
  for (let i = 0; i < 90; i++)
    G.lanterns.push({ x: Math.random() * WORLD, y: H + Math.random() * H,
      v: 40 + Math.random() * 60, s: .5 + Math.random(), phase: Math.random() * 6 });
  toast("The whole town releases its lanterns!");
}

function end() {
  G.state = "end";
  $("end").hidden = false; $("toast").hidden = true;
  $("result").textContent = `${G.score} points in ${G.seconds} seconds`;
  $("save").hidden = false; $("submit").disabled = false;
  loadBoard();
}

async function api(path, options = {}) {
  const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 70000);
  try {
    const res = await fetch(API + path, { ...options, signal: ctrl.signal });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Request failed.");
    return data;
  } finally { clearTimeout(t); }
}

async function loadBoard() {
  $("status").textContent = "Opening the record book (this can take a minute)…";
  try {
    const rows = await api("/api/leaderboard");
    $("board").replaceChildren(...rows.map(r => {
      const li = document.createElement("li");
      li.textContent = `${r.name}: ${r.score} (${r.seconds}s)`;
      return li;
    }));
    $("status").textContent = rows.length ? "Top 10 keepers" : "No records yet. Be the first.";
  } catch { $("status").textContent = "Leaderboard unreachable. You can still play again."; }
}

async function submit() {
  const name = $("name").value.trim(), run = G;
  if (!name) return $("status").textContent = "Enter a keeper name first.";
  if (run.saved) return;
  $("submit").disabled = true; $("status").textContent = "Saving…";
  try {
    await api("/api/runs", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, score: run.score, seconds: run.seconds }) });
    run.saved = true; $("save").hidden = true;
    await loadBoard();
    const me = await api("/api/players/" + encodeURIComponent(name));
    $("status").textContent = `Saved. Your best: ${me.best}, festivals played: ${me.plays}.`;
  } catch {
    $("status").textContent = run.saved ? "Score saved." : "Could not save. Check your connection and retry.";
    $("submit").disabled = false;
  }
}

function rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
function circle(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }

function lantern(x, y, s, lit = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lit) { ctx.shadowColor = "#ff9d2e"; ctx.shadowBlur = 24; }
  ctx.fillStyle = lit ? "#f2602f" : "#5b3050";
  ctx.beginPath(); ctx.ellipse(0, 0, 13, 17, 0, 0, 7); ctx.fill();
  ctx.shadowBlur = 0;
  rect(-8, -19, 16, 4, "#ffcf69"); rect(-8, 15, 16, 4, "#ffcf69"); rect(-1, 19, 2, 9, "#ffcf69");
  if (lit) circle(0, 1, 6, "#ffe6a0");
  ctx.restore();
}

function house(x, base, i, glow) {
  const w = 220, h = 110 + (i % 3) * 30, y = base - h;
  rect(x, y, w, h, "#24214f");
  for (let k = 0; k < 3; k++) rect(x + 25 + k * 65, y + 35, 38, 45, k / 3 < glow + .1 ? "#ffbd55" : "#3b386b");
  [0, i % 2 ? 48 : 0].forEach((up, n) => {
    if (n && !up) return;
    const top = y - up;
    if (n) rect(x + 45, top, 130, up, "#2c2758");
    ctx.fillStyle = "#8d2f39"; ctx.beginPath();
    ctx.moveTo(x - 28, top - 12);
    ctx.quadraticCurveTo(x + 10, top + 8, x + 45, top - 34);
    ctx.lineTo(x + w - 45, top - 34);
    ctx.quadraticCurveTo(x + w - 10, top + 8, x + w + 28, top - 12);
    ctx.lineTo(x + w, top + 8); ctx.lineTo(x, top + 8); ctx.fill();
  });
  rect(x + 8, y, 7, h, "#a9433b"); rect(x + w - 15, y, 7, h, "#a9433b");
}

function person(x, y, color, face = 1) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(x, y - 52); ctx.lineTo(x + 20, y); ctx.lineTo(x - 20, y); ctx.fill();
  circle(x, y - 60, 13, "#f1c7a0"); circle(x - face * 3, y - 69, 11, "#1a1430");
  circle(x + face * 5, y - 60, 2, "#1a1430");
}

function draw(t) {
  const glow = G.done / 6, ground = H * .76;
  const cam = Math.max(0, Math.min(G.x - W / 2, WORLD - W));
  const sky = ctx.createLinearGradient(0, 0, 0, ground);
  sky.addColorStop(0, "#080f35");
  sky.addColorStop(1, `rgb(${40 + glow * 90},${45 + glow * 30},${105 - glow * 15})`);
  rect(0, 0, W, H, sky);
  stars.forEach(([x, y, p]) => rect(x * W, y * H, 2, 2, `rgba(255,245,210,${.5 + .4 * Math.sin(t + p)})`));
  circle(W * .8, H * .2, 36, "#fff0bd");
  ctx.save(); ctx.translate(-cam, 0);
  const world = Math.max(WORLD, W);
  for (let i = 0, x = 40; x < world; i++, x += 290) house(x, ground, i, glow);
  rect(0, ground, world, H - ground, "#171538");
  for (let x = 0; x < world; x += 60) rect(x, ground + 18 + (x % 120) / 6, 42, 3, "#373166");
  ctx.strokeStyle = "#d99a3d"; ctx.lineWidth = 1;
  for (let x = 0; x < world; x += 240) {
    ctx.beginPath(); ctx.moveTo(x, ground - 190); ctx.quadraticCurveTo(x + 120, ground - 130, x + 240, ground - 190); ctx.stroke();
    for (let k = 1; k < 4; k++)
      lantern(x + k * 60, ground - (k === 2 ? 142 : 150) + Math.sin(t * 2 + x + k) * 3, .7, (x / 240 + k) % 6 <= G.done);
  }
  G.people.forEach(p => {
    person(p.x, ground + 10, p.color, G.x < p.x ? -1 : 1);
    if (!p.done) lantern(p.x, ground - 92 + Math.sin(t * 3) * 5, .8);
  });
  const walking = G.state === "play" && (keys.left || keys.right);
  const y = ground + 24 - (walking ? Math.abs(Math.sin(t * 12)) * 5 : 0);
  person(G.x, y, "#e4b64b", G.face);
  lantern(G.x + G.face * 28, y - 30, .7);
  G.lanterns.forEach(l => lantern(l.x + Math.sin(t + l.phase) * 14, l.y, l.s));
  const near = G.state === "play" && nearby();
  if (near) {
    ctx.fillStyle = "#fff1d0"; ctx.font = "18px Georgia"; ctx.textAlign = "center";
    ctx.fillText(`Talk to ${near.name}`, near.x, ground - 125);
  }
  ctx.restore();
}

let last = 0;
function loop(ms) {
  const dt = Math.min((ms - last) / 1000, .05); last = ms;
  if (G.state === "play") {
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (dir) G.face = dir;
    G.x = Math.max(30, Math.min(WORLD - 30, G.x + dir * 280 * dt));
  }
  G.lanterns.forEach(l => l.y -= l.v * dt);
  G.lanterns = G.lanterns.filter(l => l.y > -60);
  if (G.state === "release" || G.state === "finale") {
    G.timer -= dt;
    if (G.timer <= 0) {
      if (G.state === "finale") end();
      else if (G.done === 6) finale();
      else { G.state = "play"; $("touch").hidden = false; }
    }
  }
  draw(ms / 1000);
  requestAnimationFrame(loop);
}

const MAP = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
addEventListener("keydown", e => {
  if (G.state !== "play") return;
  if (MAP[e.code]) { keys[MAP[e.code]] = true; e.preventDefault(); }
  if ((e.code === "KeyE" || e.code === "Space") && !e.repeat) { e.preventDefault(); talk(); }
});
addEventListener("keyup", e => { if (MAP[e.code]) keys[MAP[e.code]] = false; });
addEventListener("blur", () => keys = {});
["left", "right"].forEach(k => {
  $(k).onpointerdown = e => { $(k).setPointerCapture(e.pointerId); keys[k] = true; };
  $(k).onpointerup = $(k).onpointercancel = () => keys[k] = false;
});
$("talk").onclick = talk;
$("play").onclick = $("replay").onclick = begin;
$("reset").onclick = resetPuzzle;
$("submit").onclick = submit;
$("mute").onclick = () => { muted = !muted; $("mute").textContent = muted ? "Sound off" : "Sound on"; };
requestAnimationFrame(loop);