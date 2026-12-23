// How many frames a second the game draws, for the test version (S1.5). The number is shown and never saved or sent.
// It reads no clock: the page passes in the time each frame took, and only while the game is being played.

/** Ten seconds, as in skills/browser-game-testing.md, in parts of one second so the number changes calmly. */
const PART_MS = 1000;
const PARTS = 10;

export type Speedometer = {
  /** Counts one frame and returns the frames a second over the last ten seconds, or null until those have passed. */
  frame: (ms: number) => number | null;
};

export function newSpeedometer(): Speedometer {
  const parts: { frames: number; ms: number }[] = [];
  let part = { frames: 0, ms: 0 };
  let rate: number | null = null;
  return {
    frame(ms) {
      part.frames++;
      part.ms += ms;
      if (part.ms < PART_MS) return rate;
      parts.push(part);
      part = { frames: 0, ms: 0 };
      if (parts.length > PARTS) parts.shift();
      if (parts.length < PARTS) return rate;
      const sum = (key: "frames" | "ms"): number => parts.reduce((total, each) => total + each[key], 0);
      // Rounded down, so that 49.9 does not pass for the 50 of the target.
      rate = Math.floor((sum("frames") * 1000) / sum("ms") + 1e-6);
      return rate;
    },
  };
}
