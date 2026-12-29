// Runs before the page is drawn: decides the language and the look, so nothing flashes.
const RoomlyVisitor = (() => {
  'use strict';
  const languages = ['ary', 'ar', 'fr', 'en', 'tr', 'de'];
  // The languages visitors can see. To show Darija only, use ['ary'] here.
  const shown = languages;
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const browser = (navigator.languages?.length ? navigator.languages : [navigator.language || ''])
    .map(tag => tag.toLowerCase().split('-'));

  // ?country=ma in the link wins. Otherwise the clock or a Moroccan browser region tells.
  function inMorocco() {
    if (params.has('country')) return params.get('country').toLowerCase() === 'ma';
    let zone = '';
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* unknown zone */ }
    return zone === 'Africa/Casablanca' || zone === 'Africa/El_Aaiun' || browser.some(tag => tag.includes('ma'));
  }
  const morocco = inMorocco();

  // Order: ?lang= in the link, the visitor's last choice, then Darija. Hidden languages open in Darija.
  // The legal pages set data-default="en": app stores open them directly and need the reference version.
  // They also keep every ?lang= link working, because the app and the stores may point to one.
  // The browser language is not used: the short links (/fr/, /tr/...) open the other languages.
  function detectLanguage() {
    const asked = params.get('lang');
    if ((root.dataset.default ? languages : shown).includes(asked)) return asked;
    let saved = null;
    try { saved = localStorage.getItem('roomly-language'); } catch { /* private mode */ }
    if (shown.includes(saved)) return saved;
    return root.dataset.default || 'ary';
  }

  // The Moroccan look is for Morocco and for Darija speakers anywhere. Everyone else gets the general one.
  function setLook(language) {
    root.dataset.look = morocco || language === 'ary' ? 'morocco' : 'general';
  }

  const language = detectLanguage();
  setLook(language);
  root.lang = language;
  root.dir = language === 'ary' || language === 'ar' ? 'rtl' : 'ltr';
  // No language menu when there is nothing to choose.
  root.classList.toggle('one-language', shown.length < 2);
  // Darija is written in the page. Keep the text hidden until i18n/legal renders the chosen
  // language (they remove 'loading' on success and failure); this timeout is only a failsafe
  // in case those scripts never run.
  root.classList.add('loading');
  setTimeout(() => root.classList.remove('loading'), 10000);

  return {languages, language, setLook, get moroccan() { return root.dataset.look === 'morocco'; }};
})();
