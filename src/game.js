import { CANVAS_WIDTH, CANVAS_HEIGHT, TILE_SIZE, GRID_COLS, GRID_ROWS, PLAYER_SPEED, PLAYER_RADIUS, TOOLS } from "./constants.js";
import { LEVELS } from "./levels.js";
import { Audio } from "./audio.js";
import { renderGame } from "./renderer.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const hudLevel = document.getElementById("hud-level");
const hudRescued = document.getElementById("hud-rescued");
const hudCutter = document.getElementById("hud-cutter");
const hudCryo = document.getElementById("hud-cryo");
const hudFlare = document.getElementById("hud-flare");
const hudScore = document.getElementById("hud-score");
const hudTime = document.getElementById("hud-time");
const toolStats = document.querySelectorAll(".tool-stat");

const overlay = document.getElementById("overlay");
const modalTitle = document.getElementById("modal-title");
const modalDesc = document.getElementById("modal-desc");
const levelSelect = document.getElementById("level-select");
const btnPrimary = document.getElementById("btn-primary");
const btnMute = document.getElementById("btn-mute");
const btnRestart = document.getElementById("btn-restart");

const keys = new Set();
let mode = "title"; // title | playing | level_clear | game_over | victory
let levelIndex = 0;
let score = 0;
let elapsed = 0;
let lastTime = 0;

let state = {
  grid: [],
  player: { x: 0, y: 0, dirX: 1, dirY: 0 },
  miners: [],
  flares: [],
  particles: [],
  floats: [],
  tools: { cutter: 0, cryo: 0, flare: 0 },
  selectedTool: TOOLS.CUTTER,
  timeLeft: 60,
  gatesOpen: false,
};

function spawnParticles(x, y, color, count = 12) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 40 + Math.random() * 110;
    state.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.45, maxLife: 0.45, color });
  }
}

function addFloat(x, y, text, color = "#fde047") {
  state.floats.push({ x, y, text, color, life: 1.0 });
}

function loadLevel(idx) {
  levelIndex = idx;
  const def = LEVELS[idx];
  const grid = [];
  const miners = [];
  const player = { x: 0, y: 0, dirX: 1, dirY: 0 };

  for (let r = 0; r < GRID_ROWS; r++) {
    const row = [];
    for (let c = 0; c < GRID_COLS; c++) {
      const ch = def.map[r][c] || "#";
      const cx = c * TILE_SIZE + TILE_SIZE / 2;
      const cy = r * TILE_SIZE + TILE_SIZE / 2;
      if (ch === "S") {
        player.x = cx;
        player.y = cy;
        row.push(".");
      } else if (ch === "M") {
        miners.push({ x: cx, y: cy, rescued: false });
        row.push(".");
      } else {
        row.push(ch);
      }
    }
    grid.push(row);
  }

  state = {
    grid,
    player,
    miners,
    flares: [],
    particles: [],
    floats: [],
    tools: { ...def.tools },
    selectedTool: TOOLS.CUTTER,
    timeLeft: def.timeLimit,
    gatesOpen: false,
  };

  mode = "playing";
  overlay.classList.add("hidden");
  updateHUD();
}

function updateHUD() {
  const rescued = state.miners.filter((m) => m.rescued).length;
  hudLevel.textContent = `${levelIndex + 1} / ${LEVELS.length}`;
  hudRescued.textContent = `${rescued} / ${state.miners.length}`;
  hudCutter.textContent = state.tools.cutter;
  hudCryo.textContent = state.tools.cryo;
  hudFlare.textContent = state.tools.flare;
  hudScore.textContent = score;
  hudTime.textContent = ${Math.max(0, state.timeLeft).toFixed(1)}s;
  hudTime.style.color = state.timeLeft <= 15 ? "#f87171" : "#f8fafc";
  toolStats.forEach((el) => {
    el.classList.toggle("active", el.dataset.tool === state.selectedTool);
  });
}

