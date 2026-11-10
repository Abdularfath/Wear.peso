import fs from 'fs';
import path from 'path';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, deleteDoc, updateDoc } from 'firebase/firestore';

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

console.log('🧹 CLEARING DUMMY DATA FROM MASTER TEMPLATE ENGINE DATABASE');
console.log(`Target Project: ${firebaseConfig.projectId}\n`);

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function deleteCollection(colName) {
  const snap = await getDocs(collection(db, colName));
  console.log(`🗑️ Deleting ${snap.size} documents from collection '${colName}'...`);
  for (const d of snap.docs) {
    await deleteDoc(doc(db, colName, d.id));
    console.log(`   - Deleted [${d.id}]`);
  }
  console.log(`✅ Collection '${colName}' is now completely empty (0 documents).\n`);
}

async function main() {
  // 1. Delete Products
  await deleteCollection('products');

  // 2. Delete Categories
  await deleteCollection('categories');

  // 3. Delete Coupons
  await deleteCollection('coupons');

  // 4. Update storefront_settings/default to unlink dummy product references
  console.log('📌 Unlinking dummy product references from storefront_settings/default...');
  try {
    await updateDoc(doc(db, 'storefront_settings', 'default'), {
      dealProductId: '',
      curatedPairingProductIds: [],
      wishlistPairingProductIds: []
    });
    console.log('✅ storefront_settings/default updated: dealProductId and pairing product IDs cleared.\n');
  } catch (err) {
    console.warn('⚠️ Warning updating storefront_settings:', err.message);
  }

  // 5. Audit all collections
  console.log('📊 FINAL AUDIT OF MASTER TEMPLATE COLLECTIONS:');
  const collectionsToCheck = ['products', 'categories', 'coupons', 'orders', 'users', 'storefront_settings'];
  for (const col of collectionsToCheck) {
    const s = await getDocs(collection(db, col));
    console.log(`   • '${col}': ${s.size} documents`);
  }

  console.log('\n======================================================');
  console.log('🎉 ALL DUMMY DATA HAS BEEN REMOVED SUCCESSFULLY!');
  console.log('======================================================\n');
  process.exit(0);
}

main().catch(err => {
  console.error('❌ Failed to clear dummy data:', err);
  process.exit(1);
});

