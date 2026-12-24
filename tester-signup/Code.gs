/**
 * Roomly tester sign-ups. Lives in the Google Sheet that stores them (Extensions > Apps Script) and is
 * deployed as a web app that runs as the owner and is open to anyone. The form on heyroomly.com posts here:
 * each person becomes one row and gets one thank-you email.
 *
 * @OnlyCurrentDoc
 */
const REPLY_TO = 'support@heyroomly.com';
const HEADERS = ['Date', 'Full name', 'Google email', 'Language', 'Agreed', 'Thank-you email', 'Stayed 14 days'];
// The address is public, so these stop a flood of fake requests.
const MAX_PER_DAY = 300;
const MAIL_RESERVE = 50;

const MAILS = {
  ary: {
    hello: 'السلام', subject: 'شكرا! وصلنا الطلب ديالك باش تجرّب Roomly',
    body: 'شكرا حيت بغيتي تجرّب Roomly. وصلنا الطلب ديالك، وغادي نتواصلو معاك من بعد على هاد الإيميل باش نقولو ليك كيفاش تبدا.\n\nوما تنساش: ملي تبدا، بقا معانا فالتجربة 14 يوم، وRoomly فابور ليك على طول العمر، حتى Plus.\n\nهاد الرسالة أوتوماتيكية. عندك سؤال، ولا بغيتي نمسحو السمية والإيميل ديالك؟ غير جاوب عليها.\n\nفرقة Roomly\nhttps://heyroomly.com',
  },
  ar: {
    hello: 'مرحبًا', subject: 'شكرًا لك! وصلنا طلبك لتجربة Roomly',
    body: 'شكرًا لرغبتك في تجربة Roomly. وصلنا طلبك، وسنتواصل معك لاحقًا على هذا البريد لنخبرك كيف تبدأ.\n\nوتذكّر: عندما تبدأ، ابقَ معنا في التجربة 14 يومًا، ويبقى Roomly مجانيًا لك مدى الحياة، حتى Plus.\n\nهذه رسالة آلية. لديك سؤال، أو تريد حذف اسمك وبريدك؟ يكفي أن ترد عليها.\n\nفريق Roomly\nhttps://heyroomly.com',
  },
  fr: {
    hello: 'Salut', subject: 'Merci ! On a bien reçu ta demande pour tester Roomly',
    body: 'Merci de vouloir tester Roomly. On a bien reçu ta demande et on te recontactera à cette adresse pour te dire comment commencer.\n\nPetit rappel : une fois le test commencé, reste 14 jours et Roomly est gratuit pour toi à vie, même Plus.\n\nCe message est automatique. Une question, ou envie qu’on supprime ton nom et ton e-mail ? Réponds simplement ici.\n\nL’équipe Roomly\nhttps://heyroomly.com',
  },
  en: {
    hello: 'Hi', subject: 'Thank you! We got your request to test Roomly',
    body: 'Thanks for wanting to test Roomly. We got your request and will contact you later at this address to tell you how to start.\n\nRemember: once you start, stay in the test for 14 days and Roomly is free for you for life, even Plus.\n\nThis is an automatic message. Have a question, or want us to delete your name and email? Just reply.\n\nThe Roomly team\nhttps://heyroomly.com',
  },
  tr: {
    hello: 'Merhaba', subject: 'Teşekkürler! Roomly’yi deneme isteğin bize ulaştı',
    body: 'Roomly’yi denemek istediğin için teşekkürler. İsteğin bize ulaştı. Nasıl başlayacağını anlatmak için daha sonra sana bu adresten yazacağız.\n\nUnutma: Başladıktan sonra denemede 14 gün kal, Roomly sana ömür boyu ücretsiz olsun, Plus bile.\n\nBu otomatik bir mesajdır. Sorun mu var, ya da adını ve e-postanı silmemizi mi istiyorsun? Bu mesajı yanıtlaman yeterli.\n\nRoomly ekibi\nhttps://heyroomly.com',
  },
  de: {
    hello: 'Hallo', subject: 'Danke! Deine Anfrage zum Roomly-Test ist da',
    body: 'Danke, dass du Roomly testen willst. Deine Anfrage ist bei uns angekommen. Wir melden uns später unter dieser Adresse und sagen dir, wie es losgeht.\n\nDenk dran: Bleib ab dem Start 14 Tage im Test, dann ist Roomly für dich ein Leben lang kostenlos, sogar Plus.\n\nDiese Nachricht ist automatisch. Du hast eine Frage oder willst, dass wir deinen Namen und deine E-Mail löschen? Antworte einfach darauf.\n\nDein Roomly-Team\nhttps://heyroomly.com',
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
      sendThanks(name, email, language);
      sent = 'yes';
    }
  } catch (error) {
    console.error(error);
  }
  sheet.getRange(row, 6).setValue(sent);
  return {ok: true};
}

function sendThanks(name, email, language) {
  const mail = MAILS[language];
  // Letters only, so nobody can use the form to send their own text or links to someone else.
  const word = name.split(' ')[0];
  const first = /^[\p{L}\p{M}'’-]{1,30}$/u.test(word) ? word : '';
  const comma = ['ary', 'ar'].includes(language) ? '،' : ',';
  MailApp.sendEmail({
    to: email,
    name: 'Roomly',
    replyTo: REPLY_TO,
    subject: mail.subject,
    body: `${mail.hello}${first ? ` ${first}` : ''}${comma}\n\n${mail.body}`,
  });
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
