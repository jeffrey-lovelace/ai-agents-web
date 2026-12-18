// Opens the home page in the language of the visitor. It acts only on "/", the Spanish home, and only on
// arrival: a visitor who comes from a page of the site, or a crawler, stays where they are. A language chosen
// in the picker wins over the device language. See docs/adr/0006-three-languages.md.
(function () {
  var TRANSLATED = ['en', 'pt'];
  // "bot" only as a word of its own or before "/", so that phones such as CUBOT are not taken for crawlers.
  var CRAWLER =
    /\bbot\b|bot\/|crawl|spider|slurp|facebookexternalhit|embedly|preview|lighthouse|headlesschrome|google-inspectiontool|googleother/i;

  function cameFromThisSite() {
    try {
      return new URL(document.referrer).origin === location.origin;
    } catch (error) {
      return false;
    }
  }

  function chosenLanguage() {
    try {
      return localStorage.getItem('language');
    } catch (error) {
      // Storage can be blocked by the browser: then only the device language counts.
      return null;
    }
  }

  function deviceLanguage() {
    return (navigator.languages && navigator.languages[0]) || navigator.language || '';
  }

  if (location.pathname !== '/' || cameFromThisSite() || CRAWLER.test(navigator.userAgent)) {
    return;
  }
  var language = (chosenLanguage() || deviceLanguage()).toLowerCase().split('-')[0];
  if (TRANSLATED.indexOf(language) === -1) {
    return;
  }
  // Hidden, so the Spanish page does not flash before the other one loads.
  document.documentElement.style.visibility = 'hidden';
  location.replace('/' + language + location.search + location.hash);
})();
