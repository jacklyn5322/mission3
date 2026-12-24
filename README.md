# APDC Mission 03 · Team Laos

A public-link mission coordination website for the APDC Team Laos Mission 03 workspace.

## What is included

- A single-page mission workspace with responsive desktop and mobile layouts.
- Larger, clearer text throughout the main page.
- A full-width day selector for Day 1 (03/12), Day 2 (03/13), Day 3 (03/14), Day 4 (03/15), plus a Before / Pre-mission section.
- A daily programme headline followed by a detailed flow table for timings, programme items, running notes, venues and leads.
- Placeholder schedule rows only; no unconfirmed sessions, times or venues have been invented.
- Task management presented as compact cards with progress controls.
- Flight information, accommodation, local arrangements, clothing guidance, a personal checklist and backup planning sections.
- Firebase Anonymous Authentication, so visitors do not see or complete a sign-in form.
- Firestore rules that let visitors update the progress status of the pre-defined tasks while keeping task titles, owners and core mission details protected.
- A personal checklist saved against the anonymous browser identity.
- Local preview mode when Firebase is not configured.

## Mission dates

The date tabs display the dates specified for the site:

- Day 1 — 03/12 (Friday)
- Day 2 — 03/13 (Saturday)
- Day 3 — 03/14 (Sunday)
- Day 4 — 03/15 (Monday)
- Before — Pre-mission preparation

The detailed day-by-day agenda, times, venues and session leads remain placeholders until confirmed by the mission organiser.

## 1. Preview locally

Because the website uses JavaScript modules, serve the folder with a local web server instead of opening `index.html` directly.

For example:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

Without Firebase configuration, updates are saved only in the current browser and are not shared with other visitors.

## 2. Configure Firebase

1. Create a project in [Firebase Console](https://console.firebase.google.com/).
2. Add a Web App and copy its Firebase configuration.
3. In **Authentication → Sign-in method**, enable **Anonymous**.
4. Create a **Cloud Firestore** database.
5. In **Firestore Database → Rules**, publish the rules in `firestore.rules`.
6. Replace the placeholder values in `js/firebase-config.js` with the Firebase Web App configuration.
7. Deploy the website and test it in two separate browsers or devices.

The web configuration identifies the Firebase project. Do not put a service-account JSON file, Admin SDK key or Service Account private key in this public repository. Firestore Security Rules provide the access boundary.

## 3. Access and editing model

- Anyone with the website URL can open the site without a visible login flow.
- Firebase silently creates an anonymous browser identity when configured.
- Visitors can read the public mission information.
- Visitors can update only the progress status of the task IDs listed in `firestore.rules`.
- Task titles, descriptions, owners, flights, schedule details and other core mission information are maintained by the mission organiser in the source files and then redeployed.
- Each browser's personal checklist is stored under its own anonymous Firebase UID. Clearing browser storage or changing devices may create a new identity, so checklist progress may not carry over.

Treat the website as public. Do not publish passport information, ticket booking references, private phone numbers, room allocations or sensitive emergency and medical information.

## 4. Deploy with GitHub Pages

1. Create a public GitHub repository, for example `apdc-mission-03`.
2. Upload the contents of this folder to the repository root so `index.html` sits at the root.
3. Open **Settings → Pages** in the repository.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Choose the `main` branch and `/ (root)` folder, then save.
6. Open the published URL shown in the Pages settings and test the site on desktop and mobile.

GitHub Pages serves the static website; Firebase provides anonymous browser identification and shared task progress.

## 5. Updating Mission 03 content

- Edit `js/data.js` to change the starter action cards, personal checklist and date descriptions.
- Edit the schedule rendering and page structure in `index.html` and `js/app.js` when the confirmed agenda requires more fields or sections.
- Update flight, accommodation, local-arrangement, clothing and backup-planning information in `index.html` once approved.
- If task IDs change, update the same allow-list in `firestore.rules` and publish the updated rules.
- Commit and push the changes to GitHub. GitHub Pages will publish the latest version.

## 6. Before sharing the URL

- Replace all planning placeholders with confirmed information, or keep them clearly marked as pending.
- Review all content for personal or sensitive information before publication.
- Test that visitors can update task progress but cannot alter task descriptions, owners or delete tasks.
- Test that a browser cannot read another browser's personal checklist.
- Verify shared task progress from at least two devices after Firebase is configured.
