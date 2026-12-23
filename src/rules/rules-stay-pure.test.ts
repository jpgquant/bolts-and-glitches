// Product rule: the game rules never read the page, a clock or random numbers directly (AGENTS.md).
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const files = readdirSync(import.meta.dirname).filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts"));
const OUTSIDE = /\b(?:document|window|globalThis|self|navigator|localStorage|Date|performance|crypto|process|Math\.random|setTimeout|setInterval|requestAnimationFrame)\b/;
const IMPORTS = /\bfrom\s+"([^"]+)"|\bimport\s*\(?\s*"([^"]+)"/g;

test("rule files read no page, clock or random numbers", () => {
  assert.ok(files.includes("game.ts") && files.includes("maze.ts"));
  for (const name of files) assert.doesNotMatch(readFileSync(join(import.meta.dirname, name), "utf8"), OUTSIDE, name);
});

test("rule files import only other rule files", () => {
  for (const name of files) {
    for (const [, from, direct] of readFileSync(join(import.meta.dirname, name), "utf8").matchAll(IMPORTS)) {
      assert.match(from ?? direct ?? "", /^\.\/[a-z-]+\.ts$/, name);
    }
  }
});

test("the check itself catches a clock, the page and random numbers", () => {
  for (const line of ["Date.now()", "document.body", "Math.random()", "performance.now()"]) assert.match(line, OUTSIDE);
});
