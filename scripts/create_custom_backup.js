import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';

function pad(n) {
  return n < 10 ? '0' + n : String(n);
}

function getTimestamp() {
  const now = new Date();
  const year = now.getFullYear();
  const month = pad(now.getMonth() + 1);
  const day = pad(now.getDate());
  const hours = pad(now.getHours());
  const minutes = pad(now.getMinutes());
  const seconds = pad(now.getSeconds());

  return `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

function main() {
  const backupDir = 'D:\\ZSW_Watches Backups\\local backup';
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  const timestamp = getTimestamp();
  const comment = 'after 1916 web replica';
  const zipFileName = `zsw_watches.dev_${timestamp}_[${comment}].zip`;
  const destinationZipPath = path.join(backupDir, zipFileName);

  console.log('===============================================================');
  console.log('       ZSW_WATCHES.DEV — LOCAL STORAGE PHYSICAL BACKUP         ');
  console.log('===============================================================');
  console.log(`Target Directory : ${backupDir}`);
  console.log(`Archive File     : ${zipFileName}`);
  console.log(`Timestamp        : ${timestamp}`);
  console.log(`Comment Tag      : [${comment}]`);
  console.log('---------------------------------------------------------------');

  // Filter out node_modules, dist, .git, etc.
  const ignoredNames = new Set([
    'node_modules',
    'dist',
    'dist-ssr',
    '.git',
    '.firebase',
    'backups'
  ]);

  const projectRoot = path.resolve('.');
  const allEntries = fs.readdirSync(projectRoot, { withFileTypes: true });

  const itemsToArchive = allEntries
    .filter(entry => !ignoredNames.has(entry.name) && !entry.name.endsWith('.zip'))
    .map(entry => path.join(projectRoot, entry.name));

  console.log(`Found ${itemsToArchive.length} root project items to package:`);
  itemsToArchive.forEach(item => {
    console.log(`  + ${path.basename(item)}`);
  });

  console.log('\nCompressing into physical zip archive...');

  // Use powershell Compress-Archive safely via file list
  const psItemsArg = itemsToArchive.map(p => `"${p.replace(/"/g, '`"')}"`).join(', ');
  const psDestArg = `"${destinationZipPath.replace(/"/g, '`"')}"`;

  const psCommand = `Compress-Archive -Path @(${psItemsArg}) -DestinationPath ${psDestArg} -Force`;

  const result = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psCommand], {
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024
  });

  if (result.status !== 0) {
    console.error('PowerShell compression error:', result.stderr || result.stdout);
    process.exit(1);
  }

  if (!fs.existsSync(destinationZipPath)) {
    console.error('Error: Zip archive was not created.');
    process.exit(1);
  }

  const stat = fs.statSync(destinationZipPath);
  console.log('\n===============================================================');
  console.log('✅ LOCAL BACKUP CREATED SUCCESSFULLY!');
  console.log('===============================================================');
  console.log(`Full Path  : ${destinationZipPath}`);
  console.log(`File Size  : ${formatBytes(stat.size)} (${stat.size} bytes)`);
  console.log(`Created At : ${stat.birthtime || stat.mtime}`);
  console.log('===============================================================\n');
}

main();

