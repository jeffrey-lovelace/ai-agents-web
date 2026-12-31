import { languageOf } from './language';
import { addressOf, PageKey } from './site-addresses';

describe('Site addresses', () => {
  // Public addresses: after launch, changing one needs a permanent redirect (ADR 6).
  it.each<[PageKey, string, string, string]>([
    ['home', '/', '/en', '/pt'],
    ['services', '/servicios', '/en/services', '/pt/servicos'],
    ['demos', '/demos', '/en/demos', '/pt/demos'],
    ['pricing', '/precios', '/en/pricing', '/pt/precos'],
    ['contact', '/contacto', '/en/contact', '/pt/contato'],
    ['firstTask', '/que-automatizar', '/en/what-to-automate', '/pt/o-que-automatizar'],
    ['privacy', '/privacidad', '/en/privacy', '/pt/privacidade'],
    ['terms', '/terminos', '/en/terms', '/pt/termos'],
    [
      'priceGuide',
      '/cuanto-cuesta-agente-ia-whatsapp',
      '/en/whatsapp-ai-agent-cost',
      '/pt/quanto-custa-agente-ia-whatsapp',
    ],
  ])('keeps the addresses of %s', (page, spanish, english, portuguese) => {
    expect(addressOf(page, 'es')).toBe(spanish);
    expect(addressOf(page, 'en')).toBe(english);
    expect(addressOf(page, 'pt')).toBe(portuguese);
  });
});

describe('Language of a locale', () => {
  it.each([
    ['es', 'es'],
    ['es-BO', 'es'],
    ['en-US', 'en'],
    ['EN-gb', 'en'],
    ['pt-BR', 'pt'],
    ['pt', 'pt'],
  ])('reads %s as %s', (locale, language) => {
    expect(languageOf(locale)).toBe(language);
  });

  it.each(['de-DE', 'fr', '', undefined])('falls back to Spanish for %s', (locale) => {
    expect(languageOf(locale)).toBe('es');
  });
});
