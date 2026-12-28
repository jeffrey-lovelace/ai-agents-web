import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  ErrorHandler,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { HOME_CONTENT } from '../../content/home-content';
import { HeaderState } from '../../core/layout/header-state';
import { Icon } from '../../shared/ui/icon/icon';
import { BrowserSceneHost } from './scene/browser-scene-host';
import { WIDE } from './scene/framing';
import { SCENE_LOADER } from './scene/scene-loader';
import { SceneRunner } from './scene/scene-runner';
import { scenePalette, sceneLabels } from './scene/scene-texts';
import { floodAt, lastActOpacityAt } from './scene/scroll-progress';

/** Where the visitor's choice to stop the motion is kept until the tab is closed. */
const PAUSED_KEY = 'scene-paused';
/** A shorter screen cannot hold a pinned text, so the story is a plain page there. Also in the styles. */
const PINNED_QUERY = '(min-height: 36rem)';

/**
 * The canvas behind the story. The page is complete without it: it is downloaded after the first render,
 * and where it cannot run the story stays a static page.
 */
@Component({
  selector: 'app-home-stage',
  imports: [Icon],
  template: `
    <canvas #canvas aria-hidden="true"></canvas>
    <div #flood class="flood" aria-hidden="true"></div>
    @if (live() && !calm()) {
      <button type="button" class="pause" [class.away]="day()" (click)="togglePause()">
        <app-icon [name]="paused() ? 'play' : 'pause'" />
        <span class="pause-label">{{ paused() ? text.resume : text.pause }}</span>
      </button>
    }
  `,
  styleUrl: './home-stage.css',
  host: { '[class.live]': 'live()' },
})
export class HomeStage {
  /** The element whose sections tell the story. */
  readonly story = input.required<HTMLElement>();

  private readonly loader = inject(SCENE_LOADER);
  private readonly errors = inject(ErrorHandler);
  private readonly header = inject(HeaderState);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly flood = viewChild.required<ElementRef<HTMLElement>>('flood');
  private runner?: SceneRunner;
  private readonly leaving = new AbortController();

  protected readonly text = HOME_CONTENT.scene;
  /** True while the scene is drawn. */
  readonly live = signal(false);
  /** True where the scene cannot run: the story is then a static page. */
  readonly failed = signal(false);
  protected readonly paused = signal(false);
  protected readonly calm = signal(false);
  /** True while the flat yellow covers the scene: there is no motion to stop. */
  protected readonly day = this.header.day.asReadonly();

  constructor() {
    afterNextRender(() => void this.start());
    inject(DestroyRef).onDestroy(() => {
      this.leaving.abort();
      this.stop();
    });
  }

  protected togglePause(): void {
    this.paused.update((paused) => !paused);
    this.runner?.setPaused(this.paused());
    try {
      sessionStorage.setItem(PAUSED_KEY, String(this.paused()));
    } catch {
      // Blocked storage throws a SecurityError. The motion still stops; only the choice is not kept.
    }
  }

  private async start(): Promise<void> {
    if (!window.matchMedia?.(PINNED_QUERY).matches) {
      return;
    }
    // A browser without WebGL is not made to download the scene.
    if (!('WebGL2RenderingContext' in window)) {
      this.failed.set(true);
      return;
    }
    const canvas = this.canvas().nativeElement;
    const compact = window.innerWidth <= WIDE;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.calm.set(calm);
    try {
      await this.loaded();
      await this.idle();
      const bundle = await this.loader();
      await document.fonts?.load("600 20px 'Archivo Variable'");
      const view = await bundle.createView({
        canvas,
        palette: scenePalette(getComputedStyle(document.documentElement)),
        labels: sceneLabels(),
        compact,
        idle: () => this.idle(),
      });
      // The first frame uploads everything, so it gets a task of its own.
      await this.idle();
      if (this.leaving.signal.aborted) {
        view.dispose();
        return;
      }
      const host = new BrowserSceneHost(window, canvas, this.story(), (scene) =>
        this.follow(scene),
      );
      this.runner = new SceneRunner(view, calm ? null : bundle.createSmoothScroll(), host, calm);
      canvas.addEventListener('webglcontextlost', () => this.fail(), {
        signal: this.leaving.signal,
      });
      this.paused.set(!calm && this.wasPaused());
      this.runner.setPaused(this.paused());
      this.live.set(true);
      this.runner.start();
      canvas.classList.add('drawn');
    } catch (error) {
      this.fail();
      this.errors.handleError(error);
    }
  }

  /** What follows the story outside the canvas. */
  private follow(scene: number): void {
    const flood = floodAt(scene);
    this.flood().nativeElement.style.opacity = String(flood);
    this.header.day.set(flood > 0.5);
    const lastAct = this.story().querySelector<HTMLElement>('[data-fades]');
    if (lastAct) {
      lastAct.style.opacity = String(lastActOpacityAt(scene));
    }
    // At the end of the page the whole picture moves up with the story, above the footer.
    const lift = Math.max(0, window.innerHeight - this.story().getBoundingClientRect().bottom);
    this.canvas().nativeElement.style.transform = lift ? `translateY(${-lift}px)` : '';
  }

  private fail(): void {
    this.stop();
    this.failed.set(true);
  }

  private stop(): void {
    this.runner?.destroy();
    this.runner = undefined;
    this.live.set(false);
    this.header.day.set(false);
  }

  private wasPaused(): boolean {
    try {
      return sessionStorage.getItem(PAUSED_KEY) === 'true';
    } catch {
      return false;
    }
  }

  /** The page and all it needs to be read come first. */
  private loaded(): Promise<void> {
    return new Promise((resolve) => {
      if (document.readyState === 'complete') {
        resolve();
      } else {
        window.addEventListener('load', () => resolve(), { once: true });
      }
    });
  }

  private idle(): Promise<void> {
    return new Promise((resolve) => {
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(() => resolve(), { timeout: 500 });
      } else {
        setTimeout(resolve);
      }
    });
  }
}
