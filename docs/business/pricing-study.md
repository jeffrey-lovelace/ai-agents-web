# Pricing study and business analysis

Full study behind `docs/context/business.md` (the decision summary). Inputs for #14 (packages and prices) and
#15 (live demo). All sources were read on 2026-12-17 unless another date is given. Figures marked **estimate**
are our own reasoning, not market data. Amounts are USD.

## 1. Market prices

### LATAM

| Offer                                           | One-time setup | Monthly                                                | Source                                                                                                           |
| ----------------------------------------------- | -------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Basic WhatsApp bot (FAQ, simple qualification)  | 300-700        | maintenance 80-200 (one review a month, minor changes) | [FALC Tecnologias, 2026-07-16](https://falctec.com/blog/cuanto-cuesta-agente-ia-whatsapp-2026)                   |
| Agent with memory, CRM and calendar             | 800-2,500      | standard maintenance 250-500                           | same                                                                                                             |
| Advanced agent (payments, multichannel)         | 2,500-6,000    | 600-1,500                                              | same                                                                                                             |
| AI chatbot (Aurora Inbox, as reported)          | 200-1,000      | 130-830 by volume                                      | [Axtra Technology, 2026-11-21](https://axtratechnology.com/es/blog/cuanto-cuesta-un-agente-de-ia-para-whatsapp/) |
| Duotach (Buenos Aires), as reported             | 500            | from 200 (up to 3,000 conversations)                   | same                                                                                                             |
| Mid-size implementation, Argentina              | 3,500-5,000    | maintenance 200-400                                    | [Auto LATAM, 2026-06-10](https://auto-latam.com/blog/chatbot-whatsapp-precio-empresas-latam-2026)                |
| Self-service platforms (Tidio, Crisp, ManyChat) | 0              | 15-50                                                  | same                                                                                                             |

No public prices from large Bolivian vendors were found, for example
[Datec "Lucy", Los Tiempos, 2026-04-30](https://www.lostiempos.com/actualidad/economia/20260430/datec-lanza-lucy-ecosistema-ia-vender-whatsapp-interrupciones).

#### Providers' own pages (read again 2026-12-30 and 31)

Rule for the price guide: from each provider, the cheapest plan with an AI agent on WhatsApp that it installs,
the cheapest one whose page includes booking appointments, and both ways of paying when it sells them. Amounts as
published, "+" means "from". Taxes and AI charges as each page states them. The country comes from the page's
address, phone, domain or own statement. Read through a fetch tool that summarizes pages: check by eye before
publishing.

Totals further down add the lowest one-time price and the lowest monthly fee for each month it is due, in USD,
over 3, 12 and 24 months. Meta is left out for everybody, and so is AI paid apart; a fee that includes AI cannot
be split. Optional monthly fees are not added.

| Provider (country) and plan                                                                   | One time            | Monthly           | AI       | Books | Note                            |
| --------------------------------------------------------------------------------------------- | ------------------- | ----------------- | -------- | ----- | ------------------------------- |
| [Duotach](https://duotach.com/chatbots) (AR)                                                  | 0                   | 200+              | included |       |                                 |
| [UmanoAI](https://umanoai.com.ar/) (AR)                                                       | 0                   | 80                | not said |       |                                 |
| [DevsArg](https://www.devsarg.com/) (AR)                                                      | 1,200+              | -                 | apart    |       | no total                        |
| [cria.chat](https://cria.chat/planos) (BR)                                                    | BRL 3,500+          | BRL 889           | not said |       |                                 |
| [Assistente Smart](https://assistentesmart.com.br/planos) (BR)                                | BRL 599             | BRL 597+          | included |       | calendar is a module            |
| [WiiChat](https://wiichat.com.br/precos) (BR)                                                 | BRL 2,999           | BRL 379+          | not said |       |                                 |
| [ASV Mídia Lagos](https://midialagos.com/agentes-de-ia) (BR), Básico                          | BRL 1,500           | BRL 300           | not said |       |                                 |
| [ASV Mídia Lagos](https://midialagos.com/agentes-de-ia) (BR), Completo                        | BRL 3,000           | BRL 600           | not said | yes   |                                 |
| [Welister](https://welister.com.br/agente-ia-whatsapp/) (BR)                                  | BRL 2,500           | BRL 1,200         | apart    |       |                                 |
| [Sova](https://sova.cl/blog/cuanto-cuesta-agente-ia-whatsapp-chile) (CL)                      | CLP 390,000+        | CLP 200,000+      | not said |       |                                 |
| [Cercai](https://cercai.cl/servicios/chatbots-ia/) (CL)                                       | CLP 1,500,000 + IVA | CLP 300,000 + IVA | included | yes   |                                 |
| [HojaCero](https://www.hojacero.cl/blog/cuanto-cuesta-agente-ia-whatsapp-chile) (CL)          | CLP 300,000+        | by quote          | not said | yes   | no total                        |
| [NetGenius](https://netgenius.cl/chatbot-ia-whatsapp/) (CL)                                   | CLP 850,000         | CLP 150,000       | not said | yes   | cheaper plan has no AI          |
| [AsistChat](https://asistchat.com/precios) (CO)                                               | 149+                | 59                | not said |       |                                 |
| AsistChat, booking                                                                            | 249+                | 89                | not said | yes   |                                 |
| [Mentora](https://mentoracolombia.com/agente-ia-whatsapp-empresas-precio-colombia) (CO), Pro  | COP 4,890,000+      | COP 290,000+      | apart    |       | 190,000 plan has no AI          |
| [Orion AI](https://orionai.com.co/servicios/automatizacion/agente-ia-whatsapp/) (CO), managed | COP 490,000+        | COP 249,000+      | included |       | 300 conversations               |
| Orion AI, one payment                                                                         | COP 1,490,000+      | 0                 | not said |       |                                 |
| [Simphony](https://simphony.com.co/agentes-de-ia/cuanto-cuesta/) (CO), launch price           | 1,500               | 299               | included |       | first 90 days free              |
| [TecnoWeb2](https://tecnoweb2.com/chatbot-whatsapp-business-colombia) (CO), Starter           | COP 1,980,000       | COP 360,000       | included |       | no total (1)                    |
| TecnoWeb2, Pro                                                                                | COP 3,200,000       | COP 680,000       | included | yes   | no total (1)                    |
| [Ventiva.ia](https://ventivaia.com/cuanto-cuesta-chatbot-whatsapp-colombia/) (CO), Esencial   | COP 420,000         | COP 390,000       | not said |       |                                 |
| Ventiva.ia, Growth                                                                            | COP 700,000         | COP 690,000       | not said | yes   |                                 |
| [Cimaverso](https://cimaverso.com/agentes-ia/) (CO), Starter                                  | COP 950,000         | COP 90,000+       | not said |       |                                 |
| [Cimaverso](https://cimaverso.com/agentes-ia/) (CO), Business                                 | COP 1,500,000+      | COP 150,000+      | not said | yes   |                                 |
| [Semillas Digitales](https://semillasdigitales.com/agentes-ia-colombia/) (CO), basic          | COP 800,000+        | COP 150,000       | not said |       |                                 |
| [Semillas Digitales](https://semillasdigitales.com/agentes-ia-colombia/) (CO), booking        | COP 1,500,000+      | -                 | not said | yes   | no total                        |
| [DINOLABS](https://www.dinolabs.dev/agentes-ia) (CO)                                          | 700+                | 300+              | included |       | booking not tied to the price   |
| [Ingeniak](https://ingeniak.mx/blog/cuanto-cuesta-agente-ia-whatsapp-mexico/) (MX)            | 497+                | -                 | apart    |       | no total (2)                    |
| [Kosmo](https://kosmo.com.mx/) (MX)                                                           | 0                   | MXN 4,497         | not said | yes   | also sold as USD 265            |
| [Sinerg-IA](https://sinerg-ia.mx/servicios/agentes-de-ia) (MX), project                       | MXN 20,000-60,000   | 0                 | not said | yes   |                                 |
| Sinerg-IA, partner plan                                                                       | MXN 70,000+         | MXN 5,250+        | not said | yes   | 12 months (3)                   |
| [Wizard AI](https://www.wizard-ai.mx/agente-whatsapp) (MX)                                    | MXN 34,500+         | by volume         | not said | yes   | no total                        |
| [Neosolutions](https://neosolutions.mx/servicios/agente-whatsapp) (MX)                        | MXN 180,000+        | MXN 9,000+        | not said |       |                                 |
| [Latech](https://latech.lat/productos/agente-ia-whatsapp) (PE)                                | 4,000               | 300, optional     | apart    | yes   |                                 |
| [Lirotweb](https://lirotweb.com/) (PE)                                                        | PEN 750             | PEN 450           | included | yes   |                                 |
| [FALC](https://falctec.com/precios-agentes-ia-whatsapp) (VE)                                  | 490                 | 50+ (to 100)      | not said |       |                                 |
| FALC, Growth                                                                                  | 1,900               | 150+ (to 250)     | not said | yes   | "automatic agenda" with Cal.com |

1. The page does not say that both amounts are paid, and is not consistent about which plan books.
2. "Projects from USD 497" counts as a price to start, like DevsArg's; it does not say if anything is monthly.
3. Published as "from MXN 70,000: 10% down and 12 fees from MXN 5,250", which adds up to the 70,000. The
   installation price is 70,000; the totals add the 7,000 down payment and the fees.

Converted with [ExchangeRate-API](https://www.exchangerate-api.com) rates of 2026-12-21 (per USD: BRL 5.68,
CLP 1,014.85, COP 3,458.92, MXN 20.10, PEN 3.48): **29 providers, one time 0 to 8,957 or more, monthly 0 to 448
or more.** 19 publish an installation starting below 690, and 22 below 1,090. With booking: 15 providers, 8
below 690 and 11 below 1,090. No figure adds taxes: several are published without IVA or IGV.

Total paid, our package plus support from month 2 against each provider. A total that uses a "from" price or
the low end of a range is only where that offer starts. Cells read: cost less / start lower but may cost more /
cost more.

| Months | Enquiry agent, ours | Against 24 providers | Appointment agent, ours | Against 11 providers |
| ------ | ------------------- | -------------------- | ----------------------- | -------------------- |
| 3      | 888                 | 5 / 8 / 11           | 1,288                   | 5 / 3 / 3            |
| 12     | 1,779               | 4 / 8 / 12           | 2,179                   | 2 / 3 / 6            |
| 24     | 2,967               | 3 / 8 / 13           | 3,367                   | 2 / 3 / 6            |

**How the sample was found, and how it can be skewed.** Web searches by country (price of a WhatsApp AI agent,
in Spanish and Portuguese), then searches for high-priced providers and for names that a competitor's table
listed, then each provider's own page. It is not a census or a random sample:

- Only providers that publish prices appear. Those that quote on request, often the larger and dearer ones, do
  not, so the sample can lean cheap.
- Search results favor providers that write price articles to win customers, often small and cheap ones.
- The high-end search was one later pass, and Peru, Argentina and Venezuela have few providers.
- One provider counts once whatever its size or sales, and the offers do not include the same.
- Pages were read through a tool that summarizes them; only some were compared by eye.

Read and not counted:

- No installation price stated: [Oviwool](https://www.oviwool.com/) (BO, Bs 199-799 a month, setup help in 24
  hours), [NeoStaff](https://www.neostaff.tech/noticias/cuanto-cuesta-agente-ia-whatsapp-bolivia) (BO, 49 a
  month), [Herihe](https://herihe.digital/cuanto-cuesta-chatbot-whatsapp-chile/) (CL, on quote),
  [Eupresa](https://eupresa.ia.br/perguntas/quanto-custa-agente-de-ia/) (BR, an ambiguous BRL 497 session).
- The setup price holds for one kind of customer only:
  [ChatSIA](https://chatsia.com.br/blog/quanto-custa-agente-de-ia-whatsapp) includes it for dental clinics and
  quotes other businesses apart.
- Only market ranges, not their own price: [WITS](https://wits.mx/blog/costos-implementar-ia-pyme-mexicana),
  [Nyvia](https://nyvia.mx/blog/cuanto-cuesta-implementar-ia-pyme-mexico-2026),
  [IA365](https://ia365.com.br/blog/agentes-de-ia-whatsapp-guia-completo-2026/),
  [Iterando](https://iterando.mx/en/blog/ai-implementation-cost-mexico/),
  [Julian Bagilet](https://julianbagilet.com/chatbot-para-whatsapp-empresa/),
  [Develop Argentina](https://developargentina.com/blog/chatbot-whatsapp-argentina-implementar-empresa-2026),
  [Freelancer.ar](https://freelancer.ar/cuanto-cuesta-contratar-un-agente-de-ia-en-argentina/),
  [Sentry Open](https://sentryopen.com.pe/blog-cuanto-cuesta-automatizacion-ia-peru),
  [Estudio Brief](https://www.estudiobrief.cl/blog/chatbot-whatsapp-ia-pyme-chile/).
- No installation price stated: [SoyAgentia](https://www.soyagentia.com/pricing/) (59 a month),
  [Varela Insights](https://www.varelainsights.com/en/solutions), [Zulia](https://zulia.lat/servicios/chatbots/),
  [Geekify](https://geekify.lat/noticias/automatizar-whatsapp-ia-empresas/),
  [Tres Cerbero](https://trescerbero.com/software).
- No Latin American country stated: [Uniamos](https://uniamos.com/whatsapp-business-ia) (EUR 1,500-6,000),
  [EVED](https://www.eved.ai/pt/guias/custo-de-um-agente-de-ia-no-whatsapp).
- The customer sets it up: [TechnologIA](https://technologia.com.mx/cuanto-cuesta-un-chatbot-de-whatsapp),
  [Waseller](https://waseller.mx/blog/cuanto-cuesta-chatbot-whatsapp-ia-mexico-2026),
  [Legimus](https://legimus.ai/cuanto-cuesta-agente-ia-peru),
  [Labia](https://labiabot.com/en/blog/mejores-plataformas-agente-ia-whatsapp-crm),
  [Toolzz](https://www.toolzz.com.br/lp/ai-whatsapp-vendas-atendimento-2de7eb).
- Could not be read: [Northmkt](https://northmkt.com.mx/blog/cuanto-cuesta-automatizar-whatsapp-business-mexico).
- [Wise IA](https://www.wisebotia.com/agentes-de-ia/atencion-whatsapp/) (350 and 250): its terms name a company
  in the United States.
- [SyncManager](https://www.sync-manager.com/chatbot-whatsapp.php) (0 and 120+): its pages state no country.
- The customer sets it up: [AnswerForMe](https://answerforme.io/es/soluciones/la-paz) (usage packs),
  [Zavora](https://zavorai.com/guias/cuanto-cuesta-un-agente-de-ia-whatsapp) (message packs), ChatSIA and
  cria.chat self-service plans.
- No price of their own, only estimates: [DINOLABS](https://www.dinolabs.dev/blog/cuanto-cuesta-agente-ia-colombia),
  [Cosys](https://cosys.com.ar/chatbot-para-whatsapp-con-ia-precios-en-argentina/).
- Could not be read: [XR Studio](https://xrstudio.com.mx/blog/cuanto-cuesta-agente-de-ia-whatsapp-mexico/),
  [Rodrifer.dev](https://rodrifer.dev/blog/agentes-ia-whatsapp-bolivia/) (no content served).

Axtra reports Duotach at 500 one time; Duotach's own page says installing is free, so its own page is used.
Wizard AI's table gives Duotach MXN 60,000-300,000: Duotach's article offers that as the Mexican market, not as
its price. Its own WhatsApp product is USD 200 a month with no setup.

### Freelance marketplaces (global, low end)

| Offer                                                          | Price                         | Delivery | Revisions  | Source                                                                                                                     |
| -------------------------------------------------------------- | ----------------------------- | -------- | ---------- | -------------------------------------------------------------------------------------------------------------------------- |
| WhatsApp AI support chatbot                                    | 195 (+ hosting from 50/month) | 3 days   | 2          | [Fiverr gig](https://fiverr.com/sashanclrp/build-your-whatsapp-ai-customer-support-agent)                                  |
| AI appointment booking bot (gig on hold)                       | 90                            | 2 days   | 1          | [Fiverr gig](https://fiverr.com/hyperbuild/build-an-ai-appointment-booking-system-for-your-business)                       |
| AI booking assistant, add-ons +57 to +128 each (WhatsApp +121) | 330                           | 4 days   | not stated | [PeoplePerHour](https://www.peopleperhour.com/hourlie/build-an-ai-appointment-booking-assistant-for-your-business/1122758) |
| Invoice processing, AI to Google Sheets                        | 195                           | 3 days   | 1          | [Fiverr gig](https://fiverr.com/cuntsis/automate-your-invoice-processing-using-ai-n8n-and-google-sheets)                   |
| PDF to Google Sheets, 10 fields (gig on hold)                  | 30                            | 2 days   | 1          | [Fiverr gig](https://fiverr.com/arman_n8n/automate-invoice-data-extraction-from-pdf-to-google-sheets)                      |

### US/EU agencies and productized offers

| Offer                                         | One-time setup | Monthly                                 | Source                                                                                                  |
| --------------------------------------------- | -------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Agency chatbot                                | 1,500-15,000   | retainer 500-5,000; extra work 75-200/h | [Heeya, 2026-05-08, updated 2026-12-05](https://heeya.fr/en/blog/how-much-does-an-ai-chatbot-cost-2026) |
| Custom chatbot, market range                  | 1,000-5,000    | 30-100 API fees                         | [SuperDupr, 2026-04-06, updated 2026-11-20](https://superdupr.com/blog/ai-automation-pricing)           |
| Document processing, market range             | 1,000-8,000    | 200-2,000                               | same                                                                                                    |
| SuperDupr's own chatbot or scheduling package | 5,000-10,000   | 200-2,000; support 300-1,500            | same                                                                                                    |

**What the price guide shows** (`web/src/app/core/pricing/market-ranges.ts`, read on 2026-12-30). The owner
decided on ranges without company names, so this file is the only record of the sources.

| Range                            | Published offers                      | One time           | Monthly          |
| -------------------------------- | ------------------------------------- | ------------------ | ---------------- |
| Freelancers                      | 1 (the Fiverr WhatsApp support gig)   | 195                | from 50          |
| Small providers in Latin America | 38, from the 29 providers above       | 0 to 8,957 or more | 0 to 448 or more |
| Agencies in the US and Europe    | 3 (Heeya, two SuperDupr chatbot rows) | 1,000 to 15,000    | 200 to 5,000     |

The offers are the plans chosen by the rule above. Of the 38, 24 do not say who pays the AI, 5 charge it apart,
9 include it, and 16 say they book appointments.

**Reading.** Marketplaces (30-330, one or two revisions, days); LATAM entry plans (0-8,957 to install, 0-448 a
month, 29 providers); US/EU agencies (1,000-15,000, 200-5,000 a month, two sources). Our 690 and 1,090 are above
the installation price of most providers found. Over 12 months 12 of 24 are or start below the enquiry agent,
and 5 of 11 below the appointment agent. **Review the package prices against this.**

### Market reference: refunds and rounds of changes

Our own rule is no refunds (`docs/context/business.md`); the references below are only for comparison.

- Fiverr: the buyer has 3 days after a delivery to accept or ask for a revision, otherwise it completes; an
  order without requirements for 14 days is cancelled and refunded; a completed order cannot be cancelled.
  [Fiverr help](https://help.fiverr.com/hc/en-us/articles/37552517993105-The-complete-guide-to-your-Fiverr-order-Statuses-and-process).
- Webflow Expert packages: full refund if work has not begun; once it has, the expert keeps the payment
  minus fees; scope beyond the package is priced separately. [Webflow](https://experts.webflow.com/expert-packages/policy-details).
- Gigs above include 1 or 2 revisions. LATAM articles above state no refund rule.

## 2. Running costs the customer pays directly (#10)

- **Meta:** 1,000 free service messages per number per month; charged from the 1,001st; Bolivia is in the "Rest
  of Latin America" rate group. [Meta pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing).
  The USD rate for that group is in Meta's rate card, not verified here. A secondary source reports utility at
  0.013 per message for that group ([Axtra, citing SleekFlow](https://axtratechnology.com/es/blog/cuanto-cuesta-un-agente-de-ia-para-whatsapp/)).
- **Meta plus AI, small business:** 15-60 and 5-20 a month for 500-1,500 conversations ([FALC](https://falctec.com/blog/cuanto-cuesta-agente-ia-whatsapp-2026)).
- **AI, our estimate:** about 0.006 per conversation on a small model (section 4), so 500 conversations cost
  about 3 a month. **Estimate.**

## 3. Unit economics per package

Assumptions (**estimates**): AI-assisted delivery on a reusable base that we build once (its cost is an
investment, not charged per package); customer accounts created in the customer's name (#10); payment fees
about 5%; hosting of one agent about 10 a month on shared infrastructure (not checked against Azure prices).
Reference rate: senior LATAM contractor 60-75/h ([FullStack, updated 2026-10-14, rates as of 2026-08](https://www.fullstack.com/blog/software-development-price-guide-hourly-rate-comparison)); we use 60.

| Package                           | Hours (repeat delivery) | Hours (first one) | Delivery after complete onboarding | Cost of time at 60/h | Price        | Net after fees           | Effective rate    |
| --------------------------------- | ----------------------- | ----------------- | ---------------------------------- | -------------------- | ------------ | ------------------------ | ----------------- |
| Enquiry agent (WhatsApp or web)   | 10                      | 18                | 10 business days                   | 600                  | **690**      | 655                      | 65/h (36/h first) |
| Appointment agent                 | 16                      | 26                | 15 business days                   | 960                  | **1,090**    | 1,035                    | 65/h (40/h first) |
| Document reading to a spreadsheet | 8                       | 14                | 7 business days                    | 480                  | **550**      | 522                      | 65/h (37/h first) |
| Monthly support                   | 1.5 a month             | -                 | -                                  | 90                   | **99/month** | 84 (94 minus 10 hosting) | 56/h              |

Hour breakdown, enquiry agent: accounts and Meta verification 3, information intake and instructions 2,
configuration 2, test set and tests 2, handover 1. The appointment agent adds calendar connection, availability
and confirmations. Meta's business verification can take days, which is why the delivery times are longer than
the hours ([ChatDaddy notes 2-3 business days for setup](https://chatdaddy.tech/blog/whatsapp-business-api-bolivia)).

### Bolivia or one price

- Monthly minimum wage Bs 3,300 from 2026-01-01 ([WageIndicator](https://wageindicator.org/ai/work/minimum-wage/updates/2026/minimum-wage-increased-in-bolivia-from-02-january-2026-january-01-2026/));
  official rate Bs 11.96 per USD, parallel 11.99-12.02 ([Correo del Sur, 2026-12-02](https://correodelsur.com/economia/20261202/vuelve-a-subir-el-dolar-oficial-y-se-acerca-a-los-12-bolivianos.html)).
  So 690 is about Bs 8,250, about 2.5 minimum wages. **Estimate.**
- Recommendation: **one USD price everywhere**, charged in Bs at the official BCB rate of the payment day for
  customers who pay through BNB. Reasons: the work costs the same hours; the prices already sit in the LATAM
  band, not the US one; one price avoids arbitrage and a second price list; the server keeps one amount (#14).
- Trade-off: some Bolivian micro businesses will not pay it. Self-service platforms at 15-50 a month serve them.

### Break-even (estimates)

- Fixed monthly costs: demo AI at most 30 (section 4) plus the site and API on Azure. One package a month covers them.
- To earn the reference rate for a full-time month (160 h x 60 = 9,600): about 13 packages at the average net
  price (738), or about 10 packages plus 30 support customers (30 x 84 = 2,520).
- Support is what makes it sustainable: each support customer adds income without a new sale.

## 4. Live demo (#15)

Conversation model (**estimate**): sample information and instructions about 2,500 tokens; up to 12 visitor
messages; each turn resends the history; one or two booking tool calls. About 50,000 input and 2,000 output tokens
per full conversation.

| Model (pricing page)                                                                     | Input / output per million | Cost per full conversation |
| ---------------------------------------------------------------------------------------- | -------------------------- | -------------------------- |
| Claude Haiku 5.5 ([Anthropic](https://platform.claude.com/docs/en/about-claude/pricing)) | 0.10 / 0.50                | about 0.006                |
| gpt-6-luna ([OpenAI](https://developers.openai.com/api/docs/pricing))                    | 0.10 / 0.50                | about 0.006                |
| Gemini 3.1 Flash-Lite ([Google](https://ai.google.dev/gemini-api/docs/pricing))          | 0.25 / 1.50                | about 0.016                |
| Claude Sonnet 5.5 (same Anthropic page), for comparison                                  | 2 / 10                     | about 0.12                 |

Prompt caching lowers the input part further on all three providers. Google's free tier uses the data to improve
its products, so a paid tier is required for a demo where visitors may type personal data (same Google page).

Limits recommended:

- **Daily spending limit: 1 USD.** That is about 160 full conversations a day on a small model, far above the
  expected traffic of a new site, and caps abuse at about 30 a month. Also set a monthly budget alert at the provider.
- **Per conversation: 12 visitor messages**, 500 characters each, answers capped at about 300 output tokens.
  Twelve is enough to ask two or three questions and book one appointment.
- **Per visitor: 3 conversations a day**, on top of the current per-IP request limit.
- Use a small model (Haiku, luna or Flash-Lite class). A larger one costs 20 times more for a scripted demo.

### Niche

| Niche                                              | Demand evidence                                                                                                                                                                                                                                                                                                                         | Fit with packages                                                  | Risk                                                                                             |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| **Clinics (dental, medical, aesthetic practices)** | No-shows of 19% in Chilean specialist care, reduced with reminders ([CMM U. de Chile](https://dev.eventos.cmm.uchile.cl/fondefnsp/wp-content/uploads/sites/138/2022/07/Resumen-Ejecutivo-FONDEF-NSP_02_v29jun2022.pdf)); 20.3% before reminders ([AgendaPro, 2026-08-11](https://agendapro.com/blog/recordatorios-para-citas-medicas/)) | Enquiries and appointments: both chat packages                     | Health data is sensitive: the agent books and answers about services, never gives medical advice |
| Shops                                              | No figures found                                                                                                                                                                                                                                                                                                                        | Enquiries only; stock and prices change daily, so more maintenance | Lower ticket                                                                                     |
| Real estate                                        | No figures found                                                                                                                                                                                                                                                                                                                        | Lead qualification; listings change often                          | Long sales cycle, value hard to show                                                             |

Recommendation: **an invented dental clinic** for the demo. Appointments are its core task, the value (fewer
lost slots) is easy to explain, and the data is fixed (services, prices, hours). No Bolivia-specific data was
found; the choice is an informed assumption to test.

### Hours log (#34)

One line per finished delivery, from `docs/delivery/`. Hours per step, planned / real: accounts 3, intake and
instructions 2, configuration 2, test set 2, handover 1. No customer name or data. Review the prices after
the fifth line.

| Order    | Package | Accounts | Instructions | Configuration | Test set | Handover | Total  | Effective rate (net / h) |
| -------- | ------- | -------- | ------------ | ------------- | -------- | -------- | ------ | ------------------------ |
| none yet | enquiry | 3 / -    | 2 / -        | 2 / -         | 2 / -    | 1 / -    | 10 / - | 65 planned               |

## 5. Main risks

- **Scope creep** on fixed prices: exclusions and the two rounds must be explicit.
- **Meta verification delays** outside our control: the delivery time counts from complete onboarding.
- **Bolivian buyers and USD:** paying in Bs at the official rate lowers the barrier, but prices are still high
  for micro businesses.
- **Under-pricing against agencies abroad:** the prices sit at the lower end of agency rates. Revisit after the
  first five sales with real hours.
- **Capacity:** one person; delivery times only hold with a limit of open orders.
- **Legal:** terms, payments, taxes and invoices in Bolivia, and handling clinic data, need professional advice.
