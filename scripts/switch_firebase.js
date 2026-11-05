#!/usr/bin/env node

/**
 * CLI Script: Switch / Configure Firebase for a New Store Client
 * Usage:
 *   node scripts/switch_firebase.js <project_id> <api_key> [app_id] [sender_id]
 *   or interactive: node scripts/switch_firebase.js
 */

import fs from 'fs';
import path from 'path';
import readline from 'readline';

const FIREBASE_RC_PATH = path.resolve(process.cwd(), '.firebaserc');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const askQuestion = (query) => new Promise(resolve => rl.question(query, resolve));

function updateEnvVariable(key, value) {
  const targets = ['.env', '.env.local'];
  let updated = null;

  for (const filename of targets) {
    try {
      const filePath = path.resolve(process.cwd(), filename);
      let content = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf-8') : '';
      const regex = new RegExp(`^${key}=.*$`, 'm');
      if (regex.test(content)) {
        content = content.replace(regex, `${key}="${value}"`);
      } else {
        content = (content.trim() ? content.trim() + '\n' : '') + `${key}="${value}"\n`;
      }
      fs.writeFileSync(filePath, content, 'utf-8');
      updated = filename;
    } catch (e) {
      // try next
    }
  }
  return updated;
}

async function main() {
  console.log('\n🔥 FIREBASE STORE BACKEND CONFIGURATION CLI 🔥');
  console.log('Connect this master webstore instance to a new client Firebase project.\n');

  const args = process.argv.slice(2);
  let projectId = args[0];
  let apiKey = args[1];
  let appId = args[2];
  let senderId = args[3];

  if (!projectId) {
    projectId = await askQuestion('Enter Firebase Project ID (e.g. client-store-12345): ');
  }
  projectId = (projectId || '').trim();

  if (!projectId) {
    console.error('\n❌ Error: Firebase Project ID is required.');
    process.exit(1);
  }

  if (!apiKey) {
    apiKey = await askQuestion('Enter Firebase Web API Key: ');
  }
  apiKey = (apiKey || '').trim();

  if (!appId) {
    appId = await askQuestion('Enter Firebase App ID (or press Enter for default placeholder): ');
  }
  appId = (appId || `1:000000000000:web:${projectId}`).trim();

  if (!senderId) {
    senderId = await askQuestion('Enter Messaging Sender ID (or press Enter for placeholder): ');
  }
  senderId = (senderId || '000000000000').trim();

  const authDomain = `${projectId}.firebaseapp.com`;
  const storageBucket = `${projectId}.firebasestorage.app`;

  // 1. Update .firebaserc
  try {
    const rcData = {
      projects: {
        default: projectId
      }
    };
    fs.writeFileSync(FIREBASE_RC_PATH, JSON.stringify(rcData, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not write .firebaserc:', err.message);
  }

  // 2. Update .env / .env.local
  updateEnvVariable('VITE_FIREBASE_PROJECT_ID', projectId);
  updateEnvVariable('VITE_FIREBASE_AUTH_DOMAIN', authDomain);
  updateEnvVariable('VITE_FIREBASE_STORAGE_BUCKET', storageBucket);
  if (apiKey) updateEnvVariable('VITE_FIREBASE_API_KEY', apiKey);
  if (senderId) updateEnvVariable('VITE_FIREBASE_MESSAGING_SENDER_ID', senderId);
  if (appId) updateEnvVariable('VITE_FIREBASE_APP_ID', appId);

  console.log(`\n✅ Successfully switched Firebase backend:`);
  console.log(`   • Project ID:     ${projectId}`);
  console.log(`   • Auth Domain:    ${authDomain}`);
  console.log(`   • Storage Bucket: ${storageBucket}`);
  console.log(`   • Target RC:      .firebaserc\n`);

  rl.close();
}

main().catch(err => {
  console.error('\n❌ Failed to configure Firebase:', err);
  process.exit(1);
});
