// Copy the Firebase Web App config from Firebase Console > Project settings > Your apps.
// This public web config is not a service-account key. Protect data with Firestore Security Rules.
export const firebaseConfig = {
  apiKey: "REPLACE_WITH_FIREBASE_WEB_API_KEY",
  authDomain: "REPLACE_WITH_PROJECT_ID.firebaseapp.com",
  projectId: "REPLACE_WITH_PROJECT_ID",
  appId: "REPLACE_WITH_FIREBASE_APP_ID"
};

export const isFirebaseConfigured = () =>
  Boolean(firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("REPLACE_") &&
    firebaseConfig.projectId && !firebaseConfig.projectId.startsWith("REPLACE_") &&
    firebaseConfig.appId && !firebaseConfig.appId.startsWith("REPLACE_"));
