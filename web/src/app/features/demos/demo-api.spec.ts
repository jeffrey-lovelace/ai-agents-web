import { HttpErrorResponse } from '@angular/common/http';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DEMO_REQUEST_TIMEOUT_MS, DemoApi, demoFailureOf } from './demo-api';
import { DemoConversation } from './demo-conversation';

function failed(status: number, error: unknown): HttpErrorResponse {
  return new HttpErrorResponse({ status, error });
}

describe('demoFailureOf', () => {
  it.each([
    ['conversation_limit', 429],
    ['visitor_limit', 429],
    ['daily_limit', 503],
    ['provider_failed', 502],
    ['provider_timeout', 504],
    ['invalid', 400],
    ['ledger_unavailable', 503],
  ])('reads the code %s', (code, status) => {
    expect(demoFailureOf(failed(status, { code }))).toBe(code);
  });

  it('treats an unknown code as a failure to retry', () => {
    expect(demoFailureOf(failed(503, { code: 'something_new' }))).toBe('provider_failed');
  });

  it('treats a generic 429 without a code as a failure to retry', () => {
    expect(demoFailureOf(failed(429, {}))).toBe('provider_failed');
  });

  it('survives a null or text body', () => {
    expect(demoFailureOf(failed(502, null))).toBe('provider_failed');
    expect(demoFailureOf(failed(502, 'Bad gateway'))).toBe('provider_failed');
  });

  it('reports an unreachable API for status 0 and for errors that are not HTTP', () => {
    expect(demoFailureOf(failed(0, new ProgressEvent('error')))).toBe('unreachable');
    expect(demoFailureOf(new Error('boom'))).toBe('unreachable');
  });
});

describe('DemoApi', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('gives up on a request that hangs and reports a provider timeout', () => {
    let failure: unknown;
    TestBed.inject(DemoApi)
      .send(DemoConversation.start().send('Hola'))
      .subscribe({ error: (error: unknown) => (failure = error) });
    http.expectOne('/app-config.json').flush({ apiBaseUrl: 'https://api.example' });
    http.expectOne('https://api.example/api/demo/messages');

    vi.advanceTimersByTime(DEMO_REQUEST_TIMEOUT_MS - 1);
    expect(failure).toBeUndefined();

    vi.advanceTimersByTime(1);
    expect(failure).toBe('provider_timeout');
  });
});
