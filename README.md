# Magma Breach

A brand-new top-down 2D HTML5 Canvas / JavaScript emergency rescue game inspired by `cave-main.zip`.

## Equipment & Mechanics
- **Plasma Cutter (`1`):** Slices through hardened obsidian rubble (`R`).
- **Cryo-Bridge (`2`):** Freezes molten lava gaps (`L`) into solid ice-basalt crossings (`B`).
- **Pulse Flare (`3`):** Illuminates dark volcanic pockets and awards bonus score (`+50`).
- **Pressure Plates & Blast Gates:** Step on amber switches (`P`) to unlock locked gates (`G`).
- **4 Escalating Sectors:** From guided entry to strict resource caps and core collapse timers.

## Controls
- `WASD` / `Arrow Keys` — Move
- `1`, `2`, `3` — Select equipment
- `Space` / `Click` — Use selected equipment
- `R` — Restart sector
- `M` — Mute / unmute audio

Open `index.html` in any browser to play!

## Tips
- Click any HUD tool badge or press 1/2/3 to swap tools quickly.
- Freeze only the lava tiles you need in Sector 3 and Sector 4 to conserve Cryo charges.

## Local Server
Because the game uses ES modules, serve it locally:
```bash
python -m http.server 8000
```

---
Built by **premkumar-uff**.
