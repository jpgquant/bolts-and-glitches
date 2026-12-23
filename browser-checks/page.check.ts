// Plays the built page in Chromium and in WebKit, the engine inside Safari, at desktop and iPhone size.
// The page's clock is moved by hand, so every run plays the same. SCREENSHOTS=<folder> saves a picture of each screen.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium, devices, webkit, type Page } from "playwright";
import { serve } from "./serve.ts";

const PICTURES = process.env["SCREENSHOTS"];
const VIEWS = {
  desktop: { viewport: { width: 1280, height: 720 } },
  iPhone: devices["iPhone 15"],
  "iPhone on its side": devices["iPhone 15 landscape"],
};
type Way = "up" | "right" | "down" | "left";
type View = { page: Page; steer: (way: Way) => Promise<void>; picture: (name: string) => Promise<void> };

let site: Awaited<ReturnType<typeof serve>>;
before(async () => { site = await serve(); });
after(() => site.close());

const press = (page: Page) => (way: Way): Promise<void> =>
  page.keyboard.press(`Arrow${way[0]!.toUpperCase()}${way.slice(1)}`);

/** One finger that moves 60 pixels over the maze, as real touch events. Fails if the page would scroll along. */
const swipe = (page: Page) => async (way: Way): Promise<void> => {
  const stopped = await page.evaluate((way) => {
    const target = document.querySelector("#maze")!;
    const [right, down] = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] }[way] as [number, number];
    const send = (type: string, moved: number): boolean => {
      const at = { clientX: 180 + right * moved, clientY: 180 + down * moved };
      const event = new Event(type, { bubbles: true, cancelable: true });
      const touches = [{ identifier: 7, target, ...at }];
      Object.assign(event, { touches: type === "touchend" ? [] : touches, changedTouches: touches });
      return !target.dispatchEvent(event);
    };
    const held = [send("touchstart", 0), send("touchmove", 10), send("touchmove", 35), send("touchmove", 60)];
    send("touchend", 60);
    return held.every(Boolean);
  }, way);
  assert.ok(stopped, "the browser would scroll or go back on this swipe");
};

const words = (page: Page, id: string): Promise<string | null> => page.locator(id).textContent();

const drawing = (page: Page): Promise<string> =>
  page.evaluate(() => document.querySelector<HTMLCanvasElement>("#maze")!.toDataURL());

/** Lets the page run for this long on its own clock. */
const wait = (page: Page, ms: number): Promise<void> => page.clock.runFor(ms);

/** Opens the page, plays, and then checks that it had no errors, asked no other site and fits its window. */
async function open(
  engine: typeof chromium, name: string, size: keyof typeof VIEWS,
  play: (view: View) => Promise<void>, change?: (page: Page) => Promise<void>,
): Promise<void> {
  const browser = await engine.launch();
  try {
    const page = await (await browser.newContext(VIEWS[size])).newPage();
    const errors: string[] = [];
    const elsewhere: string[] = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    page.on("requestfailed", (request) => errors.push(`failed: ${request.url()}`));
    page.on("response", (response) => { if (response.status() >= 400) errors.push(`${response.status()}: ${response.url()}`); });
    page.on("request", (request) => { if (!request.url().startsWith(site.url)) elsewhere.push(request.url()); });
    await page.clock.install({ time: 0 });
    await page.addInitScript(() => { Math.random = () => 0.5; });
    await change?.(page);
    await page.goto(site.url, { waitUntil: "networkidle" });
    await page.clock.pauseAt(60_000);
    const picture = async (shot: string): Promise<void> => {
      if (!PICTURES) return;
      const known = errors.length;
      await page.screenshot({ path: `${PICTURES}/${name}-${size}-${shot}.png`.replaceAll(" ", "-") });
      // Playwright adds a style of its own to take a picture, which the page rightly refuses in WebKit.
      errors.push(...errors.splice(known).filter((error) => !error.startsWith("Refused to apply a stylesheet")));
    };
    await play({ page, steer: size === "desktop" ? press(page) : swipe(page), picture });
    assert.deepEqual(errors, []);
    assert.deepEqual(elsewhere.filter((url) => !url.endsWith("/favicon.ico")), []);
  } finally {
    await browser.close();
  }
}

async function fits(page: Page): Promise<void> {
  const outside = await page.evaluate(() => {
    const { scrollWidth, scrollHeight } = document.documentElement;
    const shown = [...document.querySelectorAll("header, #maze, #panel, #go, #pause")]
      .map((element) => ({ id: element.id || element.tagName, box: element.getBoundingClientRect() }))
      .filter(({ box }) => box.width > 0);
    const out = shown.filter(({ box }) =>
      box.left < 0 || box.top < 0 || box.right > innerWidth + 0.5 || box.bottom > innerHeight + 0.5);
    return [...out.map(({ id }) => id), ...(scrollWidth > innerWidth || scrollHeight > innerHeight ? ["page"] : [])];
  });
  assert.deepEqual(outside, [], "larger than the window");
}

