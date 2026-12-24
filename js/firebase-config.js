// Firebase web app configuration.
// Replace the placeholder values with the config from Firebase Console > Project settings > Your apps.
// These values identify your Firebase project; Firestore Security Rules protect the data.
export const firebaseConfig = {
  apiKey: "REPLACE_WITH_FIREBASE_WEB_API_KEY",
  authDomain: "REPLACE_WITH_PROJECT_ID.firebaseapp.com",
  projectId: "REPLACE_WITH_PROJECT_ID",
  appId: "REPLACE_WITH_FIREBASE_APP_ID"
};

export const isFirebaseConfigured = () =>
  Boolean(firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.startsWith("REPLACE_") &&
    firebaseConfig.projectId &&
    !firebaseConfig.projectId.startsWith("REPLACE_") &&
    firebaseConfig.appId &&
    !firebaseConfig.appId.startsWith("REPLACE_"));