function isBlocked(x, y) {
  const c = Math.floor(x / TILE_SIZE);
  const r = Math.floor(y / TILE_SIZE);
  if (c < 0 || c >= GRID_COLS || r < 0 || r >= GRID_ROWS) return true;
  const ch = state.grid[r][c];
  if (ch === "#" || ch === "R" || ch === "L") return true;
  if (ch === "G" && !state.gatesOpen) return true;
  return false;
}

function canStand(x, y) {
  const r = PLAYER_RADIUS - 2;
  return (
    !isBlocked(x - r, y - r) &&
    !isBlocked(x + r, y - r) &&
    !isBlocked(x - r, y + r) &&
    !isBlocked(x + r, y + r)
  );
}

function useTool(targetX = null, targetY = null) {
  if (mode !== "playing") return;
  const tool = state.selectedTool;
  if (state.tools[tool] <= 0) {
    Audio.empty();
    addFloat(state.player.x, state.player.y - 20, "OUT OF CHARGES!", "#f87171");
    return;
  }

  let tx = targetX;
  let ty = targetY;
  if (tx === null || ty === null) {
    tx = state.player.x + state.player.dirX * TILE_SIZE;
    ty = state.player.y + state.player.dirY * TILE_SIZE;
  }

  const c = Math.floor(tx / TILE_SIZE);
  const r = Math.floor(ty / TILE_SIZE);

  if (tool === TOOLS.FLARE) {
    state.tools.flare -= 1;
    state.flares.push({ x: state.player.x, y: state.player.y });
    score += 50;
    Audio.flare();
    spawnParticles(state.player.x, state.player.y, "#fde047", 14);
    addFloat(state.player.x, state.player.y - 20, "+50 FLARE", "#fde047");
    updateHUD();
    return;
  }

  if (c < 0 || c >= GRID_COLS || r < 0 || r >= GRID_ROWS) return;
  const dist = Math.hypot(c * TILE_SIZE + TILE_SIZE / 2 - state.player.x, r * TILE_SIZE + TILE_SIZE / 2 - state.player.y);
  if (dist > TILE_SIZE * 1.9) {
    addFloat(state.player.x, state.player.y - 20, "TOO FAR", "#94a3b8");
    return;
  }

  if (tool === TOOLS.CUTTER && state.grid[r][c] === "R") {
    state.grid[r][c] = ".";
    state.tools.cutter -= 1;
    score += 100;
    Audio.cutter();
    spawnParticles(c * TILE_SIZE + 24, r * TILE_SIZE + 24, "#fb923c", 16);
    addFloat(c * TILE_SIZE + 24, r * TILE_SIZE + 12, "CLEARED!", "#fb923c");
  } else if (tool === TOOLS.CRYO && state.grid[r][c] === "L") {
    state.grid[r][c] = "B";
    state.tools.cryo -= 1;
    score += 100;
    Audio.cryo();
    spawnParticles(c * TILE_SIZE + 24, r * TILE_SIZE + 24, "#38bdf8", 16);
    addFloat(c * TILE_SIZE + 24, r * TILE_SIZE + 12, "FROZEN!", "#38bdf8");
  } else {
    Audio.empty();
  }
  updateHUD();
}

function showOverlay(title, desc, btnText) {
  modalTitle.textContent = title;
  modalDesc.textContent = desc;
  btnPrimary.textContent = btnText;
  overlay.classList.remove("hidden");
}

