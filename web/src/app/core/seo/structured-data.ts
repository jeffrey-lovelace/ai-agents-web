import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';

const TYPE = 'application/ld+json';

/**
 * Writes the structured data (JSON-LD) of a page into the head, for search engines. The browser never runs
 * it, so the CSP does not need to allow it. One page has one block: setting it again replaces the last one.
 */
@Injectable({ providedIn: 'root' })
export class StructuredData {
  private readonly document = inject(DOCUMENT);

  set(data: object): void {
    this.clear();
    const script = this.document.createElement('script');
    script.setAttribute('type', TYPE);
    // "<" cannot close the script element from inside the text.
    script.textContent = JSON.stringify(data).replaceAll('<', '\\u003c');
    this.document.head.appendChild(script);
  }

  clear(): void {
    this.document.head.querySelectorAll(`script[type="${TYPE}"]`).forEach((node) => node.remove());
  }
}
