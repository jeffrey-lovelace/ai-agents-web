import { BOOKED_SLOT_INDEX, planPieces, SCENE_COUNT } from './scene-layout';

const pieces = planPieces([1, 2, 1, 1]);
const of = (kind: string) => pieces.filter((piece) => piece.kind === kind);

describe('scene layout', () => {
  it('gives every piece a place in every scene', () => {
    expect(pieces).toHaveLength(31);
    expect(pieces.every((piece) => piece.stations.length === SCENE_COUNT)).toBe(true);
    expect(pieces.every((piece) => piece.lag >= 0 && piece.lag < 1)).toBe(true);
  });

  it('makes a message of two lines taller than one of a single line', () => {
    expect(of('chat')[1].size[1]).toBeGreaterThan(of('chat')[0].size[1]);
  });

  it('shows in each scene only the pieces of its work', () => {
    const shown = (scene: number) => [
      ...new Set(
        pieces.filter((piece) => piece.stations[scene].scale > 0).map((piece) => piece.kind),
      ),
    ];
    expect(shown(1)).toEqual(['chat']);
    expect(shown(2)).toEqual(['slot']);
    expect(shown(3)).toEqual(['paper', 'cell']);
    expect(shown(4)).toEqual([]);
    expect(shown(5)).toHaveLength(6);
  });

  it('keeps the calendar slots apart and lifts the booked one', () => {
    const places = of('slot').map((piece) => piece.stations[2].position);
    expect(new Set(places.map(([x, y]) => `${x} ${y}`)).size).toBe(12);
    expect(places[BOOKED_SLOT_INDEX][2]).toBeGreaterThan(places[0][2]);
  });
});
