import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, Observable, shareReplay, throwError } from 'rxjs';

export interface AppConfig {
  readonly apiBaseUrl: string;
}

/** Reads the settings that change per environment, so one build serves all of them. */
@Injectable({ providedIn: 'root' })
export class AppConfigService {
  private readonly http = inject(HttpClient);
  private config$?: Observable<AppConfig>;

  load(): Observable<AppConfig> {
    this.config$ ??= this.http.get<AppConfig>('/app-config.json').pipe(
      catchError((error: unknown) => {
        // Do not cache a failure: the next attempt has to ask again.
        this.config$ = undefined;
        return throwError(() => error);
      }),
      shareReplay(1),
    );
    return this.config$;
  }
}
