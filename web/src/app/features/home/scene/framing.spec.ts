import { CAMERA_DISTANCE, frameScene, Screen, VIEW_HEIGHT } from './framing';
import { AGENT_PATH } from './scene-layout';
import { floodAt } from './scroll-progress';

const PHONES: readonly (readonly [number, number])[] = [
  [320, 640],
  [375, 667],
  [390, 844],
  [430, 932],
];
const WIDE: readonly (readonly [number, number])[] = [
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [2560, 1080],
];

const screen = ([width, height]: readonly [number, number]): Screen => ({
  width,
  height,
  textTops: [0, height * 0.5, height * 0.52, height * 0.5, 0, 0],
});

/** Screen pixels of a point of the scene at depth zero or nearer. */
function project(x: number, y: number, z: number, { width, height }: Screen) {
  const unit = (height / VIEW_HEIGHT) * (CAMERA_DISTANCE / (CAMERA_DISTANCE - z));
  return { x: width / 2 + x * unit, y: height / 2 - y * unit, unit };
}

describe('framing', () => {
  it('brings the next picture up from under the text that leaves, on a phone', () => {
    const phone = screen(PHONES[2]);

    for (const act of [0, 1, 2]) {
      const arrived = frameScene(act + 1, phone).lift;
      const onTheWay = [0.5, 0.75].map((part) => frameScene(act + part, phone).lift);

      expect(onTheWay[0]).toBeLessThan(onTheWay[1]);
      expect(onTheWay[1]).toBeLessThan(arrived);
    }
  });

  it.each(WIDE)('keeps the whole invoice beside the text at %i x %i', (width, height) => {
    const view = screen([width, height]);
    const { side, size } = frameScene(3, view);

    const left = project(side - 2.55 * size, 0, -0.5 * size, view).x;
    const right = project(side + 2.65 * size, 0, 0.75 * size, view).x;

    expect(left).toBeGreaterThanOrEqual(Math.min(width * 0.52, 760));
    expect(right).toBeLessThanOrEqual(width);
  });

  it.each(PHONES)('keeps the calendar below the pause button at %i x %i', (width, height) => {
    const view = screen([width, height]);
    const { lift, size } = frameScene(2, view);

    expect(project(0, lift + 2.3 * size, 0, view).y).toBeGreaterThan(116);
  });

  it.each([...PHONES, ...WIDE])(
    'covers the screen with the sphere whenever the yellow is half there, at %i x %i',
    (width, height) => {
      const view = screen([width, height]);
      const sphere = AGENT_PATH[4];
      for (let scene = 3.86; scene <= 4.38; scene += 0.01) {
        if (floodAt(scene) >= 1) {
          continue;
        }
        const { side, lift, size } = frameScene(scene, view);
        const [x, y, z] = sphere.position;
        const distance = CAMERA_DISTANCE - z * size;
        const radius = sphere.radius * size;
        const centre = project(side + x * size, lift + y * size, z * size, view);
        // The outline of a near sphere is wider than its radius.
        const apparent = (radius * distance) / Math.sqrt(distance ** 2 - radius ** 2);
        const farthest = Math.hypot(
          Math.max(centre.x, width - centre.x),
          Math.max(centre.y, height - centre.y),
        );
        expect(apparent * centre.unit).toBeGreaterThan(farthest);
      }
    },
  );
});
