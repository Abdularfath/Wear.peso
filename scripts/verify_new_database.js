import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBs2RacXtlZOrS3uJV_NcSYiu64RpR4q44",
  authDomain: "master-store-template.firebaseapp.com",
  projectId: "master-store-template",
  storageBucket: "master-store-template.firebasestorage.app",
  messagingSenderId: "855849538137",
  appId: "1:855849538137:web:bf0c44b7a61e1f1fffd748"
};

async function main() {
  console.log('Connecting to master-store-template Firestore via Firebase Client SDK...');
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  const testCollections = ['products', 'categories', 'orders', 'coupons', 'storefront_settings', 'users'];

  for (const colName of testCollections) {
    const snap = await getDocs(collection(db, colName));
    console.log(`✅ Collection '${colName}': ${snap.size} documents found.`);
  }

  console.log('\n🎉 ALL COLLECTIONS VERIFIED ACCESSIBLE VIA CLIENT SDK!');
  process.exit(0);
}

main().catch(err => {
  console.error('Verification failed:', err);
  process.exit(1);
});

