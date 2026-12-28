import Lenis from 'lenis';
import { HomeScene } from './home-scene';
import { SceneBundle } from './scene-contract';

/** Everything that is downloaded after the page is shown, in one lazy chunk. */
export const SCENE_BUNDLE: SceneBundle = {
  createView: (request) => HomeScene.create(request),
  // Only the wheel is smoothed: touch and keyboard scrolling stay the browser's own.
  createSmoothScroll: () => new Lenis({ lerp: 0.09, syncTouch: false, anchors: false }),
};
