import { VisitSource } from './funnel-event';

// Google answers on a domain per country, and its mail and documents are not searches.
const SEARCH_HOST =
  /^(www\.)?google(\.[a-z]{2,3}){1,2}$|(^|\.)(bing\.com|duckduckgo\.com|search\.yahoo\.com|ecosia\.org|search\.brave\.com|yandex\.(com|ru)|baidu\.com)$/;

const SOCIAL_HOST =
  /(^|\.)(facebook\.com|instagram\.com|linkedin\.com|lnkd\.in|t\.co|twitter\.com|x\.com|youtube\.com|tiktok\.com|reddit\.com|whatsapp\.com|wa\.me|t\.me)$/;

/**
 * Reduces the address the visitor came from to a coarse source, so the address itself is never sent. A visit
 * from the site itself, such as the redirect to another language, carries no outside source and counts as direct.
 */
export function visitSourceOf(referrer: string, siteHost: string): VisitSource {
  if (!URL.canParse(referrer)) {
    return 'direct';
  }
  const { hostname, host } = new URL(referrer);
  if (host === siteHost) {
    return 'direct';
  }
  if (SEARCH_HOST.test(hostname)) {
    return 'search';
  }
  return SOCIAL_HOST.test(hostname) ? 'social' : 'other';
}
