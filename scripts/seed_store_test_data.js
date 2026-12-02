#!/usr/bin/env node
/**
 * Project-Scoped Store Test Data Seeder & Cleanup CLI
 *
 * Strictly binds to the Firebase project specified in --env-file
 * and verifies alignment with stores/<storeId>/store.manifest.json.
 * Never falls back to hardcoded ZSW credentials or project IDs.
 *
 * Usage:
 *   node scripts/seed_store_test_data.js --env-file=.env.store-b --seed
 *   node scripts/seed_store_test_data.js --env-file=.env.store-b --cleanup
 */
import fs from 'fs';
import path from 'path';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  deleteDoc,
  collection,
  getDocs,
  query,
  where
} from 'firebase/firestore';

function loadEnvFile(envFile) {
  const envPath = path.resolve(process.cwd(), envFile);
  if (!fs.existsSync(envPath)) {
    throw new Error(`Environment file not found: ${envPath}`);
  }
  const env = { ...process.env };
  for (const line of fs.readFileSync(envPath, 'utf-8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    let val = trimmed.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    env[key] = val;
  }
  return env;
}

function getArg(prefix, fallback = '') {
  const found = process.argv.find((a) => a.startsWith(prefix));
  return found ? found.slice(prefix.length) : fallback;
}

async function main() {
  const envFile = getArg('--env-file=');
  if (!envFile) {
    throw new Error('Missing required --env-file=<path> argument (e.g. --env-file=.env.store-b).');
  }

  const env = loadEnvFile(envFile);
  const storeId = (env.VITE_STORE_ID || '').trim();
  const projectId = (env.VITE_FIREBASE_PROJECT_ID || '').trim();
  const apiKey = (env.VITE_FIREBASE_API_KEY || '').trim();
  const appId = (env.VITE_FIREBASE_APP_ID || '').trim();

  if (!storeId || !projectId || !apiKey || !appId) {
    throw new Error(`Missing required VITE_STORE_ID or VITE_FIREBASE_* keys in ${envFile}.`);
  }

  const manifestPath = path.resolve(process.cwd(), 'stores', storeId, 'store.manifest.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Missing store manifest at ${manifestPath}`);
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  if (manifest.firebaseProjectId !== projectId) {
    throw new Error(
      `Project mismatch: manifest expects '${manifest.firebaseProjectId}', env has '${projectId}'.`
    );
  }

  const adminEmail = getArg('--admin-email=', env.ADMIN_EMAIL || '');
  const adminPass = getArg('--admin-pass=', env.ADMIN_PASSWORD || '');
  if (!adminEmail || !adminPass) {
    throw new Error('Admin credentials required via --admin-email / --admin-pass or ADMIN_EMAIL / ADMIN_PASSWORD.');
  }

  const app = initializeApp({
    apiKey,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || `${projectId}.firebaseapp.com`,
    projectId,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || `${projectId}.firebasestorage.app`,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId
  });

  const auth = getAuth(app);
  const db = getFirestore(app);
  await signInWithEmailAndPassword(auth, adminEmail, adminPass);
  console.log(`✓ Authenticated as '${adminEmail}' on project '${projectId}' (store '${storeId}').`);

  const productId = getArg('--product-id=', `__${storeId}_seed_watch`);
  const productName = getArg('--product-name=', `${manifest.storeName} Architectural Edition`);

  if (process.argv.includes('--cleanup')) {
    await deleteDoc(doc(db, 'products', productId)).catch(() => {});
    const ordersSnap = await getDocs(query(collection(db, 'orders'), where('isTestOrder', '==', true))).catch(() => null);
    if (ordersSnap) {
      for (const d of ordersSnap.docs) {
        await deleteDoc(doc(db, 'orders', d.id)).catch(() => {});
      }
    }
    console.log(`✓ Cleaned up seeded test product '${productId}' and test orders on '${projectId}'.`);
    process.exit(0);
  }

  // Seed store-scoped branding in settings/site_content
  await setDoc(
    doc(db, 'settings', 'site_content'),
    {
      identity: {
        name: manifest.storeName,
        tagline: 'Minimalist Horology & Architectural Objects',
        seoTitle: `${manifest.storeName} | Minimalist Horology`,
        defaultCurrency: manifest.defaultCurrency || 'USD'
      },
      commerce: {
        enableOnlinePayment: false,
        enableCodPayment: true,
        taxEnabled: true,
        taxRatePercent: 5
      },
      updatedAt: new Date().toISOString()
    },
    { merge: true }
  );

  // Seed store-scoped test product
  await setDoc(doc(db, 'products', productId), {
    name: productName,
    brand: manifest.storeName,
    category: 'Automatic',
    price: 1500,
    stock: 4,
    stockStatus: 'instock',
    imageUrl: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=800&auto=format&fit=crop',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });

  console.log(`✓ Seeded '${manifest.storeName}' branding and test product '${productId}' on '${projectId}'.`);
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ [Seed Script Error]:', err.message || err);
  process.exit(1);
});
