# Visual identity

The business fits agents to each company, so the identity comes from measuring: a dimension line, like the one
on a technical drawing, with an agent fitted exactly between its two ends. The symbol is that line inside a pine
tile, so it reads at 16px and works as an avatar and favicon.

The name "Agentes a medida" is provisional. The symbol does not depend on it. Options for a name that works in
the three languages: [name-options.md](name-options.md).

## Logo

| File                                                                                                         | Use                                            |
| ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| <img src="../../web/public/brand/logo.svg" width="220" alt="Logo"> `logo.svg`                                | Default, on light backgrounds                  |
| `logo-reversed.svg`                                                                                          | On pine green or dark backgrounds (light tile) |
| <img src="../../web/public/brand/logo-mark.svg" width="48" alt="Symbol"> `logo-mark.svg`                     | Symbol alone, when the name is already visible |
| `logo-mark-reversed.svg`                                                                                     | Symbol alone, on dark backgrounds              |
| <img src="../../web/public/brand/logo-mark-mono.svg" width="48" alt="One-color symbol"> `logo-mark-mono.svg` | One-color printing                             |
| <img src="../../web/public/favicon.svg" width="32" alt="Favicon"> `favicon.svg`                              | Browser tab and profile pictures               |

The files are in `web/public/brand/`, except `favicon.svg`, which is in `web/public/`.

- Chosen from three options in `docs/brand/logo-options/` (`preview.png` shows them side by side). The tile
  with the dimension line won because it stays legible at 16px and needs no extra background. Do not bring
  back the other two without a reason.
- Clear space around the logo: a quarter of its height.
- Minimum height: 24px for the logo and 16px for the symbol.
- Do not stretch it, rotate it, change its colors, add effects or place it on a busy photo.
- The letters are outlines of Archivo (weight 680, width 112%), so the files need no font. To change the name,
  set it in Archivo with those values, convert it to outlines in both logo files, and update `brandName` in
  `web/src/app/content/site-content.ts` and the title in `web/src/index.html`.

## Color

`web/src/styles/tokens.css` is the source of truth.

| Swatch                                   | Token                 | Value     | Use                                    |
| ---------------------------------------- | --------------------- | --------- | -------------------------------------- |
| ![pine 900](swatches/pine-900.svg)       | `--color-pine-900`    | `#0b2f2a` | Footer, hover on main actions          |
| ![pine 700](swatches/pine-700.svg)       | `--color-pine-700`    | `#14524a` | Brand color, main actions, links       |
| ![pine 500](swatches/pine-500.svg)       | `--color-pine-500`    | `#2b7a6e` | Icons and focus ring                   |
| ![pine 100](swatches/pine-100.svg)       | `--color-pine-100`    | `#dcebe6` | Success messages, labels, text on pine |
| ![tape 400](swatches/tape-400.svg)       | `--color-tape-400`    | `#ffc933` | The agent, actions on dark backgrounds |
| ![tape 300](swatches/tape-300.svg)       | `--color-tape-300`    | `#ffd866` | Hover of yellow actions                |
| ![ink](swatches/ink.svg)                 | `--color-ink`         | `#10211d` | Text                                   |
| ![slate](swatches/slate.svg)             | `--color-slate`       | `#4d605b` | Secondary text                         |
| ![control](swatches/control.svg)         | `--color-control`     | `#73857f` | Field borders                          |
| ![line](swatches/line.svg)               | `--color-line`        | `#cbd7d3` | Dividers and card borders              |
| ![chalk](swatches/chalk.svg)             | `--color-chalk`       | `#f3f7f5` | Alternate sections                     |
| ![danger](swatches/danger.svg)           | `--color-danger`      | `#b3261e` | Errors only                            |
| ![danger soft](swatches/danger-soft.svg) | `--color-danger-soft` | `#fbeceb` | Background of error messages           |

Measured contrast:

| Pair                      | Ratio     |
| ------------------------- | --------- |
| Ink on white              | 16.7      |
| Slate on white / on chalk | 6.7 / 6.2 |
| White on pine 700         | 9.0       |
| Pine 100 on pine 700      | 7.3       |
| Ink on tape 400           | 10.9      |
| Danger on danger soft     | 5.7       |
| Pine 500 on white         | 5.1       |
| Control border on white   | 3.9       |

Text needs 4.5 and borders or icons need 3. Yellow never carries text on a light background. There is no dark
theme.

## Typography

