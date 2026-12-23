import assert from "node:assert/strict";
import { test } from "node:test";
import { newSpeedometer, type Speedometer } from "./speed.ts";

/** Runs frames of one length for this long and returns the last answer. */
const run = (speed: Speedometer, frameMs: number, ms: number): number | null => {
  let rate: number | null = null;
  for (let frame = 0; frame < Math.round(ms / frameMs); frame++) rate = speed.frame(frameMs);
  return rate;
};

test("there is no number until ten seconds have been played", () => {
  const speed = newSpeedometer();
  assert.equal(run(speed, 20, 9_980), null);
  assert.equal(speed.frame(20), 50);
});

test("it shows the usual screen speeds", () => {
  for (const hertz of [30, 60, 120]) assert.equal(run(newSpeedometer(), 1000 / hertz, 11_000), hertz);
});

test("just under the target is not rounded up to it", () => {
  assert.equal(run(newSpeedometer(), 1000 / 49.9, 11_000), 49);
});

test("only the last ten seconds count", () => {
  const speed = newSpeedometer();
  run(speed, 40, 20_000);
  assert.equal(run(speed, 20, 10_000), 50);
});

test("one long hiccup lowers the number", () => {
  const speed = newSpeedometer();
  run(speed, 20, 10_000);
  speed.frame(1000);
  // Nine seconds at 50 frames, and one second with a single frame.
  assert.equal(speed.frame(1000), 40);
});
