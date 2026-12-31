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
import { GRAPHICS_SUPPORT } from './scene/graphics-support';
import { SceneBundle, SceneView } from './scene/scene-contract';
import { SCENE_LOADER } from './scene/scene-loader';
import { SceneRunner } from './scene/scene-runner';
import { scenePalette, sceneLabels } from './scene/scene-texts';
import { StoryFollower } from './story-follower';

/** Where the visitor's choice to stop the motion is kept until the tab is closed. */
const PAUSED_KEY = 'scene-paused';
/** A shorter screen cannot hold a pinned text, so the story is a plain page there. Also in the styles. */
const PINNED_QUERY = '(min-height: 36rem)';
const CALM_QUERY = '(prefers-reduced-motion: reduce)';

/** The scene once it is built: it is kept while the screen cannot show it. */
interface BuiltScene {
  readonly bundle: SceneBundle;
  readonly view: SceneView;
}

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
  private readonly graphics = inject(GRAPHICS_SUPPORT);
  private readonly errors = inject(ErrorHandler);
  private readonly header = inject(HeaderState);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly flood = viewChild.required<ElementRef<HTMLElement>>('flood');
  private runner?: SceneRunner;
  private follower?: StoryFollower;
  private building?: Promise<BuiltScene | undefined>;
  private built?: BuiltScene;
  private tall?: MediaQueryList;
  private reducedMotion?: MediaQueryList;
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
    afterNextRender(() => this.watchScreen());
    inject(DestroyRef).onDestroy(() => {
      this.leaving.abort();
      this.release();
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

  /** The scene follows the screen: turning a phone, zooming or asking for less motion changes it. */
  private watchScreen(): void {
    if (!window.matchMedia) {
      return;
    }
    this.tall = window.matchMedia(PINNED_QUERY);
    this.reducedMotion = window.matchMedia(CALM_QUERY);
    for (const query of [this.tall, this.reducedMotion]) {
      query.addEventListener('change', () => void this.sync(), { signal: this.leaving.signal });
    }
    void this.sync();
  }

  private async sync(): Promise<void> {
    this.stop();
    if (this.failed() || !this.tall?.matches) {
      return;
    }
    // Where nothing can be drawn the scene is not downloaded, and no renderer fails in the console.
    if (!this.built && !this.graphics()) {
      this.failed.set(true);
      return;
    }
    this.building ??= this.build();
    const scene = await this.building;
    if (!scene || this.gone() || !this.tall.matches) {
      return;
    }
    // Another change may have started it while this one waited.
    this.stop();
    this.run(scene);
  }

  private async build(): Promise<BuiltScene | undefined> {
    const canvas = this.canvas().nativeElement;
    // Listened from before the context exists: it can be lost while the scene is being built.
    canvas.addEventListener('webglcontextlost', () => this.fail(), {
      signal: this.leaving.signal,
    });
    try {
      await this.loaded();
      await this.idle();
      const bundle = await this.loader();
      await document.fonts?.load("600 20px 'Archivo Variable'");
      const view = await bundle.createView({
        canvas,
        palette: scenePalette(getComputedStyle(document.documentElement)),
        labels: sceneLabels(),
        compact: window.innerWidth <= WIDE,
        idle: () => this.idle(),
      });
      // The first frame uploads everything, so it gets a task of its own.
      await this.idle();
      if (view.lost()) {
        this.fail();
      }
      if (this.gone()) {
        view.dispose();
        return undefined;
      }
      this.built = { bundle, view };
      return this.built;
    } catch (error) {
      this.fail();
      this.errors.handleError(error);
      return undefined;
    }
  }

  /** A scene that cannot start leaves the static page, as one that cannot be built does. */
  private run(scene: BuiltScene): void {
    try {
      this.startRunner(scene);
    } catch (error) {
      this.fail();
      this.errors.handleError(error);
    }
  }

  private startRunner({ bundle, view }: BuiltScene): void {
    const canvas = this.canvas().nativeElement;
    const calm = this.reducedMotion?.matches ?? false;
    this.calm.set(calm);
    this.follower ??= new StoryFollower(
      window,
      this.story(),
      canvas,
      this.flood().nativeElement,
      this.header.day,
    );
    const follower = this.follower;
    const host = new BrowserSceneHost(window, canvas, this.story(), (scene) =>
      follower.follow(scene),
    );
    this.runner = new SceneRunner(view, calm ? null : bundle.createSmoothScroll(), host, calm);
    this.paused.set(!calm && this.wasPaused());
    this.runner.setPaused(this.paused());
    this.live.set(true);
    this.runner.start();
    canvas.classList.add('drawn');
  }

  /** True once there is nothing left to draw for. */
  private gone(): boolean {
    return this.leaving.signal.aborted || this.failed();
  }

  private fail(): void {
    if (this.failed()) {
      return;
    }
    this.failed.set(true);
    this.release();
  }

  private stop(): void {
    this.runner?.stop();
    this.runner = undefined;
    this.follower?.clear();
    this.live.set(false);
  }

  private release(): void {
    this.stop();
    this.built?.view.dispose();
    this.built = undefined;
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
