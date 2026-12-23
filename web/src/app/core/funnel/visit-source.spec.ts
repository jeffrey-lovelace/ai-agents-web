import { visitSourceOf } from './visit-source';

describe('visitSourceOf', () => {
  it.each([
    ['', 'direct'],
    ['not an address', 'direct'],
    ['https://site.example/en', 'direct'],
    ['https://www.google.com/', 'search'],
    ['https://google.com.bo/', 'search'],
    ['https://www.bing.com/', 'search'],
    ['https://duckduckgo.com/', 'search'],
    ['https://l.facebook.com/', 'social'],
    ['https://t.co/', 'social'],
    ['https://www.linkedin.com/', 'social'],
    ['https://mail.google.com/', 'other'],
    ['https://notfacebook.com/', 'other'],
    ['https://google.evil.example/', 'other'],
    ['https://blog.example/post', 'other'],
  ])('reduces %j to %s', (referrer, source) => {
    expect(visitSourceOf(referrer, 'site.example')).toBe(source);
  });
});
