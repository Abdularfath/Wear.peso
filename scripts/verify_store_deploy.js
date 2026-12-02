#!/usr/bin/env node
/**
 * Pre-deploy & Build Guard:
 * Ensures VITE_STORE_ID, stores/<storeId>/store.manifest.json, .env Firebase project,
 * and the target Firebase deployment project all match.
 */
import fs from 'fs';
import path from 'path';

function loadEnvFile(envFile = '.env') {
  const envPath = path.resolve(process.cwd(), envFile);
  const env = { ...process.env };
  if (fs.existsSync(envPath)) {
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
      if (!env[key]) env[key] = val;
    }
  }
  return env;
}

const args = process.argv.slice(2);
const envFileArg = args.find((a) => a.startsWith('--env-file='))?.split('=')[1] || '.env';
const deployTargetArg = args.find((a) => !a.startsWith('--'));
const env = loadEnvFile(envFileArg);

const storeId = (env.VITE_STORE_ID || '').trim();
const fbProjectId = (env.VITE_FIREBASE_PROJECT_ID || '').trim();

if (!storeId) {
  console.error('❌ [Store Guard] Missing VITE_STORE_ID in environment.');
  process.exit(1);
}
if (!fbProjectId) {
  console.error('❌ [Store Guard] Missing VITE_FIREBASE_PROJECT_ID in environment.');
  process.exit(1);
}

const manifestPath = path.resolve(process.cwd(), 'stores', storeId, 'store.manifest.json');
if (!fs.existsSync(manifestPath)) {
  console.error(`❌ [Store Guard] Missing store manifest at ${manifestPath}`);
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
if (manifest.firebaseProjectId !== fbProjectId) {
  console.error(
    `❌ [Store Guard] Mismatch: store '${storeId}' manifest expects '${manifest.firebaseProjectId}', ` +
    `but VITE_FIREBASE_PROJECT_ID is '${fbProjectId}'.`
  );
  process.exit(1);
}

const rcPath = path.resolve(process.cwd(), '.firebaserc');
const rc = fs.existsSync(rcPath) ? JSON.parse(fs.readFileSync(rcPath, 'utf-8')) : { projects: {} };
const resolvedDeployProject =
  deployTargetArg ||
  env.FIREBASE_DEPLOY_PROJECT ||
  rc?.projects?.default ||
  '';

if (resolvedDeployProject && resolvedDeployProject !== fbProjectId) {
  console.error(
    `❌ [Store Guard] Deployment target '${resolvedDeployProject}' does not match ` +
    `store '${storeId}' Firebase project '${fbProjectId}'.`
  );
  process.exit(1);
}

console.log(`✓ [Store Guard] Verified store='${storeId}' theme='${manifest.themeId}' project='${fbProjectId}'`);
