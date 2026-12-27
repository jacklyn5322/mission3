# V14 — International access diagnostics and mobile hardening

## International access
- Added `connectivity-check.html` to test the current hosting origin, Firebase SDK CDN, Firebase Authentication API, Firestore API, and Firebase auth domain from the visitor's actual network.
- Removed Google Fonts as a runtime dependency from the public site and Admin Dashboard; local/system font stacks are used instead.
- Added Cloudflare Pages deployment notes and Pages `_headers` / `_redirects` files so a second static-hosting endpoint can be deployed without replacing Firebase as the backend.
- The Cloudflare mirror is a prepared deployment option, not yet deployed. It does not guarantee Firebase API reachability; the diagnostic must be run in the affected countries.

## Mobile and desktop usability
- Hardened public-site layout against horizontal overflow on narrow screens.
- Improved mobile navigation, task view controls, progress filters, touch target sizes, table scrolling, hotel action buttons and safe-area spacing.
- Improved Admin Dashboard narrow-screen layout, search field width, record actions, dialog height, form control sizing and time selector wrapping.
- Desktop layout remains responsive and retains its multi-column layouts where screen width allows.

## Validation
- JavaScript syntax checks passed for the public app, Admin app and public-data service.
- Firebase JSON, Firestore indexes JSON and Functions package JSON parsed successfully.
- A full end-to-end browser test and live tests from the 10 participating countries have not yet been completed.