One family, [Archivo](https://fonts.google.com/specimen/Archivo) (SIL Open Font License), in two widths: 112%
for headings and 100% for text. It is served from our own site, so no visitor data goes to a font provider.

| Token         | Size       | Use                                              |
| ------------- | ---------- | ------------------------------------------------ |
| `--text-4xl`  | 40 to 76px | Home and page titles, weight 680                 |
| `--text-3xl`  | 36 to 60px | Large titles inside content, weight 680          |
| `--text-2xl`  | 28 to 38px | Section title, weight 680                        |
| `--text-xl`   | 24px       | Card title                                       |
| `--text-lg`   | 20px       | Introductions and subtitles                      |
| `--text-base` | 17px       | Text, weight 400; buttons and labels, weight 620 |
| `--text-sm`   | 15px       | Notes and field errors                           |

Sentence case everywhere. Lines of text stay under 65 characters.

## Shape and space

- Spacing follows the `--space-*` tokens, on a 4px scale. `--space-section` separates sections.
- Corners use `--radius` (6px). Only the agent is a circle.
- No shadows or gradients. Background and thin lines separate areas. The one pattern is the hairline grid
  (`.grid-paper`, tokens `--grid-*`), like graph paper: behind page titles and the home hero only.
- Cards (`.card`) have a thin border and a 3px pine top edge; `.icon-tile` holds an icon in pine 100. Use them
  for parallel items such as services and packages, not for single paragraphs.
- The home hero is pine 900 with a yellow action; its secondary button is outlined in pine 100. Beside the text
  it shows `app-sample-chat`: an invented chat built in HTML, marked "Ejemplo", with no real names and no
  third-party logos. Use the same style for any other product example.
- `--radius-bubble` is for chat bubbles only. A note under a group of cards is an `aside` with a pine 500 left
  edge, full width, not a fourth card.
- Fonts: Archivo is self-hosted, preloaded and `font-display: swap`. Until it arrives, text is set in Arial
  scaled to the same width (`Archivo Fallback` for text and buttons, `Archivo Display Fallback` for titles, in `base.css`), so lines do not
  move. If the type scale or the font changes, measure the two factors again.
- Social card: `web/public/brand/social-share-{es,en,pt}.png` (1200x630) is made from
  `docs/brand/social-share-template.html`; change its text and screenshot it at 1200x630 for each language.
- The dimension line appears in the logo, the home diagram and the steps of the process. Use it only where
  something is measured, fitted or in sequence.

## Icons

[Lucide](https://lucide.dev) (ISC License): 24px grid, 2px stroke, round ends. They take the color of the text.
Never use emojis or mix in another family.

To add one, put its Lucide name in `web/scripts/icons.json` and run `npm run icons`. That updates the sprite
and the `IconName` type, so a name that does not exist fails the build.

```html
<app-icon name="calendar-check" />
```

Icons are decorative and hidden from screen readers. Put the meaning in the text next to them.

## Components

In `web/src/app/shared/ui/`. Field and button styles are in `web/src/styles/components.css`.

| Component        | Example                                                                                                            | Use                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| Button           | `<a appButton variant="secondary" routerLink="/servicios">`                                                        | `primary` once per area, `secondary` next to it, `accent` on dark                       |
| Icon             | `<app-icon name="check" />`                                                                                        | Size with `--icon-size`                                                                 |
| Alert            | `<app-alert tone="error">`                                                                                         | `success` or `error`, announced by screen readers                                       |
| Page header      | `<app-page-header [heading]="..." [intro]="..." />`                                                                | Top of every inner page                                                                 |
| Section heading  | `<app-section-heading [heading]="..." />`                                                                          | Title and optional introduction                                                         |
| Price card       | `<app-price-card [view]="..." [priceLabel]="..." [detailsSummary]="..." [requestLabel]="..." (requested)="..." />` | One package: price under the name, short facts, folded details; rows align across cards |
| Call to action   | `<app-call-to-action />`                                                                                           | End of every page except contact and the guide                                          |
| Guide invitation | `<app-guide-invitation />`                                                                                         | Leads undecided visitors to the guide                                                   |
| Field            | `.field`, `.field__label`, `.field__control`, `.field__error`                                                      | Label above, error below, linked with `aria-describedby`                                |

## Voice

Plain Spanish, with "tú", as one business owner talks to another. Write it in Spanish first, then translate it
in the same change: plain English with an informal "you", and Brazilian Portuguese with "você". The brand name
is not translated. Say what the agent does before how it works.
Buttons name the action: "Enviar mensaje". Errors say what happened and what to do. No invented figures,
customers or guarantees.
