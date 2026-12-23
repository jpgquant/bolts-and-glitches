// Product rule: the game never tracks players and never sends or loads anything elsewhere (AGENTS.md).
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const root = join(import.meta.dirname, "..");
const shipped = ["src", "web", "web-holding"]
  .flatMap((folder) => readdirSync(join(root, folder), { recursive: true, encoding: "utf8" })
    .map((name) => join(folder, name)))
  .filter((path) => /\.(ts|js|html|css|svg|json)$/.test(path) && !path.endsWith(".test.ts"));

// The SVG namespace is a name, not an address that gets loaded.
const OUTSIDE = /(?:https?:)?\/\/(?!www\.w3\.org\/2000\/svg)[a-z0-9-]+\.[a-z]{2,}/i;
const SENDS = /\b(?:fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|RTCPeerConnection)\b/;

test("shipped files name no outside address and use nothing that sends data", () => {
  assert.ok(shipped.includes(join("src", "main.ts")) && shipped.includes(join("web", "index.html")));
  for (const path of shipped) {
    const text = readFileSync(join(root, path), "utf8");
    assert.doesNotMatch(text, OUTSIDE, path);
    assert.doesNotMatch(text, SENDS, path);
  }
});

test("the page tells the browser to block every outside connection", () => {
  const html = readFileSync(join(root, "web", "index.html"), "utf8");
  const policy = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1] ?? "";
  const rules = policy.split(";").map((rule) => rule.trim());
  assert.ok(rules.includes("default-src 'none'"));
  assert.ok(rules.includes("connect-src 'none'"));
  for (const rule of rules) assert.match(rule, /^[a-z-]+ '(?:none|self)'$/);
});

test("the check itself catches an outside address and a sending call", () => {
  assert.match('<script src="https://stats.example.com/a.js">', OUTSIDE);
  assert.match('<img src="//cdn.example.com/a.png">', OUTSIDE);
  assert.match("navigator.sendBeacon(url)", SENDS);
});
