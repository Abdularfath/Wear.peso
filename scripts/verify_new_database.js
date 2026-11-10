import fs from 'fs';
import path from 'path';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

function loadEnv() {
  const env = {};
  for (const filename of ['.env', '.env.local']) {
    const filePath = path.resolve(process.cwd(), filename);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      content.split('\n').forEach(line => {
        const parts = line.trim().split('=');
        if (parts[0] && parts.length > 1) {
          env[parts[0].trim()] = parts.slice(1).join('=').trim().replace(/^['"]|['"]$/g, '');
        }
      });
    }
  }
  return env;
}

const env = loadEnv();
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID
};

async function main() {
  console.log(`Connecting to ${firebaseConfig.projectId} Firestore via Firebase Client SDK...`);
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  const testCollections = ['products', 'categories', 'orders', 'coupons', 'storefront_settings', 'users'];

  for (const colName of testCollections) {
    const snap = await getDocs(collection(db, colName));
    console.log(`✅ Collection '${colName}': ${snap.size} documents found.`);
  }

  console.log(`\n🎉 ALL COLLECTIONS IN ${firebaseConfig.projectId} VERIFIED ACCESSIBLE!`);
  process.exit(0);
}

main().catch(err => {
  console.error('Verification failed:', err);
  process.exit(1);
});
