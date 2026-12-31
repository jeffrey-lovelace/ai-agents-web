# 6. Three languages

Status: accepted, 2026-12-16

## Context

Visitors must be able to use the site in Spanish, English and Portuguese
([issue 19](https://github.com/jeffrey-lovelace/ai-agents-web/issues/19)), in the language of their device, and with
no untranslated text. The owner chose Angular i18n. The site is prerendered on the Free plan of Static Web Apps, its
CSP allows no inline scripts, and one build serves every environment. The Spanish addresses must not change.

## Decision

**Texts.** Angular i18n, with Spanish as the source. The content file marks its texts with `$localize` and the
templates with `i18n`. Translations live in `web/src/locale/messages.<language>.xlf`. Messages have no custom
identifiers: then a changed Spanish text gets a new one, and its old translation stops being valid.

Portuguese is the one of Brazil, under the code `pt`. The brand name is not translated. `ng-extract-i18n-merge` adds new
texts to the translation files, without copying the Spanish one as if it were a translation. Someone fluent reads the
translations before launch, above all prices and legal texts.

**Nothing untranslated.** Three checks, because each one misses something:

- `i18nMissingTranslation: error` fails the build when a message is not in the file.
- `check-languages.mjs` fails on a missing, empty or unreviewed `target`, which the build accepts, and on a
  prerendered page that shows a Spanish text in another language.
- Lint rules fail on a text without a mark, in templates and in the content file.

**Addresses.** One build makes three sites in one folder: Spanish at the root, then `/en` and `/pt`.

| Spanish                             | English                      | Portuguese                            |
| ----------------------------------- | ---------------------------- | ------------------------------------- |
| `/`                                 | `/en`                        | `/pt`                                 |
| `/servicios`                        | `/en/services`               | `/pt/servicos`                        |
| `/demos`                            | `/en/demos`                  | `/pt/demos`                           |
| `/precios`                          | `/en/pricing`                | `/pt/precos`                          |
| `/contacto`                         | `/en/contact`                | `/pt/contato`                         |
| `/que-automatizar`                  | `/en/what-to-automate`       | `/pt/o-que-automatizar`               |
| `/cuanto-cuesta-agente-ia-whatsapp` | `/en/whatsapp-ai-agent-cost` | `/pt/quanto-custa-agente-ia-whatsapp` |
| `/privacidad`                       | `/en/privacy`                | `/pt/privacidade`                     |
| `/terminos`                         | `/en/terms`                  | `/pt/termos`                          |

One typed table holds them, and routes, links, picker, `hreflang` and sitemap read it. It is data and not
`$localize`, because each page needs its address in the other languages too.

**Not found.** Static Web Apps allows one 404 page for the whole site, so that page speaks the three languages.

**Device language.** A small script file in the `head`, `/language.js`, acts only on `/`:

1. It does nothing for a visitor who comes from a page of the site, or for a crawler.
2. It takes the language chosen in the picker or, without one, the first language of the device.
3. For English or Portuguese, it hides the page and replaces the address with `/en` or `/pt`. Otherwise it stays.

Every other address keeps its language. `/en` and `/pt` never redirect, so there can be no loop.

**Picker.** Links to the same page in the other languages. A click saves the choice in `localStorage`, and a sentence
next to them says so. The detected language is never saved.

**Search engines.** Each page has its own title, description and `html lang`, a canonical link to itself, and
`hreflang` for `es`, `en`, `pt` and `x-default`, which is Spanish. These and the sitemap need absolute addresses: the
build writes a placeholder, and `configure-deployment.mjs` replaces it with the origin of each environment.

**API.** It returns codes and never texts for visitors. Requests carry `language`, one of `es`, `en` or `pt`.

## Alternatives

- One typed content file per language: TypeScript finds what is missing, but it leaves out the templates, the formats
  and the tools that translators use.
- A translation library in the browser: one build, but more code for each visitor, and it is not what the owner chose.
- `/es` for Spanish and a language chooser at `/`: the cleanest for search engines, but it moves the Spanish home.
- Redirect by `Accept-Language`: Static Web Apps cannot match headers, and a server would need a paid plan.
- Suggest the language without redirecting: what Google prefers, but a first visit would not open in the language of
  the device.

## Consequences

- No cost. Three sites are far below the limits of the Free plan: 250 MB and 15,000 files.
- A change to a Spanish text needs its two translations in the same pull request. CI accepts the state
  `translated`, so a machine translation can merge. The prod deployment runs `check-languages.mjs --release`,
  which requires `reviewed` or `final`: a fluent reader checks every target, above all prices and legal text,
  before it reaches visitors.
- Static Web Apps redirects `/en/` and `/pt/` to the address without the slash. A location strategy drops
  that slash from the router's home links and address bar, and `check-languages`
  fails on a prerendered link to `/en/` or `/pt/`.
- `/` goes against Google's advice not to redirect by language. Skipping crawlers keeps the Spanish home in the
  index, but the list of crawlers is a guess that has to be checked in Search Console.
- Changing language loads another site, so a half-written form is lost.
- `ng serve` shows one language at a time. Only the production build shows the three together.
- The build copies `staticwebapp.config.json` and `app-config.json` into `/en` and `/pt`. A step after the build
  removes the copies, so only the root files count.
- Templates with `i18n` need `withI18nSupport()`, or Angular draws those components twice.
- After launch the addresses in the table are public: changing one needs a permanent redirect.
