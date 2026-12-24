import { Injectable } from '@angular/core';

/**
 * A question that the visitor chose on another page, for the demo to write in its field. Kept in memory
 * only, so it never reaches the address bar or the browser storage, and read once.
 */
@Injectable({ providedIn: 'root' })
export class DemoQuestionStore {
  private question = '';

  choose(question: string): void {
    this.question = question;
  }

  take(): string {
    const question = this.question;
    this.question = '';
    return question;
  }
}
