#!/usr/bin/env node

/**
 * CLI Script: Switch / Configure Cloudinary for a New Store Client
 * Usage:
 *   node scripts/switch_cloudinary.js <cloud_name> <upload_preset>
 *   or interactive: node scripts/switch_cloudinary.js
 */

import fs from 'fs';
import path from 'path';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const askQuestion = (query) => new Promise(resolve => rl.question(query, resolve));

function updateEnvVariable(key, value) {
  const targets = ['.env', '.env.local'];
  let updatedFile = null;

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
      updatedFile = filename;
    } catch (e) {
      // try next
    }
  }
  return updatedFile;
}

async function main() {
  console.log('\n☁️  CLOUDINARY STORE CONFIGURATION CLI ☁️');
  console.log('Configure unsigned Cloudinary media uploads for this store instance.\n');

  const args = process.argv.slice(2);
  let cloudName = args[0];
  let uploadPreset = args[1];

  if (!cloudName) {
    cloudName = await askQuestion('Enter Cloudinary Cloud Name: ');
  }
  if (!uploadPreset) {
    uploadPreset = await askQuestion('Enter Cloudinary Upload Preset (Unsigned): ');
  }

  cloudName = (cloudName || '').trim();
  uploadPreset = (uploadPreset || '').trim();

  if (!cloudName || !uploadPreset) {
    console.error('\n❌ Error: Both Cloud Name and Upload Preset are required.');
    process.exit(1);
  }

  const f1 = updateEnvVariable('VITE_CLOUDINARY_CLOUD_NAME', cloudName);
  const f2 = updateEnvVariable('VITE_CLOUDINARY_UPLOAD_PRESET', uploadPreset);

  // Also update src/config/store.config.js default
  const configPath = path.resolve(process.cwd(), 'src/config/store.config.js');
  if (fs.existsSync(configPath)) {
    try {
      let cfg = fs.readFileSync(configPath, 'utf-8');
      cfg = cfg.replace(/cloudName:\s*import\.meta\.env\.VITE_CLOUDINARY_CLOUD_NAME\s*\|\|\s*"[^"]*"/, `cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "${cloudName}"`);
      cfg = cfg.replace(/uploadPreset:\s*import\.meta\.env\.VITE_CLOUDINARY_UPLOAD_PRESET\s*\|\|\s*"[^"]*"/, `uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || "${uploadPreset}"`);
      fs.writeFileSync(configPath, cfg, 'utf-8');
    } catch (e) {}
  }

  console.log(`\n✅ Successfully configured Cloudinary:`);
  console.log(`   • Cloud Name:    ${cloudName}`);
  console.log(`   • Upload Preset: ${uploadPreset}`);
  console.log(`   • Environment:   ${f1 || f2 || '.env'}\n`);

  rl.close();
}

main().catch(err => {
  console.error('\n❌ Failed to configure Cloudinary:', err);
  process.exit(1);
});
