import { FrameGovernor, startingPixelRatio } from './frame-governor';
import { SceneView, SmoothScroll } from './scene-contract';
import { sceneAt, SectionBox, stillSceneOf } from './scroll-progress';

/** What the runner asks the browser for. */
export interface SceneHost {
  requestFrame(callback: (time: number) => void): number;
  cancelFrame(handle: number): void;
  viewport(): { width: number; height: number; canvasHeight: number; pixelRatio: number };
  sections(): readonly SectionBox[];
  /** Where the text of each section begins while it is pinned, from the top of the screen. */
  textTops(): readonly number[];
  hidden(): boolean;
  /** Calls back on every change of size, scroll, pointer or visibility. Returns how to stop. */
  watch(listener: SceneListener): () => void;
  /** Applies to the page what follows the story but is not drawn on the canvas. */
  follow(scene: number): void;
}

export interface SceneListener {
  resized(): void;
  scrolled(): void;
  pointed(x: number, y: number): void;
  shown(visible: boolean): void;
}

/** Drives the frames of the scene until it is stopped. The view stays with whoever built it. */
export class SceneRunner implements SceneListener {
  private readonly governor: FrameGovernor;
  private stopWatching?: () => void;
  private handle?: number;
  private pointer: { x: number; y: number } | null = null;
  private visible = true;
  private stale = true;
  private paused = false;
  private time = 0;
  private last = 0;

  constructor(
    private readonly view: SceneView,
    private readonly scroll: SmoothScroll | null,
    private readonly host: SceneHost,
    /** Reduced motion: each scene is a still picture and nothing moves by itself. */
    private readonly calm: boolean,
  ) {
    const { pixelRatio, width } = host.viewport();
    this.governor = new FrameGovernor(startingPixelRatio(pixelRatio, width));
  }

  start(): void {
    this.stopWatching = this.host.watch(this);
    this.resized();
    this.frame(0);
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    this.stale = true;
  }

  resized(): void {
    const { width, canvasHeight } = this.host.viewport();
    this.view.resize(width, canvasHeight, this.governor.pixelRatio, this.host.textTops());
    this.stale = true;
  }

  scrolled(): void {
    this.stale = true;
  }

  pointed(x: number, y: number): void {
    this.pointer = { x, y };
  }

  shown(visible: boolean): void {
    this.visible = visible;
    this.stale = true;
  }

  stop(): void {
    if (this.handle !== undefined) {
      this.host.cancelFrame(this.handle);
    }
    this.stopWatching?.();
    this.scroll?.destroy();
  }

  private readonly frame = (now: number): void => {
    this.handle = this.host.requestFrame(this.frame);
    this.scroll?.raf(now);
    const elapsed = this.last ? now - this.last : 0;
    this.last = now;
    const still = this.calm || this.paused;
    if (this.host.hidden() || (still && !this.stale)) {
      return;
    }
    const exact = sceneAt(this.host.sections(), this.host.viewport().height);
    const scene = this.calm ? stillSceneOf(exact) : exact;
    if (!this.visible) {
      this.host.follow(scene);
      return;
    }
    if (!still) {
      this.time += Math.min(elapsed, 100) / 1000;
      if (this.governor.measure(elapsed)) {
        this.resized();
      }
    }
    // After any resize, which reads the layout: what follows the story writes to it.
    this.host.follow(scene);
    this.stale = false;
    this.view.draw({ scene, time: this.time, pointer: still ? null : this.pointer });
  };
}
