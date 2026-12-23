/*
 * Data Association — Firebase configuration
 * ------------------------------------------------------------
 * 1. Create a FREE Firebase project on the Spark plan.
 * 2. Add a Web App in Project settings and copy its config below.
 * 3. Enable Authentication providers:
 *      - Anonymous
 *      - Google
 *      - Email/Password
 * 4. Create Cloud Firestore (Standard edition) in production mode.
 * 5. Paste firestore.rules into Firestore > Rules and publish.
 * 6. Put the same first admin email in BOTH places:
 *      - BOOTSTRAP_ADMIN_EMAILS below
 *      - REPLACE_WITH_ADMIN_EMAIL in firestore.rules
 * 7. In Authentication > Settings > Authorized domains, add your hosting domain.
 *
 * Until every placeholder below is replaced, the portal runs in
 * Demo Mode with localStorage. No Firebase calls are made in Demo Mode.
 */

export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

/* First Super-Admin email(s). Use lowercase. Must be verified in Firebase Auth. */
export const BOOTSTRAP_ADMIN_EMAILS = ["admin@yourdomain.com"];

/* Fixed SDK version used by app.js. Keep this single version everywhere. */
export const FIREBASE_SDK_VERSION = "11.6.0";

/**
 * Demo Mode starts automatically when the config still has placeholder values.
 * Replace apiKey, authDomain, projectId, appId, etc. to switch to Firebase.
 */
export function isDemoMode() {
  const required = ["apiKey", "authDomain", "projectId", "appId"];
  return required.some((key) => {
    const value = String(firebaseConfig[key] || "").trim();
    return (
      !value ||
      value.startsWith("YOUR_") ||
      value.includes("YOUR_") ||
      value.includes("YOUR_PROJECT_ID") ||
      value.includes("YOUR_SENDER_ID")
    );
  });
}
