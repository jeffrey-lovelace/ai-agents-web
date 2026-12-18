import { Language } from '../core/i18n/site-addresses';
import { NotFoundContent } from './site-content.model';

// Texts shown in the three languages at once, whatever the language of the site. Each build holds only
// its own translations, so these are data and not $localize. The lint rule for unmarked text skips this file.

/** Each language in its own words, for the language picker. */
export const LANGUAGE_NAMES: Readonly<Record<Language, string>> = {
  es: 'Español',
  en: 'English',
  pt: 'Português',
};

/** Static Web Apps serves one page for every unknown address, so it speaks the three languages. */
export const NOT_FOUND_CONTENT: NotFoundContent = {
  title: 'Página no encontrada · Page not found · Página não encontrada',
  description:
    'La página que buscas no existe o cambió de dirección. · The page you are looking for does not exist or has moved. · A página que você procura não existe ou mudou de endereço.',
  texts: {
    es: {
      heading: 'No encontramos esta página',
      intro: 'Puede que la dirección haya cambiado. Desde el inicio llegas a todo el sitio.',
      homeLabel: 'Ir al inicio',
    },
    en: {
      heading: 'We could not find this page',
      intro: 'The address may have changed. From the home page you can reach the whole site.',
      homeLabel: 'Go to the home page',
    },
    pt: {
      heading: 'Não encontramos esta página',
      intro: 'Talvez o endereço tenha mudado. Pela página inicial você chega a todo o site.',
      homeLabel: 'Ir para o início',
    },
  },
};
