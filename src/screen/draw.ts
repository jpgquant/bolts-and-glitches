// Draws the game on the canvas. All shapes are our own and made of lines, so there are no pictures to load.
import { BATTERY_MS, positionOf, type Game, type Robot } from "../rules/game.ts";
import type { Glitch } from "../rules/glitches.ts";
import type { Direction, GlitchKind, Maze } from "../rules/maze.ts";

const COLOURS = {
  floor: "#12161c", wall: "#34414f", wallTop: "#4d5e70", wallSide: "#222b35", rivet: "#5f7285",
  bolt: "#d9b25f", battery: "#58d68d", batteryShell: "#dfe7ee",
  robot: "#4fd8eb", robotDark: "#8a9bab", visor: "#14303a", eye: "#ffffff",
  scared: "#4a6fd0", scaredEyes: "#ffffff", off: "#66727f", split: "#00e5ff",
} as const;
const GLITCH_COLOURS: Record<GlitchKind, string> =
  { tracker: "#ff5a52", blocker: "#ff9f1c", guard: "#b47cff", drifter: "#ff7ac6" };
/** Scared glitches flicker for this long before the battery runs out. */
const WARNING_MS = 1800;
const TURN: Record<Direction, number> = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };

type Pen = CanvasRenderingContext2D;

const pen = (canvas: HTMLCanvasElement): Pen => {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("this browser cannot draw on a canvas");
  return context;
};

export type Painter = {
  /** Fits the canvas into a space given in page pixels. */
  fit: (width: number, height: number, density: number) => void;
  /** `time` in milliseconds drives the small movements; it stands still while the game is paused. */
  draw: (game: Game, time: number) => void;
};

export function painter(canvas: HTMLCanvasElement, maze: Maze, calm: boolean): Painter {
  const screen = pen(canvas);
  // The walls never change, so they are drawn once per size and copied into every frame.
  const walls = document.createElement("canvas");
  let size = 0;
  return {
    fit(width, height, density) {
      // Whole screen pixels per tile keep the walls sharp.
      const fitting = Math.max(1, Math.floor(Math.min(width / maze.cols, height / maze.rows) * density));
      if (fitting !== size) {
        size = fitting;
        canvas.width = walls.width = size * maze.cols;
        canvas.height = walls.height = size * maze.rows;
        drawWalls(pen(walls), maze, size);
      }
      canvas.style.width = `${canvas.width / density}px`;
      canvas.style.height = `${canvas.height / density}px`;
    },
    draw(game, time) {
      screen.setTransform(1, 0, 0, 1, 0, 0);
      screen.drawImage(walls, 0, 0);
      /** Draws in a tile whose middle is 0,0 and whose sides are 1 long. */
      const at = (col: number, row: number, paint: () => void): void => {
        screen.setTransform(size, 0, 0, size, (col + 0.5) * size, (row + 0.5) * size);
        paint();
      };
      const onTile = (index: number, paint: () => void): void =>
        at(index % maze.cols, Math.floor(index / maze.cols), paint);
      for (const bolt of game.bolts) onTile(bolt, () => drawBolt(screen));
      for (const battery of game.batteries) onTile(battery, () => drawBattery(screen, calm ? 0 : time));
      const robot = positionOf(game.robot);
      at(robot.col, robot.row, () => drawRobot(screen, game.robot, game.battery));
      for (const glitch of game.glitches) {
        const { col, row } = positionOf(glitch);
        at(col, row, () => drawGlitch(screen, glitch, game.battery, calm ? 0 : time));
      }
    },
  };
}

function drawWalls(pen: Pen, maze: Maze, size: number): void {
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.fillStyle = COLOURS.floor;
  pen.fillRect(0, 0, size * maze.cols, size * maze.rows);
  const edge = Math.max(1, Math.round(size * 0.12));
  for (let row = 0; row < maze.rows; row++) {
    for (let col = 0; col < maze.cols; col++) {
      if (maze.isOpen({ col, row })) continue;
      const [x, y] = [col * size, row * size];
      pen.fillStyle = COLOURS.wall;
      pen.fillRect(x, y, size, size);
      if (maze.isOpen({ col, row: row - 1 })) {
        pen.fillStyle = COLOURS.wallTop;
        pen.fillRect(x, y, size, edge);
      }
      if (maze.isOpen({ col, row: row + 1 })) {
        pen.fillStyle = COLOURS.wallSide;
        pen.fillRect(x, y + size - 2 * edge, size, 2 * edge);
      }
      if ((col + row) % 2 === 0) {
        pen.fillStyle = COLOURS.rivet;
        pen.beginPath();
        pen.arc(x + size / 2, y + size / 2, size * 0.07, 0, 2 * Math.PI);
        pen.fill();
      }
    }
  }
}

