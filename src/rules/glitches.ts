// The four glitches: where each one wants to go, and how it moves. Like game.ts, nothing here draws or reads a clock.
import {
  DIRECTIONS, neighbour, opposite, sameTile, turnBack,
  type Direction, type GlitchKind, type GlitchStart, type Maze, type Mover, type Tile,
} from "./maze.ts";

/** The guard chases a robot that is at most this many tiles away through the corridors. */
const GUARD_REACH = 8;
const FIRST_WAIT_MS = 1000;
const NEXT_WAIT_MS = 2000;

export type Glitch = Mover & {
  readonly kind: GlitchKind;
  readonly start: Tile;
  /** Milliseconds until it switches on. Until then it stands still, catches nobody and cannot be caught. */
  readonly wait: number;
  /** Its own source of chance, counted up at every use, so the same seed always plays the same game. */
  readonly chance: number;
};

/** The glitch in its own place; the first of them leaves after a second, each other one two seconds later. */
export const atStart = ({ kind, start }: GlitchStart, place: number, chance: number): Glitch =>
  ({ kind, start, chance, tile: start, heading: "left", progress: 0, wait: FIRST_WAIT_MS + place * NEXT_WAIT_MS });

/** Moves an awake glitch `distance` tiles. */
export function moveGlitch(glitch: Glitch, robot: Mover, maze: Maze, distance: number, scared: boolean): Glitch {
  let next = glitch;
  for (let left = distance; left > 0;) {
    if (next.progress === 0) next = chooseHeading(next, robot, maze, scared);
    const reached = next.progress + left;
    if (reached < 1) return { ...next, progress: reached };
    left = reached - 1;
    next = { ...next, tile: neighbour(next.tile, next.heading), progress: 0 };
  }
  return next;
}

/** On a tile, a glitch picks its way on; it turns back only at a dead end. */
export function chooseHeading(glitch: Glitch, robot: Mover, maze: Maze, scared: boolean): Glitch {
  const open = DIRECTIONS.filter((direction) => maze.isOpen(neighbour(glitch.tile, direction)));
  const onward = open.filter((direction) => direction !== opposite(glitch.heading));
  const ways = onward.length > 0 ? onward : open;
  if (ways.length === 1) return { ...glitch, heading: ways[0]! };
  if (scared) return { ...glitch, heading: best(ways, (way) => -maze.distance(neighbour(glitch.tile, way), robot.tile)) };
  const goal = goalOf(glitch, robot, maze, ways);
  if (goal) return { ...glitch, heading: best(ways, (way) => maze.distance(neighbour(glitch.tile, way), goal)) };
  return { ...glitch, chance: (glitch.chance + 1) >>> 0, heading: ways[scramble(glitch.chance) % ways.length]! };
}

/** The tile a glitch heads for, or null when it leaves its way to chance. */
function goalOf({ kind, tile, start }: Glitch, robot: Mover, maze: Maze, ways: readonly Direction[]): Tile | null {
  switch (kind) {
    case "tracker":
      return robot.tile;
    case "blocker": {
      const ahead = junctionAhead(robot, maze);
      return sameTile(ahead, tile) ? robot.tile : ahead;
    }
    case "guard":
      return maze.distance(tile, robot.tile) <= GUARD_REACH ? robot.tile : start;
    case "drifter":
      return ways.some((way) => sees(tile, way, robot.tile, maze)) ? robot.tile : null;
  }
}

/** The first tile straight ahead of the robot where it has to choose or turn. */
function junctionAhead({ tile, heading }: Mover, maze: Maze): Tile {
  let ahead = tile;
  for (let next = neighbour(ahead, heading); maze.isOpen(next); next = neighbour(ahead, heading)) {
    ahead = next;
    if (DIRECTIONS.filter((direction) => maze.isOpen(neighbour(ahead, direction))).length > 2) break;
  }
  return ahead;
}

function sees(from: Tile, way: Direction, target: Tile, maze: Maze): boolean {
  for (let tile = neighbour(from, way); maze.isOpen(tile); tile = neighbour(tile, way)) {
    if (sameTile(tile, target)) return true;
  }
  return false;
}

/** The way with the lowest cost; the first one when they are equal. */
const best = (ways: readonly Direction[], cost: (way: Direction) => number): Direction =>
  ways.reduce((lowest, way) => (cost(way) < cost(lowest) ? way : lowest));

/** Turns a counter into an unpredictable number, so that neighbouring seeds do not play alike. */
function scramble(count: number): number {
  let mixed = Math.imul(count ^ (count >>> 16), 0x45d9f3b);
  mixed = Math.imul(mixed ^ (mixed >>> 16), 0x45d9f3b);
  return (mixed ^ (mixed >>> 16)) >>> 0;
}

/** An awake glitch turns round when a battery starts. */
export const scare = (glitch: Glitch): Glitch => (glitch.wait > 0 ? glitch : { ...glitch, ...turnBack(glitch) });
