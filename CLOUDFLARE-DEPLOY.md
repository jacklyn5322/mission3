# Mission 3 — International access fallback

This folder is prepared for a Cloudflare Pages static-hosting mirror. The Firebase project remains the data/authentication backend; this does **not** move or replace Firestore.

## Why this is a mirror

The current public address is on Firebase Hosting (`apdc-mission-3.web.app`). If that hostname or its route is filtered or poorly routed by a local ISP, serving the same static files from a second global edge network gives the team another address to try. It does not, by itself, guarantee that Firebase Authentication, Firestore, or the Google SDK CDN are reachable on every network. Use `connectivity-check.html` on the affected country's normal mobile network to identify which dependency fails.

## Create the mirror

1. Sign in to the Cloudflare dashboard and open **Workers & Pages → Create → Pages → Upload assets**.
2. Create a project named `apdc-mission-3` (or another available name).
3. Upload the contents of this folder as the site root — `index.html`, `admin/`, `assets/`, `js/`, `_headers`, and `_redirects` must be at the root, not nested inside another folder.
4. Wait for the deployment to finish. Cloudflare will provide a `*.pages.dev` address.
5. Test both `/` and `/admin/` from Taiwan and from each participating country's ordinary mobile network.
6. Keep Firebase Hosting online as a fallback until all countries pass.

## Important URL and service limitations

- The new Pages address is different from `https://apdc-mission-3.web.app`.
- Keeping the exact current URL requires a custom domain that you own and DNS changes; the Firebase `web.app` hostname cannot simply be transferred to Cloudflare.
- The frontend still uses Firebase Authentication and Cloud Firestore. If the diagnostic page reports those Google endpoints as unreachable in Laos, a hosting mirror alone is insufficient; the backend/network architecture needs a separate decision and security review.
- Do not upload service-account JSON files, private keys, `.git`, `.firebase`, or local environment files.
- Do not turn off Firestore Security Rules to work around connectivity errors.
