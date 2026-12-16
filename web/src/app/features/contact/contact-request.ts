export type PreferredContactTime = 'Any' | 'Morning' | 'Afternoon';

/** Body of POST /api/contact. Mirrors ContactRequest in the API. */
export interface ContactRequest {
  readonly name: string;
  readonly email: string;
  readonly company: string | null;
  readonly phone: string | null;
  readonly message: string;
  readonly preferredDate: string | null;
  readonly preferredTime: PreferredContactTime;
  readonly website: string;
  readonly elapsedMilliseconds: number;
}
