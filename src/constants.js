export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 576;
export const TILE_SIZE = 48;
export const GRID_COLS = 20;
export const GRID_ROWS = 12;

export const PLAYER_SPEED = 225;
export const PLAYER_RADIUS = 14; // Collision circle radius in px

export const TOOLS = {
  CUTTER: "cutter",
  CRYO: "cryo",
  FLARE: "flare",
};

export const COLORS = {
  floor: "#1c191f",
  wall: "#33292d",
  lava: "#ea580c",
  lavaCore: "#fde047",
  bridge: "#38bdf8",
  rubble: "#6b5b59",
  gateClosed: "#ef4444",
  gateOpen: "#10b981",
  switchOff: "#f59e0b",
  switchOn: "#10b981",
  miner: "#38bdf8",
  rescued: "#4ade80",
  player: "#f97316",
  flare: "#fef08a",
};

export const TOOL_RANGE_TILES = 1.9;
export const FLARE_BONUS = 50;
export const RESCUE_BONUS = 250;
export const SWITCH_BONUS = 150;
export const ACTION_BONUS = 100;
export const TIME_BONUS_MULT = 10;
export const LOW_TIME_THRESHOLD = 15;
