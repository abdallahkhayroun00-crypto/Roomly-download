(() => {
  'use strict';
  const i18n = RoomlyI18n;
  const field = document.getElementById('site-url');
  const message = document.getElementById('message');
  const siteUrl = field.value;

  i18n.onRender(() => {
    // Each page has its own language and preview picture for the person who receives it.
    const page = {ary: 'ma', fr: RoomlyVisitor.moroccan ? 'ma-fr' : 'fr'}[i18n.language] || i18n.language;
    const url = `${siteUrl}${page}/`;
    const invite = i18n.text('s_message');
    field.value = url;
    message.textContent = '';
    document.title = i18n.text('s_title');
    const query = new URLSearchParams(location.search);
    query.set('lang', i18n.language);
    document.querySelectorAll('.home-link').forEach(link => { link.href = `./?${query}`; });
    document.querySelector('.card-preview').src = `./assets/share/${page}.png`;
    document.getElementById('whatsapp').href = `https://wa.me/?text=${encodeURIComponent(invite + url)}`;
    document.getElementById('telegram').href = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(invite.trim())}`;
    document.getElementById('email').href = `mailto:?subject=Roomly&body=${encodeURIComponent(invite + url)}`;
  });

  document.getElementById('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(field.value);
      message.textContent = i18n.text('s_copied') || 'تكوبيا الرابط.';
    } catch {
      field.focus();
      field.select();
      message.textContent = i18n.text('s_failed') || 'ما قدرناش نكوبيوه بوحدو. برك مطوّل على الرابط وكوبيه.';
    }
  });

  const native = document.getElementById('native');
  native.hidden = typeof navigator.share !== 'function';
  native.addEventListener('click', async () => {
    try {
      await navigator.share({title: 'Roomly', text: i18n.text('s_message').trim(), url: field.value});
    } catch (error) {
      if (error?.name !== 'AbortError') message.textContent = i18n.text('s_unsupported');
    }
  });
})();
