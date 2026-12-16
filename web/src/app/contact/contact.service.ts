import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

/** URL base de la API. Se define en angular.json (`define`) o con `ng build --define`. */
declare const API_BASE_URL: string;

export interface ContactRequest {
  name: string;
  email: string;
  company: string;
  phone: string;
  message: string;
  /** Campo trampa (honeypot): las personas lo dejan vacío. */
  website: string;
  /** Milisegundos desde que se mostró el formulario hasta el envío. */
  elapsedMs: number;
}

export interface ContactResponse {
  id: string;
}

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_BASE_URL.replace(/\/+$/, '');

  send(request: ContactRequest): Observable<ContactResponse> {
    return this.http.post<ContactResponse>(`${this.baseUrl}/api/contact`, request);
  }
}
