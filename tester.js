// The "I want to test" form. The website has no server, so the request goes to a Google Form when one
// is set here, and otherwise opens the visitor's email app with the message ready.
(() => {
  'use strict';
  // From the form's pre-filled link: its /formResponse address and the entry.123 name of each question.
  // The form must accept answers from anyone, without sign-in, and ask only these two questions.
  const googleForm = null; // {action: 'https://docs.google.com/forms/d/e/.../formResponse', name: 'entry.1', email: 'entry.2'}

  const i18n = RoomlyI18n;
  const form = document.getElementById('tester');
  const name = document.getElementById('tester-name');
  const email = document.getElementById('tester-email');
  const message = document.getElementById('tester-message');
  let state = '';

  const render = () => { message.textContent = state ? i18n.text(state) : ''; };
  i18n.onRender(render);

  if (googleForm) {
    form.action = googleForm.action;
    form.enctype = 'application/x-www-form-urlencoded';
    form.target = '_blank';
    name.name = googleForm.name;
    email.name = googleForm.email;
  }

  // Runs only when both fields are filled in and the box is ticked.
  form.addEventListener('submit', event => {
    name.value = name.value.trim();
    if (!name.value) {
      event.preventDefault();
      name.reportValidity();
      return;
    }
    if (!googleForm) {
      event.preventDefault();
      const body = `Name: ${name.value}\nGoogle account: ${email.value}\nLanguage: ${i18n.language}\n\n${i18n.text('testerOk')}`;
      location.href = `mailto:support@heyroomly.com?subject=${encodeURIComponent('Roomly tester')}&body=${encodeURIComponent(body)}`;
    }
    // Google's own page, in the new tab, is what confirms the request.
    state = googleForm ? 'testerSent' : 'testerMail';
    render();
  });
})();
