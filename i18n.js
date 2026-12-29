// Shared by index.html and share.html: loads locales.json and fills the page.
const RoomlyI18n = (() => {
  'use strict';
  const {languages} = RoomlyVisitor;
  const rtl = ['ary', 'ar'];
  const root = document.documentElement;
  const selector = document.getElementById('language');
  const listeners = [];
  let locales = null;

  let language = RoomlyVisitor.language;

  // Some lines name Moroccan things. They have a "_general" version for everyone else.
  function text(key) {
    const copy = locales?.[language];
    return (!RoomlyVisitor.moroccan && copy?.[`${key}_general`]) || copy?.[key] || '';
  }
  function render() {
    if (!locales) return;
    RoomlyVisitor.setLook(language);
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

  getJson('./locales.json?v=20261229d').then(data => {
    if (!languages.every(lang => data[lang] && typeof data[lang].hero1 === 'string')) throw new Error('Invalid translations');
    locales = data;
    render();
  }).catch(() => {
    // The page itself is written in Darija and stays readable without the translations.
    RoomlyVisitor.setLook('ary');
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
