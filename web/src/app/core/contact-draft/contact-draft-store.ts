import { Injectable } from '@angular/core';

/** A message that another page wrote for the visitor, to edit in the contact form. */
export interface ContactDraft {
  readonly message: string;
  /** When the visitor started to write it, so the API can tell them from a bot. */
  readonly startedAt: number;
}

/** Keeps the draft in memory only: it never reaches the address bar or the browser storage. */
@Injectable({ providedIn: 'root' })
export class ContactDraftStore {
  private draft: ContactDraft | null = null;

  save(draft: ContactDraft): void {
    this.draft = draft;
  }

  /** Keeps what the visitor changed. Without a draft there is nothing to keep. */
  edit(message: string): void {
    if (this.draft) {
      this.draft = { ...this.draft, message };
    }
  }

  read(): ContactDraft | null {
    return this.draft;
  }

  clear(): void {
    this.draft = null;
  }
}
