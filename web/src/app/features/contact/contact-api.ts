import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, switchMap } from 'rxjs';
import { AppConfigService } from '../../core/config/app-config-service';
import { ContactRequest } from './contact-request';

@Injectable({ providedIn: 'root' })
export class ContactApi {
  private readonly http = inject(HttpClient);
  private readonly config = inject(AppConfigService);

  submit(request: ContactRequest): Observable<void> {
    return this.config.load().pipe(
      switchMap(({ apiBaseUrl }) => this.http.post(`${apiBaseUrl}/api/contact`, request)),
      map(() => undefined),
    );
  }
}
