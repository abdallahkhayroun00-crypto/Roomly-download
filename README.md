# Roomly for Android

Public website: https://heyroomly.com/

GitHub Pages serves it. The `CNAME` file holds the domain, so do not delete or rename it. The old address, https://abdallahkhayroun00-crypto.github.io/Roomly-download/, redirects here. Printed QR codes open `ma/` and `ma-fr/` through it, so keep those folders and the repository name.

The direct APK is an open beta: anyone can download it from https://heyroomly.com/ or from this repository's GitHub Releases, and the website offers that download when an APK is present in the releases. Google Play is separate: it is a closed, invite-only test, so the Play listing is not public and its link only works for invited testers. Keep those two paths clearly separated in the website copy — open APK beta for everyone, Google Play by invitation only. If the release lookup fails, the email contact stays available.

## Website

- `index.html`: landing page. Its text is written in Darija, so it stays readable and gets a Moroccan link preview even without JavaScript.
- `visitor.js`: runs first and picks the language (link, last choice, then Darija) and the look. Its `shown` list holds the languages visitors can see: a language left out opens in Darija instead, and the language menu disappears when only one is left. The legal pages always answer to `?lang=`.
- `i18n.js`: loads `locales.json` and fills the page.
- `ma/`, `ma-fr/`, `fr/`, `en/`, `tr/`, `de/`, `ar/`: short links with their own link preview (`assets/share/`) that open the page in that language. Use these in posts and ads. `ma/` and `ma-fr/` always show the Moroccan look. Their titles repeat `locales.json`, so change both.
- `locales.json`: Darija (`ary`), Arabic, French, English, Turkish and German. Every language must have the same keys. Write each one the way roommates talk, not as a literal translation. A key ending in `_general` replaces its line outside Morocco. Darija and Arabic are RTL.
- `site.js`: screenshots, full-size view and the GitHub Releases lookup behind the download button.
- `tester.js`: the "I want to test" form (full name, Google account email, consent). It sends each request to the web app address set at the top of the file, or opens the visitor's email app while that is empty.
- `assets/email/`: pictures for the tester thank-you email. Emails already sent load them from here, so do not rename or delete them.
- `tester-signup/Code.gs`: the Google Apps Script behind the form. It runs in the owner's Google Sheet, adds a row per person and sends the thank-you email. A change here takes effect only after it is pasted there and deployed as a new version.
- The form promises the first 20 homes that stay in the test for 14 days that Roomly, Plus included, is free for life and without ads for everyone living there (`testerGift`; the thank-you email repeats it), so keep a record of the homes and their roommates. It is hidden once a public APK exists.
- Footer social links (`.social` in `index.html`): official accounts only. The Moroccan look shows the Morocco account, Turkish shows the Türkiye one, other languages show both. The rule is in `site.css`.
- `share.html`, `share.js`: share the public website link, in the visitor's language.
- `privacy.html`, `delete-account.html`: legal pages. The English text in the page is the reference and shows when the page is opened directly, for example by an app store reviewer.
- `legal/`, `legal.js`: the same pages in the other five languages. When the English text changes, change all five files too.
- `site.css`: brand v2 colors and layout. Cobalt is money, coral is chores, butter is what the home needs. Patterns: zellige in Morocco, the pieces of the mark elsewhere.
- `assets/logo/`, `assets/art/`: brand v2 logo, drawings and patterns.
- `assets/fonts/`: Rubik, self-hosted, under the SIL Open Font License (`Rubik-OFL.txt`).
- `assets/screens/`: screens of the redesigned Flutter app, captured on 24 December 2026 from a browser build connected to local emulators, not from a phone. People, homes and amounts are invented. `ary` and the `-ma` sets show a home in Morocco, the others a home elsewhere.

## Moroccan look

Zellige, the gas bottle, the teapot and Moroccan examples are for Morocco only. A visitor gets them when the clock is set to Morocco, the browser lists a Moroccan region, the language is Darija, or the link says `?country=ma`. Darija is the default, so the plain address always opens with this look. Everyone else gets the general look with the same logo, colors and font. Put new Moroccan art in `.only-morocco` with an `.only-general` partner.

No desktop section or desktop download is included. The only personal details the website asks for are the tester form's name and email.

## Privacy and beta scope

Do not commit credentials, keystores, private user data or account invitation codes. The website loads nothing from third parties except public release metadata from GitHub, and remembers the chosen language in the visitor's browser. The privacy overview on the landing page is not a complete legal privacy policy. Shared apartment data in the app is subject to member access rights.

Automatic notifications/reminders and trusted account/apartment lifecycle features are unavailable in the Spark private beta, and the website says so. Account and deletion requests go to the organizer.

## Preview and publish

Serve this folder with any static HTTP server to preview. GitHub Pages publishes the root of the main branch. Before updating main, check the six languages, both looks, keyboard closing of the screenshot view, the no-release, available and failed-lookup states, share links, and phone and desktop widths.
