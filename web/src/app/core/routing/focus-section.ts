/**
 * The router scrolls to a section but leaves the focus behind: move it to the section's heading. The
 * fragment comes from the address, so it is never put into a selector. Returns the section, if any.
 */
export function focusSection(host: HTMLElement, fragment: string): HTMLElement | undefined {
  const section = Array.from(host.querySelectorAll<HTMLElement>('[id]')).find(
    (element) => element.id === fragment,
  );
  // A package link leads to the name of its card, which is the heading itself.
  const heading = section?.matches('h2') ? section : section?.querySelector<HTMLElement>('h2');
  heading?.setAttribute('tabindex', '-1');
  heading?.focus({ preventScroll: true });
  return section;
}
