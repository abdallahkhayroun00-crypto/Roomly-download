/**
 * Roomly tester sign-ups. Lives in the Google Sheet that stores them (Extensions > Apps Script) and is
 * deployed as a web app that runs as the owner and is open to anyone. The form on heyroomly.com posts here:
 * each person becomes one row and gets one thank-you email.
 *
 * @OnlyCurrentDoc
 */
const REPLY_TO = 'support@heyroomly.com';
const SITE = 'https://heyroomly.com/';
const HEADERS = ['Date', 'Full name', 'Google email', 'Language', 'Agreed', 'Thank-you email', 'Stayed 14 days'];
// The address is public, so these stop a flood of fake requests.
const MAX_PER_DAY = 300;
const MAIL_RESERVE = 50;

// Subjects have no Latin word at the edge: mail apps would show it on the wrong side in Arabic and Darija.
// The big 14 stands before `days`, and `gift` finishes that sentence.
const MAILS = {
  ary: {
    page: 'ma/',
    hello: 'السلام',
    subject: 'شكرا! وصلنا الطلب ديالك',
    title: 'شكرا! الطلب ديالك وصل.',
    text: 'فرحانين حيت بغيتي تجرّب Roomly معانا. غادي نتواصلو معاك من بعد على هاد الإيميل.',
    button: 'شوف Roomly',
    days: 'يوم تجربة',
    gift: 'وRoomly فابور ليك وللكولوك ديالك كاملين على طول العمر، حتى Plus، وبلا إشهارات.',
    next: 'شنو غادي يوقع دابا؟',
    step1: 'نكتبو ليك',
    step1p: 'ملي توصل نوبتك، غادي يجيك إيميل منّا فيه كيفاش تبدا.',
    step2: 'جرّبو فداركم',
    step2p: 'خدم بيه مع الكولوك ديالك: الفلوس، الشغال وشنو خاص.',
    step3: 'قول لينا رأيك',
    step3p: 'شنو عجبك، شنو لا، وشنو ناقص. كنقراو كلشي.',
    note: 'هاد الرسالة أوتوماتيكية. عندك سؤال، ولا بغيتي نمسحو السمية والإيميل ديالك؟ غير جاوب عليها.',
    privacy: 'الخصوصية',
  },
  ar: {
    page: 'ar/',
    hello: 'مرحبًا',
    subject: 'شكرًا لك! وصلنا طلبك',
    title: 'شكرًا لك! وصلنا طلبك.',
    text: 'يسعدنا أنك تريد تجربة Roomly معنا. سنتواصل معك لاحقًا على هذا البريد.',
    button: 'اكتشف Roomly',
    days: 'يومًا من التجربة',
    gift: 'ويبقى Roomly مجانيًا لك ولرفاق سكنك مدى الحياة، حتى Plus، وبلا إعلانات.',
    next: 'ماذا بعد؟',
    step1: 'نراسلك',
    step1p: 'عندما يحين دورك، سيصلك بريد منا يشرح كيف تبدأ.',
    step2: 'جرّبه في بيتك',
    step2p: 'استخدمه مع من يسكن معك: المال والمهام وما ينقص البيت.',
    step3: 'أخبرنا برأيك',
    step3p: 'ما أعجبك، وما لم يعجبك، وما ينقص. نقرأ كل شيء.',
    note: 'هذه رسالة آلية. لديك سؤال، أو تريد حذف اسمك وبريدك؟ يكفي أن ترد عليها.',
    privacy: 'الخصوصية',
  },
  fr: {
    page: 'fr/',
    hello: 'Salut',
    subject: 'Merci ! On a bien reçu ta demande',
    title: 'Merci ! C’est bien reçu.',
    text: 'On est contents que tu veuilles tester Roomly avec nous. On te recontactera à cette adresse.',
    button: 'Découvrir Roomly',
    days: 'jours de test',
    gift: 'et Roomly est gratuit à vie pour toi et tes colocs, même Plus, et sans pub.',
    next: 'Et maintenant ?',
    step1: 'On t’écrit',
    step1p: 'Quand ce sera ton tour, tu recevras un e-mail de notre part pour commencer.',
    step2: 'Teste-le chez toi',
    step2p: 'Avec tes colocs : l’argent, les tâches et les courses.',
    step3: 'Dis-nous tout',
    step3p: 'Ce qui te plaît, ce qui coince, ce qui manque. On lit tout.',
    note: 'Ce message est automatique. Une question, ou envie qu’on supprime ton nom et ton e-mail ? Réponds simplement ici.',
    privacy: 'Confidentialité',
  },
  en: {
    page: 'en/',
    hello: 'Hi',
    subject: 'Thank you! We got your request',
    title: 'Thank you! You’re on the list.',
    text: 'We’re happy you want to test Roomly with us. We’ll contact you later at this address.',
    button: 'See Roomly',
    days: 'days of testing',
    gift: 'and Roomly is free for life for you and your roommates, even Plus, with no ads.',
    next: 'What happens next?',
    step1: 'We write to you',
    step1p: 'When it’s your turn, you’ll get an email from us with how to start.',
    step2: 'Try it at home',
    step2p: 'Use it with your roommates: money, chores and what the home needs.',
    step3: 'Tell us what you think',
    step3p: 'What you like, what you don’t, what’s missing. We read it all.',
    note: 'This is an automatic message. Have a question, or want us to delete your name and email? Just reply.',
    privacy: 'Privacy',
  },
  tr: {
    page: 'tr/',
    hello: 'Merhaba',
    subject: 'Teşekkürler! İsteğin bize ulaştı',
    title: 'Teşekkürler! İsteğin bize ulaştı.',
    text: 'Roomly’yi bizimle denemek istemene sevindik. Daha sonra sana bu adresten yazacağız.',
    button: 'Roomly’ye göz at',
    days: 'gün deneme',
    gift: 'Roomly sana ve ev arkadaşlarına ömür boyu ücretsiz ve reklamsız, Plus bile.',
    next: 'Şimdi ne olacak?',
    step1: 'Sana yazacağız',
    step1p: 'Sıra sana gelince nasıl başlayacağını anlatan bir e-posta alacaksın.',
    step2: 'Evinde dene',
    step2p: 'Ev arkadaşlarınla kullan: para, ev işleri ve eksikler.',
    step3: 'Bize anlat',
    step3p: 'Neyi sevdin, neyi sevmedin, ne eksik? Hepsini okuyoruz.',
    note: 'Bu otomatik bir mesajdır. Sorun mu var, ya da adını ve e-postanı silmemizi mi istiyorsun? Bu mesajı yanıtlaman yeterli.',
    privacy: 'Gizlilik',
  },
  de: {
    page: 'de/',
    hello: 'Hallo',
    subject: 'Danke! Deine Anfrage ist da',
    title: 'Danke! Deine Anfrage ist da.',
    text: 'Schön, dass du Roomly mit uns testen willst. Wir melden uns später unter dieser Adresse.',
    button: 'Roomly ansehen',
    days: 'Tage testen',
    gift: 'und Roomly ist für dich und deine Mitbewohner ein Leben lang kostenlos, sogar Plus, und ohne Werbung.',
    next: 'Wie geht’s weiter?',
    step1: 'Wir schreiben dir',
    step1p: 'Wenn du dran bist, bekommst du eine Mail von uns und erfährst, wie du startest.',
    step2: 'Teste es in deiner WG',
    step2p: 'Mit deinen Mitbewohnern: Geld, Putzplan und Einkauf.',
    step3: 'Sag uns deine Meinung',
    step3p: 'Was gefällt dir, was nicht, was fehlt? Wir lesen alles.',
    note: 'Diese Nachricht ist automatisch. Du hast eine Frage oder willst, dass wir deinen Namen und deine E-Mail löschen? Antworte einfach darauf.',
    privacy: 'Datenschutz',
  },
};