for (const [name, engine] of Object.entries({ chromium, webkit })) {
  for (const size of ["desktop", "iPhone"] as const) {
    test(`${name}, ${size}: start, steer in every direction, pause and go on`, () =>
      open(engine, name, size, async ({ page, steer, picture }) => {
        assert.equal(await page.title(), "Bolts & Glitches");
        assert.equal(await words(page, "#title"), "Bolts & Glitches");
        await fits(page);
        await picture("1-start");
        await page.locator("#go").click();
        assert.ok(await page.locator("#panel").isHidden());

        // There is a wall above the start, so the robot stays where it is.
        await steer("up");
        await wait(page, 500);
        assert.equal(await words(page, "#score"), "0");
        // Each stretch has two bolts and ends at a wall, so only the right turn scores.
        for (const [way, score] of [["down", "20"], ["right", "40"], ["down", "60"]] as const) {
          await steer(way);
          await wait(page, 500);
          assert.equal(await words(page, "#score"), score, `after ${way}`);
        }

        await page.locator("#pause").click();
        assert.equal(await words(page, "#title"), "Paused");
        assert.ok(await page.locator("#pause").isDisabled());
        await picture("2-paused");
        const still = await drawing(page);
        await steer("left");
        await wait(page, 5000);
        assert.equal(await words(page, "#score"), "60");
        assert.ok((await drawing(page)) === still, "something moved during the pause");
        await page.locator("#go").click();

        await steer("left");
        await wait(page, 300);
        await picture("3-battery");
        // Three bolts on the way to the first opening, and two in the dead end above it.
        await steer("up");
        await wait(page, 1500);
        assert.equal(await words(page, "#score"), "110", "after up");
      }));

    test(`${name}, ${size}: the game pauses itself when the player leaves the page`, () =>
      open(engine, name, size, async ({ page }) => {
        const leave = {
          "another tab": () => page.evaluate(() => {
            Object.defineProperty(document, "hidden", { value: true, configurable: true });
            document.dispatchEvent(new Event("visibilitychange"));
            Reflect.deleteProperty(document, "hidden");
          }),
          "another window": () => page.evaluate(() => { dispatchEvent(new Event("blur")); }),
          "another page": () => page.evaluate(() => { dispatchEvent(new Event("pagehide")); }),
        };
        await leave["another tab"]();
        assert.equal(await words(page, "#go"), "Play", "the start screen has nothing to pause");
        for (const [where, go] of Object.entries(leave)) {
          await page.locator("#go").click();
          await wait(page, 100);
          assert.ok(await page.locator("#panel").isHidden());
          await go();
          assert.equal(await words(page, "#title"), "Paused", where);
        }
      }));

    test(`${name}, ${size}: three lost lives end the game with the score and a new game`, () =>
      open(engine, name, size, async ({ page, steer, picture }) => {
        await page.locator("#go").click();
        await steer("down");
        for (const [left, said] of [["2", "2 lives"], ["1", "1 life"], ["0", "No lives"]] as const) {
          for (let second = 0; second < 180 && (await words(page, "#lives")) !== left; second++) await wait(page, 1000);
          assert.equal(await words(page, "#status"), `Caught! ${said} left`);
          if (left === "2") await picture("4-caught");
          await wait(page, 1500);
        }
        const score = await words(page, "#score");
        assert.equal(await words(page, "#title"), "Game over");
        assert.equal(await words(page, "#text"), `You scored ${score} points and reached level 1.`);
        await fits(page);
        await picture("6-game-over");
        await page.locator("#go").click();
        assert.ok(await page.locator("#panel").isHidden());
        assert.deepEqual([await words(page, "#score"), await words(page, "#lives")], ["0", "3"]);
      }));

    test(`${name}, ${size}: the last bolt starts the next level`, () =>
      open(engine, name, size, async ({ page, steer, picture }) => {
        await page.locator("#go").click();
        await steer("down");
        await wait(page, 500);
        assert.equal(await words(page, "#status"), "Level 1 cleared");
        await picture("5-level-cleared");
        await wait(page, 1500);
        assert.deepEqual([await words(page, "#level"), await words(page, "#status")], ["2", ""]);
      }, async (page) => void await page.route("**/rules/game.js", async (route) => {
        // Only the two bolts below the start, so that the first level is short.
        const answer = await route.fetch();
        const body = (await answer.text())
          .replace("new Set(maze.bolts)", "new Set([18, 19].map((row) => maze.index({ col: 9, row })))");
        assert.ok(body.includes("[18, 19]"), "the first level could not be shortened");
        await route.fulfill({ response: answer, body });
      })));
  }

  test(`${name}, desktop: the keyboard alone starts, pauses and goes on`, () =>
    open(engine, name, "desktop", async ({ page }) => {
      await page.keyboard.press("Enter");
      assert.ok(await page.locator("#panel").isHidden());
      for (const key of ["p", "Escape"]) {
        await page.keyboard.press(key);
        assert.equal(await words(page, "#title"), "Paused");
        await page.keyboard.press(key === "p" ? "p" : "Space");
        assert.ok(await page.locator("#panel").isHidden());
      }
    }));

  test(`${name}: everything fits on an iPhone on its side`, () =>
    open(engine, name, "iPhone on its side", async ({ page, picture }) => {
      await fits(page);
      await picture("7-start");
      await page.locator("#go").click();
      await wait(page, 100);
      await fits(page);
    }));
}
