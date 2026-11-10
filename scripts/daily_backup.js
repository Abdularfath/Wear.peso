import { execSync, spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';

function run(cmd, silent = false) {
  try {
    return execSync(cmd, { encoding: 'utf8', stdio: silent ? 'pipe' : 'inherit' });
  } catch (err) {
    if (silent) return null;
    throw err;
  }
}

function runOutput(cmd) {
  try {
    return execSync(cmd, { encoding: 'utf8' }).trim();
  } catch (err) {
    return '';
  }
}

function pad(n) {
  return n < 10 ? '0' + n : String(n);
}

function getFormattedDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = pad(now.getMonth() + 1);
  const day = pad(now.getDate());
  const hours = pad(now.getHours());
  const minutes = pad(now.getMinutes());

  return {
    dateStr: `${year}-${month}-${day}`,
    timeStr: `${hours}-${minutes}`,
    displayTimestamp: `${year}-${month}-${day} ${hours}:${minutes}`
  };
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

function createLocalPhysicalZip(destinationZipPath) {
  const targetDir = path.dirname(destinationZipPath);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  // Exclude node_modules, dist, .firebase, backups, .git, and existing zips
  const ignoredNames = new Set(['node_modules', 'dist', 'dist-ssr', '.firebase', 'backups', '.git']);
  const allEntries = fs.readdirSync('.', { withFileTypes: true });
  const validFiles = allEntries
    .filter(e => !ignoredNames.has(e.name) && !e.name.endsWith('.zip'))
    .map(e => `.\\${e.name}`);

  if (validFiles.length === 0) {
    throw new Error('No files found to archive in current directory.');
  }

  // Create temporary list file or invoke Compress-Archive safely via PowerShell
  const fileArgs = validFiles.join("','");
  const psScript = `
    $ErrorActionPreference = 'Stop'
    $items = @('${fileArgs}')
    $dest = '${destinationZipPath.replace(/'/g, "''")}'
    Compress-Archive -Path $items -DestinationPath $dest -Force
  `;

  const result = spawnSync('powershell.exe', ['-NoProfile', '-Command', psScript], {
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024
  });

  if (result.status !== 0) {
    console.error('PowerShell Compress-Archive stderr:', result.stderr);
    throw new Error(`Failed to create zip archive: ${result.stderr || 'exit code ' + result.status}`);
  }

  const stat = fs.statSync(destinationZipPath);
  return {
    size: stat.size,
    formattedSize: formatBytes(stat.size)
  };
}

async function main() {
  const isLocalOnly = process.argv.includes('--local-only') || process.argv.includes('-l');

  console.log('\n===============================================================');
  console.log(`📦 MASTER TEMPLATE ENGINE — ${isLocalOnly ? 'LOCAL PHYSICAL BACKUP' : 'COMPLETE DUAL-TIER BACKUP'} ENGINE`);
  console.log('===============================================================\n');

  const { dateStr, timeStr, displayTimestamp } = getFormattedDate();
  const currentBranch = runOutput('git branch --show-current') || 'development';

  // 1. Create Local Physical ZIP Archives
  console.log('📁 1. Creating physical local backup on PC...');
  const zipFileName = `Master_Template_backup_${dateStr}_${timeStr}.zip`;

  // Dedicated Master Template folder: D:\webstore_Projets\backups\master_template_engine\
  const primaryBackupDir = 'D:\\webstore_Projets\\backups\\master_template_engine';
  const primaryZipPath = path.join(primaryBackupDir, zipFileName);

  // In-repo backup folder copy: D:\webstore_Projets\Master_Store\backups\
  const inRepoBackupDir = path.resolve('backups');
  const inRepoZipPath = path.join(inRepoBackupDir, zipFileName);

  let archiveInfo = null;
  try {
    archiveInfo = createLocalPhysicalZip(primaryZipPath);
    console.log(`  ✅ Primary PC Backup created: ${primaryZipPath} (${archiveInfo.formattedSize})`);

    // Also copy to in-repo backups folder for convenience
    if (!fs.existsSync(inRepoBackupDir)) fs.mkdirSync(inRepoBackupDir, { recursive: true });
    fs.copyFileSync(primaryZipPath, inRepoZipPath);
    console.log(`  ✅ Project Folder Backup synchronized: ${inRepoZipPath}`);
  } catch (err) {
    console.warn(`  ⚠️ Could not write to ${primaryBackupDir}: ${err.message}`);
    console.log('  🔄 Creating backup in workspace directory ./backups/ instead...');
    archiveInfo = createLocalPhysicalZip(inRepoZipPath);
    console.log(`  ✅ Project Folder Backup created: ${inRepoZipPath} (${archiveInfo.formattedSize})`);
  }

  // If local-only mode was requested, we are done
  if (isLocalOnly) {
    console.log('\n===============================================================');
    console.log('🎉 LOCAL PHYSICAL BACKUP COMPLETED SUCCESSFULLY!');
    console.log('===============================================================');
    console.log(`  • Archive File:   ${zipFileName}`);
    console.log(`  • Primary Path:   ${primaryZipPath}`);
    console.log(`  • In-Repo Path:   ${inRepoZipPath}`);
    console.log(`  • Archive Size:   ${archiveInfo?.formattedSize || 'N/A'}`);
    console.log(`  • Timestamp:      ${displayTimestamp}`);
    console.log('===============================================================\n');
    return;
  }

  // 2. Git Checkpoint & Tagging
  console.log('\n🏷️  2. Creating Git checkpoint & timestamped tag...');
  console.log(`  📌 Active Branch: ${currentBranch}`);

  const statusOutput = runOutput('git status --porcelain');
  if (statusOutput && statusOutput.trim().length > 0) {
    console.log('  📝 Detected uncommitted changes. Staging and committing...');
    run('git add .');
    const commitMsg = `chore(backup): snapshot checkpoint [${displayTimestamp}]`;
    run(`git commit -m "${commitMsg}"`);
    console.log(`  ✅ Committed: "${commitMsg}"`);
  } else {
    console.log('  ✨ Working tree is clean.');
  }

  // Determine unique tag name
  const existingTags = runOutput('git tag -l').split('\n').map(t => t.trim());
  let tagName = `backup-${dateStr}`;
  if (existingTags.includes(tagName)) {
    tagName = `backup-${dateStr}_${timeStr}`;
    let counter = 1;
    while (existingTags.includes(tagName)) {
      tagName = `backup-${dateStr}_${timeStr}_${counter}`;
      counter++;
    }
  }

  const tagMessage = `Daily Backup Snapshot [${displayTimestamp}] on branch '${currentBranch}'`;
  run(`git tag -a ${tagName} -m "${tagMessage}"`);
  console.log(`  ✅ Created local annotated tag: ${tagName}`);

  // 3. Push to GitHub
  console.log('\n☁️  3. Pushing branch and tag to GitHub...');
  console.log(`  🚀 Pushing branch '${currentBranch}'...`);
  run(`git push origin ${currentBranch}`);

  console.log(`  🚀 Pushing tag '${tagName}'...`);
  run(`git push origin ${tagName}`);

  // 4. Final verification & summary
  const commitHash = runOutput('git rev-parse --short HEAD');
  const remoteUrl = runOutput('git remote get-url origin') || 'https://github.com/Abdularfath/master-template-engine';
  const repoBaseUrl = remoteUrl.replace(/\.git$/, '');

  console.log('\n===============================================================');
  console.log('🎉 COMPLETE 3-TIER BACKUP (LOCAL ZIP + GIT + GITHUB) SUCCEEDED!');
  console.log('===============================================================');
  console.log(`  • Local PC Archive: ${primaryZipPath} (${archiveInfo?.formattedSize})`);
  console.log(`  • In-Repo Archive:  ${inRepoZipPath}`);
  console.log(`  • Active Branch:    ${currentBranch}`);
  console.log(`  • Commit Hash:      ${commitHash}`);
  console.log(`  • Timestamped Tag:  ${tagName}`);
  console.log(`  • GitHub Tag URL:   ${repoBaseUrl}/releases/tag/${tagName}`);
  console.log('===============================================================\n');
}

main().catch(err => {
  console.error('\n❌ Backup engine error:', err.message || err);
  process.exit(1);
});
