import { ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HomeStage } from './home-stage';
import { SceneBundle, SceneView } from './scene/scene-contract';
import { SCENE_LOADER } from './scene/scene-loader';

describe('HomeStage', () => {
  let view: SceneView;
  let scroll: { raf: () => void; destroy: () => void };
  let bundle: SceneBundle;
  const errors = { handleError: vi.fn() };

  beforeEach(() => {
    view = { resize: vi.fn(), draw: vi.fn(), dispose: vi.fn() };
    scroll = { raf: vi.fn(), destroy: vi.fn() };
    bundle = {
      createView: vi.fn(async () => view),
      createSmoothScroll: vi.fn(() => scroll),
    };
    vi.stubGlobal('WebGL2RenderingContext', vi.fn());
    errors.handleError.mockClear();
    sessionStorage.clear();
  });

  afterEach(() => vi.unstubAllGlobals());

  async function render(load: () => Promise<SceneBundle>, reducedMotion = false) {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('reduced-motion') ? reducedMotion : true,
    }));
    TestBed.configureTestingModule({
      providers: [
        { provide: SCENE_LOADER, useValue: load },
        { provide: ErrorHandler, useValue: errors },
      ],
    });
    const fixture = TestBed.createComponent(HomeStage);
    fixture.componentRef.setInput('story', document.createElement('div'));
    fixture.detectChanges();
    const stage = fixture.componentInstance;
    await vi.waitFor(() => expect(stage.live() || stage.failed()).toBe(true));
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const pause = () => element.querySelector<HTMLButtonElement>('.pause');
    return { fixture, stage, element, pause };
  }

  it('starts the scene behind the story and hides the canvas from screen readers', async () => {
    const { stage, element, pause } = await render(async () => bundle);

    expect(stage.live()).toBe(true);
    expect(element.querySelector('canvas')?.getAttribute('aria-hidden')).toBe('true');
    expect(pause()).not.toBeNull();
    expect(bundle.createSmoothScroll).toHaveBeenCalled();
  });

  it('remembers for the visit that the motion was stopped', async () => {
    const { fixture, pause } = await render(async () => bundle);
    const label = pause()?.textContent;

    pause()?.click();
    fixture.detectChanges();

    expect(pause()?.textContent).not.toBe(label);
    expect(sessionStorage.getItem('scene-paused')).toBe('true');
  });

  it('leaves the scroll alone and offers no pause with reduced motion', async () => {
    const { pause } = await render(async () => bundle, true);

    expect(bundle.createSmoothScroll).not.toHaveBeenCalled();
    expect(pause()).toBeNull();
  });

  it('keeps the page static when the scene cannot be downloaded', async () => {
    const { stage } = await render(() => Promise.reject(new Error('offline')));

    expect(stage.failed()).toBe(true);
    expect(stage.live()).toBe(false);
    expect(errors.handleError).toHaveBeenCalled();
  });

  it('does not download the scene in a browser without WebGL', async () => {
    vi.stubGlobal('WebGL2RenderingContext', undefined);
    Reflect.deleteProperty(window, 'WebGL2RenderingContext');
    const load = vi.fn(async () => bundle);

    const { stage } = await render(load);

    expect(stage.failed()).toBe(true);
    expect(load).not.toHaveBeenCalled();
  });

  it('keeps the page static when the renderer cannot start', async () => {
    bundle.createView = () => Promise.reject(new Error('no context'));

    const { stage } = await render(async () => bundle);

    expect(stage.failed()).toBe(true);
  });

  it('turns back into a static page when the context is lost', async () => {
    const { stage, element } = await render(async () => bundle);

    element.querySelector('canvas')?.dispatchEvent(new Event('webglcontextlost'));

    expect(stage.failed()).toBe(true);
    expect(view.dispose).toHaveBeenCalled();
  });

  it('releases the scene and the smooth scroll when the page is left', async () => {
    const { fixture } = await render(async () => bundle);

    fixture.destroy();

    expect(view.dispose).toHaveBeenCalled();
    expect(scroll.destroy).toHaveBeenCalled();
  });
});
