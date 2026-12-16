import { Routes } from '@angular/router';
import { SITE } from './content/site-content';

const title = (page: string) => `${page} | ${SITE.brand}`;

export const routes: Routes = [
  {
    path: '',
    title: `${SITE.brand} | ${SITE.tagline}`,
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'servicios',
    title: title('Servicios'),
    loadComponent: () => import('./pages/services/services').then((m) => m.Services),
  },
  {
    path: 'demos',
    title: title('Demos'),
    loadComponent: () => import('./pages/demos/demos').then((m) => m.Demos),
  },
  {
    path: 'precios',
    title: title('Precios'),
    loadComponent: () => import('./pages/pricing/pricing').then((m) => m.Pricing),
  },
  {
    path: 'contacto',
    title: title('Contacto'),
    loadComponent: () => import('./pages/contact/contact').then((m) => m.Contact),
  },
  { path: '**', redirectTo: '' },
];
