import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BATTERY_MS, BOLT_POINTS, CATCH_POINTS, LIVES, loseLife, newGame, nextLevel, pace, step, TILES_PER_SECOND, type Game,
} from "./game.ts";
import type { Glitch } from "./glitches.ts";
import { DIRECTIONS, MAZE, neighbour, parseMaze, type Direction } from "./maze.ts";

const TILE_MS = 1000 / TILES_PER_SECOND;
const FRAME_MS = 1000 / 60;
/** Steps in whole tiles, plus a hair so rounding never leaves the robot just short of the tile. */
const tiles = (count: number): number => count * TILE_MS + 0.001;
const play = (game: Game, input: Direction | null, ms: number): Game => step(game, input, ms);

const ROOM = parseMaze([
  "#######",
  "#R....#",
  "#.###.#",
  "#.....#",
  "#######",
]);

/** Repeatable pseudo-random numbers for the tests, so a failure can be replayed from its seed. */
const randomFrom = (seed: number) => (): number => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};

test("a new game has three lives, no score, every bolt and a robot standing at the start", () => {
  const game = newGame();
  assert.equal(game.phase, "playing");
  assert.equal(game.lives, LIVES);
  assert.equal(LIVES, 3);
  assert.equal(game.score, 0);
  assert.deepEqual([...game.bolts], [...MAZE.bolts]);
  assert.deepEqual(game.robot.tile, MAZE.start);
  assert.deepEqual(step(game, null, 5000).robot.tile, MAZE.start);
});

test("the robot goes where it is steered and keeps going without more input", () => {
  let game = play(newGame(ROOM), "right", tiles(1));
  assert.deepEqual(game.robot.tile, { col: 2, row: 1 });
  game = play(game, null, tiles(2));
  assert.deepEqual(game.robot.tile, { col: 4, row: 1 });
});

test("the robot stops at a wall", () => {
  const game = play(newGame(ROOM), "right", tiles(50));
  assert.deepEqual(game.robot.tile, { col: 5, row: 1 });
  assert.equal(game.robot.progress, 0);
});

test("steering into a wall does not stop the robot, and the turn is taken where the wall ends", () => {
  let game = play(newGame(ROOM), "right", tiles(1));
  game = play(game, "down", tiles(1));
  assert.deepEqual(game.robot.tile, { col: 3, row: 1 });
  game = play(game, null, tiles(4));
  assert.deepEqual(game.robot.tile, { col: 5, row: 3 });
});

test("steering into a wall from a standstill does nothing", () => {
  const game = play(newGame(ROOM), "up", tiles(3));
  assert.deepEqual(game.robot.tile, { col: 1, row: 1 });
  assert.equal(game.robot.progress, 0);
});

test("the robot can turn back between two tiles", () => {
  let game = play(newGame(ROOM), "right", TILE_MS * 1.25);
  game = play(game, "left", TILE_MS * 0.5);
  assert.deepEqual(game.robot.tile, { col: 2, row: 1 });
  assert.equal(game.robot.heading, "left");
  assert.ok(Math.abs(game.robot.progress - 0.25) < 1e-6, `progress ${game.robot.progress}`);
});

test("the robot never enters a wall or jumps a tile, whatever the input", () => {
  for (let seed = 1; seed <= 50; seed++) {
    const random = randomFrom(seed);
    // Without glitches, so nothing but the robot's own moves can change its place.
    let game = newGame({ ...MAZE, glitches: [] });
    for (let frame = 0; frame < 2000 && game.phase === "playing"; frame++) {
      const input = random() < 0.2 ? DIRECTIONS[Math.floor(random() * 4)]! : null;
      const before = game.robot.tile;
      game = step(game, input, random() * 2 * FRAME_MS);
      const { tile, heading, progress } = game.robot;
      const where = `seed ${seed}, frame ${frame}`;
      assert.ok(MAZE.isOpen(tile), where);
      assert.ok(progress >= 0 && progress < 1, where);
      if (progress > 0) assert.ok(MAZE.isOpen(neighbour(tile, heading)), where);
      assert.ok(Math.abs(tile.col - before.col) + Math.abs(tile.row - before.row) <= 1, where);
    }
  }
});

