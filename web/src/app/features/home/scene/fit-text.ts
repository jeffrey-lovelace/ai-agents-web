/**
 * The size at which every line fits its piece: the designed size, or smaller when a translation is
 * longer. `widthAt` measures a line at a font size of 1.
 */
export function fittedSize(
  lines: readonly string[],
  maxWidth: number,
  size: number,
  widthAt: (line: string) => number,
): number {
  const longest = Math.max(...lines.map(widthAt));
  return longest * size <= maxWidth ? size : maxWidth / longest;
}
