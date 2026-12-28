const SLOW_FRAME_MS = 30;
const STEP = 0.25;
const LOWEST_RATIO = 0.9;
/** A longer gap is a hidden tab or a stalled page, not a slow device. */
const IGNORED_GAP_MS = 250;

/** Lowers the pixel ratio by steps when a device cannot keep up with the frames. */
export class FrameGovernor {
  private average = 0;

  constructor(private ratio: number) {}

  get pixelRatio(): number {
    return this.ratio;
  }

  /** True when the ratio went down and the canvas has to be resized. */
  measure(frameMs: number): boolean {
    if (frameMs <= 0 || frameMs >= IGNORED_GAP_MS) {
      return false;
    }
    this.average += (frameMs - this.average) * 0.05;
    if (this.average <= SLOW_FRAME_MS || this.ratio <= LOWEST_RATIO) {
      return false;
    }
    this.ratio = Math.max(LOWEST_RATIO, this.ratio - STEP);
    this.average = SLOW_FRAME_MS / 2;
    return true;
  }
}

/** Sharp enough on each screen without drawing more pixels than a phone can. */
export function startingPixelRatio(devicePixelRatio: number, width: number): number {
  return Math.min(devicePixelRatio, width < 820 ? 1.6 : 1.9);
}