test("one long step ends where many short ones do", () => {
  let short = step(newGame(), "left", 0);
  for (let ms = 0; ms < 900; ms++) short = step(short, null, 1);
  const long = step(newGame(), "left", 900);
  assert.deepEqual(short.robot.tile, long.robot.tile);
  assert.ok(Math.abs(short.robot.progress - long.robot.progress) < 1e-6);
  assert.deepEqual(short.bolts, long.bolts);
});

test("a bolt is collected once and scores once", () => {
  let game = play(newGame(ROOM), "right", tiles(2));
  assert.equal(game.score, 2 * BOLT_POINTS);
  assert.equal(game.bolts.size, ROOM.bolts.length - 2);
  game = play(game, "left", tiles(2));
  assert.equal(game.score, 2 * BOLT_POINTS);
});

test("collecting the last bolt ends the level, and the robot stops there", () => {
  const maze = parseMaze(["######", "#R..##", "######"]);
  let game = play(newGame(maze), "right", tiles(1));
  assert.equal(game.phase, "playing");
  game = play(game, null, tiles(1));
  assert.equal(game.phase, "level-cleared");
  assert.equal(game.score, 2 * BOLT_POINTS);
  assert.equal(game.bolts.size, 0);
  assert.equal(step(game, "left", 1000), game);
});

test("a lost life sends the robot back to the start and keeps the score and the bolts left", () => {
  const before = play(newGame(ROOM), "right", tiles(2.5));
  const after = loseLife(before);
  assert.equal(after.lives, 2);
  assert.equal(after.phase, "playing");
  assert.equal(after.score, before.score);
  assert.deepEqual(after.bolts, before.bolts);
  assert.deepEqual(step(after, null, 1000).robot.tile, ROOM.start);
});

test("losing the third life ends the game, and nothing moves or counts after that", () => {
  const second = loseLife(loseLife(play(newGame(ROOM), "right", tiles(2))));
  assert.equal(second.phase, "playing");
  const over = loseLife(second);
  assert.equal(over.phase, "game-over");
  assert.equal(over.lives, 0);
  assert.equal(over.score, 2 * BOLT_POINTS);
  assert.equal(step(over, "right", 1000), over);
  assert.equal(loseLife(over), over);
});

test("a step never changes the state it was given", () => {
  const game = newGame(ROOM);
  const copy = structuredClone({ ...game, maze: null });
  step(game, "right", tiles(3));
  assert.deepEqual({ ...game, maze: null }, copy);
});

test("a time step that is not a real length of time is refused", () => {
  for (const ms of [-1, NaN, Infinity]) assert.throws(() => step(newGame(), "right", ms), RangeError);
});

// Glitches, battery and levels. The tests below put the glitches exactly where the case needs them.

/** Two rows, so nothing else is near: the robot at (1,1) with bolts to its right. */
const HALL = parseMaze([
  "###########",
  "#R........#",
  "#.#######.#",
  "#+.T.B.G.D#",
  "###########",
]);
type Place = Partial<Glitch>;
/** Awake glitches at the given places; the ones not named stay switched off. */
const withGlitches = (game: Game, ...places: Place[]): Game =>
  ({ ...game, glitches: game.glitches.map((glitch, i) => (places[i] ? { ...glitch, wait: 0, ...places[i] } : { ...glitch, wait: 1e9 })) });
const at = (col: number, row = 1): Place => ({ tile: { col, row }, heading: "left", progress: 0 });
const TICK = FRAME_MS;

test("a glitch that touches the robot costs one life, and everyone starts again from their own place", () => {
  const before = withGlitches(play(newGame(HALL), "right", tiles(2)), at(4));
  const after = step(before, null, 200);
  assert.equal(after.lives, LIVES - 1);
  assert.equal(after.phase, "playing");
  assert.deepEqual(after.robot.tile, HALL.start);
  assert.deepEqual(after.glitches.map(({ tile }) => tile), HALL.glitches.map(({ start }) => start));
  assert.ok(after.glitches.every(({ wait }) => wait > 0));
  assert.deepEqual(after.bolts, before.bolts);
});

