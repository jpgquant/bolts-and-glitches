// The factory maze: our own drawing, and the questions the rules ask about it.

export type Direction = "up" | "right" | "down" | "left";
export type Tile = { readonly col: number; readonly row: number };

/** Something that moves through the corridors. */
export type Mover = {
  /** The tile it stands on, or the one it is leaving while `progress` is above 0. */
  readonly tile: Tile;
  readonly heading: Direction;
  /** How far it is towards the next tile in its heading: 0 up to, but not including, 1. */
  readonly progress: number;
};

export type GlitchKind = "tracker" | "blocker" | "guard" | "drifter";
export type GlitchStart = { readonly kind: GlitchKind; readonly start: Tile };

export type Maze = {
  readonly cols: number;
  readonly rows: number;
  readonly start: Tile;
  /** Tile numbers (see `index`) that hold a bolt when a level starts. */
  readonly bolts: readonly number[];
  /** Tile numbers that hold a battery when a level starts. */
  readonly batteries: readonly number[];
  readonly glitches: readonly GlitchStart[];
  readonly index: (tile: Tile) => number;
  readonly isOpen: (tile: Tile) => boolean;
  /** Steps through the corridors from one tile to another; Infinity when there is no way. */
  readonly distance: (from: Tile, to: Tile) => number;
};

export const DIRECTIONS: readonly Direction[] = ["up", "right", "down", "left"];

const STEPS: Record<Direction, Tile> = {
  up: { col: 0, row: -1 },
  right: { col: 1, row: 0 },
  down: { col: 0, row: 1 },
  left: { col: -1, row: 0 },
};

export const neighbour = (tile: Tile, direction: Direction): Tile =>
  ({ col: tile.col + STEPS[direction].col, row: tile.row + STEPS[direction].row });

export const opposite = (direction: Direction): Direction =>
  DIRECTIONS[(DIRECTIONS.indexOf(direction) + 2) % DIRECTIONS.length]!;

export const sameTile = (a: Tile, b: Tile): boolean => a.col === b.col && a.row === b.row;

/** Turns round on the spot, also between two tiles. */
export const turnBack = ({ tile, heading, progress }: Mover): Mover => progress > 0
  ? { tile: neighbour(tile, heading), heading: opposite(heading), progress: 1 - progress }
  : { tile, heading: opposite(heading), progress };

const GLITCH_SIGNS: Readonly<Record<string, GlitchKind>> = { T: "tracker", B: "blocker", G: "guard", D: "drifter" };

/**
 * Signs: `#` wall, `.` bolt, `+` battery, `R` the robot's start; `T`, `B`, `G` and `D` the starts of the tracker,
 * blocker, guard and drifter. Everything outside the drawing is wall.
 */
export function parseMaze(drawing: readonly string[]): Maze {
  const rows = drawing.length;
  const cols = drawing[0]?.length ?? 0;
  const index = ({ col, row }: Tile): number => row * cols + col;
  const starts: Tile[] = [];
  const bolts: number[] = [];
  const batteries: number[] = [];
  const glitches: GlitchStart[] = [];
  drawing.forEach((line, row) => {
    if (line.length !== cols) throw new Error(`maze row ${row} does not have the same width as the first`);
    [...line].forEach((sign, col) => {
      if (sign === "R") starts.push({ col, row });
      else if (sign === ".") bolts.push(index({ col, row }));
      else if (sign === "+") batteries.push(index({ col, row }));
      else if (GLITCH_SIGNS[sign]) glitches.push({ kind: GLITCH_SIGNS[sign], start: { col, row } });
      else if (sign !== "#") throw new Error(`unknown sign ${sign} in maze row ${row}`);
    });
  });
  const [start, ...others] = starts;
  if (!start || others.length > 0) throw new Error("a maze needs exactly one robot start");
  if (bolts.length === 0) throw new Error("a maze with no bolts can never be cleared");
  const isOpen = ({ col, row }: Tile): boolean => (drawing[row]?.[col] ?? "#") !== "#";
  // One table of steps per goal, worked out the first time someone asks for it.
  const tables = new Map<number, readonly number[]>();
  const distance = (from: Tile, to: Tile): number => {
    let table = tables.get(index(to));
    if (!table) tables.set(index(to), (table = stepsTo(to)));
    return table[index(from)] ?? Infinity;
  };
  function stepsTo(goal: Tile): readonly number[] {
    const steps = new Array<number>(cols * rows).fill(Infinity);
    steps[index(goal)] = 0;
    const queue = [goal];
    for (const tile of queue) {
      for (const direction of DIRECTIONS) {
        const next = neighbour(tile, direction);
        if (!isOpen(next) || steps[index(next)] !== Infinity) continue;
        steps[index(next)] = steps[index(tile)]! + 1;
        queue.push(next);
      }
    }
    return steps;
  }
  return { cols, rows, start, bolts, batteries, glitches, index, isOpen, distance };
}

// Taller than wide, so it fills an iPhone held upright.
export const MAZE = parseMaze([
  "#################",
  "#T.....+....#..B#",
  "#.###.#####.#.#.#",
  "#.#...#...#...#.#",
  "#.#.###.#.###.#.#",
  "#...#...#.....#.#",
  "#.#.#.#####.###.#",
  "#...#.....#.....#",
  "#.#####.#.###.#.#",
  "#.....#.#...#.#.#",
  "#.###.#.###.#.#.#",
  "#.#.....#...#+..#",
  "#.#.###.#.###.#.#",
  "#..+#.......#...#",
  "###.#.###.#.#.#.#",
  "#...#...#.....#.#",
  "#.#.###.###.#.#.#",
  "#.#...#..R..#..D#",
  "#.###.###.###.#.#",
  "#...#...#...#...#",
  "#.#.#.#.###.###.#",
  "#G........+.....#",
  "#################",
]);
