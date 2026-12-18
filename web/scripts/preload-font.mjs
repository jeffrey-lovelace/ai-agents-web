// Adds a preload of the main font to a page, so the text does not wait for the stylesheet to find it.
// The font file has a hash in its name, so only the build knows it.

/** The Latin subset of the display and text font: the one that Spanish, English and Portuguese need. */
export const MAIN_FONT_PATTERN = /^archivo-latin-wdth-normal-.*\.woff2$/;

/** The link, relative to the base address of the page, as the stylesheet reaches it: `media/<file>`. */
export function preloadLink(fileName) {
  return `<link rel="preload" href="media/${fileName}" as="font" type="font/woff2" crossorigin>`;
}

/** Puts the link before the stylesheet. A page that already has it, or has no head, stays as it is. */
export function withFontPreload(html, fileName) {
  const link = preloadLink(fileName);
  if (html.includes(link) || !html.includes('<link rel="stylesheet"')) {
    return html;
  }
  return html.replace('<link rel="stylesheet"', `${link}<link rel="stylesheet"`);
}

/** The main font among the files of a `media` folder. A build without it must fail, not preload a missing file. */
export function findMainFont(files, folder) {
  const font = files.find((file) => MAIN_FONT_PATTERN.test(file));
  if (!font) {
    throw new Error(`No file matching ${MAIN_FONT_PATTERN} in ${folder}: the font was not built.`);
  }
  return font;
}
