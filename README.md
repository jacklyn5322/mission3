# APDC Mission 03 — Team Laos (V10 development build)

A static public Mission website with a Firebase-backed management dashboard.

## Confirmed project decisions

- Mission: 12–15 March 2027, Vientiane, Laos.
- Public website: English; no sign-in required to browse.
- Admin dashboard: Traditional Chinese; one authorised administrator.
- Admin authentication: Firebase Email/Password + `admin: true` custom claim.
- Public task updates: anyone with the URL may update task progress where the task allows member updates; no invitation code. The eight V9 task IDs remain supported.
- Hosting: Firebase Hosting.
- Public flight fields: flight code, arrival time, departure time only.
- Activity logs: retained for approximately one year after the Mission.

## Project structure

- `index.html`, `assets/`, `js/`: public website.
- `admin/`: Traditional Chinese admin dashboard.
- `firestore.rules`: access control.
- `firestore.indexes.json`: Firestore indexes (add only when a deployed query requires them).
- `functions/`: trusted audit logging and scheduled cleanup.
- `scripts/`: trusted local admin-claim and initial-data scripts. Never deploy credentials from this folder.

## Firebase setup (not performed in this source package)

1. Create a Firebase project in the organiser's Google account.
2. Register a Web App and copy its public Web App config into `js/firebase-config.js`. Register a reCAPTCHA v3 site key and fill `appCheckSiteKey` there before enabling App Check enforcement. The Web App config is public; it is not a service-account key.
3. Enable **Authentication → Email/Password** and **Anonymous** providers.
4. Create a Firestore database.
5. Create the one administrator user under Authentication → Users.
6. Run `npm --prefix functions install` and, on a trusted local machine, configure Application Default Credentials. Then run `node scripts/set-admin-claim.js admin@example.com` from the project root. The account must sign out and sign in again after the claim is assigned.
7. Run `node scripts/seed-default-data.js` to create the Mission 3 profile, the eight predefined tasks and the confirmed hotel record. This operation uses merge writes and can be run again safely.
8. Install Firebase CLI, run `firebase login`, select the intended project with `firebase use --add`, then deploy with `firebase deploy`.

Do not put Admin SDK private keys, service-account JSON, passwords or private travel information in this repository or in the browser.

## Local checks

- Serve the project root over HTTP (ES modules do not work reliably from `file://`).
- With Firebase config still set to `REPLACE_...`, the public website runs in local preview mode. Preview changes are browser-local only and are never uploaded to Firestore.
- If Firebase is configured but unavailable, changes are not written to local storage. This prevents stale preview data from overwriting shared records.
- The public site uses a separate named Firebase app for anonymous access so the admin Email/Password session is not reused by the public task/checklist client.

## Firestore data model

Collections: `mission`, `schedule`, `scheduleSubItems`, `tasks`, `taskProgress`, `members`, `flights`, `accommodation`, `logistics`, `activityLogs`, `systemSettings`.

Public content documents should include `isPublished: true` where the public query requires it. Task definitions should include `isActive: true`. Use Firestore Timestamps for flight `arrivalAt` and `departureAt`; the website formats them in `Asia/Vientiane`.

`systemSettings/public` is the only public settings document. Keep private settings in other document IDs. Firestore rules operate at document level, not per-field secrecy.

## Important permission model

- Anonymous visitors can read published public records, update only `status` and `updatedAt` on the eight predefined task progress documents (and admin-created tasks explicitly marked `allowMemberUpdate: true`), and read/write only their own anonymous-UID checklist.
- Anonymous UID identifies a browser installation/session, not a verified team member. The agreed policy intentionally permits anyone with the public URL to update shared task progress.
- Only users with the `admin: true` custom claim can create, edit or delete management records.
- Activity logs are written by Cloud Functions using Admin SDK and can be read only by an admin.
- App Check is an additional abuse-reduction layer, not a replacement for Authentication or Security Rules.

## Before production launch

- Replace the Firebase Web App config placeholders.
- Configure Firebase project selection and billing/region choices.
- Enable App Check for the supported web app after registering the site domain.
- Test Firestore rules in the Firebase Emulator Suite.
- Add any composite index Firebase reports as required by actual queries.
- Review published content to ensure no passport numbers, booking references, room assignments, private phone numbers or other sensitive data are present.
- Confirm the one-year activity-log cleanup behaviour in the target project.


## GitHub Pages deployment (keep the existing URL)

This build is adjusted for the existing project site URL:
`https://jacklyn5322.github.io/mission3/`

1. Upload the contents of this project folder to the root of the existing `mission3` GitHub repository (do not upload the ZIP itself and do not add an extra nested folder).
2. In GitHub, open **Settings → Pages** and select **Deploy from a branch**, branch `main`, folder `/ (root)` (or keep the repository's existing Pages publishing source if it is already configured).
3. The public site remains available at the existing `/mission3/` URL. The admin page is at `/mission3/admin/`.
4. Firebase remains the backend (Authentication + Cloud Firestore). GitHub Pages only hosts the static HTML, CSS and JavaScript.
5. Deploy `firestore.rules` and Cloud Functions separately with Firebase CLI from a trusted local environment. Do not upload service-account keys or private credentials.

The Firebase Web App config has been filled for project `apdc-mission-3`. App Check is intentionally not enabled until its site key is registered and configured.

## V14 international access and mobile checks

- Open `connectivity-check.html` from the actual mobile network (without VPN) to test the site host and Firebase dependencies. Share the copied report if a country has connection problems.
- `CLOUDFLARE-DEPLOY.md` explains how to publish a second static-hosting mirror on Cloudflare Pages. The mirror uses the same Firebase backend; it is an alternative web address, not a replacement database.
- The public website and Admin Dashboard include additional narrow-screen and touch-layout improvements.
- Do not assume that changing the hosting provider fixes blocked Firebase APIs. Confirm the diagnostic results in each country before selecting the final architecture.

## V11 Admin Dashboard update

The Admin Dashboard uses bilingual Traditional Chinese / English guided forms. Enter public content in English. See `V11-CHANGELOG.md` for details.


## Latest update

See [V15.3-CHANGELOG.md](V15.3-CHANGELOG.md) for the latest Mission 3 countdown, sub-itinerary management, Team Tasks grouping, and Attire Guide removal changes.
