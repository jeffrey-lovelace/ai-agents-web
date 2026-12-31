import { FrameGovernor, startingPixelRatio } from './frame-governor';

function feed(governor: FrameGovernor, frameMs: number, frames: number): number {
  let steps = 0;
  for (let frame = 0; frame < frames; frame++) {
    steps += governor.measure(frameMs) ? 1 : 0;
  }
  return steps;
}

describe('frame governor', () => {
  it('caps the pixel ratio, lower on a phone', () => {
    expect(startingPixelRatio(3, 390)).toBe(1.6);
    expect(startingPixelRatio(3, 1280)).toBe(1.9);
    expect(startingPixelRatio(1, 390)).toBe(1);
  });

  it('keeps the ratio while frames are fast', () => {
    expect(feed(new FrameGovernor(1.6), 16, 600)).toBe(0);
  });

  it('steps down while frames are slow, and not below its floor', () => {
    const governor = new FrameGovernor(1.6);

    expect(feed(governor, 60, 2000)).toBe(3);
    expect(governor.pixelRatio).toBeCloseTo(0.9);
  });

  it('ignores the gap left by a hidden tab', () => {
    expect(feed(new FrameGovernor(1.6), 5000, 100)).toBe(0);
  });
});
