// Entry point of the page: ties the controls, the game and the drawing together. The rules are in rules/.
import { MAZE } from "./rules/maze.ts";
import { listen } from "./screen/controls.ts";
import { painter } from "./screen/draw.ts";
import { canPause, go, newSession, pause, steer, tick, type Session } from "./screen/session.ts";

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
  go: find("#go", HTMLButtonElement),
  pause: find("#pause", HTMLButtonElement),
};
const newSeed = (): number => Math.floor(Math.random() * 2 ** 32);
const paint = painter(page.canvas, MAZE, matchMedia("(prefers-reduced-motion: reduce)").matches);

let session = newSession(newSeed());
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

function show(next: Session): void {
  session = next;
  const { game } = session;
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
  write(page.go, shown.button);
  // So that Enter and the space bar press it.
  page.go.focus({ preventScroll: true });
}

listen({
  steer: (direction) => show(steer(session, direction)),
  togglePause: () => show(session.paused ? go(session, newSeed()) : pause(session)),
  leave: () => show(pause(session)),
});
page.go.addEventListener("click", () => show(go(session, newSeed())));
page.pause.addEventListener("click", () => show(pause(session)));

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
  show(tick(session, passed));
  // The window can move to a screen with other pixels without changing its size.
  if (density !== devicePixelRatio) fit();
  else paint.draw(session.shown, time);
  requestAnimationFrame(frame);
}

show(session);
new ResizeObserver(fit).observe(page.stage);
requestAnimationFrame(frame);
