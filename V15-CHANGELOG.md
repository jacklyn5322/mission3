# V15 — Navigation, programme flow and task focus

- Converted the long single-page public experience into selectable page views: Overview, Programme, Team Tasks, Travel, Accommodation and Logistics.
- Removed Personal Checklist and Contingency Plan sections from the public interface.
- Added a member-name selector to highlight tasks assigned to the selected person.
- Refreshed room assignment cards and added nested programme flow steps.
- Added attire choices to each schedule item: Business Suit, APDC Pink Polo Shirt, Team Polo Shirt, Team Party Outfit and Casual Attire.
- Removed Announcements, Transportation and Contingency Plan from the admin collection menu and public data subscriptions.
- Preserved existing Firebase project configuration, authentication and Firestore security rules.

## V15.1 — refinement and cleanup
- Redesigned `02 / TEAM TASKS` as a clean, compact task list with clear hierarchy, owner details and progress actions; retained project/person views and personal highlighting.
- Removed unused Personal Checklist logic and data from the frontend.
- Removed retired Announcements, Transportation and Contingency Plan collection access from Firestore rules and removed obsolete public renderers.
- Removed stale admin publication handling for retired collections.
- Added a quick structural health check and automated static regression tests. These tests do not modify production Firestore data; Firestore authorization behavior still requires emulator tests.