function doPost(event) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    return reply(signUp((event && event.parameter) || {}));
  } catch (error) {
    console.error(error);
    return reply({ok: false});
  } finally {
    lock.releaseLock();
  }
}

/** Opening the web app address in a browser shows that it is running. */
function doGet() {
  return reply({ok: true, service: 'Roomly tester sign-ups'});
}

function signUp(input) {
  // People never see the "website" field. Only bots fill it in, and they are told it worked.
  if (input.website) return {ok: true};
  const name = String(input.name || '').replace(/\s+/g, ' ').trim().slice(0, 100);
  const email = String(input.email || '').trim().toLowerCase();
  const language = Object.prototype.hasOwnProperty.call(MAILS, input.language) ? input.language : 'ary';
  if (!name || input.agreed !== 'yes' || email.length > 200 || !/^[a-z0-9][^\s@,;<>"']*@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)) {
    return {ok: false};
  }

  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  const count = sheet.getLastRow() - 1;
  const rows = count > 0 ? sheet.getRange(2, 1, count, 3).getValues() : [];
  // One row and one email per person, however often the form is sent.
  if (rows.some(row => String(row[2]).toLowerCase() === email)) return {ok: true};
  const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
  if (rows.filter(row => row[0] instanceof Date && row[0].getTime() > dayAgo).length >= MAX_PER_DAY) return {ok: false};

  // The apostrophe keeps a name such as "=1+1" as text.
  sheet.appendRow([new Date(), `'${name}`, email, language, 'yes', '', '']);
  const row = sheet.getLastRow();
  let sent = 'no';
  try {
    if (MailApp.getRemainingDailyQuota() > MAIL_RESERVE) {
      sendThanks(name, email, language, input.look === 'morocco');
      sent = 'yes';
    }
  } catch (error) {
    console.error(error);
  }
  sheet.getRange(row, 6).setValue(sent);
  return {ok: true};
}

function sendThanks(name, email, language, fromMorocco) {
  const mail = MAILS[language];
  // As on the website: zellige for Darija and for visitors from Morocco. Turkish and German have no Moroccan pictures.
  const moroccan = language === 'ary' || (fromMorocco && ['ar', 'fr', 'en'].includes(language));
  const rtl = ['ary', 'ar'].includes(language);
  // Letters only, so nobody can use the form to send their own text or links to someone else.
  const word = name.split(' ')[0];
  const first = /^[\p{L}\p{M}'’-]{1,30}$/u.test(word) ? word : '';
  const hello = `${mail.hello}${first ? ` ${first}` : ''}${rtl ? '،' : ','}`;
  const lines = [
    hello, mail.title, mail.text, `14 ${mail.days} ${mail.gift}`, mail.next,
    `${mail.step1}: ${mail.step1p}`, `${mail.step2}: ${mail.step2p}`, `${mail.step3}: ${mail.step3p}`, mail.note,
  ];
  // GmailApp, not MailApp: it leaves through the support mailbox like an email written by hand.
  // MailApp uses Google's bulk sender, and its first messages from this new domain did not reach the inbox.
  // For mail apps that show text only. The invisible marks keep each Arabic line right to left.
  const plain = lines.map(line => (rtl ? `\u2067${line}\u2069` : line)).join('\n\n');
  GmailApp.sendEmail(email, mail.subject, `${plain}\n\n${SITE}${mail.page}`, {
    name: 'Roomly',
    replyTo: REPLY_TO,
    htmlBody: thanksHtml(mail, hello, language, rtl, moroccan),
  });
}

/**
 * Mail apps ignore style sheets and modern layout, so this is tables with a style on every element.
 * The pictures are in assets/email/ on heyroomly.com. All the text stays readable when they are blocked.
 */
function thanksHtml(mail, hello, language, rtl, moroccan) {
  const dir = rtl ? 'rtl' : 'ltr';
  const side = rtl ? 'right' : 'left';
  const font = 'font-family:Rubik,Tahoma,Arial,sans-serif';
  const table = 'role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"';
  const link = `${SITE}${moroccan && language === 'fr' ? 'ma-fr/' : mail.page}`;
  const images = `${SITE}assets/email`;
  const hero = `${images}/hero-${language}${moroccan ? '-ma.png' : '.jpg'}`;
  const sky = moroccan ? `background="${images}/stars.png"` : '';
  const skyStyle = moroccan ? `background:#2446D8 url(${images}/stars.png) center top` : 'background:#2446D8';
  const band = color => (moroccan ? `<tr><td style="font-size:0;line-height:0"><img src="${images}/zellige-${color}.png" width="600" alt="" style="display:block;border:0;width:100%;height:auto"></td></tr>` : '');
  const steps = [
    ['#2446D8', '#FFFFFF', mail.step1, mail.step1p],
    ['#FF6B57', '#121A3A', mail.step2, mail.step2p],
    ['#FFC93C', '#121A3A', mail.step3, mail.step3p],
  ].map(([background, color, title, text], index) => `<tr>
<td width="${moroccan ? 72 : 56}" valign="top" style="padding:0 0 26px">${moroccan ? `<img src="${images}/step-${index + 1}.png" width="72" height="72" alt="${index + 1}" style="display:block;border:0;width:72px;height:72px">` : `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="56" height="56" align="center" bgcolor="${background}" style="width:56px;height:56px;border-radius:16px;background:${background};color:${color};${font};font-size:24px;font-weight:bold">${index + 1}</td></tr></table>`}</td>
<td dir="${dir}" align="${side}" valign="top" style="padding:2px 18px 26px;${font};text-align:${side};color:#121A3A"><b style="font-size:19px;line-height:1.4">${title}</b><br><span style="font-size:16px;line-height:1.6;color:#55607F">${text}</span></td></tr>`).join('');

  return `<!doctype html><html lang="${language}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#EFF2FA">
<div style="display:none;max-height:0;overflow:hidden">${mail.text}</div>
<table ${table} bgcolor="#EFF2FA" style="background:#EFF2FA"><tr><td align="center">
<table dir="${dir}" ${table} style="max-width:600px;background:#FFFFFF">

${band('cobalt')}
<tr><td align="center" bgcolor="#2446D8" ${sky} style="padding:0;${skyStyle}"><table ${table}>
<tr><td align="center" style="padding:34px 24px 0">
<a href="${link}" style="color:#FFFFFF;text-decoration:none;${font};font-size:26px;font-weight:bold"><img src="${images}/logo.png" width="150" alt="Roomly" style="display:block;border:0;width:150px;height:auto"></a></td></tr>
<tr><td dir="${dir}" align="center" style="padding:34px 28px 34px;text-align:center;color:#FFFFFF;${font}">
<p dir="${dir}" style="margin:0 0 10px;color:#FFC93C;font-size:18px;font-weight:bold;text-align:center">${hello}</p>
<h1 dir="${dir}" style="margin:0 0 18px;color:#FFFFFF;font-size:42px;line-height:1.2;font-weight:bold;text-align:center">${mail.title}</h1>
<p dir="${dir}" style="margin:0 0 28px;color:#FFFFFF;font-size:18px;line-height:1.6;text-align:center">${mail.text}</p>
<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="#FFFFFF" style="border-radius:30px;background:#FFFFFF"><a href="${link}" style="display:inline-block;padding:17px 42px;color:#2446D8;text-decoration:none;${font};font-size:18px;font-weight:bold">${mail.button}</a></td></tr></table></td></tr>
<tr><td style="font-size:0;line-height:0"><img src="${hero}" width="600" alt="" style="display:block;border:0;width:100%;height:auto"></td></tr>
</table></td></tr>

<tr><td dir="${dir}" align="center" bgcolor="#FFC93C" style="padding:40px 28px 42px;background:#FFC93C;text-align:center;color:#121A3A;${font}">
${moroccan ? `<img src="${images}/star-14.png" width="190" height="190" alt="14" style="display:block;margin:0 auto 12px;border:0;width:190px;height:190px;font-size:104px;font-weight:bold">` : '<div style="font-size:104px;line-height:1;font-weight:bold">14</div>'}
<div dir="${dir}" style="margin:2px 0 14px;font-size:24px;line-height:1.4;font-weight:bold">${mail.days}</div>
<div dir="${dir}" style="font-size:22px;line-height:1.5;font-weight:bold">${mail.gift}</div></td></tr>

<tr><td dir="${dir}" style="padding:44px 28px 18px;background:#FFFFFF">
<h2 dir="${dir}" style="margin:0 0 28px;color:#121A3A;${font};font-size:28px;line-height:1.3;text-align:${side}">${mail.next}</h2>
<table dir="${dir}" ${table}>${steps}</table></td></tr>

${band('ink')}
<tr><td dir="${dir}" align="center" bgcolor="#121A3A" style="padding:36px 28px 40px;background:#121A3A;text-align:center;color:#D5DBF0;${font}">
<img src="${SITE}assets/logo/roomly-app-icon-180.png" width="60" height="60" alt="Roomly" style="display:block;margin:0 auto 20px;border:0;border-radius:14px;width:60px;height:60px">
<p dir="${dir}" style="margin:0 0 16px;color:#D5DBF0;font-size:14px;line-height:1.7;text-align:center">${mail.note}</p>
<p dir="${dir}" style="margin:0;font-size:14px;text-align:center"><a href="${link}" style="color:#FFFFFF">heyroomly.com</a> &nbsp;·&nbsp; <a href="${SITE}privacy.html" style="color:#FFFFFF">${mail.privacy}</a></p></td></tr>
</table></td></tr></table></body></html>`;
}

/** Choose this one next to "Run" to send yourself the Darija email. Adds nothing to the sheet. */
function previewEmail() {
  sendThanks('Abdallah', REPLY_TO, 'ary', true);
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
