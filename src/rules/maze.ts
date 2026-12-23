// The factory maze: our own drawing, and the questions the rules ask about it.

export type Direction = "up" | "right" | "down" | "left";
export type Tile = { readonly col: number; readonly row: number };

export type Maze = {
  readonly cols: number;
  readonly rows: number;
  readonly start: Tile;
  /** Tile numbers (see `index`) that hold a bolt when a level starts. */
  readonly bolts: readonly number[];
  readonly index: (tile: Tile) => number;
  readonly isOpen: (tile: Tile) => boolean;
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

/** Signs: `#` wall, `.` bolt, `R` the robot's start. Everything outside the drawing is wall. */
export function parseMaze(drawing: readonly string[]): Maze {
  const rows = drawing.length;
  const cols = drawing[0]?.length ?? 0;
  const index = ({ col, row }: Tile): number => row * cols + col;
  const starts: Tile[] = [];
  const bolts: number[] = [];
  drawing.forEach((line, row) => {
    if (line.length !== cols) throw new Error(`maze row ${row} does not have the same width as the first`);
    [...line].forEach((sign, col) => {
      if (sign === "R") starts.push({ col, row });
      else if (sign === ".") bolts.push(index({ col, row }));
      else if (sign !== "#") throw new Error(`unknown sign ${sign} in maze row ${row}`);
    });
  });
  const [start, ...others] = starts;
  if (!start || others.length > 0) throw new Error("a maze needs exactly one robot start");
  if (bolts.length === 0) throw new Error("a maze with no bolts can never be cleared");
  const isOpen = ({ col, row }: Tile): boolean => (drawing[row]?.[col] ?? "#") !== "#";
  return { cols, rows, start, bolts, index, isOpen };
}

// Taller than wide, so it fills an iPhone held upright.
export const MAZE = parseMaze([
  "#################",
  "#...........#...#",
  "#.###.#####.#.#.#",
  "#.#...#...#...#.#",
  "#.#.###.#.###.#.#",
  "#...#...#.....#.#",
  "#.#.#.#####.###.#",
  "#...#.....#.....#",
  "#.#####.#.###.#.#",
  "#.....#.#...#.#.#",
  "#.###.#.###.#.#.#",
  "#.#.....#...#...#",
  "#.#.###.#.###.#.#",
  "#...#.......#...#",
  "###.#.###.#.#.#.#",
  "#...#...#.....#.#",
  "#.#.###.###.#.#.#",
  "#.#...#..R..#...#",
  "#.###.###.###.#.#",
  "#...#...#...#...#",
  "#.#.#.#.###.###.#",
  "#...............#",
  "#################",
]);