function polygon(pen: Pen, corners: number, radius: number, turn = 0): void {
  pen.beginPath();
  for (let corner = 0; corner < corners; corner++) {
    const angle = turn + (corner * 2 * Math.PI) / corners;
    pen.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  pen.closePath();
}

/** The head of a bolt, seen from above. */
function drawBolt(pen: Pen): void {
  pen.fillStyle = COLOURS.bolt;
  polygon(pen, 6, 0.17);
  pen.fill();
  pen.fillStyle = COLOURS.floor;
  pen.fillRect(-0.09, -0.02, 0.18, 0.04);
}

function drawBattery(pen: Pen, time: number): void {
  pen.fillStyle = COLOURS.batteryShell;
  pen.fillRect(-0.24, -0.34, 0.48, 0.72);
  pen.fillRect(-0.1, -0.43, 0.2, 0.1);
  pen.fillStyle = COLOURS.floor;
  pen.fillRect(-0.17, -0.27, 0.34, 0.58);
  pen.fillStyle = COLOURS.battery;
  // Charging up, one bar after the other.
  const bars = 3 - (Math.floor(time / 350) % 3);
  for (let bar = 0; bar < bars; bar++) pen.fillRect(-0.13, 0.13 - bar * 0.18, 0.26, 0.13);
}

function drawRobot(pen: Pen, { heading, progress }: Robot, battery: number): void {
  if (battery > 0) {
    // The ring is the time the battery still lasts.
    pen.strokeStyle = COLOURS.battery;
    pen.lineWidth = 0.09;
    pen.beginPath();
    pen.arc(0, 0, 0.56, -Math.PI / 2, -Math.PI / 2 + (2 * Math.PI * battery) / BATTERY_MS);
    pen.stroke();
  }
  pen.rotate(TURN[heading]);
  pen.scale(1.1, 1.1);
  // Seen from above: two tracks, the body, and the visor on the side it drives to.
  pen.fillStyle = COLOURS.robotDark;
  pen.fillRect(-0.4, -0.42, 0.8, 0.2);
  pen.fillRect(-0.4, 0.22, 0.8, 0.2);
  pen.fillStyle = COLOURS.floor;
  for (let link = 0; link < 4; link++) {
    const x = -0.4 + ((link * 0.2 + 0.8 - progress * 0.8) % 0.8);
    pen.fillRect(x, -0.42, 0.04, 0.2);
    pen.fillRect(x, 0.22, 0.04, 0.2);
  }
  pen.fillStyle = COLOURS.robot;
  pen.fillRect(-0.34, -0.29, 0.66, 0.58);
  pen.fillStyle = COLOURS.visor;
  pen.fillRect(0.04, -0.23, 0.22, 0.46);
  pen.fillStyle = COLOURS.eye;
  pen.fillRect(0.1, -0.17, 0.11, 0.12);
  pen.fillRect(0.1, 0.05, 0.11, 0.12);
}

/** Each kind has its own outline as well as its own colour, so nobody needs to tell the colours apart. */
function outline(pen: Pen, kind: GlitchKind): void {
  switch (kind) {
    case "tracker": return polygon(pen, 3, 0.52, -Math.PI / 2);
    case "blocker": pen.beginPath(); return pen.rect(-0.38, -0.38, 0.76, 0.76);
    case "guard": return polygon(pen, 6, 0.44, Math.PI / 6);
    case "drifter": return polygon(pen, 4, 0.5);
  }
}

function drawGlitch(pen: Pen, { kind, wait }: Glitch, battery: number, time: number): void {
  if (wait > 0) {
    // Switched off: only the outline, until it can catch and be caught again.
    pen.strokeStyle = COLOURS.off;
    pen.lineWidth = 0.07;
    outline(pen, kind);
    pen.stroke();
    return;
  }
  const scared = battery > 0;
  const ending = scared && battery < WARNING_MS && Math.floor(battery / 200) % 2 === 0;
  // Now and then the picture tears, as on a broken screen.
  const tear = Math.floor(time / 90 + kind.length * 3) % 7 === 0 ? 0.1 : 0.04;
  pen.save();
  pen.translate(-tear, 0);
  pen.fillStyle = COLOURS.split;
  outline(pen, kind);
  pen.fill();
  pen.restore();
  pen.fillStyle = scared ? (ending ? COLOURS.scaredEyes : COLOURS.scared) : GLITCH_COLOURS[kind];
  outline(pen, kind);
  pen.fill();
  if (scared) {
    // Crossed-out eyes.
    pen.strokeStyle = ending ? COLOURS.scared : COLOURS.scaredEyes;
    pen.lineWidth = 0.06;
    pen.beginPath();
    for (const x of [-0.13, 0.13]) {
      pen.moveTo(x - 0.07, -0.03);
      pen.lineTo(x + 0.07, 0.11);
      pen.moveTo(x + 0.07, -0.03);
      pen.lineTo(x - 0.07, 0.11);
    }
    pen.stroke();
    return;
  }
  pen.fillStyle = COLOURS.floor;
  pen.fillRect(-0.21, -0.04, 0.15, 0.15);
  pen.fillRect(0.06, -0.04, 0.15, 0.15);
}
