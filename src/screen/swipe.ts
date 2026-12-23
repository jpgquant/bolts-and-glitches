// Turns a moving finger into directions. The finger may stay down: every new stretch of movement steers again.
import type { Direction } from "../rules/maze.ts";

/** Short enough to feel direct, long enough to tell a swipe from a tap. */
export const SWIPE_PX = 20;

export type Point = { readonly x: number; readonly y: number };

/** The direction from one point to another, or null while the finger has not moved far enough. */
export function swipe(from: Point, to: Point): Direction | null {
  const [right, down] = [to.x - from.x, to.y - from.y];
  if (Math.max(Math.abs(right), Math.abs(down)) < SWIPE_PX) return null;
  if (Math.abs(right) > Math.abs(down)) return right > 0 ? "right" : "left";
  return down > 0 ? "down" : "up";
}
