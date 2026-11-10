#!/usr/bin/env node

/**
 * MASTER STORE & TEMPLATE ROLE MANAGEMENT CLI
 * Manage production user roles: 'master_admin', 'store_admin', 'customer'
 *
 * Usage:
 *   node scripts/manage_roles.js --email "admin@domain.com" --password "Password123!" --role "master_admin"
 *   node scripts/manage_roles.js --setup-defaults
 */

import fs from 'fs';
import path from 'path';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc, collection, getDocs } from 'firebase/firestore';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';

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

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const args = process.argv.slice(2);
const getArg = (flag) => {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
};

async function createOrUpdateUser(email, password, role, displayName) {
  let uid;
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    uid = cred.user.uid;
    console.log(`✅ Created Auth account for ${email} (UID: ${uid})`);
  } catch (err) {
    if (err.code === 'auth/email-already-in-use') {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      uid = cred.user.uid;
      console.log(`ℹ️ Auth account already exists for ${email}. Logged in (UID: ${uid})`);
    } else {
      throw err;
    }
  }

  // Set role in Firestore users collection
  await setDoc(doc(db, 'users', uid), {
    uid,
    email,
    displayName: displayName || (role === 'master_admin' ? 'Master Template Architect' : 'Store Operations Admin'),
    role,
    updatedAt: new Date().toISOString()
  }, { merge: true });

  console.log(`🎯 Firestore role set to '${role}' for ${email}`);
}

async function main() {
  console.log('\n======================================================');
  console.log('   🔐 PRODUCTION ROLE & CREDENTIAL CONFIGURATION    ');
  console.log('======================================================');
  console.log(`Target Firebase Project: ${firebaseConfig.projectId}\n`);

  const customEmail = getArg('--email');
  const customPass = getArg('--password');
  const customRole = getArg('--role') || 'store_admin';

  if (customEmail && customPass) {
    console.log(`Provisioning custom account: ${customEmail} with role: ${customRole}...`);
    await createOrUpdateUser(customEmail, customPass, customRole, getArg('--name'));
  } else {
    console.log('Configuring default production admin roles...\n');
    
    // 1. Master Template Architect (master_admin) -> has access to /master-template
    console.log('1. Configuring Master Template Architect (master_admin)...');
    await createOrUpdateUser('devadmin@example.com', 'Password123!', 'master_admin', 'Master Template Architect');

    // 2. Store Operations Admin (store_admin) -> has access to /admin
    console.log('\n2. Configuring Store Operations Admin (store_admin)...');
    await createOrUpdateUser('storeadmin@example.com', 'Password123!', 'store_admin', 'Store Operations Admin');
  }

  // Audit users collection
  console.log('\n📊 CURRENT USERS IN FIRESTORE:');
  const snap = await getDocs(collection(db, 'users'));
  snap.docs.forEach(d => {
    const u = d.data();
    console.log(`   • ${u.email} -> Role: [${u.role}] (UID: ${d.id})`);
  });

  console.log('\n🎉 ROLE CONFIGURATION COMPLETED SUCCESSFULLY!\n');
  process.exit(0);
}

main().catch(err => {
  console.error('\n❌ Error setting up roles:', err);
  process.exit(1);
});

