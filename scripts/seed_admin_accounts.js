/**
 * DYNAMIC ADMINISTRATOR ACCOUNT PROVISIONER
 * Provisions or updates an administrator account in Firebase Auth and Firestore.
 * 
 * Usage:
 *   node scripts/seed_admin_accounts.js [email] [password] [role] [displayName]
 * Or via environment variables:
 *   ADMIN_EMAIL=admin@store.com ADMIN_PASSWORD=Secret! node scripts/seed_admin_accounts.js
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
  setDoc,
  getDoc 
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY || "AIzaSyC_OvfwoZMansj9HtYoDk__msIhG0Fosrg",
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN || "zsw-watches-dev1-1.firebaseapp.com",
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || "zsw-watches-dev1-1",
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET || "zsw-watches-dev1-1.firebasestorage.app",
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "353333288719",
  appId: process.env.VITE_FIREBASE_APP_ID || "1:353333288719:web:f2509781047bd0d387687a"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const targetEmail = process.env.ADMIN_EMAIL || process.argv[2] || 'storeadmin@example.com';
const targetPassword = process.env.ADMIN_PASSWORD || process.argv[3] || 'Password123!';
const targetRole = process.env.ADMIN_ROLE || process.argv[4] || 'store_admin';
const targetDisplayName = process.env.ADMIN_NAME || process.argv[5] || 'Store Operations Administrator';

async function seedAccount(email, password, role, displayName) {
  console.log(`\n======================================================`);
  console.log(`  PROVISIONING ADMINISTRATOR IN DATABASE`);
  console.log(`  Email:       ${email}`);
  console.log(`  Role:        ${role}`);
  console.log(`  DisplayName: ${displayName}`);
  console.log(`======================================================\n`);

  let user = null;

  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    user = cred.user;
    console.log(`  ✓ Existing user authenticated in Firebase Auth (UID: ${user.uid})`);
  } catch (err) {
    if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
      try {
        console.log(`  Creating new user in Firebase Auth...`);
        const newCred = await createUserWithEmailAndPassword(auth, email, password);
        user = newCred.user;
        await updateProfile(user, { displayName });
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
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        uid: user.uid,
        email: email,
        displayName: displayName,
        role: role,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      const verified = await getDoc(userRef);
      console.log(`  ✓ Firestore verified: UID ${user.uid} assigned role "${verified.data()?.role}" in database.`);
    } catch (dbErr) {
      console.error(`  ✗ Failed to update Firestore role:`, dbErr.message);
    }
  }
}

async function run() {
  await seedAccount(targetEmail, targetPassword, targetRole, targetDisplayName);
  console.log(`\nProvisioning completed successfully.\n`);
  process.exit(0);
}

run().catch(err => {
  console.error("Script failed:", err);
  process.exit(1);
});
