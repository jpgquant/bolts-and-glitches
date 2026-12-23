import assert from "node:assert/strict";
import { test } from "node:test";
import { DIRECTIONS, MAZE, neighbour, parseMaze, type Tile } from "./maze.ts";

const exits = (from: Tile): Tile[] =>
  DIRECTIONS.map((direction) => neighbour(from, direction)).filter((tile) => MAZE.isOpen(tile));
const openTiles = (): Tile[] => {
  const tiles: Tile[] = [];
  for (let row = 0; row < MAZE.rows; row++) {
    for (let col = 0; col < MAZE.cols; col++) if (MAZE.isOpen({ col, row })) tiles.push({ col, row });
  }
  return tiles;
};

test("every bolt can be reached from the robot's start", () => {
  const seen = new Set([MAZE.index(MAZE.start)]);
  const queue = [MAZE.start];
  for (let tile = queue.pop(); tile; tile = queue.pop()) {
    for (const next of exits(tile)) {
      if (!seen.has(MAZE.index(next))) {
        seen.add(MAZE.index(next));
        queue.push(next);
      }
    }
  }
  assert.ok(MAZE.bolts.length > 100);
  assert.deepEqual(MAZE.bolts.filter((bolt) => !seen.has(bolt)), []);
});

test("no tile outside the maze is open", () => {
  for (const tile of [{ col: -1, row: 1 }, { col: MAZE.cols, row: 1 }, { col: 1, row: -1 }, { col: 1, row: MAZE.rows }]) {
    assert.equal(MAZE.isOpen(tile), false);
  }
});

test("the outer edge is wall all the way round", () => {
  for (const { col, row } of openTiles()) {
    assert.ok(col > 0 && row > 0 && col < MAZE.cols - 1 && row < MAZE.rows - 1, `open edge at ${col},${row}`);
  }
});

test("the maze has no dead end where a glitch could trap the robot", () => {
  assert.deepEqual(openTiles().filter((tile) => exits(tile).length < 2), []);
});

test("corridors are one tile wide", () => {
  for (const { col, row } of openTiles()) {
    const block = [{ col: col + 1, row }, { col, row: row + 1 }, { col: col + 1, row: row + 1 }];
    assert.ok(!block.every(MAZE.isOpen), `open square at ${col},${row}`);
  }
});

test("a drawing that is not a maze is refused", () => {
  assert.throws(() => parseMaze(["###", "#R#", "##"]), /same width/);
  assert.throws(() => parseMaze(["####", "#Rx#", "####"]), /unknown sign/);
  assert.throws(() => parseMaze(["###", "#.#", "###"]), /one robot/);
  assert.throws(() => parseMaze(["####", "#RR#", "####"]), /one robot/);
  assert.throws(() => parseMaze(["###", "#R#", "###"]), /no bolts/);
});

test("the maze holds four different glitches, far from the robot and from each other, and four batteries", () => {
  assert.deepEqual(MAZE.glitches.map(({ kind }) => kind).sort(), ["blocker", "drifter", "guard", "tracker"]);
  assert.equal(new Set(MAZE.batteries).size, 4);
  const starts = MAZE.glitches.map(({ start }) => start);
  for (const start of starts) {
    assert.ok(MAZE.distance(start, MAZE.start) >= 10, `glitch at ${start.col},${start.row}`);
    for (const other of starts) if (other !== start) assert.ok(MAZE.distance(start, other) >= 10);
  }
});

test("the distance between two tiles is the number of steps through the corridors", () => {
  const maze = parseMaze(["#####", "#R..#", "#.#.#", "#.#.#", "###.#", "#.###", "#####"]);
  const at = (col: number, row: number): Tile => ({ col, row });
  assert.equal(maze.distance(at(1, 1), at(1, 1)), 0);
  assert.equal(maze.distance(at(1, 3), at(3, 3)), 6);
  assert.equal(maze.distance(at(3, 3), at(1, 3)), 6);
  assert.equal(maze.distance(at(1, 1), at(1, 5)), Infinity);
});
