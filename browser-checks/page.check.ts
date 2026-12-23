// Opens the built page in Chromium and in WebKit, the engine inside Safari, at desktop and iPhone size.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium, devices, webkit } from "playwright";
import { serve } from "./serve.ts";

let site: Awaited<ReturnType<typeof serve>>;
before(async () => { site = await serve(); });
after(() => site.close());

for (const [name, engine] of Object.entries({ chromium, webkit })) {
  for (const [size, device] of [["desktop", {}], ["iPhone", devices["iPhone 15"]]] as const) {
    test(`${name}, ${size}: the page starts without errors and talks to no other site`, async () => {
      const browser = await engine.launch();
      try {
        const page = await (await browser.newContext(device)).newPage();
        const errors: string[] = [];
        const elsewhere: string[] = [];
        page.on("pageerror", (error) => errors.push(String(error)));
        page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
        page.on("requestfailed", (request) => errors.push(`failed: ${request.url()}`));
        page.on("response", (response) => { if (response.status() >= 400) errors.push(`${response.status()}: ${response.url()}`); });
        page.on("request", (request) => { if (!request.url().startsWith(site.url)) elsewhere.push(request.url()); });
        await page.goto(site.url, { waitUntil: "networkidle" });
        assert.equal(await page.title(), "Bolts & Glitches");
        assert.equal(await page.locator("#status").textContent(), "The game is being built.");
        const width = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
        assert.ok(width[0]! <= width[1]!, `the page is wider than the screen: ${width}`);
        assert.deepEqual(errors, []);
        assert.deepEqual(elsewhere.filter((url) => !url.endsWith("/favicon.ico")), []);
      } finally {
        await browser.close();
      }
    });
  }
}
