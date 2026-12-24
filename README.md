# Roomly for Android

Public GitHub Pages website: https://abdallahkhayroun00-crypto.github.io/Roomly-download/

The app is currently an Android private beta. Invited testers receive the APK from the organizer; this repository has no public APK release yet. The website only offers a download when an APK is actually present in this repository's GitHub Releases. If the lookup fails, the email contact stays available.

## Website

- `index.html`: landing page. Its text is written in Darija, so it stays readable and gets a Moroccan link preview even without JavaScript.
- `i18n.js`: picks the language (link, last choice, then browser; Darija for Arabic speakers in Morocco) and fills the page from `locales.json`.
- `locales.json`: Darija (`ary`), Arabic, French, English, Turkish and German. Every language must have the same keys. Write each one the way roommates talk, not as a literal translation. Darija and Arabic are RTL.
- `site.js`: screenshots, full-size view and the GitHub Releases lookup behind the download button.
- `share.html`, `share.js`: share the public website link, in the visitor's language.
- `privacy.html`, `delete-account.html`: legal pages, in English.
- `site.css`: brand v2 colors and layout. Cobalt is money, coral is chores, butter is what the home needs. The only pattern is the eight-pointed khatam star.
- `assets/logo/`, `assets/art/`, `assets/share-card.png`: brand v2 logo, drawings, zellige and link preview.
- `assets/fonts/`: Rubik, self-hosted, under the SIL Open Font License (`Rubik-OFL.txt`).
- `assets/screens/<language>/`: screens of the redesigned Flutter app, captured on 24 December 2026 from a browser build connected to local emulators, not from a phone. People, homes and amounts are invented. Darija, Arabic, French and English show a home in Morocco; Turkish and German show homes in Türkiye and Germany.

No desktop section or desktop download is included. There is no waitlist or email collection.

## Privacy and beta scope

Do not commit credentials, keystores, private user data or account invitation codes. The website loads nothing from third parties except public release metadata from GitHub, and remembers the chosen language in the visitor's browser. The privacy overview on the landing page is not a complete legal privacy policy. Shared apartment data in the app is subject to member access rights.

Automatic notifications/reminders and trusted account/apartment lifecycle features are unavailable in the Spark private beta, and the website says so. Account and deletion requests go to the organizer.

## Preview and publish

Serve this folder with any static HTTP server to preview. GitHub Pages publishes the root of the main branch. Before updating main, check the six languages, keyboard closing of the screenshot view, the no-release, available and failed-lookup states, share links, and phone and desktop widths.
