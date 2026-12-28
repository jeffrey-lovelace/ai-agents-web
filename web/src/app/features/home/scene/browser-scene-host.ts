import { SceneHost, SceneListener } from './scene-runner';
import { SectionBox } from './scroll-progress';

/** The browser behind the runner: its frames, its events and the layout of the story. */
export class BrowserSceneHost implements SceneHost {
  constructor(
    private readonly window: Window,
    private readonly canvas: HTMLCanvasElement,
    private readonly story: HTMLElement,
    private readonly followers: (scene: number) => void,
  ) {}

  requestFrame(callback: (time: number) => void): number {
    return this.window.requestAnimationFrame(callback);
  }

  cancelFrame(handle: number): void {
    this.window.cancelAnimationFrame(handle);
  }

  viewport() {
    const { innerWidth: width, innerHeight: height, devicePixelRatio: pixelRatio } = this.window;
    // The canvas is as tall as the screen with its bars hidden, so it does not resize while scrolling.
    return { width, height, canvasHeight: this.canvas.clientHeight || height, pixelRatio };
  }

  sections(): readonly SectionBox[] {
    return Array.from(this.story.querySelectorAll('[data-scene]'), (section) =>
      section.getBoundingClientRect(),
    );
  }

  textTops(): readonly number[] {
    return Array.from(this.story.querySelectorAll<HTMLElement>('[data-scene]'), (section) => {
      const copy = section.querySelector<HTMLElement>('.pin > .copy');
      // The prices have no pinned text: nothing limits the scene there.
      return copy ? copy.offsetTop : this.window.innerHeight;
    });
  }

  hidden(): boolean {
    return this.window.document.hidden;
  }

  follow(scene: number): void {
    this.followers(scene);
  }

  watch(listener: SceneListener): () => void {
    const stop = new AbortController();
    const options = { passive: true, signal: stop.signal };
    const { window } = this;
    window.addEventListener('resize', () => listener.resized(), options);
    window.addEventListener('scroll', () => listener.scrolled(), options);
    window.addEventListener(
      'pointermove',
      (event) =>
        listener.pointed(
          (event.clientX / window.innerWidth) * 2 - 1,
          1 - (event.clientY / window.innerHeight) * 2,
        ),
      options,
    );
    window.document.addEventListener('visibilitychange', () => listener.scrolled(), options);
    const observer =
      'IntersectionObserver' in window
        ? new IntersectionObserver((entries) =>
            entries.forEach((entry) => listener.shown(entry.isIntersecting)),
          )
        : null;
    observer?.observe(this.canvas);
    return () => {
      stop.abort();
      observer?.disconnect();
    };
  }
}
