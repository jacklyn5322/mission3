# V10 Development Changelog

## Included

- Preserved the V9 public site layout, brand assets, task workflow and 17-item personal checklist.
- Added a Traditional Chinese `/admin/` dashboard with Email/Password sign-in, custom-claim authorization, collection navigation and a JSON record editor.
- Added Firestore-backed public rendering for Mission profile, schedule, flights (three fields only), accommodation, transportation, logistics, dress code, contingencies, members and announcements.
- Added a separate named Firebase app for public anonymous access to avoid sharing the admin authentication session.
- Added optional reCAPTCHA v3 Firebase App Check initialization.
- Added Firestore Rules for published public data, admin-only management writes, public task-progress updates and per-UID personal checklists with the exact 17-item allowlist.
- Added Firestore indexes config, Firebase Hosting config, Cloud Functions audit triggers and scheduled activity-log cleanup.
- Added trusted local scripts to assign the admin custom claim and seed Mission 3 base data.
- Updated README and Traditional Chinese operating instructions.

## Validation performed

- JavaScript syntax checks passed for public modules, admin module, Cloud Functions and local scripts.
- JSON parsing passed for `firebase.json`, `firestore.indexes.json` and `functions/package.json`.
- HTML parser accepted `index.html` and `admin/index.html`.
- Confirmed all 8 task IDs and all 17 checklist IDs match the Firestore Rules allowlists.

## Not performed

- No Firebase project was created or modified.
- No Firebase Web App config, reCAPTCHA site key, admin account, custom claim or Google credentials were supplied or added.
- No Firestore database was created, no rules/functions were deployed, and no live end-to-end Firebase test was possible.
- Firebase Emulator Suite / Firestore Rules compiler validation remains a required pre-production step.
