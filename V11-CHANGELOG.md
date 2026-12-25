# Mission 3 Website V11 – Bilingual Guided Admin Forms

## Admin Dashboard updates
- Replaced the raw JSON record editor with schema-driven forms for all editable collections.
- Added Traditional Chinese / English field labels and bilingual guidance.
- Public-content values are entered in English; the public website remains English.
- Added suitable controls: text, URL, phone, date, time, date-time, number, dropdown, checkbox, and multiline list fields.
- Added collection-specific fields and dropdown choices for Mission, Schedule, Tasks, Members, Flights, Accommodation, Transportation, Logistics, Dress Code, Contingencies, Announcements, and System Settings.
- Kept task progress, personal checklists, and activity logs read-only in the admin interface according to their existing access/workflow design.
- Preserved Firebase Authentication, admin custom-claim verification, Firestore collection names, and the existing save/update/delete workflow.
- Kept system-managed createdAt / updatedAt fields out of the editable form.

## Deployment
After replacing the project files in the GitHub repository, deploy Hosting again:

```bash
firebase deploy --only hosting --project apdc-mission-3
```
