import { ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HeaderState } from '../../core/layout/header-state';
import { HomeStage } from './home-stage';
import { GRAPHICS_SUPPORT } from './scene/graphics-support';
import { SceneBundle, SceneView } from './scene/scene-contract';
import { SCENE_LOADER } from './scene/scene-loader';

describe('HomeStage', () => {
  let view: SceneView;
  let scroll: { raf: () => void; destroy: () => void };
  let bundle: SceneBundle;
  const errors = { handleError: vi.fn() };
  let drawable: boolean;

  beforeEach(() => {
    view = { resize: vi.fn(), draw: vi.fn(), lost: vi.fn(() => false), dispose: vi.fn() };
    scroll = { raf: vi.fn(), destroy: vi.fn() };
    bundle = {
      createView: vi.fn(async () => view),
      createSmoothScroll: vi.fn(() => scroll),
    };
    drawable = true;
    errors.handleError.mockClear();
    sessionStorage.clear();
  });

  afterEach(() => vi.unstubAllGlobals());

  const fault = (): never => {
    throw new Error('broken');
  };

  class FakeQuery extends EventTarget {
    constructor(public matches: boolean) {
      super();
    }

    change(matches: boolean): void {
      this.matches = matches;
      this.dispatchEvent(new Event('change'));
    }
  }
  let tall: FakeQuery;
  let calm: FakeQuery;

  function mount(load: () => Promise<SceneBundle>, reducedMotion = false) {
    tall = new FakeQuery(true);
    calm = new FakeQuery(reducedMotion);
    vi.stubGlobal('matchMedia', (query: string) =>
      query.includes('reduced-motion') ? calm : tall,
    );
    TestBed.configureTestingModule({
      providers: [
        { provide: SCENE_LOADER, useValue: load },
        { provide: ErrorHandler, useValue: errors },
        { provide: GRAPHICS_SUPPORT, useValue: () => drawable },
      ],
    });
    const fixture = TestBed.createComponent(HomeStage);
    const story = document.createElement('div');
    story.innerHTML = '<div data-fades></div>';
    fixture.componentRef.setInput('story', story);
    fixture.detectChanges();
    return fixture;
  }

  async function render(load: () => Promise<SceneBundle>, reducedMotion = false) {
    const fixture = mount(load, reducedMotion);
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

  it.each([
    ['the first draw', () => vi.mocked(view.draw).mockImplementation(fault)],
    ['the smooth scroll', () => vi.mocked(bundle.createSmoothScroll).mockImplementation(fault)],
  ])('keeps the page static when %s fails', async (_part, arrange) => {
    arrange();

    const { stage } = await render(async () => bundle);

    expect(stage.failed()).toBe(true);
    expect(stage.live()).toBe(false);
    expect(view.dispose).toHaveBeenCalled();
    expect(errors.handleError).toHaveBeenCalled();
  });

  it('keeps the static page, without errors, where no graphics context can be had', async () => {
    drawable = false;
    const load = vi.fn(async () => bundle);

    const { stage } = await render(load);

    expect(stage.failed()).toBe(true);
    expect(load).not.toHaveBeenCalled();
    expect(errors.handleError).not.toHaveBeenCalled();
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

  it('stops on a screen too short for the story and starts again when it fits', async () => {
    const { stage, element } = await render(async () => bundle);
    const header = TestBed.inject(HeaderState);
    header.day.set(true);
    const canvas = element.querySelector('canvas') as HTMLCanvasElement;
    canvas.style.transform = 'translateY(-4px)';

    tall.change(false);

    expect(stage.live()).toBe(false);
    expect(scroll.destroy).toHaveBeenCalled();
    expect(header.day()).toBe(false);
    expect(canvas.style.transform).toBe('');
    expect(view.dispose).not.toHaveBeenCalled();

    tall.change(true);
    await vi.waitFor(() => expect(stage.live()).toBe(true));
    expect(bundle.createView).toHaveBeenCalledTimes(1);
  });

  it('stops the smooth scroll when reduced motion is turned on', async () => {
    const { fixture, pause } = await render(async () => bundle);

    calm.change(true);
    await vi.waitFor(() => expect(fixture.componentInstance.live()).toBe(true));
    fixture.detectChanges();

    expect(scroll.destroy).toHaveBeenCalled();
    expect(bundle.createSmoothScroll).toHaveBeenCalledTimes(1);
    expect(pause()).toBeNull();
  });

  it('gives up a context that was lost before the scene was ready', async () => {
    view.lost = () => true;

    const { stage } = await render(async () => bundle);

    expect(stage.failed()).toBe(true);
    expect(stage.live()).toBe(false);
    expect(view.dispose).toHaveBeenCalled();
  });

  it('hears a context that is lost while the scene is being built', async () => {
    let finish: (built: SceneView) => void = () => undefined;
    bundle.createView = vi.fn(() => new Promise<SceneView>((resolve) => (finish = resolve)));
    const fixture = mount(async () => bundle);
    await vi.waitFor(() => expect(bundle.createView).toHaveBeenCalled());

    fixture.nativeElement.querySelector('canvas').dispatchEvent(new Event('webglcontextlost'));
    finish(view);

    await vi.waitFor(() => expect(view.dispose).toHaveBeenCalled());
    expect(fixture.componentInstance.failed()).toBe(true);
    expect(bundle.createSmoothScroll).not.toHaveBeenCalled();
  });

  it('starts nothing when the page is left while the scene is being built', async () => {
    let finish: (built: SceneView) => void = () => undefined;
    bundle.createView = vi.fn(() => new Promise<SceneView>((resolve) => (finish = resolve)));
    const fixture = mount(async () => bundle);
    await vi.waitFor(() => expect(bundle.createView).toHaveBeenCalled());

    fixture.destroy();
    finish(view);

    await vi.waitFor(() => expect(view.dispose).toHaveBeenCalled());
    expect(bundle.createSmoothScroll).not.toHaveBeenCalled();
    expect(view.draw).not.toHaveBeenCalled();
  });

  it('stops listening to the screen and to the context when the page is left', async () => {
    const { fixture, stage, element } = await render(async () => bundle);
    const canvas = element.querySelector('canvas');

    fixture.destroy();
    canvas?.dispatchEvent(new Event('webglcontextlost'));
    tall.change(true);
    await new Promise((resolve) => setTimeout(resolve));

    expect(stage.failed()).toBe(false);
    expect(stage.live()).toBe(false);
    expect(bundle.createSmoothScroll).toHaveBeenCalledTimes(1);
  });

  it('moves what is outside the canvas with the story, from the first frame', async () => {
    const { fixture } = await render(async () => bundle);
    const story = fixture.componentInstance.story();

    expect(story.querySelector<HTMLElement>('[data-fades]')?.style.opacity).toBe('1');
  });
});
