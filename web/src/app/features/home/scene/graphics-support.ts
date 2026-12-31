import { DOCUMENT, inject, InjectionToken } from '@angular/core';

/**
 * Whether this browser gives the scene a graphics context. The type can exist while WebGL is turned off or the
 * graphics card is refused, so only asking for a context tells.
 */
export function canDrawScene(document: Document): boolean {
  const context = document.createElement('canvas').getContext('webgl2');
  // The browser allows few live contexts: the probe gives its own back.
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return context !== null;
}

export const GRAPHICS_SUPPORT = new InjectionToken<() => boolean>('GRAPHICS_SUPPORT', {
  providedIn: 'root',
  factory: () => {
    const document = inject(DOCUMENT);
    return () => canDrawScene(document);
  },
});
