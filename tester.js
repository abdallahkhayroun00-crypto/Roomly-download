// The "I want to test" form. Requests go to the Google Sheet behind tester-signup/Code.gs, which also
// sends the thank-you email. Without an address here, the form opens the visitor's email app instead.
(() => {
  'use strict';
  const signupUrl = 'https://script.google.com/macros/s/AKfycby5egq6Pirq0MyrAY5hmiKMdZ3GjBr3Ca4oVsBTcTESMH9Ryp_AG2l4IYWG5a6zfdQW/exec';

  const i18n = RoomlyI18n;
  const form = document.getElementById('tester');
  const name = document.getElementById('tester-name');
  const email = document.getElementById('tester-email');
  const website = document.getElementById('tester-website');
  const button = form.querySelector('button');
  const message = document.getElementById('tester-message');
  let state = '';

  function render() { message.textContent = state ? i18n.text(state) : ''; }
  function show(next) {
    state = next;
    button.disabled = next === 'testerSending' || next === 'testerSent';
    render();
  }
  i18n.onRender(render);

  function openEmail() {
    const body = `Name: ${name.value}\nGoogle account: ${email.value}\nLanguage: ${i18n.language}\n\n${i18n.text('testerOk')}`;
    location.href = `mailto:support@heyroomly.com?subject=${encodeURIComponent('Roomly tester')}&body=${encodeURIComponent(body)}`;
    show('testerMail');
  }

  async function send() {
    show('testerSending');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(signupUrl, {
        method: 'POST',
        signal: controller.signal,
        body: new URLSearchParams({
          name: name.value, email: email.value, website: website.value, language: i18n.language, agreed: 'yes',
          look: RoomlyVisitor.moroccan ? 'morocco' : 'general',
        }),
      });
      const result = await response.json();
      if (!result.ok) throw new Error('Not saved');
      show('testerSent');
    } catch {
      show('testerFailed');
    } finally { clearTimeout(timeout); }
  }

  // Runs only when both fields are filled in and the box is ticked.
  form.addEventListener('submit', event => {
    event.preventDefault();
    name.value = name.value.trim();
    if (!name.value) {
      name.reportValidity();
      return;
    }
    if (signupUrl) send(); else openEmail();
  });
})();
