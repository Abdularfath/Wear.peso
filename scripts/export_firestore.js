import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import fs from 'fs';
import path from 'path';

function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  const env = {};
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        let val = (match[2] || '').trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.substring(1, val.length - 1);
        }
        env[match[1]] = val;
      }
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
  appId: env.VITE_FIREBASE_APP_ID,
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID
};

console.log(`Connecting to source Firebase project: ${firebaseConfig.projectId}...`);
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const COLLECTIONS = [
  'products',
  'categories',
  'orders',
  'users',
  'concierge_inquiries',
  'coupons',
  'reviews',
  'storefront_settings',
  'settings'
];

async function exportFirestore() {
  const exportData = {
    projectId: firebaseConfig.projectId,
    exportedAt: new Date().toISOString(),
    collections: {}
  };

  for (const colName of COLLECTIONS) {
    try {
      console.log(`Fetching collection '${colName}'...`);
      const snapshot = await getDocs(collection(db, colName));
      exportData.collections[colName] = [];
      
      for (const d of snapshot.docs) {
        const item = { id: d.id, ...d.data() };
        
        // If users collection, also check for subcollection 'addresses'
        if (colName === 'users') {
          try {
            const addrSnap = await getDocs(collection(db, 'users', d.id, 'addresses'));
            if (!addrSnap.empty) {
              item._addresses = addrSnap.docs.map(a => ({ id: a.id, ...a.data() }));
            }
          } catch (e) {
            // subcollection might not exist
          }
        }
        
        exportData.collections[colName].push(item);
      }
      console.log(`  -> Found ${exportData.collections[colName].length} documents in '${colName}'`);
    } catch (err) {
      console.warn(`  Warning fetching '${colName}':`, err.message);
      exportData.collections[colName] = [];
    }
  }

  // Ensure backups directory exists
  const backupsDir = path.resolve(process.cwd(), 'backups');
  if (!fs.existsSync(backupsDir)) {
    fs.mkdirSync(backupsDir, { recursive: true });
  }

  const exportFilePath = path.join(backupsDir, `firestore_export_${firebaseConfig.projectId}_${Date.now()}.json`);
  fs.writeFileSync(exportFilePath, JSON.stringify(exportData, null, 2), 'utf-8');
  console.log(`\n✅ Firestore export saved to: ${exportFilePath}`);

  // Summary counts
  console.log('\n--- Export Summary ---');
  for (const [col, items] of Object.entries(exportData.collections)) {
    console.log(`- ${col}: ${items.length} items`);
  }

  return exportFilePath;
}

exportFirestore().then(() => {
  console.log('Export completed successfully.');
  process.exit(0);
}).catch(err => {
  console.error('Export failed:', err);
  process.exit(1);
});
