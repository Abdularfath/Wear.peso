import { execSync } from 'child_process';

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

async function main() {
  console.log('\n===============================================================');
  console.log('📦 MASTER STORE TEMPLATE — AUTOMATED DAILY BACKUP ENGINE');
  console.log('===============================================================\n');

  // 1. Identify active branch
  const currentBranch = runOutput('git branch --show-current') || 'development';
  console.log(`📌 Active Branch: ${currentBranch}`);

  // 2. Check for uncommitted changes
  const statusOutput = runOutput('git status --porcelain');
  const { dateStr, timeStr, displayTimestamp } = getFormattedDate();

  if (statusOutput && statusOutput.trim().length > 0) {
    console.log('📝 Detected uncommitted changes. Staging and committing files...');
    run('git add .');
    const commitMsg = `chore(backup): snapshot checkpoint [${displayTimestamp}]`;
    run(`git commit -m "${commitMsg}"`);
    console.log(`✅ Committed working tree: "${commitMsg}"`);
  } else {
    console.log('✨ Working tree is clean. Ready to snapshot current commit.');
  }

  // 3. Determine unique tag name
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

  console.log(`🏷️  Creating annotated backup tag: ${tagName}...`);
  const tagMessage = `Daily Backup Snapshot [${displayTimestamp}] on branch '${currentBranch}'`;
  run(`git tag -a ${tagName} -m "${tagMessage}"`);

  // 4. Push branch and tag to remote GitHub repository
  console.log(`🚀 Pushing branch '${currentBranch}' to GitHub...`);
  run(`git push origin ${currentBranch}`);

  console.log(`☁️  Pushing backup tag '${tagName}' to GitHub...`);
  run(`git push origin ${tagName}`);

  // 5. Verification and summary
  const commitHash = runOutput('git rev-parse --short HEAD');
  const remoteUrl = runOutput('git remote get-url origin') || 'https://github.com/Abdularfath/master-store-template';
  const repoBaseUrl = remoteUrl.replace(/\.git$/, '');

  console.log('\n===============================================================');
  console.log('🎉 BACKUP COMPLETED & VERIFIED SUCCESSFULLY!');
  console.log('===============================================================');
  console.log(`  • Tag Name:        ${tagName}`);
  console.log(`  • Branch:          ${currentBranch}`);
  console.log(`  • Commit Hash:     ${commitHash}`);
  console.log(`  • Timestamp:       ${displayTimestamp}`);
  console.log(`  • Local Status:    Saved in local git repository`);
  console.log(`  • Remote Status:   Pushed and archived on GitHub`);
  console.log(`  • GitHub Tag Link: ${repoBaseUrl}/releases/tag/${tagName}`);
  console.log('===============================================================\n');
}

main().catch(err => {
  console.error('\n❌ Backup failed with error:', err.message || err);
  process.exit(1);
});
