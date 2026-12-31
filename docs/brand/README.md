# Visual identity

The business fits agents to each company, so the identity comes from measuring: a dimension line, like the one
on a technical drawing, with an agent fitted exactly between its two ends. The symbol is that line inside a pine
tile, so it reads at 16px and works as an avatar and favicon.

The name is MyAgentHere: one word, never translated, spaced or hyphenated, in every language.

## Logo

| File                                                                                                         | Use                                            |
| ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| <img src="../../web/public/brand/logo.svg" width="220" alt="Logo"> `logo.svg`                                | Default, on light backgrounds                  |
| `logo-reversed.svg`                                                                                          | On pine green or dark backgrounds (light tile) |
| `logo-mono.svg`                                                                                              | One-color printing                             |
| <img src="../../web/public/brand/logo-mark.svg" width="48" alt="Symbol"> `logo-mark.svg`                     | Symbol alone, when the name is already visible |
| `logo-mark-reversed.svg`                                                                                     | Symbol alone, on dark backgrounds              |
| <img src="../../web/public/brand/logo-mark-mono.svg" width="48" alt="One-color symbol"> `logo-mark-mono.svg` | One-color printing, symbol alone               |
| <img src="../../web/public/favicon.svg" width="32" alt="Favicon"> `favicon.svg`                              | Browser tab and profile pictures               |

The files are in `web/public/brand/`, except `favicon.svg`, which is in `web/public/`.

### Wordmark

The three words are told apart by weight and color, without spaces, so the name still reads in one color.

| Part    | Archivo, width 112% | On white and yellow | On pine  | One color |
| ------- | ------------------- | ------------------- | -------- | --------- |
| `My`    | weight 430          | ink                 | white    | ink       |
| `Agent` | weight 780          | pine 700            | tape 400 | ink       |
| `Here`  | weight 430          | ink                 | white    | ink       |

- The letters are outlines (30 units on a 48 unit symbol, tracking -0.005em), so the files need no font.
  Change them in the logo files and in the social card template together.
- Clear space around the logo: a quarter of its height.
- Minimum height: 24px for the logo (139px wide) and 16px for the symbol. Where the logo does not fit, as in
  the header under 360px, use the symbol alone.
- In running text, write MyAgentHere with the three capitals and no other styling.

Do not:

- split the name, translate it or write it in all capitals or all lowercase;
- give the three words one weight, or tell them apart by color alone;
- put yellow letters on a light background;
- redraw the symbol, stretch or rotate the logo, add effects or place it on a busy photo.

## Color

`web/src/styles/tokens.css` is the source of truth.

| Swatch                                   | Token                 | Value     | Use                                    |
| ---------------------------------------- | --------------------- | --------- | -------------------------------------- |
| ![pine 900](swatches/pine-900.svg)       | `--color-pine-900`    | `#0b2f2a` | Pine fields, footer, hover on actions  |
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

| Token            | Size       | Use                                              |
| ---------------- | ---------- | ------------------------------------------------ |
| `--text-title`   | 36 to 96px | Page titles (`.display`)                         |
| `--text-section` | 32 to 60px | Section titles, service names, monthly amounts   |
| `--text-3xl`     | 32 to 52px | Prices on a price card, weight 680               |
| `--text-2xl`     | 28 to 38px | Other `h2`, weight 680                           |
| `--text-xl`      | 24px       | Card title                                       |
| `--text-lg`      | 20px       | Introductions and subtitles                      |
| `--text-base`    | 17px       | Text, weight 400; buttons and labels, weight 620 |
| `--text-sm`      | 15px       | Notes and field errors                           |

The home has its own larger scale, `--text-stage-hero`, `--text-stage` and `--text-stage-prices`. Every very
large title, name or price is `.display`: width 115% (`--width-stage`), weight 750.

Sentence case everywhere. Lines of text stay under 65 characters.

## Shape and space

- Spacing follows the `--space-*` tokens, on a 4px scale. `--space-section` separates sections.
- Pages are full-width fields, as on the home: `.on-pine` (every page title), `.on-yellow` (prices, the closing
  call to action), white and pine 100. Each sets the focus ring that shows on it. Cards and boxes are white
  `.piece`s laid on a field, with `--radius-piece` (24px). Buttons are pills; fields use 12px, small things
  `--radius` (6px).
- No shadows or gradients on flat pages. The home is the exception: its scene has light and shadow, and pine
  fades keep it from crossing text and the fixed header.
- Each page has one thing to remember, taken from its own content, never a grid of equal cards: the prices as
  the three packages with very large prices on yellow (`/precios`), the chat and agenda on the title's field (`/demos`), one field per
  service (`/servicios`), the answer time measured by a dimension line (`/contacto`), and four numbered
  questions (the guide).
- A 3px ink rule opens a list that is compared (packages, monthly costs, terms), and 1px lines part its rows.
- Invented examples are labelled as examples and use no real names.
- The demo chat and its agenda are two white pieces on the pine field, with the notice before the field.
- What is paid is said in three short lines above the cards (`app-pay-summary`), with what stops without support, and in
  full below them (`app-shared-terms`), so the first price stays near the top of a phone;
  "payments are not refundable" is also next to each price. Long explanations fold into native `details`
  whose summary says what is inside, and a link to an anchor opens them. Conditions, how to cancel and what
  stops without support stay open.

