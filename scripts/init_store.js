#!/usr/bin/env node

/**
 * MASTER STORE INITIALIZER CLI
 * Automates the creation of a new store instance when this template is copied.
 * 
 * Usage:
 *   Interactive: node scripts/init_store.js
 *   CLI Flags:   node scripts/init_store.js --name "Store Name" --tagline "Tagline" --currency "USD" --preset "modern_minimal" --firebase-id "my-project" --cloudinary-cloud "mycloud" --cloudinary-preset "mypreset"
 */

import fs from 'fs';
import path from 'path';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const askQuestion = (query, defaultVal = '') => 
  new Promise(resolve => {
    const prompt = defaultVal ? `${query} [${defaultVal}]: ` : `${query}: `;
    rl.question(prompt, (answer) => {
      resolve((answer || defaultVal).trim());
    });
  });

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

// Parse command line arguments
const args = process.argv.slice(2);
const getArg = (flag) => {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
};

async function main() {
  console.log('\n======================================================');
  console.log('   🚀 MASTER WEBSTORE TEMPLATE — STORE INITIALIZER 🚀   ');
  console.log('======================================================');
  console.log('Easily convert this template into a new client store.\n');

  // 1. Store Identity
  const name = getArg('--name') || await askQuestion('1. Enter New Store Name', 'ZSW_Watches');
  const tagline = getArg('--tagline') || await askQuestion('2. Enter Store Tagline / Slogan', 'Luxury Timepieces & Curated Horology');
  const currency = getArg('--currency') || await askQuestion('3. Base Currency (AED, USD, EUR, SAR, GBP, INR)', 'AED');
  const originCity = getArg('--city') || await askQuestion('4. Origin / Headquarters City', 'Dubai');
  
  // 2. Theme Selection
  console.log('\nAvailable Design Theme Presets:');
  console.log('  1. modern_minimal   (Monochrome Black & White, Sans-Serif, Sharp)');
  console.log('  2. royal_luxury     (Burgundy & Gold, Serif, Luxury Curves)');
  console.log('  3. emerald_gold     (Emerald Green & Champagne Gold, Serif)');
  console.log('  4. botanical_sage   (Sage Green & Terracotta, Rounded Curves)');
  console.log('  5. cyber_tech       (Slate Navy & Electric Cyan, Tech Sans)');
  
  const presetChoice = getArg('--preset') || await askQuestion('5. Choose Theme Preset (1-5 or preset id)', '1');
  const presetMap = {
    '1': 'modern_minimal',
    '2': 'royal_luxury',
    '3': 'emerald_gold',
    '4': 'botanical_sage',
    '5': 'cyber_tech'
  };
  const activePreset = presetMap[presetChoice] || presetChoice || 'modern_minimal';

  // 3. Cloudinary
  console.log('\n--- Cloudinary Media Configuration ---');
  const cloudName = getArg('--cloudinary-cloud') || await askQuestion('6. Cloudinary Cloud Name (Press Enter to keep existing)', 'dwbrabkha');
  const uploadPreset = getArg('--cloudinary-preset') || await askQuestion('7. Cloudinary Upload Preset (Unsigned)', 'alsultan_preset');

  // 4. Firebase
  console.log('\n--- Firebase Backend Configuration ---');
  const firebaseId = getArg('--firebase-id') || await askQuestion('8. Firebase Project ID (Press Enter to keep existing)', '');
  const firebaseKey = getArg('--firebase-key') || (firebaseId ? await askQuestion('9. Firebase Web API Key', '') : '');

  console.log('\n⚙️  Applying configuration changes across codebase...');

  // Update Environment
  if (cloudName) updateEnvVariable('VITE_CLOUDINARY_CLOUD_NAME', cloudName);
  if (uploadPreset) updateEnvVariable('VITE_CLOUDINARY_UPLOAD_PRESET', uploadPreset);
  if (firebaseId) {
    updateEnvVariable('VITE_FIREBASE_PROJECT_ID', firebaseId);
    updateEnvVariable('VITE_FIREBASE_AUTH_DOMAIN', `${firebaseId}.firebaseapp.com`);
    updateEnvVariable('VITE_FIREBASE_STORAGE_BUCKET', `${firebaseId}.firebasestorage.app`);
    if (firebaseKey) updateEnvVariable('VITE_FIREBASE_API_KEY', firebaseKey);

    // Update .firebaserc
    try {
      const rcPath = path.resolve(process.cwd(), '.firebaserc');
      fs.writeFileSync(rcPath, JSON.stringify({ projects: { default: firebaseId } }, null, 2), 'utf-8');
    } catch (e) {}
  }

  // Update index.html title
  try {
    const htmlPath = path.resolve(process.cwd(), 'index.html');
    if (fs.existsSync(htmlPath)) {
      let htmlContent = fs.readFileSync(htmlPath, 'utf-8');
      htmlContent = htmlContent.replace(/<title>.*?<\/title>/i, `<title>${name} — Production Web Store</title>`);
      fs.writeFileSync(htmlPath, htmlContent, 'utf-8');
    }
  } catch (e) {}

  // Update src/config/store.config.js default values
  try {
    const storeConfigPath = path.resolve(process.cwd(), 'src/config/store.config.js');
    if (fs.existsSync(storeConfigPath)) {
      let configContent = fs.readFileSync(storeConfigPath, 'utf-8');
      configContent = configContent.replace(/name:\s*"[^"]*"/, `name: "${name}"`);
      configContent = configContent.replace(/tagline:\s*"[^"]*"/, `tagline: "${tagline}"`);
      configContent = configContent.replace(/defaultCurrency:\s*"[^"]*"/, `defaultCurrency: "${currency}"`);
      configContent = configContent.replace(/originCity:\s*"[^"]*"/, `originCity: "${originCity}"`);
      configContent = configContent.replace(/activePreset:\s*"[^"]*"/, `activePreset: "${activePreset}"`);
      configContent = configContent.replace(/\.\.\.THEME_PRESETS\.[a-z_]+/, `...THEME_PRESETS.${activePreset}`);
      if (cloudName) {
        configContent = configContent.replace(/cloudName:\s*import\.meta\.env\.VITE_CLOUDINARY_CLOUD_NAME\s*\|\|\s*"[^"]*"/, `cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "${cloudName}"`);
      }
      if (uploadPreset) {
        configContent = configContent.replace(/uploadPreset:\s*import\.meta\.env\.VITE_CLOUDINARY_UPLOAD_PRESET\s*\|\|\s*"[^"]*"/, `uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || "${uploadPreset}"`);
      }
      fs.writeFileSync(storeConfigPath, configContent, 'utf-8');
    }
  } catch (e) {}

  console.log('\n======================================================');
  console.log(`🎉 SUCCESS! Store "${name}" is now fully configured! 🎉`);
  console.log('======================================================');
  console.log(` • Store Name:    ${name}`);
  console.log(` • Tagline:       ${tagline}`);
  console.log(` • Currency:      ${currency}`);
  console.log(` • Theme Preset:  ${activePreset}`);
  console.log(` • Cloudinary:    ${cloudName || 'Configured'} (Preset: ${uploadPreset || 'Configured'})`);
  if (firebaseId) {
    console.log(` • Firebase:      ${firebaseId}`);
  }
  console.log('\nReady to test! Run:');
  console.log('  npm run dev');
  console.log('\nOr open the Store & Theme GUI in your browser at:');
  console.log('  http://localhost:5173/admin/store-settings\n');

  rl.close();
}

main().catch(err => {
  console.error('\n❌ Initialization failed:', err);
  process.exit(1);
});
