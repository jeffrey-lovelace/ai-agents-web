/**
 * Where the whole picture stands and how large it is, from the screen and the scroll alone: beside the text on a
 * wide screen, above it on a phone, and over the whole screen for the yellow of the prices.
 */
import { BALL_HOLDS, clamp, ease, mix, runOf, YELLOW_SCENE } from './scroll-progress';

export interface Screen {
  readonly width: number;
  /** Height of the canvas. */
  readonly height: number;
  /** On a phone, how far from the top the text of each section begins while it is pinned. */
  readonly textTops: readonly number[];
}

export interface Framing {
  readonly side: number;
  readonly lift: number;
  readonly size: number;
}

export const WIDE = 820;
/** Units of the scene that the camera sees from top to bottom, at depth zero. */
export const VIEW_HEIGHT = 7.56;
export const CAMERA_DISTANCE = 12;

/** Under the header and the pause button. */
const PHONE_TOP = 124;
/** The fade above the text starts higher than this, but the pieces are still clear there. */
const PHONE_FADE = 48;
const PHONE_SMALLEST = 0.42;
/** Large enough for the sphere to reach the corners of a narrow screen. */
const PHONE_YELLOW_SIZE = 0.65;
/** Top and bottom of what each act shows, in units of the scene. */
const PHONE_CONTENT: Readonly<Record<number, readonly [number, number]>> = {
  1: [-1.8, 2.1],
  2: [-2, 2.35],
  3: [-1.65, 1.8],
};
/** Left and right of the invoice with its cells, and how much nearer or farther each side is. */
const INVOICE = { left: -2.55, right: 2.8, leftDepth: -0.5, rightDepth: 0.75 } as const;

export function frameScene(scene: number, screen: Screen): Framing {
  return screen.width > WIDE ? beside(scene, screen) : above(scene, screen);
}

function beside(scene: number, { width, height }: Screen): Framing {
  const ratio = width / height;
  const size = clamp(ratio / 1.55, 0.72, 1.08);
  const invoice = fitInvoice(width, height, size);
  const near = clamp(1 - Math.abs(scene - 3));
  const centred = ease(clamp((scene - 3.35) / 0.5));
  const closing = ease(clamp(scene - YELLOW_SCENE));
  return {
    side: mix(mix(ratio * 1.95, invoice.side, near), 0, centred),
    lift: mix(0, 1.6, closing),
    size: mix(size, invoice.size, near) * mix(1, 0.66, closing),
  };
}

/** The whole invoice between the end of the text and the edge of the screen. */
function fitInvoice(width: number, height: number, largest: number) {
  const unit = height / VIEW_HEIGHT;
  const nearer = (depth: number) => CAMERA_DISTANCE / (CAMERA_DISTANCE - depth * largest);
  const textEnd = Math.min(width * 0.52, 760) + 16;
  const left = (textEnd - width / 2) / unit / nearer(INVOICE.leftDepth);
  const right = (width / 2 - 24) / unit / nearer(INVOICE.rightDepth);
  const size = Math.min(largest, (right - left) / (INVOICE.right - INVOICE.left));
  const side = (left + right) / 2 - ((INVOICE.left + INVOICE.right) / 2) * size;
  return { side, size };
}

function above(scene: number, screen: Screen): Framing {
  const k = Math.min(YELLOW_SCENE, Math.floor(scene));
  const f = scene - k;
  // The picture is centred before the sphere covers the screen, and leaves the centre after.
  const t =
    k === YELLOW_SCENE - 1
      ? clamp((f - 0.35) / 0.5)
      : k === YELLOW_SCENE
        ? clamp((f - BALL_HOLDS) / 0.5)
        : f;
  const from = phoneStation(k, screen);
  const to = phoneStation(k + 1, screen);
  const eased = ease(t);
  const size = mix(from.size, to.size, eased);
  // Between two texts the old one covers the top of the screen, so the next picture comes up from
  // under it, just above its own text, and as fast as the page.
  if (k < YELLOW_SCENE - 1) {
    const below = (1 - f) * runOf(k, VIEW_HEIGHT);
    return { side: 0, lift: mix(from.lift, to.lift - below, ease(clamp(f / 0.35))), size };
  }
  return { side: 0, lift: mix(from.lift, to.lift, eased), size };
}

function phoneStation(index: number, { width, height, textTops }: Screen): Framing {
  const size = clamp((width / height) * 1.28, 0.5, 0.8);
  if (index === YELLOW_SCENE) {
    return { side: 0, lift: 0, size: Math.max(size, PHONE_YELLOW_SIZE) };
  }
  const content = PHONE_CONTENT[index];
  const textTop = textTops[index];
  if (!content || textTop === undefined) {
    return { side: 0, lift: index > YELLOW_SCENE ? 1.1 : 1.45, size };
  }
  const unit = height / VIEW_HEIGHT;
  const [bottom, top] = content;
  const room = textTop - PHONE_FADE - PHONE_TOP;
  const fitted = clamp(room / unit / (top - bottom), PHONE_SMALLEST, size);
  const centred = (height / 2 - (PHONE_TOP + room / 2)) / unit - ((top + bottom) / 2) * fitted;
  const highest = (height / 2 - PHONE_TOP) / unit - top * fitted;
  return { side: 0, lift: Math.min(centred, highest), size: fitted };
}
