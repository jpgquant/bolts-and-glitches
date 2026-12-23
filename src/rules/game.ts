// The rules of the game. A step takes the game, the player's input and the time passed, and returns the new game.
// Nothing here draws, reads a clock or picks random numbers, so tests can play whole games without a screen.
import { atStart, moveGlitch, scare, type Glitch } from "./glitches.ts";
import { MAZE, neighbour, opposite, turnBack, type Direction, type Maze, type Mover } from "./maze.ts";

export const LIVES = 3;
export const BOLT_POINTS = 10;
/** The first glitch caught on a battery; the second is worth twice this, the third three times, and so on. */
export const CATCH_POINTS = 100;
export const BATTERY_MS = 6000;
/** Speeds on level 1. `pace` makes them all faster on later levels. */
export const TILES_PER_SECOND = 6;
const GLITCH_TILES_PER_SECOND = 4.5;
const SCARED_TILES_PER_SECOND = 3;
const FASTER_EACH_LEVEL = 0.1;
const TOP_PACE = 1.5;
/** How long a caught glitch stays switched off. */
const CAUGHT_WAIT_MS = 4000;
/** The robot and a glitch touch when they are closer than this many tiles. */
const TOUCH = 0.6;
/** Longer steps are cut up. At top speed two movers close in by a third of a tile in this time, so none slips past. */
const SLICE_MS = 20;

export type Robot = Mover & {
  readonly moving: boolean;
  /** The last direction the player asked for; the robot turns that way at the first opening. */
  readonly wanted: Direction | null;
};

export type Game = {
  readonly maze: Maze;
  readonly phase: "playing" | "level-cleared" | "game-over";
  readonly level: number;
  readonly robot: Robot;
  readonly glitches: readonly Glitch[];
  /** Tile numbers of the bolts still to collect. */
  readonly bolts: ReadonlySet<number>;
  /** Tile numbers of the batteries still to use. */
  readonly batteries: ReadonlySet<number>;
  /** Milliseconds the running battery still lasts; 0 when none runs. While it runs, the robot catches the glitches. */
  readonly battery: number;
  /** Glitches caught on the running battery. */
  readonly caught: number;
  readonly lives: number;
  readonly score: number;
};

const robotAtStart = (maze: Maze): Robot =>
  ({ tile: maze.start, heading: "left", progress: 0, moving: false, wanted: null });

/** The same seed and the same input always give the same game. */
export const newGame = (maze: Maze = MAZE, seed = 1): Game => ({
  maze,
  phase: "playing",
  level: 1,
  robot: robotAtStart(maze),
  glitches: maze.glitches.map((glitch, place) => atStart(glitch, place, (seed + place) >>> 0)),
  bolts: new Set(maze.bolts),
  batteries: new Set(maze.batteries),
  battery: 0,
  caught: 0,
  lives: LIVES,
  score: 0,
});

/** How much faster than level 1 everything moves: a tenth more each level, up to the top speed. */
export const pace = (level: number): number => Math.min(1 + (level - 1) * FASTER_EACH_LEVEL, TOP_PACE);

const everyoneAtStart = (game: Game): Game => ({
  ...game,
  robot: robotAtStart(game.maze),
  glitches: game.glitches.map((glitch, place) => atStart(glitch, place, glitch.chance)),
  battery: 0,
  caught: 0,
});

/** Starts the level after a cleared one: a full maze, a faster pace, the same lives and score. */
export function nextLevel(game: Game): Game {
  if (game.phase !== "level-cleared") return game;
  const { maze, level } = game;
  return {
    ...everyoneAtStart(game),
    phase: "playing",
    level: level + 1,
    bolts: new Set(maze.bolts),
    batteries: new Set(maze.batteries),
  };
}

/** Takes one life. The bolts and batteries already collected stay collected. */
export function loseLife(game: Game): Game {
  if (game.phase !== "playing") return game;
  const lives = game.lives - 1;
  if (lives === 0) return { ...game, lives, phase: "game-over" };
  return { ...everyoneAtStart(game), lives };
}

/**
 * Moves the game on by `ms` milliseconds. `input` is a new direction from the player, or null for none.
 * A lost life ends the step early, so the screen can show it before anyone moves again.
 */
export function step(game: Game, input: Direction | null, ms: number): Game {
  if (!Number.isFinite(ms) || ms < 0) throw new RangeError(`not a length of time: ${ms} ms`);
  if (game.phase !== "playing") return game;
  let next: Game = input ? { ...game, robot: { ...game.robot, wanted: input } } : game;
  for (let left = ms; left > 0 && next.phase === "playing" && next.lives === game.lives; left -= SLICE_MS) {
    next = slice(next, Math.min(left, SLICE_MS));
  }
  return next;
}

