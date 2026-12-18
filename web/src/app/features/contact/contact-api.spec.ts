import { LOCALE_ID } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ContactApi } from './contact-api';
import { ContactMessage } from './contact-request';

const API_URL = 'https://api.example';

const MESSAGE: ContactMessage = {
  name: 'Ana Rojas',
  email: 'ana@example.com',
  company: null,
  reason: 'AgentHelp',
  message: 'Quiero automatizar las citas.',
  website: '',
  elapsedMilliseconds: 15_000,
};

describe('ContactApi', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  function sentBodyFor(locale: string): unknown {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: LOCALE_ID, useValue: locale },
      ],
    });
    const http = TestBed.inject(HttpTestingController);
    TestBed.inject(ContactApi).submit(MESSAGE).subscribe();
    http.expectOne('/app-config.json').flush({ apiBaseUrl: API_URL });
    const call = http.expectOne(`${API_URL}/api/contact`);
    call.flush(null, { status: 202, statusText: 'Accepted' });
    return call.request.body;
  }

  it.each([
    ['es', 'es'],
    ['en', 'en'],
    ['pt', 'pt'],
    ['pt-BR', 'pt'],
  ])('sends the language of the %s page', (locale, language) => {
    expect(sentBodyFor(locale)).toEqual({ ...MESSAGE, language });
  });
});