function update(dt) {
  elapsed += dt;

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.floats.length - 1; i >= 0; i--) {
    const f = state.floats[i];
    f.life -= dt;
    f.y -= 28 * dt;
    if (f.life <= 0) state.floats.splice(i, 1);
  }

  if (mode !== "playing") return;

  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    mode = "game_over";
    Audio.lose();
    showOverlay("OXYGEN DEPLETED", "The cavern collapsed before all miners could be reached.", "RETRY SECTOR");
    updateHUD();
    return;
  }

  let dx = 0;
  let dy = 0;
  if (keys.has("a") || keys.has("ArrowLeft")) dx -= 1;
  if (keys.has("d") || keys.has("ArrowRight")) dx += 1;
  if (keys.has("w") || keys.has("ArrowUp")) dy -= 1;
  if (keys.has("s") || keys.has("ArrowDown")) dy += 1;

  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
    state.player.dirX = dx;
    state.player.dirY = dy;
    const nx = state.player.x + dx * PLAYER_SPEED * dt;
    const ny = state.player.y + dy * PLAYER_SPEED * dt;
    if (canStand(nx, state.player.y)) state.player.x = nx;
    if (canStand(state.player.x, ny)) state.player.y = ny;
  }

  // Check pressure plate switch
  const pc = Math.floor(state.player.x / TILE_SIZE);
  const pr = Math.floor(state.player.y / TILE_SIZE);
  if (!state.gatesOpen && state.grid[pr] && state.grid[pr][pc] === "P") {
    state.gatesOpen = true;
    Audio.switchOn();
    score += 150;
    addFloat(state.player.x, state.player.y - 20, "GATE UNLOCKED!", "#4ade80");
  }

  // Check miner rescues
  for (const m of state.miners) {
    if (!m.rescued && Math.hypot(m.x - state.player.x, m.y - state.player.y) < 30) {
      m.rescued = true;
      score += 250;
      Audio.rescue();
      spawnParticles(m.x, m.y, "#4ade80", 18);
      addFloat(m.x, m.y - 16, "+250 RESCUED!", "#4ade80");
    }
  }

  if (state.miners.every((m) => m.rescued)) {
    score += Math.round(state.timeLeft * 10);
    Audio.win();
    if (levelIndex + 1 < LEVELS.length) {
      mode = "level_clear";
      showOverlay("SECTOR CLEARED!", `All miners rescued in ${LEVELS[levelIndex].name}.`, `START SECTOR ${levelIndex + 2}`);
    } else {
      mode = "victory";
      showOverlay("ALL SECTORS SAVED!", `Final Rescue Score: ${score}`, "PLAY AGAIN");
    }
  }

  updateHUD();
}

function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  update(dt);
  renderGame(ctx, state, elapsed);
  requestAnimationFrame(frame);
}

// Level select buttons
LEVELS.forEach((_, i) => {
  const btn = document.createElement("button");
  btn.className = "level-btn";
  btn.textContent = `S${i + 1}`;
  btn.addEventListener("click", () => loadLevel(i));
  levelSelect.appendChild(btn);
});

window.addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  keys.add(k);
  if (k === "1") { state.selectedTool = TOOLS.CUTTER; updateHUD(); }
  if (k === "2") { state.selectedTool = TOOLS.CRYO; updateHUD(); }
  if (k === "3") { state.selectedTool = TOOLS.FLARE; updateHUD(); }
  if (k === " " || e.code === "Space") useTool();
  if (k === "r") loadLevel(levelIndex);
  if (k === "m") {
    btnMute.textContent = Audio.toggleMute() ? "🔇" : "🔊";
  }
});

window.addEventListener("keyup", (e) => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  keys.delete(k);
});

canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = CANVAS_WIDTH / rect.width;
  const scaleY = CANVAS_HEIGHT / rect.height;
  useTool((e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY);
});

btnPrimary.addEventListener("click", () => {
  if (mode === "title" || mode === "victory") {
    score = 0;
    loadLevel(0);
  } else if (mode === "level_clear") {
    loadLevel(levelIndex + 1);
  } else {
    loadLevel(levelIndex);
  }
});

btnRestart.addEventListener("click", () => loadLevel(levelIndex));
btnMute.addEventListener("click", () => {
  btnMute.textContent = Audio.toggleMute() ? "🔇" : "🔊";
});

lastTime = performance.now();
requestAnimationFrame(frame);

toolStats.forEach((el) => {
  el.style.cursor = "pointer";
  el.addEventListener("click", () => {
    state.selectedTool = el.dataset.tool;
    updateHUD();
  });
});

window.MagmaBreach = { getMode: () => mode, getScore: () => score, getSector: () => levelIndex + 1 };
