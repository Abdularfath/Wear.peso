import { initializeApp } from "firebase/app";
import { getAuth, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";


const getEnv = (key, fallback = "") => {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
    return import.meta.env[key];
  }
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key];
  }
  return fallback;
};

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: getEnv('VITE_FIREBASE_API_KEY', "AIzaSyC_OvfwoZMansj9HtYoDk__msIhG0Fosrg"),
  authDomain: getEnv('VITE_FIREBASE_AUTH_DOMAIN', "zsw-watches-dev1-1.firebaseapp.com"),
  projectId: getEnv('VITE_FIREBASE_PROJECT_ID', "zsw-watches-dev1-1"),
  storageBucket: getEnv('VITE_FIREBASE_STORAGE_BUCKET', "zsw-watches-dev1-1.firebasestorage.app"),
  messagingSenderId: getEnv('VITE_FIREBASE_MESSAGING_SENDER_ID', "353333288719"),
  appId: getEnv('VITE_FIREBASE_APP_ID', "1:353333288719:web:f2509781047bd0d387687a"),
  measurementId: getEnv('VITE_FIREBASE_MEASUREMENT_ID', "")
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Enable local persistence in browser environments
if (typeof window !== 'undefined') {
  setPersistence(auth, browserLocalPersistence).catch(() => {});
}

export { app, auth, db };
