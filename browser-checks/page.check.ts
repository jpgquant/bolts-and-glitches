// Plays the built page in Chromium and in WebKit, the engine inside Safari, at desktop and iPhone size.
// The page's clock is moved by hand, so every run plays the same. SCREENSHOTS=<folder> saves a picture of each screen.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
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
let release: typeof site;
before(async () => { [site, release] = [await serve(), await serve("/")]; });
after(() => { site.close(); release.close(); });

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

/** How much of a tile, from 0 to 1, has this colour on the screen. */
const share = (page: Page, colour: string, [col, row]: readonly [number, number]): Promise<number> =>
  page.evaluate(([colour, col, row]) => {
    const canvas = document.querySelector<HTMLCanvasElement>("#maze")!;
    const size = canvas.width / 17;
    const { data } = canvas.getContext("2d")!.getImageData(col * size, row * size, size, size);
    const wanted = [1, 3, 5].map((at) => parseInt(colour.slice(at, at + 2), 16));
    let same = 0;
    for (let at = 0; at < data.length; at += 4) if (wanted.every((part, i) => Math.abs(part - data[at + i]!) < 8)) same++;
    return same / (size * size);
  }, [colour, col, row] as const);

/** Lets the page run for this long on its own clock. */
const wait = (page: Page, ms: number): Promise<void> => page.clock.runFor(ms);

