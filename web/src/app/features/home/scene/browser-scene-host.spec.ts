import { BrowserSceneHost } from './browser-scene-host';
import { SceneListener } from './scene-runner';

describe('BrowserSceneHost', () => {
  it('stops calling back once it is told to stop watching', () => {
    const listener: SceneListener = {
      resized: vi.fn(),
      scrolled: vi.fn(),
      pointed: vi.fn(),
      shown: vi.fn(),
    };
    const host = new BrowserSceneHost(
      window,
      document.createElement('canvas'),
      document.createElement('div'),
      () => undefined,
    );
    const stop = host.watch(listener);

    stop();
    window.dispatchEvent(new Event('resize'));
    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new MouseEvent('pointermove'));
    document.dispatchEvent(new Event('visibilitychange'));

    expect(listener.resized).not.toHaveBeenCalled();
    expect(listener.scrolled).not.toHaveBeenCalled();
    expect(listener.pointed).not.toHaveBeenCalled();
  });
});
