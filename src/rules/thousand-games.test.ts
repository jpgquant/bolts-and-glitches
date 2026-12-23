// The computer plays 1,000 full games. A failure prints its seed; replay one with `playGame(seed)`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { LIVES, newGame, nextLevel, step, type Game } from "./game.ts";
import { DIRECTIONS, MAZE, neighbour, type Direction, type Tile } from "./maze.ts";

const GAMES = 1000;
/** Far past the level where the speed stops rising. */
const TOP_LEVEL = 20;
const FRAME_MS = 1000 / 60;
/** Two minutes in which nothing is collected, caught or lost is a stuck game. */
const STUCK_FRAMES = 2 * 60 * 60;
/** No player here is good enough to last an hour, so a longer game has stopped being dangerous. */
const ENDLESS_FRAMES = 60 * 60 * 60;

/** Repeatable pseudo-random numbers (mulberry32); seeds next to each other give very different ones. */
const randomFrom = (seed: number) => (): number => {
  seed = (seed + 0x6d2b79f5) | 0;
  let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
  return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
};

/**
 * A player that goes to the nearest bolt, battery or scared glitch it can reach before a glitch gets there, and
 * otherwise to the tile with the most room. `care` from 0 to 1 is how often it thinks; the rest of the time it guesses.
 */
function choose(game: Game, care: number, random: () => number): Direction {
  const { robot, maze } = game;
  // Between two tiles the next turn comes at the tile ahead, so that is where it plans from.
  const from = robot.progress > 0 ? neighbour(robot.tile, robot.heading) : robot.tile;
  const open = DIRECTIONS.filter((direction) => maze.isOpen(neighbour(from, direction)));
  if (random() > care) return open[Math.floor(random() * open.length)]!;
  const awake = game.glitches.filter(({ wait }) => wait === 0);
  const prey = new Set(game.battery > 0 ? awake.map(({ tile }) => maze.index(tile)) : []);
  const room = (tile: Tile, steps: number): number =>
    (game.battery > 0 ? Infinity : Math.min(...awake.map((glitch) => maze.distance(glitch.tile, tile))) - steps);
  type Path = { tile: Tile; first: Direction; steps: number };
  const paths: Path[] = open.map((first) => ({ tile: neighbour(from, first), first, steps: 1 }));
  const seen = new Set([maze.index(from)]);
  let [widest, most] = [open[0]!, -Infinity];
  for (const { tile, first, steps } of paths) {
    const here = maze.index(tile);
    if (seen.has(here)) continue;
    seen.add(here);
    const left = room(tile, steps);
    if (left > most) [widest, most] = [first, left];
    if (left < 2) continue;
    if (game.bolts.has(here) || prey.has(here) || (game.batteries.has(here) && game.battery === 0)) return first;
    for (const direction of DIRECTIONS) {
      const next = neighbour(tile, direction);
      if (maze.isOpen(next)) paths.push({ tile: next, first, steps: steps + 1 });
    }
  }
  return widest;
}

type Result = { level: number; frames: number; score: number; batteries: number; catches: number };

function playGame(seed: number, level = 1): Result {
  const random = randomFrom(seed);
  const care = 0.5 + random() / 2;
  let game: Game = { ...newGame(MAZE, seed), level };
  let [quiet, batteries, catches] = [0, 0, 0];
  let decidedAt = -1;
  for (let frame = 1; ; frame++) {
    const here = game.maze.index(game.robot.tile);
    const input = here !== decidedAt || !game.robot.moving ? choose(game, care, random) : null;
    decidedAt = here;
    const before = game;
    game = step(game, input, FRAME_MS * (0.5 + random()));
    check(before, game);
    if (game.batteries.size < before.batteries.size) batteries++;
    if (game.caught > before.caught) catches += game.caught - before.caught;
    quiet = game.score === before.score && game.lives === before.lives ? quiet + 1 : 0;
    if (quiet >= STUCK_FRAMES) throw new Error(`stuck at frame ${frame}: nothing scored or died for ${quiet} frames`);
    if (frame >= ENDLESS_FRAMES) throw new Error(`still running after ${frame} frames`);
    if (game.phase === "game-over") return { level: game.level, frames: frame, score: game.score, batteries, catches };
    if (game.phase === "level-cleared") game = nextLevel(game);
  }
}

/** What must hold after every single step. Plain ifs, because this runs millions of times. */
function check(before: Game, after: Game): void {
  const wrong = (what: string): never => { throw new Error(what); };
  for (const { tile, heading, progress } of [after.robot, ...after.glitches]) {
    if (!MAZE.isOpen(tile)) wrong("someone is inside a wall");
    if (!(progress >= 0 && progress < 1)) wrong(`progress ${progress}`);
    if (progress > 0 && !MAZE.isOpen(neighbour(tile, heading))) wrong("someone drives into a wall");
  }
  if (after.lives !== before.lives && after.lives !== before.lives - 1) wrong("more than one life changed");
  if (after.lives < 0 || after.lives > LIVES) wrong(`${after.lives} lives`);
  if ((after.lives === 0) !== (after.phase === "game-over")) wrong("no lives left and game over do not agree");
  if ((after.bolts.size === 0) !== (after.phase === "level-cleared")) wrong("no bolts left and level cleared do not agree");
  if (after.score < before.score || !(after.battery >= 0)) wrong("the score or the battery went below what it can be");
}

/** Plays one game per seed, fails with the seed of every game that went wrong, and returns the results. */
function playAll(games: number, level: number): Result[] {
  const results: Result[] = [];
  const failures: string[] = [];
  for (let seed = 1; seed <= games; seed++) {
    try {
      results.push(playGame(seed, level));
    } catch (error) {
      failures.push(`seed ${seed}, from level ${level}: ${error instanceof Error ? error.message : error}`);
    }
  }
  assert.deepEqual(failures, []);
  return results;
}

test(`the computer plays ${GAMES} full games without a crash or a stuck game`, (context) => {
  const results = playAll(GAMES, 1);
  const total = (pick: (result: Result) => number): number => results.reduce((sum, result) => sum + pick(result), 0);
  const cleared = total(({ level }) => level - 1);
  const batteries = total((result) => result.batteries);
  const catches = total((result) => result.catches);
  context.diagnostic(`${results.length} games, ${cleared} levels cleared, highest level `
    + `${Math.max(...results.map(({ level }) => level))}, ${batteries} batteries, ${catches} glitches caught, `
    + `${Math.round(total(({ frames }) => frames) / GAMES / 60)} seconds a game`);
  // Otherwise the games end too early to prove anything about levels, batteries and catches.
  assert.ok(cleared > GAMES / 10 && batteries > GAMES && catches > GAMES / 2);
});

test("100 more games at top speed end as they should", () => {
  assert.equal(playAll(100, TOP_LEVEL).length, 100);
});

test("the same seed plays the same game", () => {
  assert.deepEqual(playGame(7), playGame(7));
});

test("a robot that never moves is caught in every game, so an idle game always ends", () => {
  for (let seed = 1; seed <= 20; seed++) {
    let game = newGame(MAZE, seed);
    for (let second = 0; second < 180 && game.phase === "playing"; second++) game = step(game, null, 1000);
    assert.equal(game.phase, "game-over", `seed ${seed}`);
  }
});