/** The robot moves and collects first, so a last bolt or a battery reached in the same moment saves it. */
function slice(game: Game, ms: number): Game {
  const moved = moveRobot(game, ms);
  if (moved.phase !== "playing") return moved;
  const met = meet(moveGlitches(moved, ms));
  return met.battery > 0 ? { ...met, battery: Math.max(0, met.battery - ms) } : met;
}

function moveRobot(game: Game, ms: number): Game {
  let next = game;
  let distance = (ms / 1000) * TILES_PER_SECOND * pace(game.level);
  // One tile at a time, so the robot can neither jump a wall nor miss a bolt.
  while (distance > 0 && next.phase === "playing") {
    const robot = steer(next.robot, next.maze);
    const reached = robot.progress + distance;
    if (!robot.moving || reached < 1) {
      return { ...next, robot: robot.moving ? { ...robot, progress: reached } : robot };
    }
    distance = reached - 1;
    next = collect({ ...next, robot: { ...robot, tile: neighbour(robot.tile, robot.heading), progress: 0 } });
  }
  return next;
}

/** Turns happen on a tile; between two tiles the robot can only go on or turn back. */
function steer(robot: Robot, maze: Maze): Robot {
  const { tile, heading, progress, wanted } = robot;
  if (progress > 0) return wanted === opposite(heading) ? { ...robot, ...turnBack(robot) } : robot;
  if (wanted && maze.isOpen(neighbour(tile, wanted))) return { ...robot, heading: wanted, moving: true };
  return { ...robot, moving: robot.moving && maze.isOpen(neighbour(tile, heading)) };
}

const without = (tiles: ReadonlySet<number>, tile: number): ReadonlySet<number> => {
  const rest = new Set(tiles);
  rest.delete(tile);
  return rest;
};

function collect(game: Game): Game {
  const here = game.maze.index(game.robot.tile);
  if (game.batteries.has(here)) {
    // A battery that already runs starts again at its full time; the glitches are fleeing by then.
    const glitches = game.battery > 0 ? game.glitches : game.glitches.map(scare);
    return { ...game, glitches, batteries: without(game.batteries, here), battery: BATTERY_MS, caught: 0 };
  }
  if (!game.bolts.has(here)) return game;
  const bolts = without(game.bolts, here);
  return { ...game, bolts, score: game.score + BOLT_POINTS, phase: bolts.size === 0 ? "level-cleared" : "playing" };
}

function moveGlitches(game: Game, ms: number): Game {
  const { maze, robot, battery, level } = game;
  const scared = battery > 0;
  const tilesPerMs = ((scared ? SCARED_TILES_PER_SECOND : GLITCH_TILES_PER_SECOND) * pace(level)) / 1000;
  const glitches = game.glitches.map((glitch) => {
    if (glitch.wait > ms) return { ...glitch, wait: glitch.wait - ms };
    // It never switches on underneath the robot.
    if (glitch.wait > 0 && touching(glitch, robot)) return glitch;
    return moveGlitch({ ...glitch, wait: 0 }, robot, maze, (ms - glitch.wait) * tilesPerMs, scared);
  });
  return { ...game, glitches };
}

/** Where the robot meets a glitch: on a battery it catches every one it touches, otherwise it loses one life. */
function meet(game: Game): Game {
  const met = (glitch: Glitch): boolean => glitch.wait === 0 && touching(glitch, game.robot);
  if (!game.glitches.some(met)) return game;
  if (game.battery === 0) return loseLife(game);
  let { caught, score } = game;
  const glitches = game.glitches.map((glitch, place) => {
    if (!met(glitch)) return glitch;
    caught++;
    score += CATCH_POINTS * caught;
    return { ...atStart(glitch, place, glitch.chance), wait: CAUGHT_WAIT_MS };
  });
  return { ...game, glitches, caught, score };
}

/** Where a mover is, in tiles, with the part of the way it has gone. */
export function positionOf({ tile, heading, progress }: Mover): { col: number; row: number } {
  const next = neighbour(tile, heading);
  return { col: tile.col + (next.col - tile.col) * progress, row: tile.row + (next.row - tile.row) * progress };
}

function touching(a: Mover, b: Mover): boolean {
  const [here, there] = [positionOf(a), positionOf(b)];
  return Math.hypot(here.col - there.col, here.row - there.row) < TOUCH;
}
