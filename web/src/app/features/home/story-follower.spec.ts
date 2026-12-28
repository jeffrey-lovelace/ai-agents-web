import { signal } from '@angular/core';
import { StoryFollower } from './story-follower';

describe('StoryFollower', () => {
  function setUp(yellowTop = 900) {
    const story = document.createElement('div');
    story.innerHTML = '<div data-fades></div><section data-yellow></section>';
    const lastAct = story.querySelector<HTMLElement>('[data-fades]') as HTMLElement;
    const yellow = story.querySelector('[data-yellow]') as HTMLElement;
    const canvas = document.createElement('canvas');
    const flood = document.createElement('div');
    const day = signal(false);
    const writtenAtRead: string[] = [];
    const box = (top: number, bottom: number) => () => {
      writtenAtRead.push(flood.style.opacity + lastAct.style.opacity + canvas.style.transform);
      return { top, bottom } as DOMRect;
    };
    story.getBoundingClientRect = box(-100, window.innerHeight - 50);
    yellow.getBoundingClientRect = box(yellowTop, yellowTop + 1200);
    const follower = new StoryFollower(window, story, canvas, flood, day);
    return { follower, lastAct, canvas, flood, day, writtenAtRead };
  }

  it('reads the layout before it writes any style', () => {
    const { follower, writtenAtRead } = setUp();

    follower.follow(4);

    expect(writtenAtRead).toEqual(['', '']);
  });

  it('covers the canvas in yellow, hides the last act and lifts the picture at the end', () => {
    const { follower, lastAct, canvas, flood, day } = setUp();

    follower.follow(4);

    expect(flood.style.opacity).toBe('1');
    expect(lastAct.style.opacity).toBe('0');
    expect(canvas.style.transform).toBe('translateY(-50px)');
    expect(day()).toBe(true);
  });

  it('turns the header yellow while the yellow block is under it, without the flood', () => {
    const { follower, day } = setUp(0);

    follower.follow(5);

    expect(day()).toBe(true);
  });

  it('leaves nothing behind when the scene stops', () => {
    const { follower, lastAct, canvas, flood, day } = setUp();
    follower.follow(4);

    follower.clear();

    expect([flood.style.opacity, lastAct.style.opacity, canvas.style.transform]).toEqual([
      '',
      '',
      '',
    ]);
    expect(day()).toBe(false);
  });
});
