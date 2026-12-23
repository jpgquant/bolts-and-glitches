import assert from "node:assert/strict";
import { test } from "node:test";
import { newStore, readBest, saveBest } from "./store.ts";

const shelf = () => {
  const kept = new Map<string, string>();
  return {
    getItem: (key: string): string | null => kept.get(key) ?? null,
    setItem: (key: string, text: string): void => void kept.set(key, text),
  };
};
const refuse = (): never => { throw new Error("refused"); };

test("the best score is kept, and a lower one never replaces it", () => {
  const device = shelf();
  assert.equal(readBest(newStore(() => device, "/")), 0);
  assert.equal(saveBest(newStore(() => device, "/"), 120), 120);
  // Another tab that opened before the 120 was saved.
  assert.equal(saveBest(newStore(() => device, "/"), 50), 120);
  assert.equal(readBest(newStore(() => device, "/")), 120);
});

test("the test version and the real one keep their own best score", () => {
  const device = shelf();
  saveBest(newStore(() => device, "/test/"), 900);
  assert.equal(readBest(newStore(() => device, "/")), 0);
});

test("anything saved that is not a score counts as none", () => {
  for (const text of ["", "lots", "-5", "1.5", "NaN", "Infinity", "1e9", "9".repeat(400)]) {
    assert.equal(readBest({ read: () => text, write: () => {} }), 0, text);
  }
});

test("a browser that refuses to open, read or write its storage stops nothing", () => {
  for (const open of [refuse, () => ({ getItem: refuse, setItem: refuse }), () => ({ ...shelf(), setItem: refuse })]) {
    const store = newStore(open, "/");
    assert.equal(readBest(store), 0);
    assert.equal(saveBest(store, 70), 70);
    assert.equal(store.read("muted"), null);
  }
});
