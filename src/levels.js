// Tile legend:
// '#' = solid volcanic wall
// '.' = basalt floor
// 'R' = hardened obsidian rubble (clear with Plasma Cutter [1])
// 'L' = molten lava gap (freeze with Cryo-Bridge [2])
// 'S' = spawn point
// 'M' = trapped miner
// 'P' = pressure plate switch
// 'G' = blast gate (opens when switch is stepped on)

// 4 escalating volcanic rescue sectors`nexport const LEVELS = [
  {
    name: "Sector 1: Basalt Entry",
    timeLimit: 60,
    tools: { cutter: 3, cryo: 3, flare: 2 },
    hint: "Use [1] Cutter on rubble, [2] Cryo on lava, [3] Flare for bonus score.",
    map: [
      "####################",
      "#..................#",
      "#..S...R..LLL......#",
      "#..#...#..LLL...M..#",
      "#..#...#..LLL......#",
      "#..#...#...........#",
      "#..#...######.###..#",
      "#..#...............#",
      "#..#######..R..M...#",
      "#..................#",
      "#..................#",
      "####################",
    ],
  },
  {
    name: "Sector 2: Thermal Gate",
    timeLimit: 65,
    tools: { cutter: 2, cryo: 2, flare: 2 },
    hint: "Step on the amber pressure plate (P) to unlock the blast gate (G).",
    map: [
      "####################",
      "#..S.......#.......#",
      "#..#..R....#...M...#",
      "#..#..#....G.......#",
      "#..#..#....#..LLL..#",
      "#..P..#....#..LLL..#",
      "#.....#....#..LLL..#",
      "####..#..R.#.......#",
      "#..M..#....#####.###",
      "#..LLL#............#",
      "#..LLL.............#",
      "####################",
    ],
  },
  {
    name: "Sector 3: Magma Trench",
    timeLimit: 70,
    tools: { cutter: 2, cryo: 3, flare: 2 },
    hint: "Strict cap! Combine switch gates with minimal Cryo-Bridge placements.",
    map: [
      "####################",
      "#..S...#..M..#..M..#",
      "#......G.....G.....#",
      "###..###..####..####",
      "#...L..#..L..#..L..#",
      "#...L..R..L..#..L..#",
      "#...L..#..L..R..L..#",
      "#...####..####..####",
      "#..P............#..#",
      "#.........LLL...#..#",
      "#..M......LLL......#",
      "####################",
    ],
  },
  {
    name: "Sector 4: Core Breach",
    timeLimit: 75,
    tools: { cutter: 3, cryo: 3, flare: 3 },
    hint: "Final extraction: rescue all 4 trapped miners before the core collapses!",
    map: [
      "####################",
      "#..S..R..#..M..#..M#",
      "#.....#..G.....G...#",
      "###.###..#..####...#",
      "#...LLL..#..L..#...#",
      "#...LLL..R..L..R...#",
      "#...LLL..#..L..#...#",
      "#...######..####.###",
      "#..P.........LLL...#",
      "#..M....R....LLL.M.#",
      "#............LLL...#",
      "####################",
    ],
  },
];

// End of sector definitions
