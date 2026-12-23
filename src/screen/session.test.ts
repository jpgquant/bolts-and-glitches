import assert from "node:assert/strict";
import { test } from "node:test";
import { LIVES } from "../rules/game.ts";
import { MAZE } from "../rules/maze.ts";
import { canPause, go, newSession, pause, steer, STOP_MS, tick, type Session } from "./session.ts";

const FRAME_MS = 20;
const started = (): Session => go(newSession(1), 1);
const run = (session: Session, ms: number): Session => {
  for (let left = ms; left > 0; left -= FRAME_MS) session = tick(session, FRAME_MS);
  return session;
};
const until = (session: Session, scene: Session["scene"]): Session => {
  for (let frame = 0; frame < 10_000 && session.scene !== scene; frame++) session = tick(session, FRAME_MS);
  assert.equal(session.scene, scene);
  return session;
};

test("nothing moves before the player starts, and a swipe on the start screen is forgotten", () => {
  const session = newSession(1);
  assert.equal(run(steer(session, "down"), 500), session);
  assert.equal(go(session, 1).asked, null);
});

test("a direction is kept until the next frame and then steers the robot", () => {
  const session = tick(steer(started(), "down"), FRAME_MS);
  assert.equal(session.asked, null);
  assert.equal(session.game.robot.heading, "down");
  assert.ok(session.game.robot.moving);
});

test("nothing changes while the game is paused, and it goes on where it was", () => {
  const playing = run(steer(started(), "down"), 200);
  const paused = pause(playing);
  assert.equal(run(paused, 5000), paused);
  assert.equal(steer(paused, "left"), paused);
  assert.deepEqual(go(paused, 2), playing);
});

test("a short stop can be paused too, and keeps the time it had left", () => {
  const stopped = run(until(started(), "caught"), 500);
  const paused = pause(stopped);
  assert.deepEqual(go(run(paused, 5000), 2), stopped);
});

test("the start and the end cannot be paused", () => {
  for (const session of [newSession(1), until(started(), "over")]) {
    assert.ok(!canPause(session));
    assert.equal(pause(session), session);
  }
});

test("a catch shows where it happened, then everyone starts again", () => {
  const caught = until(started(), "caught");
  assert.equal(caught.game.lives, LIVES - 1);
  assert.notDeepEqual(caught.shown.glitches, caught.game.glitches);
  assert.equal(run(caught, STOP_MS - FRAME_MS).scene, "caught");
  const after = run(caught, STOP_MS);
  assert.equal(after.scene, "playing");
  assert.equal(after.shown, after.game);
});

test("a swipe during a short stop counts when the game goes on", () => {
  const session = run(steer(until(started(), "caught"), "down"), STOP_MS + FRAME_MS);
  assert.equal(session.game.robot.heading, "down");
});

test("the last bolt shows a cleared level, then the next level starts", () => {
  const session = started();
  const nearly = { ...session.game, bolts: new Set([MAZE.index({ col: 9, row: 18 })]) };
  const cleared = until(steer({ ...session, game: nearly }, "down"), "cleared");
  assert.equal(cleared.game.level, 1);
  const next = run(cleared, STOP_MS);
  assert.equal(next.scene, "playing");
  assert.equal(next.game.level, 2);
  assert.equal(next.game.bolts.size, MAZE.bolts.length);
});

test("after the last life comes the end, and then a new game from zero", () => {
  const over = until(started(), "over");
  assert.equal(over.game.lives, 0);
  const again = go(over, 2);
  assert.equal(again.scene, "playing");
  assert.equal(again.game.lives, LIVES);
  assert.equal(again.game.score, 0);
});

test("a long gap between two frames does not make the game jump", () => {
  const session = steer(started(), "down");
  assert.deepEqual(tick(session, 60_000), tick(session, 100));
  assert.equal(tick(session, -5).game.robot.progress, 0);
});
