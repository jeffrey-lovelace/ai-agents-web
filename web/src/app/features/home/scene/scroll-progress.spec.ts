import {
  clamp,
  ease,
  floodAt,
  lastActOpacityAt,
  mix,
  sceneAt,
  stillSceneOf,
} from './scroll-progress';

const VIEWPORT = 800;
const HEIGHT = 1520;

/** Six sections of the same height, scrolled by `scrolled` pixels. */
function layout(scrolled: number) {
  return Array.from({ length: 6 }, (_, index) => ({
    bottom: (index + 1) * HEIGHT - scrolled,
    height: HEIGHT,
  }));
}

describe('scroll progress', () => {
  it('starts at the mess and ends on the last scene', () => {
    expect(sceneAt(layout(0), VIEWPORT)).toBeLessThan(0.1);
    expect(sceneAt(layout(6 * HEIGHT - VIEWPORT), VIEWPORT)).toBe(5);
  });

  it('never goes back while the visitor scrolls down', () => {
    let previous = 0;
    for (let scrolled = 0; scrolled <= 6 * HEIGHT; scrolled += 40) {
      const scene = sceneAt(layout(scrolled), VIEWPORT);
      expect(scene).toBeGreaterThanOrEqual(previous);
      previous = scene;
    }
  });

  it('reaches the next scene where the text of its section arrives', () => {
    expect(sceneAt(layout(HEIGHT), VIEWPORT)).toBeLessThan(1.1);
  });

  it('holds at zero for a page with no sections', () => {
    expect(sceneAt([], VIEWPORT)).toBe(0);
  });

  it('covers the canvas in yellow only around the prices', () => {
    expect(floodAt(0)).toBe(0);
    expect(floodAt(3.5)).toBe(0);
    expect(floodAt(3.95)).toBe(1);
    expect(floodAt(4)).toBe(1);
    expect(floodAt(4.5)).toBe(0);
    expect(floodAt(5)).toBe(0);
  });

  it('takes the text of the last act away before the sphere reaches it', () => {
    expect(lastActOpacityAt(2.9)).toBe(1);
    expect(lastActOpacityAt(3.3)).toBe(1);
    expect(lastActOpacityAt(3.7)).toBe(0);
  });

  it('keeps the still picture of the section being read, and leaves the yellow early', () => {
    expect(stillSceneOf(1.6)).toBe(1);
    expect(stillSceneOf(3.9)).toBe(3);
    expect(stillSceneOf(3.9999999)).toBe(4);
    expect(stillSceneOf(4.1)).toBe(4);
    expect(stillSceneOf(4.3)).toBe(5);
    expect(floodAt(stillSceneOf(4.3))).toBe(0);
  });

  it('clamps, mixes and eases between the ends', () => {
    expect([clamp(-1), clamp(0.4), clamp(2)]).toEqual([0, 0.4, 1]);
    expect(mix(2, 4, 0.5)).toBe(3);
    expect([ease(0), ease(0.5), ease(1)]).toEqual([0, 0.5, 1]);
  });
});
