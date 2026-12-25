// Run locally from a trusted machine after `firebase login` / Application Default Credentials.
// Usage: node scripts/set-admin-claim.js admin@example.com
// Never deploy a service-account key or this script's credentials to Hosting.
const admin = require('../functions/node_modules/firebase-admin');
const email = process.argv[2];
if (!email) throw new Error('Usage: node scripts/set-admin-claim.js admin@example.com');
admin.initializeApp({ credential: admin.credential.applicationDefault() });
(async () => {
  const user = await admin.auth().getUserByEmail(email);
  await admin.auth().setCustomUserClaims(user.uid, { ...(user.customClaims || {}), admin: true });
  console.log(`Admin claim assigned to ${email}. Ask the user to sign out and sign in again.`);
  await admin.app().delete();
})().catch(error => { console.error(error); process.exitCode = 1; });
