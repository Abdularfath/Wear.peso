import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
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

console.log(`\n===============================================================`);
console.log(`🔥 RESTORING FIRESTORE DATA TO TARGET PROJECT: ${firebaseConfig.projectId}`);
console.log(`===============================================================\n`);

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function importFirestore(backupFilePath) {
  if (!fs.existsSync(backupFilePath)) {
    throw new Error(`Backup file not found at: ${backupFilePath}`);
  }

  const data = JSON.parse(fs.readFileSync(backupFilePath, 'utf8'));
  console.log(`Loaded backup exported at: ${data.exportedAt} from source project: ${data.projectId}\n`);

  for (const [colName, items] of Object.entries(data.collections)) {
    if (!items || items.length === 0) {
      console.log(`- Skipping empty collection: ${colName}`);
      continue;
    }

    console.log(`Restoring ${items.length} documents into '${colName}'...`);
    let count = 0;

    for (const item of items) {
      const { id, _addresses, ...docData } = item;
      
      // Save primary document with exact preserved ID
      await setDoc(doc(db, colName, id), docData);
      count++;

      // If user document with subcollection addresses
      if (_addresses && _addresses.length > 0) {
        for (const addr of _addresses) {
          const { id: addrId, ...addrData } = addr;
          await setDoc(doc(db, 'users', id, 'addresses', addrId), addrData);
        }
      }
    }
    console.log(`  ✓ Successfully restored ${count} documents in '${colName}'`);
  }

  console.log(`\n✅ All collections restored successfully into project: ${firebaseConfig.projectId}\n`);
}

const targetFile = process.argv[2] || path.resolve(process.cwd(), 'backups/firestore_export_zsw-watches_1794543234304.json');
importFirestore(targetFile).then(() => {
  process.exit(0);
}).catch(err => {
  console.error('Import failed:', err);
  process.exit(1);
});

