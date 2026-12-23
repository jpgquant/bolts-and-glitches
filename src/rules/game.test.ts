import assert from "node:assert/strict";
import { test } from "node:test";
import { BOLT_POINTS, LIVES, loseLife, newGame, step, TILES_PER_SECOND, type Game } from "./game.ts";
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
    let game = newGame();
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
