import { HOME_CONTENT } from '../../../content/home-content';
import { scenePalette, sceneLabels } from './scene-texts';

describe('scene texts', () => {
  it('breaks a message where its text says so', () => {
    const { chat } = sceneLabels();

    expect(chat).toHaveLength(HOME_CONTENT.scene.chat.length);
    expect(chat.flat().join('')).not.toContain('|');
  });

  it('draws twelve different free times of the demo week', () => {
    const { slots } = sceneLabels();

    expect(slots).toHaveLength(12);
    expect(new Set(slots.map((slot) => `${slot.day} ${slot.time}`)).size).toBe(12);
    expect(slots.every((slot) => /^\d\d:\d\d$/.test(slot.time))).toBe(true);
  });

  it('takes its colors from the design tokens', () => {
    const styles = {
      getPropertyValue: (name: string) => ` value of ${name}`,
    } as unknown as CSSStyleDeclaration;

    expect(scenePalette(styles).pine).toBe('value of --color-pine-900');
  });
});