## Home story

One idea per screen, in this order: the disorder, the question answered, the appointment in the calendar, the
invoice data in a sheet, the prices on the yellow that the sphere leaves, and the logo with every piece in line.

- The canvas is decoration (`aria-hidden`): everything it shows is also said in text, and its words come from
  the content files. A `|` in a chat message breaks its line.
- Pine pieces are pine 400 (`--color-pine-400`), white and chalk; mint 300 is light only; yellow is the agent,
  the booked slot and the invoice total.
- On pine the main button is yellow and the other is outlined in pine 100.
- Text never shares its place with a piece: on the left of a wide screen, under the scene on a phone.
- One header for the whole site: pine, always on screen, with "Precios" and "Escríbenos" beside the menu button
  below 72rem. From 360px up the name stays too (the Portuguese action takes two lines). Escape, and
  focus moving on to the page, close the menu. The page on screen, or the part of the home, is underlined. On the home it lies over the story
  and turns yellow over the yellow. It carries no note about the language: the footer and the phone menu do.
- The first screen of the home says in its first heading who it is for and the three tasks, then what an agent
  is, then the price once and the price each month with "no reembolsables", and labels the invented data
  "Ejemplos". A one-time price never stands without the monthly one.
- The first screen and every act fit between the header and the bottom edge in the three languages at 1366x650, 1280x600 and 360x640,
  and on a phone leaves the scene its room above (`home-short.css`). Check those sizes when an act gets longer.
- The scene changes between two texts, never while one is pinned: it is never the example of a package other
  than the one being read. On a phone the next picture comes up from under the text that leaves.
- The yellow of the prices is a plain block that arrives while the sphere grows: no scroll position shows an
  empty screen.
- "Pausar animación" is on screen while something moves; on a phone it is only its icon, under the menu
  button, with the label read out. The choice lasts for the visit. No piece of an act may end up under it.
- After the conditions, on the yellow, "Cómo trabajamos" says the four steps along a dimension line.
- Before the canvas draws, and where it cannot, the first screen shows `app-opening-still`: WebP pictures of
  our own render in `web/public/scene/`, one per language for wide and for phones (740x800 and 585x705).
  Remake them when the opening scene or its words change: pause the scene, hide everything but the canvas and
  screenshot it at 1280x800 (keep the right 740px) and at 390x844 at 1.5x (keep the top 470px).
- Without the scene, and with reduced motion, see [ADR 11](../adr/0011-three-and-lenis-on-the-home-page.md).

- `--radius-bubble` is for chat bubbles, and `.chip` (on pine) for a ready-made question. A note under a group is an `aside` on pine 100.
- Fonts: Archivo is self-hosted, preloaded and `font-display: swap`. Until it arrives, text is set in Arial
  scaled to the same width (`Archivo Fallback` for text and buttons, `Archivo Display Fallback` for titles,
  `Archivo Stage Fallback` for `.display`, in `base.css`), so lines do not move. If the type scale or the font
  changes, measure the factors again.
- Social card: `web/public/brand/social-share-{es,en,pt}.png` (1200x630) is made from
  `docs/brand/social-share-template.html`; change its text and screenshot it at 1200x630 for each language.
- The dimension line (`.dimension` in `components.css`) marks only what is measured, fitted or in sequence: the
  logo, delivery times drawn to scale with `--share` against the longest one (packages), and steps in order.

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

| Component        | Example                                                                                                            | Use                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Button           | `<a appButton variant="secondary" routerLink="/servicios">`                                                        | `primary` once per area, `secondary` next to it, `accent` on dark                                            |
| Icon             | `<app-icon name="check" />`                                                                                        | Size with `--icon-size`                                                                                      |
| Alert            | `<app-alert tone="error">`                                                                                         | `success` or `error`, announced by screen readers                                                            |
| Page header      | `<app-page-header [heading]="..." [intro]="..." />`                                                                | Pine field of every inner page; `measured` sets the intro over a dimension line, `compact` leaves room below |
| Section heading  | `<app-section-heading [heading]="..." />`                                                                          | Title and optional introduction                                                                              |
| Price card       | `<app-price-card [view]="..." [priceLabel]="..." [detailsSummary]="..." [requestLabel]="..." (requested)="..." />` | White piece of the price sheet on yellow: name, price, delivery, scope, button; rows align across            |
| Call to action   | `<app-call-to-action />`                                                                                           | End of every page except contact and the guide                                                               |
| Guide invitation | `<app-guide-invitation />`                                                                                         | Leads undecided visitors to the guide                                                                        |
| Field            | `.field`, `.field__label`, `.field__control`, `.field__error`                                                      | Label above, error below, linked with `aria-describedby`                                                     |

## Voice

Plain Spanish, with "tú", as one business owner talks to another. Write it in Spanish first, then translate it
in the same change: plain English with an informal "you", and Brazilian Portuguese with "você". The brand name
is not translated. Say what the agent does before how it works.
A shop owner who never used AI must follow it. Do not sell with "automatización", "procesos",
"integraciones", "canal", "traspaso", "alcance" or "a medida", and offer nothing that no
package covers.
Buttons name the action: "Enviar mensaje". Errors say what happened and what to do. No invented figures,
customers or guarantees.
