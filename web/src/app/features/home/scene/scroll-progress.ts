/**
 * Where the story is, from the page layout alone. The number holds while the text of a scene is read
 * and moves on to the next one at the end of its section: 0 is the mess and 5 the closing logo.
 */
export interface SectionBox {
  readonly bottom: number;
  readonly height: number;
}

/** The section of the prices, where the sphere fills the screen. */
export const YELLOW_SCENE = 4;
/** How far into the change the sphere has grown over the whole screen, and until when it stays so. */
export const BALL_FULL = 0.86;
export const BALL_HOLDS = 0.38;

export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function mix(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

/** Smootherstep: starts and stops without a jolt. */
export function ease(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/** How much scroll moves from one scene to the next. A short section, as on a phone, moves sooner. */
function runOf(index: number, section: SectionBox, viewport: number): number {
  // The prices are a plain block, not a pinned text: their height says nothing about the change.
  if (index === YELLOW_SCENE) {
    return viewport * 0.7;
  }
  const longest = viewport * (index === YELLOW_SCENE - 1 ? 0.7 : 0.95);
  return Math.max(1, Math.min(longest, (section.height - viewport) * 1.06));
}

/**
 * How far above the bottom of the screen the end of a section is when its change is over. The yellow block
 * of the prices is already on screen when the sphere covers the rest, and the sphere leaves it only once
 * the block scrolls off, so there is always something to read.
 */
function lagOf(index: number, viewport: number, run: number): number {
  if (index === YELLOW_SCENE - 1) {
    return viewport * 0.4;
  }
  return index === YELLOW_SCENE ? run : 0;
}

export function sceneAt(sections: readonly SectionBox[], viewport: number): number {
  let scene = 0;
  for (const [index, section] of sections.entries()) {
    scene = index;
    const run = runOf(index, section, viewport);
    const end = viewport - lagOf(index, viewport, run);
    if (section.bottom > end + run || index === sections.length - 1) {
      break;
    }
    if (section.bottom > end) {
      return index + clamp((end + run - section.bottom) / run);
    }
  }
  return scene;
}

/**
 * The still picture for reduced motion: the one of the text being read. The yellow of the prices is left
 * as early as it is with motion, so the closing text never sits on it.
 */
export function stillSceneOf(scene: number): number {
  const early = Math.floor(scene) === YELLOW_SCENE ? 0.8 : 0.001;
  return Math.floor(scene + early);
}

/** How much the flat yellow covers the canvas: the sphere grows into it and leaves it. */
export function floodAt(scene: number): number {
  const index = Math.min(YELLOW_SCENE, Math.floor(scene));
  const t = scene - index;
  if (index === YELLOW_SCENE - 1) {
    // Only over a screen that the sphere already covers: a half yellow over pine is a dirty green.
    return clamp((t - BALL_FULL - 0.01) / 0.1);
  }
  return index === YELLOW_SCENE ? 1 - clamp((t - 0.2) / (BALL_HOLDS - 0.2)) : 0;
}

/** The text of the last act leaves before the sphere reaches it. */
export function lastActOpacityAt(scene: number): number {
  if (scene < YELLOW_SCENE - 1) {
    return 1;
  }
  return 1 - clamp((scene - (YELLOW_SCENE - 1) - 0.38) / 0.22);
}
