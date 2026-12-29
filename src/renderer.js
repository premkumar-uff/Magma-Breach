import { CANVAS_WIDTH, CANVAS_HEIGHT, TILE_SIZE, GRID_COLS, GRID_ROWS, COLORS } from "./constants.js";

export function renderGame(ctx, state, elapsed) {
  ctx.fillStyle = COLORS.floor;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const { grid, player, miners, flares, particles, floats, gatesOpen } = state;

  // Draw tiles
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const ch = grid[r][c];
      const x = c * TILE_SIZE;
      const y = r * TILE_SIZE;

      // Subtle floor grid
      ctx.strokeStyle = "rgba(255,255,255,0.03)";
      ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);

      if (ch === "#") {
        ctx.fillStyle = COLORS.wall;
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.fillRect(x, y, TILE_SIZE, 6);
        ctx.strokeStyle = "#1a1417";
        ctx.strokeRect(x + 0.5, y + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
      } else if (ch === "R") {
        ctx.fillStyle = COLORS.rubble;
        ctx.fillRect(x + 3, y + 3, TILE_SIZE - 6, TILE_SIZE - 6);
        ctx.strokeStyle = "#fb923c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 12, y + 10);
        ctx.lineTo(x + 26, y + 24);
        ctx.lineTo(x + 18, y + 38);
        ctx.stroke();
        ctx.lineWidth = 1;
      } else if (ch === "L") {
        const pulse = 0.78 + 0.22 * Math.sin(elapsed * 4 + c + r);
        ctx.fillStyle = COLORS.lava;
        ctx.globalAlpha = pulse;
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.globalAlpha = 1;
        ctx.fillStyle = COLORS.lavaCore;
        ctx.fillRect(x + 10, y + 18 + Math.sin(elapsed * 5 + c) * 3, TILE_SIZE - 20, 6);
      } else if (ch === "B") {
        ctx.fillStyle = "#0284c7";
        ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.strokeStyle = "#bae6fd";
        ctx.strokeRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
      } else if (ch === "P") {
        ctx.fillStyle = gatesOpen ? COLORS.switchOn : COLORS.switchOff;
        ctx.fillRect(x + 10, y + 10, TILE_SIZE - 20, TILE_SIZE - 20);
        ctx.strokeStyle = "#fff";
        ctx.strokeRect(x + 10, y + 10, TILE_SIZE - 20, TILE_SIZE - 20);
      } else if (ch === "G") {
        if (!gatesOpen) {
          ctx.fillStyle = COLORS.gateClosed;
          ctx.fillRect(x + 6, y + 2, TILE_SIZE - 12, TILE_SIZE - 4);
          ctx.fillStyle = "rgba(0,0,0,0.4)";
          ctx.fillRect(x + 14, y + 6, TILE_SIZE - 28, TILE_SIZE - 12);
        } else {
          ctx.strokeStyle = COLORS.gateOpen;
          ctx.strokeRect(x + 6, y + 6, TILE_SIZE - 12, TILE_SIZE - 12);
        }
      }
    }
  }

  // Flares glow
  for (const fl of flares) {
    const grad = ctx.createRadialGradient(fl.x, fl.y, 4, fl.x, fl.y, 130);
    grad.addColorStop(0, "rgba(254, 240, 138, 0.45)");
    grad.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(fl.x, fl.y, 130, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = COLORS.flare;
    ctx.beginPath();
    ctx.arc(fl.x, fl.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Miners
  for (const m of miners) {
    if (m.rescued) continue;
    const bob = Math.sin(elapsed * 5 + m.x) * 2;
    ctx.fillStyle = COLORS.miner;
    ctx.beginPath();
    ctx.arc(m.x, m.y + bob, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SOS", m.x, m.y - 15 + bob);
  }

  // Player
  ctx.fillStyle = COLORS.player;
  ctx.beginPath();
  ctx.arc(player.x, player.y, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fff7ed";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.lineWidth = 1;

  // Player headlamp indicator
  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.arc(player.x + player.dirX * 8, player.y + player.dirY * 8, 4, 0, Math.PI * 2);
  ctx.fill();

  // Warm player light halo
  const pGrad = ctx.createRadialGradient(player.x, player.y, 10, player.x, player.y, 145);
  pGrad.addColorStop(0, "rgba(255, 237, 213, 0.14)");
  pGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = pGrad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Particles
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;

  // Subtle screen vignette
  const vig = ctx.createRadialGradient(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 260, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 620);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.38)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Floating feedback text
  ctx.font = "bold 13px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  for (const ft of floats) {
    ctx.globalAlpha = Math.max(0, ft.life);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.globalAlpha = 1;
}