/** Opens the page, plays, and then checks that it had no errors, asked no other site and fits its window. */
async function open(
  engine: typeof chromium, name: string, size: keyof typeof VIEWS,
  play: (view: View) => Promise<void>, change?: (page: Page) => Promise<unknown>,
  { url } = site,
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
    page.on("request", (request) => { if (!request.url().startsWith(url)) elsewhere.push(request.url()); });
    await page.clock.install({ time: 0 });
    await page.addInitScript(() => { Math.random = () => 0.5; });
    await change?.(page);
    await page.goto(url, { waitUntil: "networkidle" });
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

/** Lets the glitches end the game. */
async function gameOver(page: Page): Promise<void> {
  // Between two games the hidden panel still holds the words of the last one.
  const panel = page.locator("#panel");
  for (let second = 0; second < 540 && (await panel.isHidden()); second++) await wait(page, 1000);
  assert.equal(await words(page, "#title"), "Game over");
}

/** One life instead of three, so a game that only has to end ends sooner. */
const oneLife = (page: Page): Promise<unknown> => page.route("**/rules/game.js", async (route) => {
  const answer = await route.fetch();
  const body = (await answer.text()).replace("LIVES = 3", "LIVES = 1");
  assert.ok(body.includes("LIVES = 1"), "the lives could not be changed");
  await route.fulfill({ response: answer, body });
});

type Heard = { speakers: AudioContext[]; tones: number };

/** Counts the tones the page starts; they still go through the browser's own sound code. */
const listenIn = (page: Page): Promise<unknown> => page.addInitScript(() => {
  const heard: Heard = { speakers: [], tones: 0 };
  Object.assign(window, { heard });
  window.AudioContext = class extends AudioContext {
    constructor() { super(); heard.speakers.push(this); }
  };
  const start = OscillatorNode.prototype.start;
  OscillatorNode.prototype.start = function (when) { heard.tones++; start.call(this, when); };
});

const tones = (page: Page): Promise<number> =>
  page.evaluate(() => (window as unknown as { heard: Heard }).heard.tones);

/** The browser wakes its sound in real time, not on the page's clock. */
async function speakerRuns(page: Page): Promise<void> {
  const state = (): Promise<string | undefined> =>
    page.evaluate(() => (window as unknown as { heard: Heard }).heard.speakers.at(-1)?.state);
  for (let tries = 0; tries < 100 && (await state()) !== "running"; tries++) await sleep(50);
  assert.equal(await state(), "running", "the browser gives no sound");
}

async function fits(page: Page): Promise<void> {
  const outside = await page.evaluate(() => {
    const { scrollWidth, scrollHeight } = document.documentElement;
    const shown = [...document.querySelectorAll("header, #maze, #panel, #go, #mute, #pause, #speed")]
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

    test(`${name}, ${size}: the maze, the robot, the bolts, a battery and the glitches are really drawn`, () =>
      open(engine, name, size, async ({ page, steer }) => {
        const [wall, floor, robot, bolt, battery] = ["#34414f", "#12161c", "#4fd8eb", "#d9b25f", "#58d68d"] as const;
        const [start, below, end] = [[9, 17], [9, 18], [9, 19]] as const;
        const seen = async (what: string, colour: string, tile: readonly [number, number], least: number): Promise<void> =>
          assert.ok(await share(page, colour, tile) > least, `no ${what} at ${tile}`);
        await page.locator("#go").click();
        await wait(page, 100);
        await seen("wall", wall, [9, 16], 0.3);
        await seen("robot", robot, start, 0.15);
        await seen("bolt", bolt, below, 0.03);
        await seen("bolt", bolt, end, 0.03);
        await seen("battery", battery, [13, 11], 0.02);
        // Still switched off: the tracker, blocker, guard and drifter are grey outlines where they start.
        for (const tile of [[1, 1], [15, 1], [1, 21], [15, 17]] as const) await seen("glitch", "#66727f", tile, 0.03);

        await steer("down");
        await wait(page, 500);
        await seen("robot", robot, end, 0.15);
        for (const tile of [start, below]) {
          assert.equal(await share(page, robot, tile), 0, `the robot is still at ${tile}`);
          await seen("bare floor", floor, tile, 0.95);
        }
        // The tracker is the first to switch on, a second after the start, and leaves its place in its own colour.
        await wait(page, 800);
        assert.equal(await share(page, "#66727f", [1, 1]), 0, "the tracker is still switched off");
        const corridor = [[1, 1], [2, 1], [3, 1], [1, 2], [1, 3]] as const;
        const red = await Promise.all(corridor.map((tile) => share(page, "#ff5a52", tile)));
        assert.ok(Math.max(...red) > 0.05, "no tracker near its start");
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

  for (const size of ["desktop", "iPhone"] as const) {
    test(`${name}, ${size}: the best score is still there after a reload`, () =>
      open(engine, name, size, async ({ page, steer, picture }) => {
        assert.equal(await words(page, "#best"), "", "nothing to show before the first game");
        await page.locator("#go").click();
        await steer("down");
        await wait(page, 500);
        // Left in the middle of the game.
        await page.reload({ waitUntil: "networkidle" });
        assert.equal(await words(page, "#best"), "Best score: 20");
        await fits(page);
        await picture("8-best-score");
        await page.locator("#go").click();
        await steer("up");
        await gameOver(page);
        assert.equal(await words(page, "#score"), "0");
        assert.equal(await words(page, "#best"), "Best score: 20", "a worse game changes nothing");
        await page.locator("#go").click();
        await steer("down");
        await wait(page, 500);
        await steer("right");
        await gameOver(page);
        assert.ok(Number(await words(page, "#score")) > 20);
        assert.equal(await words(page, "#best"), "New best score!");
      }, oneLife));

    test(`${name}, ${size}: mute silences the game and stays as set`, () =>
      open(engine, name, size, async ({ page, steer, picture }) => {
        const mute = page.locator("#mute");
        const pressed = (): Promise<string | null> => mute.getAttribute("aria-pressed");
        const down = async (): Promise<void> => {
          await steer("down");
          await wait(page, 500);
          assert.equal(await words(page, "#score"), "20");
        };
        assert.equal(await pressed(), "false");
        await page.locator("#go").click();
        await speakerRuns(page);
        await down();
        const heard = await tones(page);
        assert.ok(heard > 0, "two bolts made no sound");
        await mute.click();
        assert.equal(await pressed(), "true");
        await steer("right");
        await wait(page, 500);
        assert.equal(await words(page, "#score"), "40");
        assert.equal(await tones(page), heard, "a sound while muted");
        await picture("9-muted");

        await page.reload({ waitUntil: "networkidle" });
        assert.equal(await pressed(), "true", "mute was forgotten");
        await page.locator("#go").click();
        await down();
        assert.equal(await tones(page), 0, "a sound while muted, after a reload");
        await page.keyboard.press("m");
        assert.equal(await pressed(), "false");
        await speakerRuns(page);
        await steer("right");
        await wait(page, 500);
        assert.ok(await tones(page) > 0, "no sound after mute was turned off");
        await page.reload({ waitUntil: "networkidle" });
        assert.equal(await pressed(), "false");
      }, listenIn));
  }

  for (const size of ["desktop", "iPhone", "iPhone on its side"] as const) {
    test(`${name}, ${size}: the test version shows its speed after ten seconds of play, beside the maze`, () =>
      open(engine, name, size, async ({ page, picture }) => {
        const speed = (): Promise<string | null> => words(page, "#speed");
        await wait(page, 15_000);
        assert.equal(await speed(), "Measuring speed", "the start screen is not play");
        await page.locator("#go").click();
        await wait(page, 6000);
        await page.locator("#pause").click();
        await wait(page, 15_000);
        assert.equal(await speed(), "Measuring speed", "a pause is not play");
        await page.locator("#go").click();
        await wait(page, 5000);
        // The page's clock, moved by hand, gives a frame every 16 milliseconds.
        assert.equal(await speed(), "62 frames a second");
        await fits(page);
        const [maze, box] = [await page.locator("#maze").boundingBox(), await page.locator("#speed").boundingBox()];
        assert.ok(maze && box && (box.y >= maze.y + maze.height || box.x + box.width <= maze.x), "it covers the maze");
        await picture("11-speed");
      }));
  }

  test(`${name}: the release shows no speed`, () =>
    open(engine, name, "iPhone", async ({ page }) => {
      await page.locator("#go").click();
      await wait(page, 11_000);
      assert.ok(await page.locator("#speed").isHidden());
    }, undefined, release));

  for (const [what, refuse] of Object.entries({
    "will not hand over its storage": () => {
      Object.defineProperty(window, "localStorage", { get() { throw new DOMException("refused", "SecurityError"); } });
    },
    "will not save": () => {
      Storage.prototype.setItem = () => { throw new DOMException("full", "QuotaExceededError"); };
    },
    "has no sound": () => { Reflect.deleteProperty(window, "AudioContext"); },
  })) {
    test(`${name}: the game runs in a browser that ${what}`, () =>
      open(engine, name, "iPhone", async ({ page, steer }) => {
        await page.locator("#mute").click();
        await page.locator("#mute").click();
        await page.locator("#go").click();
        await steer("down");
        await gameOver(page);
        assert.equal(await words(page, "#best"), "New best score!");
        const best = await words(page, "#score");
        await page.locator("#go").click();
        await steer("up");
        await gameOver(page);
        assert.equal(await words(page, "#best"), `Best score: ${best}`, "it is kept until the page closes");
      }, async (page) => { await page.addInitScript(refuse); await oneLife(page); }));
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
    open(engine, name, "iPhone on its side", async ({ page, steer, picture }) => {
      await fits(page);
      await picture("7-start");
      await page.locator("#go").click();
      await steer("down");
      await wait(page, 500);
      await fits(page);
      // The panel is at its tallest with a best score in it.
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await words(page, "#best"), "Best score: 20");
      await fits(page);
      const [header, panel] = [await page.locator("header").boundingBox(), await page.locator("#panel").boundingBox()];
      assert.ok(header && panel && panel.y >= header.y + header.height, "the panel covers the buttons");
      await picture("10-best-score");
    }));
}
