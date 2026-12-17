import { ContactReason } from '../../content/site-content.model';

/** Body of POST /api/contact. Mirrors ContactRequest in the API. */
export interface ContactRequest {
  readonly name: string;
  readonly email: string;
  readonly company: string | null;
  readonly reason: ContactReason;
  readonly message: string;
  readonly website: string;
  readonly elapsedMilliseconds: number;
}
