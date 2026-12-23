// The rules of the game. A step takes the game, the player's input and the time passed, and returns the new game.
// Nothing here draws, reads a clock or picks random numbers, so tests can play whole games without a screen.
import { MAZE, neighbour, opposite, type Direction, type Maze, type Tile } from "./maze.ts";

export const LIVES = 3;
export const BOLT_POINTS = 10;
export const TILES_PER_SECOND = 6;

export type Robot = {
  /** The tile the robot stands on, or the one it is leaving while `progress` is above 0. */
  readonly tile: Tile;
  readonly heading: Direction;
  /** How far it is towards the next tile in its heading: 0 up to, but not including, 1. */
  readonly progress: number;
  readonly moving: boolean;
  /** The last direction the player asked for; the robot turns that way at the first opening. */
  readonly wanted: Direction | null;
};

export type Game = {
  readonly maze: Maze;
  readonly phase: "playing" | "level-cleared" | "game-over";
  readonly robot: Robot;
  /** Tile numbers of the bolts still to collect. */
  readonly bolts: ReadonlySet<number>;
  readonly lives: number;
  readonly score: number;
};

const robotAtStart = (maze: Maze): Robot =>
  ({ tile: maze.start, heading: "left", progress: 0, moving: false, wanted: null });

export const newGame = (maze: Maze = MAZE): Game =>
  ({ maze, phase: "playing", robot: robotAtStart(maze), bolts: new Set(maze.bolts), lives: LIVES, score: 0 });

/** Takes one life. The bolts already collected stay collected. */
export function loseLife(game: Game): Game {
  if (game.phase !== "playing") return game;
  const lives = game.lives - 1;
  if (lives === 0) return { ...game, lives, phase: "game-over" };
  return { ...game, lives, robot: robotAtStart(game.maze) };
}

/** Moves the game on by `ms` milliseconds. `input` is a new direction from the player, or null for none. */
export function step(game: Game, input: Direction | null, ms: number): Game {
  if (!Number.isFinite(ms) || ms < 0) throw new RangeError(`not a length of time: ${ms} ms`);
  if (game.phase !== "playing") return game;
  let next: Game = input ? { ...game, robot: { ...game.robot, wanted: input } } : game;
  let distance = (ms / 1000) * TILES_PER_SECOND;
  // One tile at a time, so a long step can neither jump a wall nor miss a bolt.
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
  if (progress > 0) {
    if (wanted !== opposite(heading)) return robot;
    return { ...robot, tile: neighbour(tile, heading), heading: wanted, progress: 1 - progress };
  }
  if (wanted && maze.isOpen(neighbour(tile, wanted))) return { ...robot, heading: wanted, moving: true };
  return { ...robot, moving: robot.moving && maze.isOpen(neighbour(tile, heading)) };
}

function collect(game: Game): Game {
  const here = game.maze.index(game.robot.tile);
  if (!game.bolts.has(here)) return game;
  const bolts = new Set(game.bolts);
  bolts.delete(here);
  return { ...game, bolts, score: game.score + BOLT_POINTS, phase: bolts.size === 0 ? "level-cleared" : "playing" };
}