test("two glitches on one tile cost one life, not two", () => {
  const after = step(withGlitches(newGame(HALL), at(2), at(2)), null, 1000);
  assert.equal(after.lives, LIVES - 1);
});

test("a glitch and the robot driving at each other cannot pass through, even in one long step at top speed", () => {
  for (const gap of [3, 4, 5, 6, 7, 8]) {
    const game = withGlitches({ ...newGame(HALL), level: 50 }, at(gap));
    assert.equal(step(game, "right", 2000).lives, LIVES - 1, `gap ${gap}`);
  }
});

test("the third catch ends the game", () => {
  const over = step(withGlitches({ ...newGame(HALL), lives: 1 }, at(2)), null, 1000);
  assert.equal(over.phase, "game-over");
  assert.equal(over.lives, 0);
});

test("the last bolt and the last life in the same step: the bolt wins and the level is cleared", () => {
  const game = play({ ...newGame(HALL), lives: 1 }, "right", tiles(0.999));
  const last = HALL.index({ col: 2, row: 1 });
  const close = withGlitches({ ...game, bolts: new Set([last]) }, { ...at(2), progress: 0 });
  const nearly = { ...close, glitches: close.glitches.map((glitch, i) => (i === 0 ? { ...glitch, tile: { col: 2, row: 1 } } : glitch)) };
  const after = step(nearly, null, TICK);
  assert.equal(after.phase, "level-cleared");
  assert.equal(after.lives, 1);
  assert.equal(after.score, game.score + BOLT_POINTS);
});

test("a switched-off glitch can be driven through and wakes up only when the robot is off its tile", () => {
  const game = newGame(HALL);
  const off = { ...game, glitches: game.glitches.map((glitch) => ({ ...glitch, ...at(1), wait: 500 })) };
  const parked = step(off, null, 3000);
  assert.equal(parked.lives, LIVES);
  assert.ok(parked.glitches.every(({ wait }) => wait > 0));
});

test("glitches leave their places one after another", () => {
  const waits = newGame().glitches.map(({ wait }) => wait);
  assert.deepEqual(waits, [...waits].sort((a, b) => a - b));
  assert.equal(new Set(waits).size, 4);
});

const CHARGED = (): Game => ({ ...newGame(HALL), battery: BATTERY_MS });

test("a battery is used once, runs for its full time and then stops", () => {
  const maze = parseMaze(["#######", "#R+...#", "#######"]);
  const taken = play(newGame(maze), "right", tiles(1));
  assert.equal(taken.batteries.size, 0);
  assert.ok(taken.battery > BATTERY_MS - 50 && taken.battery <= BATTERY_MS);
  const later = step(taken, "left", BATTERY_MS - 100);
  assert.ok(later.battery > 0);
  assert.equal(step(later, null, 200).battery, 0);
});

test("taking a battery makes the awake glitches turn back", () => {
  const maze = parseMaze(["##########", "#R+.....T#", "##########"]);
  const before = withGlitches(play(newGame(maze), "right", tiles(0.98)), { ...at(7), progress: 0.5 });
  const after = step(before, null, TICK);
  assert.ok(after.battery > 0);
  assert.equal(after.glitches[0]!.heading, "right");
  assert.deepEqual(after.glitches[0]!.tile, { col: 6, row: 1 });
});

test("during a battery the robot catches glitches, each worth more, and they go back switched off", () => {
  const after = step(withGlitches(CHARGED(), at(1), at(1)), null, TICK);
  assert.equal(after.lives, LIVES);
  assert.equal(after.score, CATCH_POINTS * (1 + 2));
  for (const i of [0, 1]) {
    assert.deepEqual(after.glitches[i]!.tile, HALL.glitches[i]!.start);
    assert.ok(after.glitches[i]!.wait > 0);
  }
});

