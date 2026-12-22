import { Language } from '../../core/i18n/site-addresses';
import { FrequentQuestion } from '../../content/site-content.model';

export interface PriceGuideSchemaInput {
  readonly url: string;
  readonly language: Language;
  readonly headline: string;
  readonly description: string;
  readonly publishedOn: string;
  readonly modifiedOn: string;
  readonly publisherName: string;
  readonly questions: readonly FrequentQuestion[];
}

/** The Article and FAQPage data of the price guide. The questions must be the ones the page shows. */
export function buildPriceGuideSchema(input: PriceGuideSchemaInput): object {
  const organization = { '@type': 'Organization', name: input.publisherName };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: input.headline,
        description: input.description,
        inLanguage: input.language,
        datePublished: input.publishedOn,
        dateModified: input.modifiedOn,
        mainEntityOfPage: { '@type': 'WebPage', '@id': input.url },
        author: organization,
        publisher: organization,
      },
      {
        '@type': 'FAQPage',
        inLanguage: input.language,
        mainEntity: input.questions.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  };
}
