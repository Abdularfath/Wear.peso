import fs from 'fs';
import path from 'path';

function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const idx = trimmed.indexOf('=');
      if (idx !== -1) {
        const key = trimmed.slice(0, idx).trim();
        let val = trimmed.slice(idx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
}

loadEnv();

export const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY || "AIzaSyDqUeMfTzXW7YpaG6VW_HyrxjmxBAszptI",
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN || "wear-peso-dev1.firebaseapp.com",
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || "wear-peso-dev1",
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET || "wear-peso-dev1.firebasestorage.app",
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "673523458932",
  appId: process.env.VITE_FIREBASE_APP_ID || "1:673523458932:web:6be6b42e5428f6c99e8221"
};

