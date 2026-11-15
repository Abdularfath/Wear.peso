/**
 * ADMIN & MASTER ACCOUNT INITIALIZER
 * Provisions devadmin@example.com (master_admin) and storeadmin@example.com (store_admin)
 */

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  updateProfile 
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc 
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY || "AIzaSyCtj70YhaFHl_YXkFfLdn6VAe9WYc9Kp98",
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN || "zsw-watches-dev1.firebaseapp.com",
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || "zsw-watches-dev1",
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET || "zsw-watches-dev1.firebasestorage.app",
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "377650639908",
  appId: process.env.VITE_FIREBASE_APP_ID || "1:377650639908:web:a903d6efca6c89ab9c14b1"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const ACCOUNTS = [
  {
    email: 'devadmin@example.com',
    password: 'Password123!',
    displayName: 'Master Architect',
    role: 'master_admin',
    portal: 'Master Template Studio (/master-login)',
    key: 'MASTER_STUDIO_KEY_2026'
  },
  {
    email: 'storeadmin@example.com',
    password: 'Password123!',
    displayName: 'Store Operations Admin',
    role: 'store_admin',
    portal: 'Store Operations Admin Portal (/admin/login)',
    key: 'None'
  },
  {
    email: 'admin@the1916company.com',
    password: 'Password123!',
    displayName: '1916 Brand Executive',
    role: 'store_admin',
    portal: '1916 Company Executive Terminal (/admin/login)',
    key: 'None'
  }
];

async function seedAccount(account) {
  console.log(`\nProcessing: ${account.email} (${account.role})...`);
  let user = null;

  try {
    const cred = await signInWithEmailAndPassword(auth, account.email, account.password);
    user = cred.user;
    console.log(`  ✓ Existing user authenticated in Firebase Auth (UID: ${user.uid})`);
  } catch (err) {
    if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
      try {
        console.log(`  Creating new user in Firebase Auth...`);
        const newCred = await createUserWithEmailAndPassword(auth, account.email, account.password);
        user = newCred.user;
        await updateProfile(user, { displayName: account.displayName });
        console.log(`  ✓ User created successfully in Firebase Auth (UID: ${user.uid})`);
      } catch (createErr) {
        console.error(`  ✗ Failed to create user:`, createErr.message);
        return;
      }
    } else {
      console.error(`  ✗ Auth error:`, err.message);
      return;
    }
  }

  if (user) {
    try {
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: account.email,
        displayName: account.displayName,
        role: account.role,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      console.log(`  ✓ Firestore role set to "${account.role}" for UID ${user.uid}`);
    } catch (dbErr) {
      console.error(`  ✗ Failed to update Firestore role:`, dbErr.message);
    }
  }
}

async function main() {
  console.log('===============================================================');
  console.log('   PROVISIONING MASTER & STORE ADMIN ACCOUNTS IN FIREBASE      ');
  console.log('===============================================================');

  for (const acc of ACCOUNTS) {
    await seedAccount(acc);
  }

  console.log('\n===============================================================');
  console.log('CREDENTIAL SUMMARY:');
  for (const acc of ACCOUNTS) {
    console.log(`- ${acc.portal}`);
    console.log(`  Email:    ${acc.email}`);
    console.log(`  Password: ${acc.password}`);
    console.log(`  Role:     ${acc.role}`);
    console.log(`  Key:      ${acc.key}`);
  }
  console.log('===============================================================\n');
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
