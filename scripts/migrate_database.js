import fs from 'fs';
import path from 'path';
import os from 'os';

const SOURCE_PROJECT = 'al-sultan-webstore-57ede';
const TARGET_PROJECT = 'master-store-template';

async function getAccessToken() {
  const configPath = path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json');
  if (!fs.existsSync(configPath)) {
    throw new Error(`Firebase tools config not found at ${configPath}`);
  }
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  let { access_token, expires_at, refresh_token } = config.tokens || {};

  if (!access_token || Date.now() >= (expires_at - 60000)) {
    console.log('Refreshing Google OAuth access token...');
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
    access_token = refreshData.access_token;
    config.tokens.access_token = access_token;
    config.tokens.expires_at = Date.now() + (refreshData.expires_in * 1000);
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
  }

  return access_token;
}

// Deploy Firestore Rules to Target Project
async function deployRules(token) {
  console.log(`\n=== Deploying Firestore Security Rules to ${TARGET_PROJECT} ===`);
  const rulesContent = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
`;

  // 1. Create Ruleset
  const createRulesetRes = await fetch(`https://firebaserules.googleapis.com/v1/projects/${TARGET_PROJECT}/rulesets`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      source: {
        files: [
          {
            name: 'firestore.rules',
            content: rulesContent,
          },
        ],
      },
    }),
  });

  const rulesetData = await createRulesetRes.json();
  if (!rulesetData.name) {
    console.warn('Ruleset creation warning:', rulesetData);
  } else {
    console.log(`Created ruleset: ${rulesetData.name}`);
  }

  const rulesetName = rulesetData.name;

  // 2. Update/Create Release
  const releaseName = `projects/${TARGET_PROJECT}/releases/cloud.firestore`;
  const updateReleaseRes = await fetch(`https://firebaserules.googleapis.com/v1/${releaseName}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      release: {
        name: releaseName,
        rulesetName: rulesetName,
      },
    }),
  });

  let releaseData = await updateReleaseRes.json();
  if (updateReleaseRes.status === 404) {
    // Release doesn't exist yet, create it
    const createReleaseRes = await fetch(`https://firebaserules.googleapis.com/v1/projects/${TARGET_PROJECT}/releases`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: releaseName,
        rulesetName: rulesetName,
      }),
    });
    releaseData = await createReleaseRes.json();
  }

  console.log('Rules released successfully:', releaseData.name || releaseData);
}

// List collection IDs for a parent path
async function listCollectionIds(parentPath, token) {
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
    console.error(`Failed to list collection IDs for ${parentPath}:`, res.status, await res.text());
    return [];
  }
  const data = await res.json();
  return data.collectionIds || [];
}

// Fetch all documents in a collection (with pagination)
async function getDocumentsInCollection(collectionFullPath, token) {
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

// Recursively update references inside fields object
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

// Commit writes in batches of max 200 documents
async function commitBatch(writes, token) {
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
  const data = await res.json();
  return data;
}

async function migrateCollection(collectionRelPath, token, summary) {
  const sourceCollectionFull = `projects/${SOURCE_PROJECT}/databases/(default)/documents/${collectionRelPath}`;
  console.log(`\nFetching documents from: ${collectionRelPath}...`);

  const docs = await getDocumentsInCollection(sourceCollectionFull, token);
  console.log(`Found ${docs.length} documents in '${collectionRelPath}'.`);

  summary[collectionRelPath] = docs.length;

  // Prepare batch writes
  const BATCH_SIZE = 100;
  let currentBatch = [];

  for (const doc of docs) {
    const targetDocName = doc.name.replace(
      `projects/${SOURCE_PROJECT}/`,
      `projects/${TARGET_PROJECT}/`
    );

    const transformed = transformFields(doc.fields);

    currentBatch.push({
      update: {
        name: targetDocName,
        fields: transformed,
      },
    });

    if (currentBatch.length >= BATCH_SIZE) {
      await commitBatch(currentBatch, token);
      console.log(`  Committed batch of ${currentBatch.length} docs to ${collectionRelPath}`);
      currentBatch = [];
    }

    // Check for subcollections under this document
    const docRelativePath = doc.name.replace(`projects/${SOURCE_PROJECT}/databases/(default)/documents/`, '');
    const subColls = await listCollectionIds(
      `projects/${SOURCE_PROJECT}/databases/(default)/documents/${docRelativePath}`,
      token
    );

    for (const subCol of subColls) {
      const subColPath = `${docRelativePath}/${subCol}`;
      await migrateCollection(subColPath, token, summary);
    }
  }

  if (currentBatch.length > 0) {
    await commitBatch(currentBatch, token);
    console.log(`  Committed final batch of ${currentBatch.length} docs to ${collectionRelPath}`);
  }
}

async function main() {
  console.log('====================================================');
  console.log(`Starting Firestore Database Migration`);
  console.log(`Source Project: ${SOURCE_PROJECT}`);
  console.log(`Target Project: ${TARGET_PROJECT}`);
  console.log('====================================================');

  const token = await getAccessToken();

  // 1. Deploy Firestore Security Rules to Target
  await deployRules(token);

  // 2. Discover root collections in Source
  console.log(`\n=== Discovering Root Collections in ${SOURCE_PROJECT} ===`);
  const rootCollections = await listCollectionIds(
    `projects/${SOURCE_PROJECT}/databases/(default)/documents`,
    token
  );
  console.log('Root collections:', rootCollections);

  const summary = {};

  // 3. Migrate each collection recursively
  for (const coll of rootCollections) {
    await migrateCollection(coll, token, summary);
  }

  console.log('\n====================================================');
  console.log('Migration Completed Successfully!');
  console.log('Document Summary:');
  for (const [coll, count] of Object.entries(summary)) {
    console.log(` - ${coll}: ${count} document(s)`);
  }
  console.log('====================================================\n');
}

main().catch(err => {
  console.error('\n[FATAL ERROR during migration]:', err);
  process.exit(1);
});

