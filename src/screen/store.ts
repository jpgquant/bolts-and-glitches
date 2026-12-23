// What the game keeps on the player's own device: the best score and the mute button. Nothing leaves the device.
// A browser may refuse to save, as in private browsing; the game then goes on without.

type Shelf = Pick<Storage, "getItem" | "setItem">;
export type Store = { read: (name: string) => string | null; write: (name: string, text: string) => void };

/**
 * `open` is a function because a browser can refuse even to hand over its storage.
 * `place` keeps the test version, which has the same address in front, apart from the real one.
 */
export function newStore(open: () => Shelf, place: string): Store {
  const key = (name: string): string => `bolts-and-glitches ${place} ${name}`;
  return {
    read(name) {
      try { return open().getItem(key(name)); } catch { return null; }
    },
    write(name, text) {
      try { open().setItem(key(name), text); } catch { /* It is kept until the page closes. */ }
    },
  };
}

/** The saved best score, or 0 when there is none or it is not a score. */
export function readBest(store: Store): number {
  const saved = store.read("best") ?? "";
  return /^\d{1,15}$/.test(saved) ? Number(saved) : 0;
}

/** Saves the score unless a better one is there, perhaps from another tab, and returns the best of the two. */
export function saveBest(store: Store, score: number): number {
  const saved = readBest(store);
  if (score <= saved) return saved;
  store.write("best", String(score));
  return score;
}
