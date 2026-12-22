import { buildPriceGuideSchema, PriceGuideSchemaInput } from './price-guide-schema';

const input: PriceGuideSchemaInput = {
  url: 'https://example.test/en/whatsapp-ai-agent-cost',
  language: 'en',
  headline: 'Headline',
  description: 'Description',
  publishedOn: '2026-12-18',
  modifiedOn: '2026-12-19',
  publisherName: 'Brand',
  questions: [
    { question: 'Q1?', answer: 'A1' },
    { question: 'Q2?', answer: 'A2' },
  ],
};

describe('buildPriceGuideSchema', () => {
  const graph = (buildPriceGuideSchema(input) as { '@graph': Record<string, unknown>[] })['@graph'];

  it('describes the article with its language, dates and address', () => {
    const article = graph.find((node) => node['@type'] === 'Article');
    expect(article).toMatchObject({
      headline: 'Headline',
      description: 'Description',
      inLanguage: 'en',
      datePublished: '2026-12-18',
      dateModified: '2026-12-19',
      mainEntityOfPage: { '@id': input.url },
      publisher: { name: 'Brand' },
    });
  });

  it('lists every question of the page with its answer', () => {
    const faq = graph.find((node) => node['@type'] === 'FAQPage');
    expect(faq?.['mainEntity']).toEqual([
      { '@type': 'Question', name: 'Q1?', acceptedAnswer: { '@type': 'Answer', text: 'A1' } },
      { '@type': 'Question', name: 'Q2?', acceptedAnswer: { '@type': 'Answer', text: 'A2' } },
    ]);
  });
});
