import assert from "node:assert/strict";
import { test } from "node:test";
import { atStart, chooseHeading, moveGlitch, type Glitch } from "./glitches.ts";
import { neighbour, parseMaze, type Direction, type GlitchKind, type Maze, type Mover, type Tile } from "./maze.ts";

// A ring with one bar across the middle: junctions at (4,1) and (4,5).
const RING = parseMaze([
  "#########",
  "#.......#",
  "#.##.##.#",
  "#.##.##.#",
  "#.##.##.#",
  "#...R...#",
  "#########",
]);
const glitch = (kind: GlitchKind, tile: Tile, heading: Direction, start: Tile = tile): Glitch =>
  ({ ...atStart({ kind, start }, 0, 1), tile, heading });
const robotAt = (tile: Tile, heading: Direction = "left"): Mover => ({ tile, heading, progress: 0 });
/** Walks a glitch tile by tile while the robot stands still, and returns the tiles it entered. */
function walk(from: Glitch, robot: Mover, maze: Maze, steps: number, scared = false): Tile[] {
  const tiles: Tile[] = [];
  for (let current = from; tiles.length < steps; tiles.push(current.tile)) {
    current = moveGlitch(current, robot, maze, 1, scared);
  }
  return tiles;
}

test("the tracker takes the shortest way to the robot", () => {
  const tracker = glitch("tracker", { col: 4, row: 1 }, "right");
  assert.equal(chooseHeading(tracker, robotAt({ col: 4, row: 4 }), RING, false).heading, "down");
  assert.equal(chooseHeading(tracker, robotAt({ col: 7, row: 2 }), RING, false).heading, "right");
});

test("the blocker cuts the robot off at the end of its corridor while the tracker follows behind", () => {
  const maze = parseMaze([
    "#########",
    "#.R.....#",
    "#.#####.#",
    "#.......#",
    "###.#####",
    "#########",
  ]);
  const robot = robotAt({ col: 2, row: 1 }, "right");
  const at = { col: 3, row: 3 };
  assert.equal(chooseHeading(glitch("tracker", at, "up"), robot, maze, false).heading, "left");
  assert.equal(chooseHeading(glitch("blocker", at, "up"), robot, maze, false).heading, "right");
});

test("the blocker goes for the robot itself once it holds the junction", () => {
  const blocker = glitch("blocker", { col: 4, row: 5 }, "down");
  assert.equal(chooseHeading(blocker, robotAt({ col: 2, row: 5 }, "right"), RING, false).heading, "left");
});

test("the guard chases a robot that comes close and otherwise returns to its own place", () => {
  const maze = parseMaze([
    "####################",
    "#..................#",
    "#.##.#############.#",
    "#R.................#",
    "####################",
  ]);
  const home = { col: 1, row: 1 };
  const guard = glitch("guard", { col: 4, row: 1 }, "up", home);
  assert.equal(chooseHeading(guard, robotAt({ col: 11, row: 1 }), maze, false).heading, "right");
  assert.equal(chooseHeading(guard, robotAt({ col: 18, row: 2 }), maze, false).heading, "left");
  const seen = walk(guard, robotAt({ col: 18, row: 2 }), maze, 40);
  assert.ok(seen.filter((tile) => tile.col === home.col && tile.row === home.row).length > 1, "it stays around its place");
});

test("the drifter wanders by chance, the same way for the same seed, until it sees the robot", () => {
  const hidden = robotAt({ col: 1, row: 3 });
  const chosen = new Set<Direction>();
  for (let seed = 1; seed <= 40; seed++) {
    const drifter = { ...atStart({ kind: "drifter", start: { col: 4, row: 1 } }, 0, seed), heading: "right" as const };
    const choice = chooseHeading(drifter, hidden, RING, false);
    assert.deepEqual(chooseHeading(drifter, hidden, RING, false), choice);
    chosen.add(choice.heading);
    const seen = robotAt({ col: 4, row: 4 });
    assert.equal(chooseHeading(drifter, seen, RING, false).heading, "down", `seed ${seed}`);
  }
  assert.deepEqual([...chosen].sort(), ["down", "right"]);
});

test("a glitch turns back only at a dead end", () => {
  const corridor = parseMaze(["######", "#R...#", "######"]);
  const going = glitch("tracker", { col: 3, row: 1 }, "right");
  assert.deepEqual(walk(going, robotAt({ col: 1, row: 1 }), corridor, 3).map(({ col }) => col), [4, 3, 2]);
});

test("a scared glitch takes the way that leads furthest from the robot", () => {
  const robot = robotAt({ col: 4, row: 4 });
  for (const kind of ["tracker", "blocker", "guard", "drifter"] as const) {
    const { heading } = chooseHeading(glitch(kind, { col: 4, row: 1 }, "right"), robot, RING, true);
    assert.equal(heading, "right", kind);
  }
});

test("a glitch walks from tile to tile and never enters a wall", () => {
  let current = glitch("drifter", { col: 1, row: 1 }, "left");
  for (let step = 0; step < 2000; step++) {
    current = moveGlitch(current, robotAt({ col: 7, row: 5 }), RING, 0.15, step % 200 > 150);
    assert.ok(RING.isOpen(current.tile) && current.progress >= 0 && current.progress < 1);
    if (current.progress > 0) assert.ok(RING.isOpen(neighbour(current.tile, current.heading)));
  }
});
