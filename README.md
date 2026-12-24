# APDC Mission 03 Website — V7

A responsive, single-page coordination website for APDC Team Laos Mission 03.

## Included modules

- Mission overview and key facts
- Five-tab programme selector: Day 1–4 and pre-mission
- Detailed day-by-day running order template
- Preparation roadmap
- Shared task cards with status controls and filters
- Flight roster placeholder
- Accommodation and cost-planning section
- Ground logistics
- Dress-code reference
- Browser-specific personal checklist
- Contingency planning

## V6 design update

V6 replaces the previous V5 colour treatment with a restrained editorial design: warm mineral-white surfaces, ink-led typography, generous spacing, subtle borders and carefully limited JCI colour accents. The three latest user-provided logos are used in the header in this order: JCI APDC Official, APDC 2026–2027 Single Colour, Team Laos. Their display frames are equal in size and separated by thin vertical rules.

Official JCI colour values retained:

- JCI Blue `#0097D7`
- JCI Black `#130F2D`
- JCI Navy `#1F4789`
- JCI Teal `#57BCBC`
- JCI Yellow `#EFC40F`

## Run locally

Serve this directory over HTTP so JavaScript ES modules work correctly:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## Deploy to GitHub Pages

Upload the contents of this directory to the root of a GitHub repository. In repository Settings → Pages, select deployment from the `main` branch and `/ (root)`.

## Firebase setup

The Firebase project configuration is intentionally not embedded. Configure `js/firebase-config.js`, enable Anonymous Authentication and Cloud Firestore, and publish `firestore.rules` to your Firebase project before expecting cross-device task synchronization. Without Firebase configuration, progress remains local to the current browser.

## Data safety

The public URL should not expose passport numbers, booking references, private phone numbers or other sensitive personal data. Anonymous authentication identifies a browser session; it does not prove that a visitor is a team member. Review Firestore security rules before launch.


## V7 design refinement

- Rebalanced the five official JCI colours into a more restrained premium visual hierarchy.
- The page uses warm neutral surfaces, JCI Black/Navy for depth, JCI Blue for navigation, Teal for progress states, and Yellow for selective emphasis.
- Replaced all three logo assets with the exact transparent PNG files supplied by the user in the requested order.
- Equal logo frames and vertical separators are retained. The Team Laos gold artwork sits on a JCI Black field so it remains legible; the PNG itself keeps its transparent background.


## V8 updates

- Replaced the previous hero facts strip and APDC 03 countdown card with a large 12–15 March 2027 date treatment and a custom Mission 03 emblem.
- Removed the CSS background tile behind the Team Laos PNG. The source PNG remains transparent.
- Improved contrast across inactive/active date tabs, the pre-mission roadmap, cards, tables, status labels, and supporting text.
- Kept the existing schedule, tasks, travel, accommodation, logistics, attire, checklist, and Firebase integration files.


## V9 updates

- Reworked the hero to feature the original transparent Team Laos PNG at a much larger scale.
- Added an artistic MISSION 03 typographic lockup and restored all requested identity copy: 12–15 March 2027, STRONGER TOGETHER, and 2026–2027 APDC TEAM LAOS. The introductory paragraph and programme/task links remain.
- Replaced the undecided accommodation placeholder with the confirmed Avani+ Lanexang Vientiane Hotel profile, official hotel image, address, phone, check-in/out times, official website and Google Maps link.
