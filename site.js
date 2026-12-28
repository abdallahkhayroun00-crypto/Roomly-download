(() => {
  'use strict';
  const i18n = RoomlyI18n;
  const dialog = document.getElementById('screen-dialog');
  const dialogTitle = document.getElementById('dialog-title');
  const dialogImage = document.getElementById('dialog-image');
  const apkLink = document.getElementById('apk-link');
  const apkLabel = document.getElementById('apk-label');
  const testerForm = document.getElementById('tester');
  const releaseLink = document.getElementById('release-link');
  const status = document.getElementById('release-status');
  // Darija copies, for a visitor whose translations did not load.
  const fallback = {
    downloadReady: 'تيليشارجي التطبيق (APK)',
    privateStatus: 'مازال ما كاين تيليشارجمون للجميع هنا. لي معروض للتجربة كيوصلو التطبيق منّا مباشرة.',
    available: 'النسخة التجريبية واجدة للتحميل. هادي نسخة Debug للتجربة، ماشي الإصدار النهائي.',
    releaseError: 'ما قدرناش نتأكدو دابا واش كاينة نسخة واجدة. جرّب من بعد ولا صيفط لينا إيميل.',
    checking: status.textContent,
  };
  let releaseState = 'checking';
  let activeScreen = null;

  const copy = key => i18n.text(key) || fallback[key];
  // Turkish and German screens always show a home in their own country.
  const screenSet = () => {
    const local = RoomlyVisitor.moroccan && ['ar', 'fr', 'en'].includes(i18n.language);
    return local ? `${i18n.language}-ma` : i18n.language;
  };
  const screenUrl = key => `./assets/screens/${screenSet()}/${key}.webp`;

  // Keeps a forced ?country= when moving to the share page.
  function shareUrl() {
    const query = new URLSearchParams(location.search);
    query.set('lang', i18n.language);
    return `./share.html?${query}`;
  }

  function renderRelease() {
    // People ask to test until there is something to download.
    const available = releaseState === 'available';
    apkLabel.textContent = copy('downloadReady');
    apkLink.hidden = !available;
    testerForm.hidden = available;
    status.textContent = copy(releaseState);
    // Nothing to browse while there is no published version.
    releaseLink.hidden = releaseState === 'privateStatus';
  }
  function showScreen(link) {
    activeScreen = link;
    dialogTitle.textContent = link.querySelector('h3').textContent;
    dialogImage.src = link.href;
    dialogImage.alt = link.querySelector('img').alt;
  }

  i18n.onRender(() => {
    document.title = i18n.text('title');
    document.querySelector('meta[name="description"]').content = i18n.text('description');
    document.querySelectorAll('#privacy a[href*=".html"]').forEach(link => {
      link.href = `${link.pathname}?lang=${i18n.language}`;
    });
    document.querySelectorAll('[data-screen]').forEach(link => {
      const title = i18n.text(link.dataset.screen);
      const image = link.querySelector('img');
      link.href = screenUrl(link.dataset.screen);
      link.setAttribute('aria-label', `${i18n.text('zoom')}: ${title}`);
      image.src = screenUrl(link.dataset.screen);
      image.alt = `Roomly, ${title}`;
    });
    const hero = document.querySelector('[data-hero-screen]');
    hero.src = screenUrl('home');
    hero.alt = `Roomly, ${i18n.text('home')}`;
    document.querySelector('.share-link').href = shareUrl();
    const downloadPage = document.querySelector('[data-download-page]');
    if (downloadPage) { const query = new URLSearchParams(location.search); query.set('lang', i18n.language); downloadPage.href = './download/?' + query; }
    if (activeScreen) showScreen(activeScreen);
    renderRelease();
  });

  document.querySelectorAll('[data-screen]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || typeof dialog.showModal !== 'function') return;
      event.preventDefault();
      showScreen(link);
      dialog.showModal();
    });
  });
  dialog.addEventListener('close', () => {
    activeScreen?.focus();
    activeScreen = null;
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  // The button becomes a download only when this repository really has a published APK.
  const apkUrl = /^https:\/\/github\.com\/abdallahkhayroun00-crypto\/Roomly-download\/releases\/download\//i;
  i18n.getJson('https://api.github.com/repos/abdallahkhayroun00-crypto/Roomly-download/releases?per_page=30').then(releases => {
    if (!Array.isArray(releases)) throw new Error('Unexpected releases');
    const asset = releases
      .filter(item => !item.draft && Array.isArray(item.assets))
      .flatMap(item => item.assets)
      .find(item => /\.apk$/i.test(item.name || '') && apkUrl.test(item.browser_download_url || ''));
    if (asset) apkLink.href = asset.browser_download_url;
    releaseState = asset ? 'available' : 'privateStatus';
  }).catch(() => { releaseState = 'releaseError'; }).finally(renderRelease);
})();
