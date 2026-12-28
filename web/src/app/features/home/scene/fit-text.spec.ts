import { fittedSize } from './fit-text';

const widthAt = (line: string) => line.length * 0.5;

describe('fitted text', () => {
  it('keeps the designed size when the lines fit', () => {
    expect(fittedSize(['abc'], 100, 20, widthAt)).toBe(20);
  });

  it('shrinks until the longest line of a translation fits', () => {
    const size = fittedSize(['abc', 'a much longer line'], 90, 20, widthAt);

    expect(size).toBe(10);
  });
});
