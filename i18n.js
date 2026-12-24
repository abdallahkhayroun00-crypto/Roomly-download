// Shared by index.html and share.html: picks the language, loads locales.json and fills the page.
const RoomlyI18n = (() => {
  'use strict';
  const languages = ['ary', 'ar', 'fr', 'en', 'tr', 'de'];
  const rtl = ['ary', 'ar'];
  const root = document.documentElement;
  const selector = document.getElementById('language');
  const listeners = [];
  let locales = null;

  function saved() {
    try { return localStorage.getItem('roomly-language'); } catch { return null; }
  }
  // Order: ?lang= in the link, the visitor's last choice, then the browser languages.
  function detect() {
    const asked = new URLSearchParams(location.search).get('lang');
    if (languages.includes(asked)) return asked;
    if (languages.includes(saved())) return saved();
    let zone = '';
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* unknown zone */ }
    const inMorocco = zone === 'Africa/Casablanca' || zone === 'Africa/El_Aaiun';
    for (const tag of navigator.languages || [navigator.language || '']) {
      const [base, region] = tag.toLowerCase().split('-');
      if (base === 'ary' || (base === 'ar' && (region === 'ma' || inMorocco))) return 'ary';
      if (languages.includes(base)) return base;
    }
    return inMorocco ? 'ary' : 'en';
  }

  let language = detect();

  function text(key) { return locales?.[language]?.[key] ?? ''; }
  function render() {
    if (!locales) return;
    root.lang = language;
    root.dir = rtl.includes(language) ? 'rtl' : 'ltr';
    selector.value = language;
    document.querySelectorAll('[data-i18n]').forEach(node => {
      const value = text(node.dataset.i18n);
      if (value) node.textContent = value;
    });
    document.querySelectorAll('[data-i18n-label]').forEach(node => {
      node.setAttribute('aria-label', text(node.dataset.i18nLabel));
    });
    listeners.forEach(listener => listener());
    root.classList.remove('loading');
  }
  async function getJson(url) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(url, {signal: controller.signal, headers: {Accept: 'application/json'}});
      if (!response.ok) throw new Error('Request failed');
      return await response.json();
    } finally { clearTimeout(timeout); }
  }

  selector.addEventListener('change', () => {
    if (!languages.includes(selector.value) || !locales) return;
    language = selector.value;
    try { localStorage.setItem('roomly-language', language); } catch { /* private mode */ }
    const url = new URL(location.href);
    url.searchParams.set('lang', language);
    history.replaceState(null, '', url);
    render();
  });

  getJson('./locales.json').then(data => {
    if (!languages.every(lang => data[lang] && typeof data[lang].hero1 === 'string')) throw new Error('Invalid translations');
    locales = data;
    render();
  }).catch(() => {
    // The page itself is written in Darija and stays readable without the translations.
    selector.value = 'ary';
    selector.disabled = true;
    root.classList.remove('loading');
  });

  return {
    text,
    getJson,
    get language() { return locales ? language : 'ary'; },
    onRender(listener) { listeners.push(listener); if (locales) listener(); },
  };
})();
