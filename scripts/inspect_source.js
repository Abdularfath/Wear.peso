import fs from 'fs';
import path from 'path';
import os from 'os';

async function getAccessToken() {
  const configPath = path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json');
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  let { access_token, expires_at, refresh_token } = config.tokens || {};

  if (!access_token || Date.now() >= (expires_at - 60000)) {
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

async function listCollections(projectId, token) {
  const res = await fetch(`https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:listCollectionIds`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ pageSize: 100 })
  });
  return await res.json();
}

async function getRules(projectId, token) {
  const res = await fetch(`https://firebaserules.googleapis.com/v1/projects/${projectId}/releases`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return await res.json();
}

async function main() {
  const token = await getAccessToken();
  console.log('Fetching collections for al-sultan-webstore-57ede...');
  const collections = await listCollections('al-sultan-webstore-57ede', token);
  console.log('Source Collections:', collections);

  console.log('Fetching security rules for al-sultan-webstore-57ede...');
  const rules = await getRules('al-sultan-webstore-57ede', token);
  console.log('Source Rules Releases:', JSON.stringify(rules, null, 2));

  if (rules.releases && rules.releases.length > 0) {
    const rulesetName = rules.releases[0].rulesetName;
    const rulesetRes = await fetch(`https://firebaserules.googleapis.com/v1/${rulesetName}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const rulesetData = await rulesetRes.json();
    console.log('Active Ruleset source:');
    if (rulesetData.source && rulesetData.source.files) {
      console.log(rulesetData.source.files[0].content);
      // Save it locally to firestore.rules
      fs.writeFileSync('firestore.rules', rulesetData.source.files[0].content, 'utf8');
      console.log('Saved to firestore.rules');
    }
  }
}

main().catch(console.error);

