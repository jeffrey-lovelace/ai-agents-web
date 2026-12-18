import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, switchMap } from 'rxjs';
import { AppConfigService } from '../../core/config/app-config-service';
import { LANGUAGE } from '../../core/i18n/language';
import { ContactMessage, ContactRequest } from './contact-request';

@Injectable({ providedIn: 'root' })
export class ContactApi {
  private readonly http = inject(HttpClient);
  private readonly config = inject(AppConfigService);
  private readonly language = inject(LANGUAGE);

  submit(message: ContactMessage): Observable<void> {
    const request: ContactRequest = { ...message, language: this.language };
    return this.config.load().pipe(
      switchMap(({ apiBaseUrl }) => this.http.post(`${apiBaseUrl}/api/contact`, request)),
      map(() => undefined),
    );
  }
}
