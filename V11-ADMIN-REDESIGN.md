# Mission 3 Admin V11

This update replaces the generic JSON-only admin editor with a Traditional Chinese admin console and collection-specific forms.

## Included
- Dashboard overview and quick-access tiles.
- Dedicated form fields for Mission, Schedule, Tasks, Task Progress, Members, Flights, Accommodation, Transportation, Logistics, Dress Code, Contingencies, Announcements and System Settings.
- Searchable record lists with create, edit and delete actions where appropriate.
- Read-only Activity Logs view.
- Firebase Auth admin-claim check retained.
- Mission timestamps entered in the admin UI are interpreted in `Asia/Vientiane`.
- Admin-only create/update permission added for `taskProgress` in Firestore Rules.
- Cache-busted absolute Admin CSS and JavaScript URLs.

## Deploy
From the project root in Cloud Shell:

```bash
firebase use apdc-mission-3
firebase deploy --only hosting,firestore:rules --project apdc-mission-3
```

Before production deployment, keep a backup of the currently deployed project. The hosting deployment updates the website; the Firestore Rules deployment updates the admin permission to adjust task progress. No Functions deployment is required for this UI update.

## Notes
- Public content fields should be entered in English.
- The admin interface is Traditional Chinese.
- `personalChecklists` is intentionally not exposed in the admin navigation because it contains each visitor's personal checklist data.
- `activityLogs` is read-only in the admin console; trusted Cloud Functions remain responsible for writing audit entries.
- Do not add private passport details, booking references, private phone numbers, room assignments or medical information to public collections.
