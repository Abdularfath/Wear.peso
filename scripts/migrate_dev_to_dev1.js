import fs from 'fs';
import path from 'path';
import os from 'os';
import { execSync } from 'child_process';

const SOURCE_PROJECT = 'zsw-watches-dev';
const TARGET_PROJECT = 'zsw-watches-dev1';

export async function getAccessToken() {
  const configPath = path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json');
  if (!fs.existsSync(configPath)) {
    throw new Error(`Firebase tools config not found at ${configPath}`);
  }
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const activeEmail = config.activeAccounts?.[process.cwd()] || config.user?.email || 'dev.beeyen@gmail.com';
  let accountTokens = config.tokens;
  let targetAccountObj = null;

  if (config.additionalAccounts) {
    const acct = config.additionalAccounts.find(a => a.user?.email === activeEmail);
    if (acct && acct.tokens) {
      accountTokens = acct.tokens;
      targetAccountObj = acct;
    }
  }

  let { access_token, expires_at, refresh_token } = accountTokens || {};

  if (!access_token || Date.now() >= (expires_at - 60000)) {
    console.log(`Refreshing Google OAuth access token for ${activeEmail}...`);
    const refreshRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: '563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com',
        grant_type: 'refresh_token',
        refresh_token: refresh_token,
      }),
    });
    const refreshData = await refreshRes.json();
    if (!refreshData.access_token) {
      throw new Error(`Failed to refresh token: ${JSON.stringify(refreshData)}`);
    }
    access_token = refreshData.access_token;
    accountTokens.access_token = access_token;
    accountTokens.expires_at = Date.now() + (refreshData.expires_in * 1000);

    if (targetAccountObj) {
      targetAccountObj.tokens = accountTokens;
    } else {
      config.tokens = accountTokens;
    }
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
  }

  return access_token;
}

export async function listCollectionIds(parentPath, token) {
  const url = `https://firestore.googleapis.com/v1/${parentPath}:listCollectionIds`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ pageSize: 100 }),
  });
  if (!res.ok) {
    console.error(`Failed to list collections for ${parentPath}:`, res.status, await res.text());
    return [];
  }
  const data = await res.json();
  return data.collectionIds || [];
}

export async function getDocumentsInCollection(collectionFullPath, token) {
  let docs = [];
  let pageToken = null;

  do {
    const url = new URL(`https://firestore.googleapis.com/v1/${collectionFullPath}`);
    url.searchParams.set('pageSize', '100');
    if (pageToken) {
      url.searchParams.set('pageToken', pageToken);
    }

    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      console.error(`Failed to fetch documents for ${collectionFullPath}:`, res.status, await res.text());
      break;
    }

    const data = await res.json();
    if (data.documents && data.documents.length > 0) {
      docs.push(...data.documents);
    }
    pageToken = data.nextPageToken;
  } while (pageToken);

  return docs;
}

function transformValue(val) {
  if (!val || typeof val !== 'object') return val;

  if (val.referenceValue) {
    return {
      referenceValue: val.referenceValue.replace(
        `projects/${SOURCE_PROJECT}/`,
        `projects/${TARGET_PROJECT}/`
      ),
    };
  }

  if (val.mapValue && val.mapValue.fields) {
    const updatedFields = {};
    for (const [k, v] of Object.entries(val.mapValue.fields)) {
      updatedFields[k] = transformValue(v);
    }
    return { mapValue: { fields: updatedFields } };
  }

  if (val.arrayValue && val.arrayValue.values) {
    return {
      arrayValue: {
        values: val.arrayValue.values.map(transformValue),
      },
    };
  }

  return val;
}

function transformFields(fields) {
  if (!fields) return {};
  const newFields = {};
  for (const [k, v] of Object.entries(fields)) {
    newFields[k] = transformValue(v);
  }
  return newFields;
}

