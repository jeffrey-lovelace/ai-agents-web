import { WritableSignal } from '@angular/core';
import { floodAt, lastActOpacityAt } from './scene/scroll-progress';

/** How far from the top of the screen the header's words are. */
const HEADER_LINE = 32;

/** What follows the story outside the canvas: the flat yellow, the last act, the header and the end. */
export class StoryFollower {
  constructor(
    private readonly window: Window,
    private readonly story: HTMLElement,
    private readonly canvas: HTMLElement,
    private readonly flood: HTMLElement,
    private readonly day: WritableSignal<boolean>,
  ) {}

  follow(scene: number): void {
    // Every read comes before the first write, so that a frame lays the page out only once.
    const lastAct = this.lastAct();
    const yellow = this.story.querySelector('[data-yellow]')?.getBoundingClientRect();
    // At the end of the page the whole picture moves up with the story, above the footer.
    const lift = Math.max(0, this.window.innerHeight - this.story.getBoundingClientRect().bottom);
    const flood = floodAt(scene);
    const underHeader = !!yellow && yellow.top <= HEADER_LINE && yellow.bottom > HEADER_LINE;

    this.flood.style.opacity = String(flood);
    if (lastAct) {
      lastAct.style.opacity = String(lastActOpacityAt(scene));
    }
    this.canvas.style.transform = lift ? `translateY(${-lift}px)` : '';
    this.day.set(flood > 0.5 || underHeader);
  }

  /** Leaves the page as it is without a scene. */
  clear(): void {
    const lastAct = this.lastAct();
    if (lastAct) {
      lastAct.style.opacity = '';
    }
    this.flood.style.opacity = '';
    this.canvas.style.transform = '';
    this.day.set(false);
  }

  private lastAct(): HTMLElement | null {
    return this.story.querySelector<HTMLElement>('[data-fades]');
  }
}
