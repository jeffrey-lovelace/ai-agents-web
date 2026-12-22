import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { StructuredData } from './structured-data';

describe('StructuredData', () => {
  let service: StructuredData;
  let head: HTMLHeadElement;

  function blocks(): HTMLScriptElement[] {
    return [...head.querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"]')];
  }

  beforeEach(() => {
    service = TestBed.inject(StructuredData);
    head = TestBed.inject(DOCUMENT).head;
  });

  afterEach(() => service.clear());

  it('writes the data as one JSON-LD block', () => {
    service.set({ '@type': 'Article', headline: 'A' });

    expect(blocks()).toHaveLength(1);
    expect(JSON.parse(blocks()[0].textContent ?? '')).toEqual({
      '@type': 'Article',
      headline: 'A',
    });
  });

  it('replaces the block of the last page instead of adding another', () => {
    service.set({ headline: 'first' });
    service.set({ headline: 'second' });

    expect(blocks()).toHaveLength(1);
    expect(blocks()[0].textContent).toContain('second');
  });

  it('cannot be closed from inside by a text', () => {
    service.set({ text: '</script><b>x</b>' });

    expect(blocks()[0].textContent).not.toContain('</script>');
    expect(JSON.parse(blocks()[0].textContent ?? '')).toEqual({ text: '</script><b>x</b>' });
  });

  it('removes only its own blocks', () => {
    const other = head.ownerDocument.createElement('script');
    other.setAttribute('type', 'application/json');
    head.appendChild(other);
    service.set({ a: 1 });

    service.clear();

    expect(blocks()).toHaveLength(0);
    expect(other.isConnected).toBe(true);
    other.remove();
  });
});