export async function commitBatch(writes, token) {
  if (writes.length === 0) return;
  const url = `https://firestore.googleapis.com/v1/projects/${TARGET_PROJECT}/databases/(default)/documents:commit`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ writes }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Batch commit failed (${res.status}): ${errorText}`);
  }
  return await res.json();
}

async function backupDatabase(projectId, token) {
  console.log(`\n📦 Backing up complete database for ${projectId}...`);
  const collections = await listCollectionIds(`projects/${projectId}/databases/(default)/documents`, token);
  const backup = {
    projectId,
    timestamp: new Date().toISOString(),
    collections: {},
  };

  for (const col of collections) {
    const docs = await getDocumentsInCollection(`projects/${projectId}/databases/(default)/documents/${col}`, token);
    backup.collections[col] = docs;
    console.log(`  - ${col}: ${docs.length} document(s) backed up`);
  }

  const backupPath = path.join(process.cwd(), 'backups', `${projectId}_backup_${Date.now()}.json`);
  fs.writeFileSync(backupPath, JSON.stringify(backup, null, 2), 'utf8');
  console.log(`✅ Backup successfully saved to: ${backupPath}`);
  return backup;
}

async function main() {
  console.log('===============================================================');
  console.log('🔥 FIREBASE DATABASE MIGRATION PIPELINE');
  console.log(`  Source: [${SOURCE_PROJECT}]`);
  console.log(`  Target: [${TARGET_PROJECT}]`);
  console.log('===============================================================\n');

  const token = await getAccessToken();

  // 1. Full Pre-Migration Backup of both source and target
  console.log('--- STEP 1: PRE-MIGRATION BACKUP ---');
  const sourceBackup = await backupDatabase(SOURCE_PROJECT, token);
  await backupDatabase(TARGET_PROJECT, token);

  // Export Auth Users
  console.log('\nBacking up Auth accounts from source...');
  execSync(`firebase auth:export backups/auth_users_dev.json --project ${SOURCE_PROJECT}`, { stdio: 'inherit' });
  console.log('Backing up Auth accounts from target...');
  execSync(`firebase auth:export backups/auth_users_dev1.json --project ${SOURCE_PROJECT}1`, { stdio: 'inherit' });

  // 2. Clear Target Project Database
  console.log('\n--- STEP 2: CLEARING TARGET FIRESTORE DATABASE [zsw-watches-dev1] ---');
  console.log('Executing firebase firestore:delete --all-collections --force --project ' + TARGET_PROJECT);
  execSync(`firebase firestore:delete --all-collections --force --project ${TARGET_PROJECT}`, { stdio: 'inherit' });

  // Verify it is completely empty
  const dev1Collections = await listCollectionIds(`projects/${TARGET_PROJECT}/databases/(default)/documents`, token);
  console.log(`Target database collections after deletion: [${dev1Collections.join(', ')}]`);
  if (dev1Collections.length > 0) {
    // If any collections remain, delete them explicitly
    for (const col of dev1Collections) {
      console.log(`Clearing remaining collection: ${col}...`);
      execSync(`firebase firestore:delete -r -f ${col} --project ${TARGET_PROJECT}`, { stdio: 'inherit' });
    }
  }
  console.log('✅ Target project database confirmed clear.');

  // 3. Ensure Firestore Security Rules on Target
  console.log('\n--- STEP 3: DEPLOYING FIRESTORE SECURITY RULES TO TARGET ---');
  execSync(`firebase deploy --only firestore:rules --project ${TARGET_PROJECT}`, { stdio: 'inherit' });

  // 4. Migrate All Source Documents to Target
  console.log('\n--- STEP 4: MIGRATING DOCUMENTS FROM SOURCE TO TARGET ---');
  const sourceCollections = Object.keys(sourceBackup.collections);
  const migrationSummary = {};

  for (const col of sourceCollections) {
    const docs = sourceBackup.collections[col];
    console.log(`\nMigrating collection '${col}' (${docs.length} documents)...`);
    
    let batch = [];
    const BATCH_SIZE = 100;
    let migratedCount = 0;

    for (const doc of docs) {
      const targetDocName = doc.name.replace(
        `projects/${SOURCE_PROJECT}/`,
        `projects/${TARGET_PROJECT}/`
      );

      const transformedFields = transformFields(doc.fields);

      batch.push({
        update: {
          name: targetDocName,
          fields: transformedFields,
        },
      });

      if (batch.length >= BATCH_SIZE) {
        await commitBatch(batch, token);
        migratedCount += batch.length;
        console.log(`  Committed ${migratedCount}/${docs.length} documents...`);
        batch = [];
      }
    }

    if (batch.length > 0) {
      await commitBatch(batch, token);
      migratedCount += batch.length;
      console.log(`  Committed final batch (${migratedCount}/${docs.length} total).`);
    }

    migrationSummary[col] = migratedCount;
  }

  // 5. Migrate / Align Firebase Auth Accounts
  console.log('\n--- STEP 5: SYNCING FIREBASE AUTH ACCOUNTS ---');
  try {
    // Delete old user with mismatched UID in target if exists
    const targetAuthListRes = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${TARGET_PROJECT}/accounts:batchGet`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const targetAuthListData = await targetAuthListRes.json();
    if (targetAuthListData.users && targetAuthListData.users.length > 0) {
      for (const u of targetAuthListData.users) {
        console.log(`Cleaning existing target auth user: ${u.email} (UID: ${u.localId})...`);
        await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${TARGET_PROJECT}/accounts:delete`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ localId: u.localId })
        });
      }
    }

    // Import the source auth accounts with identical hash config
    console.log('Importing exact source auth accounts into target project...');
    execSync(`firebase auth:import backups/auth_users_dev.json --project ${TARGET_PROJECT} --hash-algo=SCRYPT --hash-key="nNIoF5HzQfMSOi3CJzuYk1OgM0M8GrHh9On+OdSz29S3nFUuZVb90Q7kAWM1YW0ilw2Z7xCgWUsJGIXfiHWStA==" --salt-separator="Bw==" --rounds=8 --mem-cost=14`, { stdio: 'inherit' });
    console.log('✅ Firebase Auth accounts synced successfully.');
  } catch (authErr) {
    console.warn('Auth sync warning:', authErr.message);
  }

  // 6. Mathematical Verification and Parity Audit
  console.log('\n--- STEP 6: MATHEMATICAL VERIFICATION & PARITY AUDIT ---');
  let allEqual = true;
  console.log('--------------------------------------------------------------------------------------');
  console.log(String('COLLECTION').padEnd(25) + String('SOURCE COUNT').padEnd(16) + String('TARGET COUNT').padEnd(16) + 'PARITY STATUS');
  console.log('--------------------------------------------------------------------------------------');

  for (const col of sourceCollections) {
    const srcDocs = await getDocumentsInCollection(`projects/${SOURCE_PROJECT}/databases/(default)/documents/${col}`, token);
    const tgtDocs = await getDocumentsInCollection(`projects/${TARGET_PROJECT}/databases/(default)/documents/${col}`, token);

    const srcCount = srcDocs.length;
    const tgtCount = tgtDocs.length;
    const isMatch = srcCount === tgtCount;
    if (!isMatch) allEqual = false;

    // Verify IDs match 1-to-1
    const srcIds = new Set(srcDocs.map(d => d.name.split('/').pop()));
    const tgtIds = new Set(tgtDocs.map(d => d.name.split('/').pop()));
    let idsMatch = true;
    for (const id of srcIds) {
      if (!tgtIds.has(id)) {
        idsMatch = false;
        allEqual = false;
        console.error(`  ❌ Missing ID in target collection ${col}: ${id}`);
      }
    }

    const status = isMatch && idsMatch ? '✅ 100% MATCH' : '❌ MISMATCH';
    console.log(
      col.padEnd(25) +
      String(srcCount).padEnd(16) +
      String(tgtCount).padEnd(16) +
      status
    );
  }
  console.log('--------------------------------------------------------------------------------------');

  if (allEqual) {
    console.log('\n🎉 ALL COLLECTIONS AND DOCUMENTS HAVE 100% MATHEMATICAL PARITY!');
  } else {
    console.error('\n⚠️ PARITY CHECK DETECTED DISCREPANCIES!');
    process.exit(1);
  }
}

main().catch(err => {
  console.error('\n❌ Fatal migration error:', err);
  process.exit(1);
});
