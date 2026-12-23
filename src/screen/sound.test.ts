import assert from "node:assert/strict";
import { test } from "node:test";
import { BOLT_POINTS, CATCH_POINTS, type Game } from "../rules/game.ts";
import { go, newSession, pause, type Session } from "./session.ts";
import { soundOf } from "./sound.ts";

const before = go(newSession(1), 1);
const after = (game: Partial<Game>, scene: Session["scene"] = "playing"): Session =>
  ({ ...before, scene, game: { ...before.game, ...game } });
const less = (tiles: ReadonlySet<number>, count: number): ReadonlySet<number> => new Set([...tiles].slice(count));
const { bolts, batteries } = before.game;

test("each thing that happens has its sound", () => {
  assert.equal(soundOf(before, after({ bolts: less(bolts, 1), score: BOLT_POINTS })), "bolt");
  assert.equal(soundOf(before, after({ bolts: less(bolts, 2), score: 2 * BOLT_POINTS })), "bolt");
  assert.equal(soundOf(before, after({ batteries: less(batteries, 1) })), "battery");
  assert.equal(soundOf(before, after({ score: CATCH_POINTS })), "zap");
  assert.equal(soundOf(before, after({ lives: 2 }, "caught")), "caught");
  assert.equal(soundOf(before, after({ bolts: new Set(), score: BOLT_POINTS }, "cleared")), "cleared");
  assert.equal(soundOf(after({ lives: 0 }, "caught"), after({ lives: 0 }, "over")), "over");
});

test("the bigger of two things in one moment is heard", () => {
  const all = { bolts: less(bolts, 1), batteries: less(batteries, 1), score: BOLT_POINTS };
  assert.equal(soundOf(before, after(all)), "battery");
  assert.equal(soundOf(before, after({ ...all, score: BOLT_POINTS + CATCH_POINTS })), "zap");
});

test("a moment in which nothing happens, a pause, a new level and a new game are silent", () => {
  assert.equal(soundOf(before, before), null);
  assert.equal(soundOf(before, pause(before)), null);
  assert.equal(soundOf(pause(before), before), null);
  assert.equal(soundOf(after({ bolts: new Set() }, "cleared"), before), null);
  assert.equal(soundOf(after({ bolts: less(bolts, 9), score: 500, lives: 0 }, "over"), before), null);
  assert.equal(soundOf(newSession(1), before), null);
});
