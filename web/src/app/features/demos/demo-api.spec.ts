import { HttpErrorResponse } from '@angular/common/http';
import { demoFailureOf } from './demo-api';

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
  ])('reads the code %s', (code, status) => {
    expect(demoFailureOf(failed(status, { code }))).toBe(code);
  });

  it('treats an unknown code such as ledger_unavailable as a failure to retry', () => {
    expect(demoFailureOf(failed(503, { code: 'ledger_unavailable' }))).toBe('provider_failed');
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
