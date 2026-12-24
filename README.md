# APDC Mission 03 · Team Laos

A responsive, public-link Mission 03 coordination website using the five JCI colours supplied by the project owner.

## What's included

- A clean single-page layout with a compact top navigation and a large mission introduction.
- Larger text, clear contrast and responsive layouts for desktop, tablet and mobile.
- A full-width horizontal date selector for Day 1 (03/12), Day 2 (03/13), Day 3 (03/14), Day 4 (03/15), and Before / Pre-mission.
- A main daily heading followed by a detailed flow table for time, activity, step-by-step notes, venue and lead.
- Eight compact task cards with filters, progress states and completion summary.
- Travel roster, accommodation, local logistics, attire guide, personal checklist and contingency-planning sections.
- Optional Firebase Anonymous Authentication. Visitors do not see a login or registration screen.
- Firestore rules that restrict team updates to predefined task status fields, while keeping personal checklists isolated by anonymous browser identity.
- Local preview mode when Firebase is not configured.

## JCI colour palette

The interface uses the exact HEX values shown in the two colour reference images:

| JCI colour | HEX |
|---|---|
| JCI Blue | `#0097D7` |
| JCI Black | `#130F2D` |
| JCI Navy | `#1F4789` |
| JCI Teal | `#57BCBC` |
| JCI Yellow | `#EFC40F` |

## Mission dates

- Day 1 — 03/12/2027 (Friday)
- Day 2 — 03/13/2027 (Saturday)
- Day 3 — 03/14/2027 (Sunday)
- Day 4 — 03/15/2027 (Monday)
- Before — pre-mission preparation

The exact activities, times, venues, flight itineraries, accommodation options and assigned leads have not yet been supplied. They are intentionally shown as awaiting confirmation rather than invented.

## 1. Preview on your computer

Because the website uses native JavaScript modules, start a local web server rather than opening `index.html` directly.

With Python installed:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in a browser.

Without Firebase configuration, task progress and the personal checklist are saved only in the current browser. They are not shared with other visitors in local preview mode.

## 2. Connect Firebase for shared task progress

1. Open [Firebase Console](https://console.firebase.google.com/) and create a project.
2. Add a Web App in Project settings and copy its web configuration.
3. In **Authentication → Sign-in method**, enable **Anonymous**.
4. Create a **Cloud Firestore** database.
5. Open **Firestore Database → Rules** and publish the contents of `firestore.rules`.
6. Replace the placeholder values in `js/firebase-config.js` with the Web App configuration.
7. Publish the website and test it in two separate browsers or devices.

The Firebase web configuration is intended to be present in a public website. Never add a service-account JSON file, Admin SDK credential or private key to this repository. The actual data access limits are enforced by Firestore Security Rules.

### Access model

- Anyone with the URL can open the website; there is no visible login flow.
- Firebase silently creates an anonymous browser identity when Firebase is configured.
- All visitors can view the published mission information.
- Anyone can update the progress status of the eight task cards.
- Visitors cannot edit task names, descriptions, assigned leads, schedule content, flights or other key mission details through the public page.
- Each anonymous browser identity can read and update only its own checklist document.
- If a visitor clears browser data or switches devices, their anonymous identity and personal checklist may not carry over.

This is a public website. Do not publish passport details, ticket booking references, private phone numbers, room allocations, health information or other sensitive personal data.

## 3. Publish with GitHub Pages

1. Create a public GitHub repository, for example `apdc-mission-03`.
2. Upload the **contents** of this folder to the repository root. `index.html` should be directly in the root, not inside another nested folder.
3. Open **Settings → Pages** in the repository.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)`, then save.
6. Open the published URL shown in the Pages settings and test it on desktop and mobile.

GitHub Pages hosts the front-end files. Firebase provides anonymous browser identity and shared task progress.

## 4. Updating the mission information

- Edit `js/data.js` to update task cards, checklist labels, date headings and the daily flow rows.
- Update `index.html` to change static items such as the flight roster, accommodation details, logistics notes, clothing guide and contingency information.
- Keep task IDs in `js/data.js` aligned with the allow-list in `firestore.rules` if task records are added or renamed.
- Commit and push your changes to GitHub. GitHub Pages will publish the latest version.

## 5. Final checks before sharing

- Replace all placeholders only with information confirmed by the mission organiser.
- Review the public page for private or sensitive information.
- Test that a visitor can change a task's progress but cannot alter the task description or assigned lead.
- Test that two different browsers see the same task progress after Firebase is configured.
- Test that a browser cannot read another browser's personal checklist.
- Keep an independent backup of confirmed mission data.

## V5 visual update
- Header now displays the three supplied logos in the provided order: JCI APDC Official, 2026–2027 APDC term, Team Laos.
- Each logo uses an equal-size slot, with a thin divider between logos.
- The dark-blue canvas was removed from the 2026–2027 APDC term logo and retained as transparent artwork; it is displayed on a JCI Navy panel for legibility.
- The overall visual balance is now bright and teal-led rather than the previous dark navy hero / black header combination. All five JCI palette colors remain in use.
- Logo assets are located in `assets/logos/`.
