// Firebase Web App config for APDC Mission 3.
// This browser config is public; Firestore Security Rules protect the data.
export const firebaseConfig = {
  apiKey: "AIzaSyBEHPiFT6sqe8U4SShePB4H2bX-pQCbJpJM",
  authDomain: "apdc-mission-3.firebaseapp.com",
  projectId: "apdc-mission-3",
  storageBucket: "apdc-mission-3.firebasestorage.app",
  messagingSenderId: "505719312986",
  appId: "1:505719312986:web:cc4288f6119a3729a4be63",
  measurementId: "G-T64S69JFVE"
};

// App Check stays off until a reCAPTCHA v3 site key is registered and configured.
export const appCheckSiteKey = "REPLACE_WITH_RECAPTCHA_V3_SITE_KEY";
export const isAppCheckConfigured = () => Boolean(appCheckSiteKey && !appCheckSiteKey.startsWith("REPLACE_"));

export const isFirebaseConfigured = () =>
  Boolean(firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("REPLACE_") &&
    firebaseConfig.projectId && !firebaseConfig.projectId.startsWith("REPLACE_") &&
    firebaseConfig.appId && !firebaseConfig.appId.startsWith("REPLACE_"));
