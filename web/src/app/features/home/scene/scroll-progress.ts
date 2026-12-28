/**
 * Where the story is, from the page layout alone. The number holds while the text of a scene is read
 * and moves on to the next one at the end of its section: 0 is the mess and 5 the closing logo.
 */
export interface SectionBox {
  readonly bottom: number;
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

/**
 * How much of the screen the end of a section rises while the story moves to the next scene, from the
 * moment its pinned text begins to leave. It is over when the next text is well on screen, so that the
 * picture is never an example of something other than what is being read.
 */
export function runOf(index: number, viewport: number): number {
  // The block of the prices must already show when the sphere has covered the rest of the screen.
  if (index === YELLOW_SCENE - 1) {
    return viewport * 0.6;
  }
  return viewport * (index === YELLOW_SCENE ? 0.7 : 0.8);
}

/** 0 is the first scene. The number holds while a section reaches the bottom of the screen or goes past it. */
export function sceneAt(sections: readonly SectionBox[], viewport: number): number {
  let scene = 0;
  for (const [index, section] of sections.entries()) {
    scene = index;
    if (section.bottom >= viewport || index === sections.length - 1) {
      break;
    }
    const run = runOf(index, viewport);
    if (section.bottom > viewport - run) {
      return index + clamp((viewport - section.bottom) / run);
    }
  }
  return scene;
}

/**
 * The still picture for reduced motion: the one of the text being read. The yellow of the prices is left
 * as early as it is with motion, so the closing text never sits on it.
 */
export function stillSceneOf(scene: number): number {
  // The next picture comes when its text does, and the yellow is left before the closing text.
  const early = Math.floor(scene) === YELLOW_SCENE ? 0.8 : 0.3;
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
