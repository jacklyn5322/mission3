# Mission 3 Website V13 – Task & Schedule Updates

## Admin
- Daily schedule entries are grouped by Mission date and sorted automatically by start time.
- Schedule start/end time inputs use AM/PM, hour and minute dropdowns.
- Flight arrival/departure inputs use a date picker plus AM/PM, hour and minute dropdowns.
- Task records can be linked to a schedule item (project) and to one or more team members.
- Task administration can be viewed as all tasks, grouped by project, or grouped by person.
- Removed manual publish checkboxes; saved public content is automatically marked published.
- Increased form and record-list text sizes.

## Public website
- Added three task views: All Tasks, By Project and By Person.
- Added project/member filters and grouped task cards.
- Schedule display includes both start and end time and sorts by time.
- Room assignments are read from the accommodation collection and displayed publicly.
- Replaced the hotel hero image with an official Avani+ Lanexang Vientiane Hotel exterior photo.

## Firestore
- Public content collections can be read by signed-in visitors (the website uses Firebase Anonymous Authentication).
- Admin-only writes remain enforced.
- Accommodation records are included in the public rooming list; do not store passport numbers, booking references, private phone numbers or other sensitive data in these public records.

## Deployment
Deploy both Hosting and Firestore Rules after reviewing:
`firebase deploy --only hosting,firestore:rules --project apdc-mission-3`
