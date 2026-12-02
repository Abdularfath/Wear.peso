import { initializeApp } from "firebase/app";
import { getAuth, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";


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
    apiKey: getEnv('VITE_FIREBASE_API_KEY', "AIzaSyA-9l12gkX3yxs-bvdWiu0ogAYaqK1RJqg"),
    authDomain: getEnv('VITE_FIREBASE_AUTH_DOMAIN', "zsw-watches-dev-v2-1.firebaseapp.com"),
    projectId: getEnv('VITE_FIREBASE_PROJECT_ID', "zsw-watches-dev-v2-1"),
    storageBucket: getEnv('VITE_FIREBASE_STORAGE_BUCKET', "zsw-watches-dev-v2-1.firebasestorage.app"),
    messagingSenderId: getEnv('VITE_FIREBASE_MESSAGING_SENDER_ID', "532126596920"),
    appId: getEnv('VITE_FIREBASE_APP_ID', "1:532126596920:web:de557cc7f2eaf9ff9b4bcd"),
    measurementId: getEnv('VITE_FIREBASE_MEASUREMENT_ID', "")
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const functions = getFunctions(app);

// Enable local persistence in browser environments
if (typeof window !== 'undefined') {
    setPersistence(auth, browserLocalPersistence).catch(() => { });
}

export { app, auth, db, functions };
