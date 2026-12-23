// What the player is looking at: the start, the game, a short stop after a catch or a cleared level, or the end.
// Like the rules, this reads no page and no clock, so the tests can walk through every screen.
import { newGame, nextLevel, step, type Game } from "../rules/game.ts";
import type { Direction } from "../rules/maze.ts";

/** How long the game stands still after a catch or a cleared level, so the player sees what happened. */
export const STOP_MS = 1500;
/** After a hiccup the game goes on where it was, instead of jumping ahead. */
const LONGEST_FRAME_MS = 100;

export type Session = {
  readonly scene: "start" | "playing" | "caught" | "cleared" | "over";
  readonly paused: boolean;
  readonly game: Game;
  /** The game to draw. After a catch it is the moment of the catch, while in `game` everyone is back at the start. */
  readonly shown: Game;
  /** Milliseconds a short stop still lasts. */
  readonly stop: number;
  /** The last direction asked for that the game has not taken yet. */
  readonly asked: Direction | null;
};

export function newSession(seed: number): Session {
  const game = newGame(undefined, seed);
  return { scene: "start", paused: false, game, shown: game, stop: 0, asked: null };
}

/** The one button of the panel: starts a game, goes on after a pause, or starts again after the last life. */
export function go(session: Session, seed: number): Session {
  if (session.paused) return { ...session, paused: false };
  if (session.scene === "start" || session.scene === "over") return { ...newSession(seed), scene: "playing" };
  return session;
}

export const canPause = ({ scene, paused }: Session): boolean => !paused && scene !== "start" && scene !== "over";

export const pause = (session: Session): Session => (canPause(session) ? { ...session, paused: true } : session);

export const steer = (session: Session, asked: Direction): Session =>
  (canPause(session) ? { ...session, asked } : session);

/** Moves everything on by the time since the last frame. */
export function tick(session: Session, ms: number): Session {
  if (!canPause(session)) return session;
  const time = Math.min(Math.max(ms, 0), LONGEST_FRAME_MS);
  if (session.scene !== "playing") {
    if (session.stop > time) return { ...session, stop: session.stop - time };
    const game = nextLevel(session.game);
    return { ...session, scene: game.phase === "game-over" ? "over" : "playing", game, shown: game, stop: 0 };
  }
  const before = session.game;
  const game = step(before, session.asked, time);
  const next = { ...session, game, shown: game, asked: null };
  if (game.phase === "level-cleared") return { ...next, scene: "cleared", stop: STOP_MS };
  if (game.lives < before.lives) return { ...next, scene: "caught", shown: before, stop: STOP_MS };
  return next;
}
