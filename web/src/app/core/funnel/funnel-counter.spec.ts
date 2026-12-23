import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FunnelCounter } from './funnel-counter';

const API_URL = 'https://api.example';

describe('FunnelCounter', () => {
  let http: HttpTestingController;

  function counter(platform = 'browser'): FunnelCounter {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: PLATFORM_ID, useValue: platform },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    return TestBed.inject(FunnelCounter);
  }

  function answerConfig(): void {
    http.expectOne('/app-config.json').flush({ apiBaseUrl: API_URL });
  }

  afterEach(() => {
    http.verify();
    vi.restoreAllMocks();
  });

  it('sends the event, the language and the source, and nothing else', () => {
    counter().count('homeViewed');
    answerConfig();

    const call = http.expectOne(`${API_URL}/api/funnel`);
    expect(call.request.method).toBe('POST');
    expect(call.request.keepalive).toBe(true);
    expect(call.request.withCredentials).toBe(false);
    expect(call.request.body).toEqual({ event: 'homeViewed', language: 'es', source: 'direct' });
    call.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('writes no cookie and no storage', () => {
    const stored = vi.spyOn(Storage.prototype, 'setItem');
    const cookies = document.cookie;

    counter().count('formSent');
    answerConfig();
    http.expectOne(`${API_URL}/api/funnel`).flush(null);

    expect(stored).not.toHaveBeenCalled();
    expect(document.cookie).toBe(cookies);
  });

  it('drops a failed count without an error', () => {
    counter().count('formSent');
    answerConfig();

    expect(() =>
      http
        .expectOne(`${API_URL}/api/funnel`)
        .flush(null, { status: 429, statusText: 'Too Many Requests' }),
    ).not.toThrow();
  });

  it('counts a step once', () => {
    const count = counter().once('formStarted');

    count();
    count();
    answerConfig();

    http.expectOne(`${API_URL}/api/funnel`).flush(null);
  });

  it('sends nothing while the build prerenders the pages', () => {
    counter('server').count('homeViewed');

    http.expectNone('/app-config.json');
  });
});
