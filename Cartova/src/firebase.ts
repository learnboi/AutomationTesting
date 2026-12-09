import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
  // Firebase web configuration is safe to ship in a browser bundle. Keep the
  // env overrides for local/project-specific builds, with the shared Cartova
  // project as the production fallback.
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyC2NOIg0XRUEOJoBctCud1wRbmlrHKFDRU",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "automation-testing-48321.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "automation-testing-48321",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "automation-testing-48321.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "41151730211",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:41151730211:web:25e5604ba6e75996929796",
};

export const firebaseConfigured = Object.values(firebaseConfig).every(Boolean);

export const firebaseApp = firebaseConfigured
  ? getApps().length
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

// Cartova requires Firebase Authentication and Firestore in production. The
// casts keep the shared client handles usable by the data layer while the
// configured deployment supplies the actual Firebase app instance.
export const auth = firebaseApp
  ? getAuth(firebaseApp)
  : (null as unknown as Auth);
export const db = firebaseApp
  ? getFirestore(firebaseApp, "trytestme-platform")
  : (null as unknown as Firestore);
