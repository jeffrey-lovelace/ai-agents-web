# Brand name options

"Agentes a medida" is a Spanish phrase. The brand name is not translated (ADR 6), so English and Portuguese
visitors read a Spanish sentence they may not understand or say. The owner asked for a name that works in
the three languages. This page lists the options; the owner picks one, and the rename is a separate pull
request.

## What a name needs

- Easy to read and say in Spanish, English and Portuguese of Brazil, with no bad meaning in any of them.
- One short word, so it fits logo B (pine tile, dimension line, yellow agent) at 24px height.
- Keeps the "made to measure" idea of the symbol. The descriptor carries the rest and is translated:
  "agentes de IA a medida", "custom AI agents", "agentes de IA sob medida".

## Options

| Name    | Spanish                                 | English              | Portuguese                                   | Pronunciation risk                                     | Same name in use (web search, 2026-12-18)                                                                          |
| ------- | --------------------------------------- | -------------------- | -------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Preciso | "Precise, exact"                        | Reads as "precise"   | "Precise", and also "I need" (preciso de...) | Low. es "pre-SEE-so", pt "pre-SEE-zu", en close enough | No AI agent company found. A Crunchbase profile and a "Preciso B2B" listing on Gust use the name, field unclear    |
| Cota    | The figure on a dimension line; "quota" | No meaning           | Same as Spanish: dimension figure, "quota"   | Low. "KOH-ta" in all three                             | COTA Healthcare (US, oncology data, cotahealthcare.com) and Cota Capital (venture firm that invests in AI)         |
| Medida  | "Measure"                               | No meaning           | "Measure", as in "sob medida"                | Low. en speakers may stress the first syllable         | Medida, Tel Aviv: AI measuring for window installers, medida.ai, listed as inactive on startuphub.ai               |
| Calibra | "Calibrates"                            | Close to "calibrate" | "Calibrates"                                 | Low. "ka-LEE-bra"                                      | Calibrax AI and Kalibra show up; "Calibra" was also Facebook's 2019 wallet brand (general knowledge, not searched) |
| Metra   | Root of "metro", "métrica"              | Root of "metric"     | Root of "metro", "métrica"                   | Low. "MEH-tra"                                         | Meterra AI, Metera and Mettara AI sound close; Metra is Chicago's commuter rail (general knowledge)                |

How each fits logo B:

- **Preciso**: the dimension line with the agent fitted exactly between its ends is precision.
- **Cota**: the closest fit. A cota is literally the number written on a dimension line. Only people who read
  technical drawings know that meaning.
- **Medida**: keeps the current idea and the continuity, but says nothing in English.
- **Calibra** and **Metra**: about measuring in general, not about fitting something to one company.

## Domains

Not verified. The registry lookups (RDAP for .com and .app) are blocked from the environment where this
was written. All five are common words, so the bare .com is most likely taken. Before deciding, the owner
should check `<name>.com`, `<name>.app` and the variants `<name>ai.com` and `<name>.ai` at a registrar, and
search the trademark offices of Bolivia (SENAPI), Brazil (INPI) and the US (USPTO) in class 42.

## Recommendation

**Preciso.** It is the only option that a visitor understands in all three languages without explanation,
it says what the logo shows (an agent that fits exactly), it is one short word that sets well in Archivo
next to the tile, and the Portuguese "I need" gives the brand a natural line ("Preciso de um agente").
No AI agent company with that name turned up. Its weakness is that it is an ordinary adjective: harder to
register as a trademark and to find in search, which is why the domain and trademark checks above come
first. If those fail, **Cota** is the second choice: more distinctive, with the closest link to the symbol.

## What a rename touches

The name has one source in code, `brandName` in `web/src/app/content/site-content.ts`. The page titles, the
`og:site_name` tag and the header and footer alt texts read it. The rest is spelled out by hand:

- `web/src/index.html`: the `<title>`.
- `web/public/brand/logo.svg` and `logo-reversed.svg`: the name as outlines of Archivo (see `README.md` here).
- `aria-label` of `web/public/favicon.svg` and of every file in `web/public/brand/`.
- `web/src/app/content/social-content.ts`, the alt text of the social image, and its translations in
  `web/src/locale/messages*.xlf`. The social images show the symbol only, so they stay.
- `README.md` (logo alt text), `docs/brand/README.md` (the "provisional" note) and `docs/manual-steps.md`.
- `docs/brand/logo-options/` keeps the old name: it records how the logo was chosen.
