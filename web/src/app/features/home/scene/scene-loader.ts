import { InjectionToken } from '@angular/core';
import { SceneBundle } from './scene-contract';

/** Downloads Three.js and Lenis. A token, so tests replace them and can make the download fail. */
export const SCENE_LOADER = new InjectionToken<() => Promise<SceneBundle>>('SCENE_LOADER', {
  providedIn: 'root',
  factory: () => () => import('./scene-bundle').then((module) => module.SCENE_BUNDLE),
});
