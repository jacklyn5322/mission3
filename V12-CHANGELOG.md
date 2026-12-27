# Mission 3 Website V12 – Admin workflow updates

## Admin changes
- Schedule: removed schedule type and manual sort order; combined mission day/date into a Mission date dropdown derived from Mission start/end dates; assigned leads are selectable from Team Members with multi-select; schedule records are ordered by start time.
- Tasks: removed task category; task owners are selected from Team Members with multi-select.
- Flights: removed flight code; each record assigns one or more Team Members and stores arrival/departure timestamps. Public roster labels people rather than flight codes.
- Accommodation: replaced hotel-detail editor with room allocation records (room label/number, capacity 1–3, assigned Team Members, notes). Room records are always private (`isPublished: false`) and are not queried/rendered by the public site. The existing public hotel information remains static and unchanged.

## Data compatibility
- Schedule retains a calculated `dayNumber` for the existing public day tabs while the admin only edits a single date dropdown.
- Legacy fields are removed when the relevant records are next saved. Existing documents are not bulk migrated or deleted.
- Member relationships store member document IDs and name snapshots for display.

## Deployment
Upload this project root to the existing GitHub repository, then deploy Hosting from the Firebase project with `firebase deploy --only hosting`. No Firebase account changes or deployment were performed by this package build.


## Hotel and room assignment correction
- Kept the existing Avani+ Lanexang Vientiane Hotel profile in the public HTML, including the photo, description, address, phone, official website, map link, check-in/out and airport transfer details.
- Added a separate public Room Assignments section beneath the hotel profile.
- The public site now subscribes to published `accommodation` records and displays room name/number, occupancy and assigned Team Members.
- Admin saves room assignments with `isPublished: true`; existing room records must be opened and saved once in Admin so they become published.
- Room notes are not displayed publicly.
