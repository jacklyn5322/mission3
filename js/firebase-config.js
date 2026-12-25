// Copy the Firebase Web App config from Firebase Console > Project settings > Your apps.
// This public web config is not a service-account key. Protect data with Firestore Security Rules.
export const firebaseConfig = {
  apiKey: "REPLACE_WITH_FIREBASE_WEB_API_KEY",
  authDomain: "REPLACE_WITH_PROJECT_ID.firebaseapp.com",
  projectId: "REPLACE_WITH_PROJECT_ID",
  appId: "REPLACE_WITH_FIREBASE_APP_ID"
};

// Optional until reCAPTCHA v3 / Firebase App Check is configured in the Firebase Console.
export const appCheckSiteKey = "REPLACE_WITH_RECAPTCHA_V3_SITE_KEY";
export const isAppCheckConfigured = () => Boolean(appCheckSiteKey && !appCheckSiteKey.startsWith("REPLACE_"));

export const isFirebaseConfigured = () =>
  Boolean(firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("REPLACE_") &&
    firebaseConfig.projectId && !firebaseConfig.projectId.startsWith("REPLACE_") &&
    firebaseConfig.appId && !firebaseConfig.appId.startsWith("REPLACE_"));
