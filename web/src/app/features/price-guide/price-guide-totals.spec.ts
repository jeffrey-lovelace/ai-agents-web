import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { SITE_CONTENT } from '../../content/site-content';
import { PRODUCTION_BUILD } from '../../core/pricing/package-tokens';
import { PriceGuidePage } from './price-guide-page';

const { ai, from, us } = SITE_CONTENT.priceGuide.totals;
const { notes } = SITE_CONTENT.priceGuide.market;

/*
 * The totals as published, typed here and not computed, so that a change in an amount, a rate, a flag, a note
 * or the order fails until someone checks the new figures against the pages.
 */
type Published = readonly [name: string, totals: readonly string[], notes: readonly string[]];

const ENQUIRY: readonly Published[] = [
  ['HojaCero', [from('296'), from('296'), from('296')], [ai.unstated, notes.optional]],
  ['Orion AI', [from('431'), from('431'), from('431')], [ai.unstated]],
  ['Cimaverso', [from('353'), from('587'), from('899')], [ai.unstated]],
  ['Semillas Digitales', [from('361'), from('752'), from('1.272')], [ai.unstated]],
  ['AsistChat', ['326', '857', '1.565'], [ai.unstated]],
  ['ASV Mídia Lagos', ['423', '898', '1.533'], [ai.unstated]],
  ['Cimaverso', [from('564'), from('954'), from('1.474')], [ai.unstated]],
  ['UmanoAI', ['240', '960', '1.920'], [ai.unstated]],
  ['Sinerg-IA', [from('995'), from('995'), from('995')], [ai.unstated]],
  ['FALC', [from('640'), from('1.090'), from('1.690')], [ai.unstated]],
  ['AsistChat', ['516', '1.317', '2.385'], [ai.unstated]],
  ['Orion AI', [from('415'), from('1.324'), from('2.534')], [ai.included]],
  ['WiiChat', [from('729'), from('1.329'), from('2.131')], [ai.unstated]],
  ['Assistente Smart', [from('421'), from('1.368'), from('2.630')], [ai.included]],
  ['Ventiva.ia', ['460', '1.474', '2.827'], [ai.unstated]],
  ['Lirotweb', ['604', '1.768', '3.321'], [ai.included]],
  [us, ['888', '1.779', '2.967'], []],
  ['ASV Mídia Lagos', ['846', '1.797', '3.065'], [ai.unstated]],
  ['Duotach', [from('600'), from('2.400'), from('4.800')], [ai.included]],
  ['Mentora Colombia', [from('1.665'), from('2.420'), from('3.426')], [ai.separate]],
  ['cria.chat', [from('1.086'), from('2.496'), from('4.375')], [ai.unstated]],
  ['Ventiva.ia', ['801', '2.596', '4.990'], [ai.unstated]],
  ['NetGenius', ['1.281', '2.611', '4.385'], [ai.unstated]],
  ['Kosmo', ['671', '2.685', '5.371'], [ai.unstated]],
  ['Sova', [from('976'), from('2.749'), from('5.114')], [ai.unstated]],
  ['Welister', ['1.075', '2.977', '5.514'], [ai.separate]],
  ['Sinerg-IA', [from('1.132'), from('3.483'), from('3.483')], [ai.unstated, notes.term(12)]],
  ['FALC', [from('2.350'), from('3.700'), from('5.500')], [ai.unstated]],
  ['Latech', ['4.000', '4.000', '4.000'], [ai.separate, notes.optional]],
  ['Simphony', ['1.500', '4.191', '7.779'], [ai.included, notes.freeMonths(3)]],
  ['DINOLABS', [from('1.600'), from('4.300'), from('7.900')], [ai.included]],
  ['Cercai', ['2.365', '5.025', '8.573'], [ai.included]],
  ['Neosolutions', [from('10.300'), from('14.331'), from('19.705')], [ai.unstated]],
];

const APPOINTMENT: readonly Published[] = [
  ['HojaCero', [from('296'), from('296'), from('296')], [ai.unstated, notes.optional]],
  ['Cimaverso', [from('564'), from('954'), from('1.474')], [ai.unstated]],
  ['Sinerg-IA', [from('995'), from('995'), from('995')], [ai.unstated]],
  ['AsistChat', ['516', '1.317', '2.385'], [ai.unstated]],
  ['Lirotweb', ['604', '1.768', '3.321'], [ai.included]],
  ['ASV Mídia Lagos', ['846', '1.797', '3.065'], [ai.unstated]],
  [us, ['1.288', '2.179', '3.367'], []],
  ['Ventiva.ia', ['801', '2.596', '4.990'], [ai.unstated]],
  ['NetGenius', ['1.281', '2.611', '4.385'], [ai.unstated]],
  ['Kosmo', ['671', '2.685', '5.371'], [ai.unstated]],
  ['Sinerg-IA', [from('1.132'), from('3.483'), from('3.483')], [ai.unstated, notes.term(12)]],
  ['FALC', [from('2.350'), from('3.700'), from('5.500')], [ai.unstated]],
  ['Latech', ['4.000', '4.000', '4.000'], [ai.separate, notes.optional]],
  ['Cercai', ['2.365', '5.025', '8.573'], [ai.included]],
];

describe('PriceGuidePage totals', () => {
  it('publishes these totals, notes and order for each package', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: LOCALE_ID, useValue: 'es' },
        { provide: PRODUCTION_BUILD, useValue: true },
      ],
    });
    const fixture = TestBed.createComponent(PriceGuidePage);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const text = (node: Node | null | undefined) => node?.textContent?.replace(/\s+/g, ' ').trim();

    const tables = [...element.querySelectorAll('app-total-comparison tbody')].map((body) =>
      [...body.querySelectorAll('tr')].map((row) => [
        text(row.querySelector('th a') ?? row.querySelector('th')),
        [...row.querySelectorAll('td')].map(text),
        [...row.querySelectorAll('.note')].map(text),
      ]),
    );

    expect(tables).toEqual([ENQUIRY, APPOINTMENT]);
  });
});
