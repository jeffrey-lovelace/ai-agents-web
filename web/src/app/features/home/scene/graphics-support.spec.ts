import { canDrawScene } from './graphics-support';

describe('canDrawScene', () => {
  const documentGiving = (context: unknown) =>
    ({ createElement: () => ({ getContext: () => context }) }) as unknown as Document;

  it('is false where the browser gives no context', () => {
    expect(canDrawScene(documentGiving(null))).toBe(false);
  });

  it('is true where it gives one, and returns it', () => {
    const loseContext = vi.fn();

    expect(canDrawScene(documentGiving({ getExtension: () => ({ loseContext }) }))).toBe(true);
    expect(loseContext).toHaveBeenCalled();
  });
});
