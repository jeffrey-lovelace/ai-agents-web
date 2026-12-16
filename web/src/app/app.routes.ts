import { Routes } from '@angular/router';
import { SITE_CONTENT } from './content/site-content';

const { pages } = SITE_CONTENT;

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: pages.home.title,
    data: { description: pages.home.description },
    loadComponent: () => import('./features/home/home-page').then((m) => m.HomePage),
  },
  {
    path: 'servicios',
    title: pages.services.title,
    data: { description: pages.services.description },
    loadComponent: () => import('./features/services/services-page').then((m) => m.ServicesPage),
  },
  {
    path: 'demos',
    title: pages.demos.title,
    data: { description: pages.demos.description },
    loadComponent: () => import('./features/demos/demos-page').then((m) => m.DemosPage),
  },
  {
    path: 'precios',
    title: pages.pricing.title,
    data: { description: pages.pricing.description },
    loadComponent: () => import('./features/pricing/pricing-page').then((m) => m.PricingPage),
  },
  {
    path: 'contacto',
    title: pages.contact.title,
    data: { description: pages.contact.description },
    loadComponent: () => import('./features/contact/contact-page').then((m) => m.ContactPage),
  },
  {
    path: 'que-automatizar',
    title: pages.firstTask.title,
    data: { description: pages.firstTask.description },
    loadComponent: () =>
      import('./features/first-task/first-task-page').then((m) => m.FirstTaskPage),
  },
  {
    // Prerendered, then served by Static Web Apps for every unknown address.
    path: 'no-encontrada',
    title: pages.notFound.title,
    data: { description: pages.notFound.description },
    loadComponent: () => import('./features/not-found/not-found-page').then((m) => m.NotFoundPage),
  },
  {
    path: '**',
    title: pages.notFound.title,
    data: { description: pages.notFound.description },
    loadComponent: () => import('./features/not-found/not-found-page').then((m) => m.NotFoundPage),
  },
];
