// Listens to the arrow keys, to swipes anywhere on the page, and to the player leaving it.
import type { Direction } from "../rules/maze.ts";
import { swipe, type Point } from "./swipe.ts";

const ARROWS: Readonly<Record<string, Direction>> = {
  ArrowUp: "up", ArrowRight: "right", ArrowDown: "down", ArrowLeft: "left",
};

export type Orders = { steer: (direction: Direction) => void; togglePause: () => void; toggleMute: () => void; leave: () => void };

export function listen({ steer, togglePause, toggleMute, leave }: Orders): void {
  addEventListener("keydown", (event) => {
    // With one of these keys held, the browser has its own use for the arrows.
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const direction = ARROWS[event.key];
    if (direction) {
      event.preventDefault();
      steer(direction);
    } else if (!event.repeat && (event.key === "Escape" || event.key.toLowerCase() === "p")) {
      togglePause();
    } else if (!event.repeat && event.key.toLowerCase() === "m") {
      toggleMute();
    }
  });

  let finger: { id: number; from: Point } | null = null;
  const find = (touches: TouchList, id: number): Touch | undefined => [...touches].find((one) => one.identifier === id);
  // Not passive: Safari would otherwise scroll, zoom, or go back a page on a swipe from the edge.
  const active = { passive: false };
  addEventListener("touchstart", (event) => {
    if (event.target instanceof Element && event.target.closest("button")) return;
    event.preventDefault();
    const touch = event.changedTouches[0];
    if (touch) finger = { id: touch.identifier, from: { x: touch.clientX, y: touch.clientY } };
  }, active);
  addEventListener("touchmove", (event) => {
    event.preventDefault();
    const touch = finger && find(event.changedTouches, finger.id);
    if (!finger || !touch) return;
    const to = { x: touch.clientX, y: touch.clientY };
    const direction = swipe(finger.from, to);
    if (!direction) return;
    steer(direction);
    finger.from = to;
  }, active);
  for (const end of ["touchend", "touchcancel"] as const) {
    addEventListener(end, (event) => { if (finger && find(event.changedTouches, finger.id)) finger = null; });
  }

  document.addEventListener("visibilitychange", () => { if (document.hidden) leave(); });
  addEventListener("pagehide", leave);
  addEventListener("blur", leave);
}
