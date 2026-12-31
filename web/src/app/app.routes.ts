import { Route, Routes } from '@angular/router';
import { NOT_FOUND_CONTENT } from './content/multilingual-content';
import { SITE_CONTENT } from './content/site-content';
import { languageOf } from './core/i18n/language';
import {
  Language,
  NOT_FOUND_ADDRESS,
  PageKey,
  routePathOf,
  SOURCE_LANGUAGE,
} from './core/i18n/site-addresses';

const pageComponents: Readonly<Record<PageKey, Route['loadComponent']>> = {
  home: () => import('./features/home/home-page').then((m) => m.HomePage),
  services: () => import('./features/services/services-page').then((m) => m.ServicesPage),
  demos: () => import('./features/demos/demos-page').then((m) => m.DemosPage),
  pricing: () => import('./features/pricing/pricing-page').then((m) => m.PricingPage),
  contact: () => import('./features/contact/contact-page').then((m) => m.ContactPage),
  firstTask: () => import('./features/first-task/first-task-page').then((m) => m.FirstTaskPage),
  privacy: () => import('./features/privacy/privacy-page').then((m) => m.PrivacyPage),
  terms: () => import('./features/terms/terms-page').then((m) => m.TermsPage),
  priceGuide: () => import('./features/price-guide/price-guide-page').then((m) => m.PriceGuidePage),
};

function pageRoute(page: PageKey, language: Language): Route {
  const { title, description } = SITE_CONTENT.pages[page];
  return {
    path: routePathOf(page, language),
    pathMatch: 'full',
    title,
    data: { page, description },
    loadComponent: pageComponents[page],
  };
}

function notFoundRoute(path: string): Route {
  return {
    path,
    title: NOT_FOUND_CONTENT.title,
    data: { description: NOT_FOUND_CONTENT.description },
    loadComponent: () => import('./features/not-found/not-found-page').then((m) => m.NotFoundPage),
  };
}

/** The routes of the site in one language. Each language is a build of its own, with its own addresses. */
export function buildRoutes(language: Language): Routes {
  const pages = (Object.keys(pageComponents) as PageKey[]).map((page) => pageRoute(page, language));
  // Prerendered in the Spanish site only, then served by Static Web Apps for every unknown address.
  const notFoundPage =
    language === SOURCE_LANGUAGE ? [notFoundRoute(NOT_FOUND_ADDRESS.slice(1))] : [];
  return [...pages, ...notFoundPage, notFoundRoute('**')];
}

// The build sets the locale of each language before the application starts.
export const routes: Routes = buildRoutes(languageOf($localize.locale));
