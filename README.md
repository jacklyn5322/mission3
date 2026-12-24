# APDC Mission 03 — Team Laos

A responsive, public-link mission coordination website starter inspired by the APDC Laos reference site structure.

## Included in this starter

- Reference-style centered single-column layout with larger, more readable typography
- Responsive desktop and mobile page structure
- Mission brief, run of show, pre-mission milestones
- Shared task progress with three states: To do → In progress → Done
- Travel roster and accommodation placeholders
- Ground logistics, dress code and contingency sections
- Private personal checklist per anonymous browser identity
- Firebase Anonymous Authentication (no sign-in screen or user-created password)
- Firestore rules that allow visitors to update task status only; important mission details are not editable from the public UI
- Local preview mode while Firebase is not configured

## Important: starter content

The page is prepared as a Mission 03 template. Mission dates, confirmed schedule, flight details, accommodation choices, participant names and role assignments have not been supplied, so they are intentionally shown as pending or left empty. Starter tasks and checklist items are generic examples and should be reviewed by the mission owner before the site is shared.

The “12–15 Mar 2027” label is the planned website access window mentioned in the project conversation. It is not a statement that the mission dates, travel dates or programme have been confirmed.

## 1. Preview locally

Because this project uses JavaScript modules, serve the folder through a local web server rather than opening `index.html` as a `file://` URL.

For example, with Python installed:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

Without Firebase configuration, the site runs in local preview mode. Task progress and checklist ticks are saved only in that browser and are **not shared** with other people.

## 2. Create the Firebase project

1. Open [Firebase Console](https://console.firebase.google.com/) and create a project.
2. Add a **Web App** in Project settings and copy its Firebase configuration.
3. In **Authentication → Sign-in method**, enable **Anonymous**.
4. Create a **Cloud Firestore** database.
5. Open **Firestore Database → Rules**, replace the rules with the content of `firestore.rules`, and publish them.
6. Copy the web app configuration into `js/firebase-config.js`.
7. Deploy the website and test with two separate browsers/devices.

The Firebase web configuration is not a database password. Do not add a service-account key, Admin SDK key, or Firebase service-account JSON file to this public repository. The Firestore rules are the security boundary.

## 3. Configure Firebase

Replace the placeholders in `js/firebase-config.js`:

```js
export const firebaseConfig = {
  apiKey: "YOUR_WEB_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  appId: "YOUR_WEB_APP_ID"
};
```

The app uses the Firebase JavaScript SDK from Google's CDN, version `13.5.1`. It silently creates an anonymous Firebase session in the background; visitors do not see a login screen.

## 4. Deploy with GitHub Pages

1. Create a **public** GitHub repository, for example `apdc-mission-03`.
2. Upload the contents of this folder to the repository root (make sure `index.html` is at the root).
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose branch `main` and folder `/ (root)`, then save.
6. Wait for the GitHub Pages deployment to complete. The site URL will be shown on the Pages settings screen.

GitHub Pages publishes the static HTML, CSS and JavaScript. The repository and the published website are public on GitHub Free, so never commit private participant data, passport details, booking references, private phone numbers or emergency medical information.

## 5. What is shared, and what is private?

| Data | Behaviour |
|---|---|
| Mission brief, confirmed schedule, people, travel and accommodation | Read-only public website content; update by the mission owner in source files and redeploy |
| Task progress | Shared among visitors through Firestore; only each task's `status` can be changed |
| Personal checklist | Stored per anonymous Firebase UID; visitors can read/write only their own checklist document |
| Task titles, owners and task list | Not editable by public visitors |
| Firebase project configuration | Public web-app config only; protected by Firestore Security Rules |

Anonymous identity is tied to the browser's Firebase Auth storage. Clearing browser data or switching devices may create a new anonymous identity, so a personal checklist may not follow the person to another device.

## 6. Change mission content

- Edit `js/data.js` to update starter tasks and checklist entries.
- Edit the HTML sections in `index.html` to add confirmed programme, travel, accommodation and logistics information.
- If you change a task ID in `js/data.js`, also update the matching allow-list in `firestore.rules` and publish the updated rules.
- Commit and push changes to GitHub. GitHub Pages will publish the updated website.

## 7. Before sharing the public URL

- Confirm that all public content is appropriate for anyone with the link.
- Keep passport numbers, ticket PNRs, private phone numbers, room allocations and sensitive emergency details out of the public website.
- Publish the Firestore rules and test that a visitor can update a task status but cannot change a task title or delete a task.
- Test that one browser cannot read another browser's personal checklist.
- Test the page on mobile and desktop.

## Current limitations

- This is the first design/prototype, not a finished production deployment.
- The task progress and personal checklist are cross-device shared/private only after Firebase is configured and the Firestore rules are published.
- Important mission details are intentionally owner-managed in source files; there is no public admin panel.
- Firebase quotas and current plan terms should be checked in Firebase Console before the mission. Do not upgrade to a paid billing plan unless you intentionally choose to.
