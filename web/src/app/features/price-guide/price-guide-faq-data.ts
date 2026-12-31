import { FrequentQuestion } from '../../content/site-content.model';
import { Language } from '../../core/i18n/site-addresses';

/**
 * The questions of the price guide as a schema.org FAQPage, in a data block that the browser never runs. The
 * questions must be the ones the page shows.
 */
export function faqDataBlock(
  document: Document,
  language: Language,
  questions: readonly FrequentQuestion[],
): HTMLScriptElement {
  const block = document.createElement('script');
  block.setAttribute('type', 'application/ld+json');
  // "<" is escaped so that no text can close the element.
  block.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: language,
    mainEntity: questions.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  }).replaceAll('<', '\\u003c');
  return block;
}
