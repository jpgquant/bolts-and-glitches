// Entry point of the page: ties the controls, the game and the drawing together. The rules are in rules/.
import { MAZE } from "./rules/maze.ts";
import { listen } from "./screen/controls.ts";
import { painter } from "./screen/draw.ts";
import { canPause, go, newSession, pause, steer, tick, type Session } from "./screen/session.ts";
import { newSpeaker, soundOf } from "./screen/sound.ts";
import { newSpeedometer } from "./screen/speed.ts";
import { newStore, readBest, saveBest } from "./screen/store.ts";

function find<T extends Element>(selector: string, kind: new () => T): T {
  const found = document.querySelector(selector);
  if (!(found instanceof kind)) throw new Error(`the page has no ${selector}`);
  return found;
}

const page = {
  stage: find("#stage", HTMLElement),
  canvas: find("#maze", HTMLCanvasElement),
  score: find("#score", HTMLElement),
  level: find("#level", HTMLElement),
  lives: find("#lives", HTMLElement),
  status: find("#status", HTMLElement),
  panel: find("#panel", HTMLElement),
  title: find("#title", HTMLElement),
  text: find("#text", HTMLElement),
  best: find("#best", HTMLElement),
  go: find("#go", HTMLButtonElement),
  pause: find("#pause", HTMLButtonElement),
  mute: find("#mute", HTMLButtonElement),
  speed: find("#speed", HTMLElement),
};
const newSeed = (): number => Math.floor(Math.random() * 2 ** 32);
const paint = painter(page.canvas, MAZE, matchMedia("(prefers-reduced-motion: reduce)").matches);

const place = new URL(".", location.href).pathname;
const store = newStore(() => localStorage, place);
/** Only the test version shows how fast it draws; the released game does not. */
const speedometer = place.endsWith("/test/") ? newSpeedometer() : null;
let muted = store.read("muted") === "yes";
const speaker = newSpeaker(muted);

let session = newSession(newSeed());
let best = readBest(store);
/** Whether this game holds the best score. */
let record = false;
let label = "";
/** Milliseconds the page has run, without the pauses. */
let time = 0;

/** The words around the maze, changed only when they differ, so a normal frame leaves the page alone. */
function write(element: HTMLElement, text: string): void {
  if (element.textContent !== text) element.textContent = text;
}

function message({ scene, paused, game }: Session): string {
  if (paused) return "";
  if (scene === "cleared") return `Level ${game.level} cleared`;
  if (scene !== "caught") return "";
  if (game.lives === 0) return "Caught! No lives left";
  return `Caught! ${game.lives} ${game.lives === 1 ? "life" : "lives"} left`;
}

function panel({ scene, paused, game }: Session): { title: string; text: string; button: string } | null {
  if (paused) return { title: "Paused", text: "Swipe, or use the arrow keys, to steer.", button: "Go on" };
  if (scene === "start") {
    return {
      title: "Bolts & Glitches",
      text: "Collect every bolt and stay away from the glitches. A battery lets you turn them off for a few seconds. "
        + "Swipe, or use the arrow keys, to steer.",
      button: "Play",
    };
  }
  if (scene !== "over") return null;
  return { title: "Game over", text: `You scored ${game.score} points and reached level ${game.level}.`, button: "New game" };
}

function bestLine({ scene, paused }: Session): string {
  if (paused || best === 0) return "";
  return scene === "over" && record ? "New best score!" : `Best score: ${best}`;
}

function show(next: Session): void {
  const sound = soundOf(session, next);
  if (sound) speaker.play(sound);
  session = next;
  const { game } = session;
  if (game.score === 0) record = false;
  // Saved at once, so that a page closed in the middle of a game keeps it too.
  if (game.score > best) {
    best = saveBest(store, game.score);
    record = best === game.score;
  }
  write(page.score, String(game.score));
  write(page.level, String(game.level));
  write(page.lives, String(game.lives));
  write(page.status, message(session));
  page.pause.disabled = !canPause(session);
  const shown = panel(session);
  const button = shown?.button ?? "";
  if (button === label) return;
  label = button;
  page.panel.hidden = !shown;
  if (!shown) return;
  write(page.title, shown.title);
  write(page.text, shown.text);
  write(page.best, bestLine(session));
  write(page.go, shown.button);
  // So that Enter and the space bar press it.
  page.go.focus({ preventScroll: true });
}

function goOn(): void {
  speaker.wake();
  show(go(session, newSeed()));
}

function showMute(): void {
  page.mute.setAttribute("aria-pressed", String(muted));
}

function toggleMute(): void {
  muted = !muted;
  speaker.mute(muted);
  store.write("muted", muted ? "yes" : "no");
  showMute();
}

listen({
  steer: (direction) => show(steer(session, direction)),
  togglePause: () => (session.paused ? goOn() : show(pause(session))),
  toggleMute,
  leave: () => show(pause(session)),
});
page.go.addEventListener("click", goOn);
page.pause.addEventListener("click", () => show(pause(session)));
page.mute.addEventListener("click", toggleMute);

function showSpeed(rate: number | null): void {
  write(page.speed, rate === null ? "Measuring speed" : `${rate} frames a second`);
}

let density = 0;
function fit(): void {
  density = devicePixelRatio;
  paint.fit(page.stage.clientWidth, page.stage.clientHeight, density);
  paint.draw(session.shown, time);
}

let last: number | null = null;
function frame(now: number): void {
  const passed = last === null ? 0 : now - last;
  last = now;
  if (!session.paused) time += passed;
  if (speedometer && canPause(session)) showSpeed(speedometer.frame(passed));
  show(tick(session, passed));
  // The window can move to a screen with other pixels without changing its size.
  if (density !== devicePixelRatio) fit();
  else paint.draw(session.shown, time);
  requestAnimationFrame(frame);
}

showMute();
if (speedometer) {
  showSpeed(null);
  page.speed.hidden = false;
}
show(session);
new ResizeObserver(fit).observe(page.stage);
requestAnimationFrame(frame);