test("a battery taken while another runs starts the full time and the points again, and does not add up", () => {
  const maze = parseMaze(["########", "#R+...T#", "########"]);
  const running = withGlitches({ ...newGame(maze), battery: 3000, caught: 3 }, { ...at(6), heading: "right" });
  const again = step(play(running, "right", tiles(0.98)), null, TICK);
  assert.equal(again.batteries.size, 0);
  assert.ok(again.battery > BATTERY_MS - 50 && again.battery <= BATTERY_MS);
  assert.equal(again.caught, 0);
});

test("a glitch met in the same step as a battery is caught, not deadly", () => {
  const maze = parseMaze(["########", "#R+...T#", "########"]);
  const before = withGlitches(play(newGame(maze), "right", tiles(0.98)), {});
  const met = { ...before, glitches: before.glitches.map((glitch) => ({ ...glitch, ...at(2), progress: 0 })) };
  const after = step(met, null, TICK);
  assert.equal(after.lives, LIVES);
  assert.equal(after.score, before.score + CATCH_POINTS);
});

test("a glitch touching the robot after the battery has run out costs a life again", () => {
  const after = step(withGlitches({ ...CHARGED(), battery: 0 }, at(1)), null, TICK);
  assert.equal(after.lives, LIVES - 1);
});

test("a lost life ends the battery but not the level or the batteries already used", () => {
  const game: Game = { ...newGame(HALL), level: 3, battery: 1000, batteries: new Set() };
  const after = loseLife(game);
  assert.equal(after.battery, 0);
  assert.equal(after.level, 3);
  assert.equal(after.batteries.size, 0);
});

test("the next level is full again and keeps lives and score", () => {
  const cleared: Game =
    { ...newGame(HALL), phase: "level-cleared", bolts: new Set(), batteries: new Set(), lives: 2, score: 990, battery: 10 };
  const next = nextLevel(cleared);
  assert.equal(next.phase, "playing");
  assert.equal(next.level, 2);
  assert.equal(next.lives, 2);
  assert.equal(next.score, 990);
  assert.equal(next.battery, 0);
  assert.deepEqual([...next.bolts], [...HALL.bolts]);
  assert.deepEqual([...next.batteries], [...HALL.batteries]);
  assert.deepEqual(next.robot.tile, HALL.start);
});

test("only a cleared level leads to the next one", () => {
  const playing = newGame(HALL);
  assert.equal(nextLevel(playing), playing);
  const over: Game = { ...playing, phase: "game-over", lives: 0 };
  assert.equal(nextLevel(over), over);
});

test("each level is faster, up to a top speed", () => {
  assert.equal(pace(1), 1);
  let level = 1;
  while (pace(level + 1) > pace(level)) level++;
  assert.ok(level >= 4 && level <= 10, `top speed at level ${level}`);
  assert.equal(pace(1000), pace(level));
  const driven = (at: number): number => {
    const { robot } = step({ ...newGame(ROOM), level: at }, "right", 400);
    return robot.tile.col + robot.progress;
  };
  assert.ok(driven(2) > driven(1) && driven(level) > driven(2));
  const chased = (at: number): number => {
    const game = withGlitches({ ...newGame(HALL), level: at }, { tile: { col: 9, row: 1 }, heading: "left" });
    const { tile, progress } = step(game, null, 400).glitches[0]!;
    return 9 - tile.col + progress;
  };
  assert.ok(chased(2) > chased(1) && chased(level) > chased(2));
});

test("the robot is faster than a glitch, and a scared glitch is slower still", () => {
  const travelled = (battery: number): number => {
    const game = withGlitches({ ...newGame(HALL), battery }, { tile: { col: 9, row: 1 }, heading: "right" });
    let { glitches: [glitch] } = game;
    let steps = 0;
    let current = game;
    for (let ms = 0; ms < 1000; ms++) {
      current = step(current, null, 1);
      const next = current.glitches[0]!;
      steps += next.progress - glitch!.progress + (next.progress < glitch!.progress ? 1 : 0);
      glitch = next;
    }
    return steps;
  };
  assert.ok(travelled(0) < TILES_PER_SECOND);
  assert.ok(travelled(5000) < travelled(0));
});
