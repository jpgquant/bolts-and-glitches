// The sounds of the game. All are our own and made of plain tones, so there are no sound files to load.
import { BOLT_POINTS } from "../rules/game.ts";
import type { Session } from "./session.ts";

export type Sound = "bolt" | "battery" | "zap" | "caught" | "cleared" | "over";

/** The sound for a change on the screen, or null for none. When two things happen at once, the bigger one counts. */
export function soundOf(before: Session, after: Session): Sound | null {
  if (after.scene !== before.scene) {
    if (after.scene === "caught" || after.scene === "cleared" || after.scene === "over") return after.scene;
    return null;
  }
  const bolts = before.game.bolts.size - after.game.bolts.size;
  // Any points that do not come from bolts come from glitches.
  if (after.game.score - before.game.score > bolts * BOLT_POINTS) return "zap";
  if (after.game.batteries.size < before.game.batteries.size) return "battery";
  return bolts > 0 ? "bolt" : null;
}

/** A tone that starts after `at` seconds, slides from one pitch to another and fades out within `length` seconds. */
type Tone = {
  readonly at: number; readonly from: number; readonly to: number; readonly length: number;
  readonly wave: OscillatorType; readonly loud: number;
};
const tone = (at: number, from: number, to: number, length: number, wave: OscillatorType, loud: number): Tone =>
  ({ at, from, to, length, wave, loud });

const TONES: Record<Sound, readonly Tone[]> = {
  // Two pitches that do not fit together sound like metal. Quiet, because it comes up to nine times a second.
  bolt: [tone(0, 1870, 1870, 0.07, "sine", 0.08), tone(0, 2910, 2910, 0.04, "sine", 0.05)],
  battery: [tone(0, 180, 720, 0.35, "triangle", 0.25), tone(0.12, 270, 1080, 0.3, "triangle", 0.12)],
  zap: [tone(0, 1400, 160, 0.18, "square", 0.08), tone(0.08, 900, 1500, 0.12, "sine", 0.15)],
  caught: [tone(0, 420, 70, 0.55, "sawtooth", 0.14), tone(0, 397, 62, 0.55, "sawtooth", 0.1)],
  cleared: [
    tone(0, 392, 392, 0.2, "triangle", 0.2), tone(0.13, 587, 587, 0.2, "triangle", 0.2),
    tone(0.26, 494, 494, 0.2, "triangle", 0.2), tone(0.39, 880, 880, 0.5, "triangle", 0.2),
  ],
  over: [
    tone(0, 330, 311, 0.3, "triangle", 0.22), tone(0.26, 233, 220, 0.3, "triangle", 0.22),
    tone(0.52, 147, 73, 0.9, "triangle", 0.28),
  ],
};

export type Speaker = {
  /** Browsers allow sound only from a press or a key, so call this from one. Safari also needs it after each break. */
  wake: () => void;
  play: (sound: Sound) => void;
  /** Muting cuts off what still sounds. Call it from a press or a key too. */
  mute: (muted: boolean) => void;
};

/** Without sound in the browser the game goes on in silence. */
export function newSpeaker(muted: boolean): Speaker {
  let context: AudioContext | null = null;
  const ignore = (): void => {};
  const speaker: Speaker = {
    wake() {
      if (muted) return;
      try {
        context ??= new AudioContext();
        if (context.state !== "running") context.resume().catch(ignore);
      } catch { /* This browser has no sound to give. */ }
    },
    play(sound) {
      // Tones given to a sleeping speaker would all sound at once when it wakes.
      if (context?.state !== "running") return;
      for (const one of TONES[sound]) playTone(context, one);
    },
    mute(next) {
      muted = next;
      if (!muted) return speaker.wake();
      context?.close().catch(ignore);
      context = null;
    },
  };
  return speaker;
}

function playTone(context: AudioContext, { at, from, to, length, wave, loud }: Tone): void {
  const start = context.currentTime + at;
  const source = context.createOscillator();
  source.type = wave;
  source.frequency.setValueAtTime(from, start);
  source.frequency.exponentialRampToValueAtTime(to, start + length);
  const volume = context.createGain();
  // A few milliseconds to rise, because a tone that starts at full strength clicks.
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(loud, start + 0.005);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(volume).connect(context.destination);
  source.start(start);
  source.stop(start + length);
}
