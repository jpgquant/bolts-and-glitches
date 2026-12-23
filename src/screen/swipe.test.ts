import assert from "node:assert/strict";
import { test } from "node:test";
import { swipe, SWIPE_PX } from "./swipe.ts";

const from = { x: 100, y: 100 };
const by = (right: number, down: number) => swipe(from, { x: 100 + right, y: 100 + down });

test("a swipe steers the way the finger mostly moves", () => {
  assert.equal(by(40, 15), "right");
  assert.equal(by(-40, -15), "left");
  assert.equal(by(15, 40), "down");
  assert.equal(by(-15, -40), "up");
});

test("a tap or a trembling finger steers nowhere", () => {
  assert.equal(by(0, 0), null);
  assert.equal(by(SWIPE_PX - 1, 1 - SWIPE_PX), null);
  assert.equal(by(SWIPE_PX, 0), "right");
});
