import { MarketFigure, MarketSource } from './market-figure';

/**
 * Providers in Latin America that publish what installing a WhatsApp agent costs, or that installing is free.
 * One rule for all of them: the cheapest plan with an AI agent that the provider installs, the cheapest one
 * that books appointments, and both ways of paying when it sells one with and without a monthly fee. A monthly
 * price of 0 means that the page sells a one-time payment. No `monthly` means that the page gives no amount.
 * What was left out, and why, is in `docs/business/pricing-study.md`.
 */
export interface LatamOffer extends MarketFigure {
  /** Whether the AI usage is part of the fees, paid apart, or the page does not say. */
  readonly ai: 'included' | 'separate' | 'unstated';
  /** The page lists appointment booking in this plan. */
  readonly booking?: boolean;
}

/** The provider's own page, read on the day of the last review. */
function page(publisher: string, url: string): MarketSource {
  return { publisher, url, date: '2026-12-22', dateKind: 'consulted' };
}

export const LATAM_OFFERS: readonly LatamOffer[] = [
  {
    id: 'duotach',
    country: 'AR',
    setup: { min: 0 },
    monthly: { min: 200, orMore: true },
    ai: 'included',
    source: page('Duotach', 'https://duotach.com/chatbots'),
  },
  {
    id: 'umanoAi',
    country: 'AR',
    setup: { min: 0 },
    monthly: { min: 80 },
    ai: 'unstated',
    source: page('UmanoAI', 'https://umanoai.com.ar/'),
  },
  {
    id: 'devsArg',
    country: 'AR',
    setup: { min: 1200, orMore: true },
    ai: 'separate',
    source: page('DevsArg', 'https://www.devsarg.com/'),
  },
  {
    id: 'criaChat',
    country: 'BR',
    currency: 'BRL',
    setup: { min: 3500, orMore: true },
    monthly: { min: 889 },
    ai: 'unstated',
    source: page('cria.chat', 'https://cria.chat/planos'),
  },
  {
    id: 'chatSia',
    country: 'BR',
    currency: 'BRL',
    setup: { min: 0 },
    monthly: { min: 1197 },
    ai: 'unstated',
    source: page('ChatSIA', 'https://chatsia.com.br/blog/quanto-custa-agente-de-ia-whatsapp'),
  },
  {
    id: 'assistenteSmart',
    country: 'BR',
    currency: 'BRL',
    setup: { min: 599 },
    monthly: { min: 597, orMore: true },
    ai: 'included',
    source: page('Assistente Smart', 'https://assistentesmart.com.br/planos'),
  },
  {
    id: 'sova',
    country: 'CL',
    currency: 'CLP',
    setup: { min: 390000, orMore: true },
    monthly: { min: 200000, orMore: true },
    ai: 'unstated',
    source: page('Sova', 'https://sova.cl/blog/cuanto-cuesta-agente-ia-whatsapp-chile'),
  },
  {
    id: 'asistChat',
    country: 'CO',
    setup: { min: 149 },
    monthly: { min: 59 },
    ai: 'unstated',
    source: page('AsistChat', 'https://asistchat.com/precios'),
  },
  {
    id: 'asistChatBooking',
    country: 'CO',
    setup: { min: 249 },
    monthly: { min: 89 },
    ai: 'unstated',
    booking: true,
    source: page('AsistChat', 'https://asistchat.com/precios'),
  },
  {
    id: 'mentora',
    country: 'CO',
    currency: 'COP',
    setup: { min: 4890000, orMore: true },
    monthly: { min: 290000, orMore: true },
    ai: 'separate',
    source: page(
      'Mentora Colombia',
      'https://mentoracolombia.com/agente-ia-whatsapp-empresas-precio-colombia',
    ),
  },
  {
    id: 'orionManaged',
    country: 'CO',
    currency: 'COP',
    setup: { min: 390000, orMore: true },
    monthly: { min: 349000, orMore: true },
    ai: 'included',
    source: page('Orion AI', 'https://orionai.com.co/servicios/automatizacion/agente-ia-whatsapp/'),
  },
  {
    id: 'orionOneTime',
    country: 'CO',
    currency: 'COP',
    setup: { min: 1490000, orMore: true },
    monthly: { min: 0 },
    ai: 'unstated',
    source: page('Orion AI', 'https://orionai.com.co/servicios/automatizacion/agente-ia-whatsapp/'),
  },
  {
    id: 'simphony',
    country: 'CO',
    setup: { min: 1500 },
    monthly: { min: 299 },
    ai: 'included',
    freeMonths: 3,
    source: page('Simphony', 'https://simphony.com.co/agentes-de-ia/cuanto-cuesta/'),
  },
  {
    id: 'tecnoWeb',
    country: 'CO',
    currency: 'COP',
    setup: { min: 1980000 },
    monthly: { min: 360000 },
    ai: 'included',
    totalUnclear: true,
    source: page('TecnoWeb2', 'https://tecnoweb2.com/chatbot-whatsapp-business-colombia'),
  },
  {
    id: 'tecnoWebBooking',
    country: 'CO',
    currency: 'COP',
    setup: { min: 3200000 },
    monthly: { min: 680000 },
    ai: 'included',
    booking: true,
    totalUnclear: true,
    source: page('TecnoWeb2', 'https://tecnoweb2.com/chatbot-whatsapp-business-colombia'),
  },
  {
    id: 'ventiva',
    country: 'CO',
    currency: 'COP',
    setup: { min: 420000 },
    monthly: { min: 390000 },
    ai: 'unstated',
    source: page('Ventiva.ia', 'https://ventivaia.com/cuanto-cuesta-chatbot-whatsapp-colombia/'),
  },
  {
    id: 'ventivaBooking',
    country: 'CO',
    currency: 'COP',
    setup: { min: 700000 },
    monthly: { min: 690000 },
    ai: 'unstated',
    booking: true,
    source: page('Ventiva.ia', 'https://ventivaia.com/cuanto-cuesta-chatbot-whatsapp-colombia/'),
  },
  {
    id: 'ingeniak',
    country: 'MX',
    setup: { min: 497, orMore: true },
    ai: 'separate',
    source: page('Ingeniak', 'https://ingeniak.mx/blog/cuanto-cuesta-agente-ia-whatsapp-mexico/'),
  },
  {
    id: 'kosmo',
    country: 'MX',
    setup: { min: 0 },
    monthly: { min: 265 },
    ai: 'unstated',
    source: page('Kosmo', 'https://kosmo.com.mx/'),
  },
  {
    id: 'sinergProject',
    country: 'MX',
    currency: 'MXN',
    setup: { min: 20000, max: 60000 },
    monthly: { min: 0 },
    ai: 'unstated',
    booking: true,
    source: page('Sinerg-IA', 'https://sinerg-ia.mx/servicios/agentes-de-ia'),
  },
  {
    id: 'sinergPartner',
    country: 'MX',
    currency: 'MXN',
    setup: { min: 7000, orMore: true },
    monthly: { min: 5250, orMore: true },
    ai: 'unstated',
    booking: true,
    monthlyTermMonths: 12,
    source: page('Sinerg-IA', 'https://sinerg-ia.mx/servicios/agentes-de-ia'),
  },
  {
    id: 'wizardAi',
    country: 'MX',
    currency: 'MXN',
    setup: { min: 34500, orMore: true },
    ai: 'unstated',
    booking: true,
    source: page('Wizard AI', 'https://www.wizard-ai.mx/agente-whatsapp'),
  },
  {
    id: 'latech',
    country: 'PE',
    setup: { min: 4000 },
    monthly: { min: 300 },
    ai: 'separate',
    booking: true,
    monthlyOptional: true,
    source: page('Latech', 'https://latech.lat/productos/agente-ia-whatsapp'),
  },
  {
    id: 'lirotweb',
    country: 'PE',
    currency: 'PEN',
    setup: { min: 750 },
    monthly: { min: 450 },
    ai: 'included',
    booking: true,
    source: page('Lirotweb', 'https://lirotweb.com/'),
  },
];
