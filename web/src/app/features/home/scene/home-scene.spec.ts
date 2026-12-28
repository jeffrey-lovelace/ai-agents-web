import { WebGLRenderer } from 'three';
import { HomeScene } from './home-scene';
import { SceneRequest } from './scene-contract';

describe('HomeScene', () => {
  it('gives the context back when the scene cannot be built', async () => {
    const renderer = {
      debug: {},
      shadowMap: {},
      setClearColor: vi.fn(),
      dispose: vi.fn(),
      forceContextLoss: vi.fn(),
    };
    let waits = 0;
    const color = '#000000';
    const request = {
      canvas: document.createElement('canvas'),
      palette: { pine: color, white: color, tape: color, glow: color },
      compact: true,
      // The first wait is before the renderer exists; the build fails at its own first one.
      idle: () => (++waits === 1 ? Promise.resolve() : Promise.reject(new Error('lost'))),
    } as unknown as SceneRequest;

    const built = HomeScene.create(request, () => renderer as unknown as WebGLRenderer);

    await expect(built).rejects.toThrow('lost');
    expect(renderer.dispose).toHaveBeenCalled();
    expect(renderer.forceContextLoss).toHaveBeenCalled();
  });
});
