/**
 * Where every piece goes in every scene, as plain data: 0 the mess, 1 the chat, 2 the calendar,
 * 3 the invoice, 4 the yellow screen and 5 the ring around the logo. It knows nothing of Three.js.
 */
export type PieceKind = 'chat' | 'slot' | 'paper' | 'cell' | 'sheet' | 'typing';

export type Triple = readonly [number, number, number];

export interface Station {
  readonly position: Triple;
  readonly rotation: Triple;
  readonly scale: number;
}

export interface PiecePlan {
  readonly kind: PieceKind;
  /** Order within its kind. */
  readonly index: number;
  /** Width and height. */
  readonly size: readonly [number, number];
  /** Between 0 and 1: how late it leaves for the next scene. */
  readonly lag: number;
  readonly stations: readonly Station[];
  /** Its angle on the closing ring. */
  readonly angle: number;
}

export const SCENE_COUNT = 6;
export const RING = { x: 4.1, y: 2.7, z: -1.2 } as const;
/** The calendar slot that the story books. */
export const BOOKED_SLOT_INDEX = 2;

const CHAT_WIDTHS = [2.95, 2.15, 2.25, 2.2];
const CHAT_PLACES: readonly (readonly [number, number])[] = [
  [-0.7, 1.75],
  [0.75, 0.72],
  [-1.05, -0.5],
  [0.7, -1.42],
];
const FLAT: Triple = [-0.06, -0.22, 0];

const COUNTS: readonly (readonly [PieceKind, number])[] = [
  ['chat', 4],
  ['slot', 12],
  ['paper', 1],
  ['cell', 3],
  ['sheet', 5],
  ['typing', 6],
];

/** The sphere of the logo in each scene. */
export const AGENT_PATH: readonly { readonly position: Triple; readonly radius: number }[] = [
  { position: [0, 0, 0], radius: 1.02 },
  { position: [0.05, -0.02, -1.6], radius: 0.95 },
  { position: [2.22, 2.1, 0.3], radius: 0.2 },
  { position: [-0.72, 1.35, 0.1], radius: 0.22 },
  { position: [0, 0, 5], radius: 5.6 },
  { position: [0, 0, 0], radius: 0.86 },
];

function sizeOf(kind: PieceKind, index: number, lines: number): readonly [number, number] {
  const sizes: Readonly<Record<PieceKind, readonly [number, number]>> = {
    chat: [CHAT_WIDTHS[index], lines > 1 ? 0.8 : 0.56],
    slot: [1.36, 0.86],
    paper: [2.3, 3.1],
    cell: [2.7, 0.72],
    sheet: [0.9, 1.2],
    typing: [0.86, 0.52],
  };
  return sizes[kind];
}

/** Scattered on a shell around the sphere: the golden angle spreads them without clumps. */
function messStation(kind: PieceKind, n: number, total: number): Station {
  const around = n * 2.39996;
  const height = 1 - (2 * (n + 0.5)) / total;
  const radius = 2.7 + (((n * 7) % 10) / 10) * 1.9;
  const width = Math.sqrt(1 - height * height);
  const scale = kind === 'paper' ? 0.42 : kind === 'chat' || kind === 'cell' ? 0.62 : 0.8;
  return {
    position: [
      Math.cos(around) * width * radius * 1.15,
      height * radius * 0.95,
      Math.sin(around) * width * radius * 0.75,
    ],
    rotation: [Math.sin(n * 3) * 0.7, Math.cos(n * 5) * 0.8, Math.sin(n * 9) * 0.8],
    scale,
  };
}

/** The place of a piece in the scene that shows its kind of work, if that is this scene. */
function workStation(kind: PieceKind, index: number, scene: number): Station | null {
  if (kind === 'chat' && scene === 1) {
    const [x, y] = CHAT_PLACES[index];
    const turn = index % 2 === 0 ? 0.16 : -0.2;
    return { position: [x, y, 0.35 * index], rotation: [-0.05, turn, 0], scale: 1.12 };
  }
  if (kind === 'slot' && scene === 2) {
    const x = ((index % 3) - 1) * 1.62;
    const y = 1.72 - Math.floor(index / 3) * 1.08 - (index > 5 ? 0.26 : 0);
    const z = index === BOOKED_SLOT_INDEX ? 0.1 : 0;
    return { position: [x, y, z], rotation: FLAT, scale: 1.06 };
  }
  if (kind === 'paper' && scene === 3) {
    return { position: [-1.35, 0.1, -0.5], rotation: [-0.08, 0.42, 0.05], scale: 1.1 };
  }
  if (kind === 'cell' && scene === 3) {
    return {
      position: [1.25, 1 - index * 0.95, 0.75],
      rotation: [-0.04, -0.26, 0],
      scale: 1.02,
    };
  }
  return null;
}

function plan(
  kind: PieceKind,
  index: number,
  n: number,
  total: number,
  chatLines: readonly number[],
): PiecePlan {
  const mess = messStation(kind, n, total);
  const [x, y] = mess.position;
  const away: Station = {
    position: [x * 2.6, y * 2.6, -7],
    rotation: mess.rotation,
    scale: 0,
  };
  const angle = (n / total) * Math.PI * 2;
  const ring: Station = {
    position: [Math.cos(angle) * RING.x, Math.sin(angle) * RING.y, RING.z],
    rotation: [0, 0, 0],
    scale: mess.scale * 0.62,
  };
  const work = [1, 2, 3, 4].map((scene) => workStation(kind, index, scene) ?? away);
  return {
    kind,
    index,
    size: sizeOf(kind, index, chatLines[index] ?? 1),
    lag: (n * 0.618034) % 1,
    stations: [mess, ...work, ring],
    angle,
  };
}

/** `chatLines` is how many lines each message takes in the language of the page. */
export function planPieces(chatLines: readonly number[]): readonly PiecePlan[] {
  const kinds = COUNTS.flatMap(([kind, count]) =>
    Array.from({ length: count }, (_, index) => ({ kind, index })),
  );
  return kinds.map(({ kind, index }, n) => plan(kind, index, n, kinds.length, chatLines));
}
