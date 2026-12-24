import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, Observable, switchMap, throwError, timeout, TimeoutError } from 'rxjs';
import { AppConfigService } from '../../core/config/app-config-service';
import { LANGUAGE } from '../../core/i18n/language';
import { DemoConversation, DemoFailure, DemoReply } from './demo-conversation';

const API_CODES: readonly DemoFailure[] = [
  'invalid',
  'conversation_limit',
  'visitor_limit',
  'daily_limit',
  'provider_failed',
  'ledger_unavailable',
  'provider_timeout',
];

/** A little above the 20 seconds after which the API itself answers provider_timeout (ADR 8). */
export const DEMO_REQUEST_TIMEOUT_MS = 25_000;

/** The failure an error stands for. Anything the API did not name is a failure that can be retried. */
export function demoFailureOf(error: unknown): DemoFailure {
  if (error instanceof TimeoutError) {
    return 'provider_timeout';
  }
  if (!(error instanceof HttpErrorResponse)) {
    return 'unreachable';
  }
  if (error.status === 0) {
    return 'unreachable';
  }
  const code: unknown = (error.error as { code?: unknown } | null)?.code;
  return API_CODES.find((known) => known === code) ?? 'provider_failed';
}

/** Sends the conversation's history each turn: the server keeps none of it. Errors arrive as a `DemoFailure`. */
@Injectable({ providedIn: 'root' })
export class DemoApi {
  private readonly http = inject(HttpClient);
  private readonly config = inject(AppConfigService);
  private readonly language = inject(LANGUAGE);

  send(conversation: DemoConversation): Observable<DemoReply> {
    const request = {
      language: this.language,
      messages: conversation.history,
      freeSlots: conversation.freeSlots,
    };
    return this.config.load().pipe(
      switchMap(({ apiBaseUrl }) =>
        this.http
          .post<DemoReply>(`${apiBaseUrl}/api/demo/messages`, request)
          .pipe(timeout({ first: DEMO_REQUEST_TIMEOUT_MS })),
      ),
      catchError((error: unknown) => throwError(() => demoFailureOf(error))),
    );
  }
}
