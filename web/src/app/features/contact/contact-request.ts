import { ContactReason } from '../../content/site-content.model';
import { Language } from '../../core/i18n/site-addresses';

/** Body of POST /api/contact. Mirrors ContactRequest in the API. */
export interface ContactRequest {
  readonly name: string;
  readonly email: string;
  readonly company: string | null;
  readonly reason: ContactReason;
  readonly message: string;
  readonly website: string;
  readonly elapsedMilliseconds: number;
  /** The language of the page, so the owner answers in it. */
  readonly language: Language;
}

/** What the visitor writes. `ContactApi` adds the language of the page. */
export type ContactMessage = Omit<ContactRequest, 'language'>;
