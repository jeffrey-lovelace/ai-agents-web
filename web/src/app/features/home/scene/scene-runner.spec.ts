import { SceneFrame, SceneView, SmoothScroll } from './scene-contract';
import { SceneHost, SceneListener, SceneRunner } from './scene-runner';

class FakeView implements SceneView {
  readonly frames: SceneFrame[] = [];
  readonly sizes: number[] = [];
  disposed = false;

  resize(_width: number, _height: number, pixelRatio: number): void {
    this.sizes.push(pixelRatio);
  }

  draw(frame: SceneFrame): void {
    this.frames.push(frame);
  }

  lost(): boolean {
    return false;
  }

  dispose(): void {
    this.disposed = true;
  }
}

class FakeHost implements SceneHost {
  listener?: SceneListener;
  isHidden = false;
  stopped = false;
  cancelled: number[] = [];
  followed: number[] = [];
  log: string[] = [];
  bottom = 1520;
  private next?: (time: number) => void;
  private now = 0;

  requestFrame(callback: (time: number) => void): number {
    this.next = callback;
    return 7;
  }

  cancelFrame(handle: number): void {
    this.cancelled.push(handle);
  }

  viewport() {
    return { width: 390, height: 800, canvasHeight: 844, pixelRatio: 3 };
  }

  sections() {
    return [
      { bottom: this.bottom, height: 1520 },
      { bottom: this.bottom + 1520, height: 1520 },
    ];
  }

  textTops(): readonly number[] {
    this.log.push('read');
    return [400, 420];
  }

  hidden(): boolean {
    return this.isHidden;
  }

  watch(listener: SceneListener): () => void {
    this.listener = listener;
    return () => (this.stopped = true);
  }

  follow(scene: number): void {
    this.log.push('write');
    this.followed.push(scene);
  }

  tick(frames = 1, frameMs = 16): void {
    for (let frame = 0; frame < frames; frame++) {
      this.now += frameMs;
      this.next?.(this.now);
    }
  }
}

describe('SceneRunner', () => {
  function start(calm = false) {
    const view = new FakeView();
    const host = new FakeHost();
    const scroll = { raf: vi.fn(), destroy: vi.fn() } satisfies SmoothScroll;
    const runner = new SceneRunner(view, calm ? null : scroll, host, calm);
    runner.start();
    return { view, host, scroll, runner };
  }

  it('draws every frame with the pointer and a running clock', () => {
    const { view, host, scroll } = start();

    host.listener?.pointed(0.5, -0.5);
    host.tick(3);

    expect(view.frames).toHaveLength(4);
    expect(view.frames.at(-1)?.time).toBeGreaterThan(0);
    expect(view.frames.at(-1)?.pointer).toEqual({ x: 0.5, y: -0.5 });
    expect(scroll.raf).toHaveBeenCalled();
    expect(view.sizes).toEqual([1.6]);
  });

  it('draws a still picture for reduced motion, and only when something changes', () => {
    const { view, host } = start(true);

    host.tick(5);
    expect(view.frames).toHaveLength(1);

    host.bottom = 1000;
    host.listener?.scrolled();
    host.tick();
    expect(view.frames.at(-1)).toEqual({ scene: 0, time: 0, pointer: null });
  });

  it('stops the motion while paused and still follows the scroll', () => {
    const { view, host, runner } = start();
    host.tick(2);
    const time = view.frames.at(-1)?.time;

    runner.setPaused(true);
    host.tick(5);
    const drawn = view.frames.length;
    host.bottom = 1000;
    host.listener?.scrolled();
    host.tick();

    expect(view.frames).toHaveLength(drawn + 1);
    expect(view.frames.at(-1)?.time).toBe(time);
  });

  it('draws nothing while the tab is hidden or the canvas is off screen', () => {
    const { view, host } = start();

    host.isHidden = true;
    host.tick(3);
    host.isHidden = false;
    host.listener?.shown(false);
    host.tick(3);

    expect(view.frames).toHaveLength(1);
    expect(host.followed.length).toBeGreaterThan(1);
  });

  it('lowers the pixel ratio when frames are slow', () => {
    const { view, host } = start();

    host.tick(100, 60);

    expect(view.sizes.at(-1)).toBeLessThan(1.6);
  });

  it('reads the layout before it writes to it in a frame that resizes', () => {
    const { view, host } = start();
    for (let frame = 0; view.sizes.length < 2 && frame < 200; frame++) {
      host.log = [];
      host.tick(1, 60);
    }

    expect(host.log).toEqual(['read', 'write']);
  });

  it('releases the frame, the listeners and the smooth scroll, and keeps the view', () => {
    const { view, host, scroll, runner } = start();

    runner.stop();

    expect(host.cancelled).toEqual([7]);
    expect(host.stopped).toBe(true);
    expect(scroll.destroy).toHaveBeenCalled();
    expect(view.disposed).toBe(false);
  });
});
