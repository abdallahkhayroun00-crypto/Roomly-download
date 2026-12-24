// Legal pages. The English text is in the page itself and is the reference version.
// The other languages are in legal/<page>.<language>.html and take its place.
(() => {
  'use strict';
  const {languages, setLook} = RoomlyVisitor;
  const root = document.documentElement;
  const main = document.querySelector('main');
  const selector = document.getElementById('language');
  const page = document.body.dataset.page;
  const english = main.innerHTML;
  let latest = 0;

  async function translation(language) {
    if (language === 'en') return english;
    const response = await fetch(`./legal/${page}.${language}.html`);
    if (!response.ok) throw new Error('Request failed');
    return response.text();
  }
  function draw(language, html) {
    main.innerHTML = html;
    root.lang = language;
    root.dir = language === 'ary' || language === 'ar' ? 'rtl' : 'ltr';
    setLook(language);
    selector.value = language;
    document.title = main.querySelector('h1').textContent;
    // Moving to another page of the site keeps the language.
    document.querySelectorAll('a[href^="./"]').forEach(link => {
      const url = new URL(link.href);
      url.searchParams.set('lang', language);
      link.href = url.href;
    });
  }
  async function show(language) {
    const turn = ++latest;
    let html = english;
    try { html = await translation(language); } catch { language = 'en'; }
    if (turn !== latest) return;
    draw(language, html);
    root.classList.remove('loading');
  }

  selector.addEventListener('change', () => {
    const language = selector.value;
    if (!languages.includes(language)) return;
    try { localStorage.setItem('roomly-language', language); } catch { /* private mode */ }
    const url = new URL(location.href);
    url.searchParams.set('lang', language);
    history.replaceState(null, '', url);
    show(language);
  });
  show(RoomlyVisitor.language);
})();
