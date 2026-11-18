import fs from 'fs';
import path from 'path';
import os from 'os';

async function getAccessToken() {
  const configPath = path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json');
  if (!fs.existsSync(configPath)) {
    throw new Error(`Firebase tools config not found at ${configPath}`);
  }
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  let { access_token, expires_at, refresh_token } = config.tokens || {};

  // If token is expired or expiring in next 60s, refresh it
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
    if (refreshData.error) {
      throw new Error(`Failed to refresh token: ${refreshData.error_description || refreshData.error}`);
    }
    access_token = refreshData.access_token;
    config.tokens.access_token = access_token;
    config.tokens.expires_at = Date.now() + (refreshData.expires_in * 1000);
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
    console.log('Token refreshed successfully.');
  }

  return access_token;
}

async function checkSourceLocation(token) {
  const targetProject = process.env.VITE_FIREBASE_PROJECT_ID || 'zsw-watches-dev1-1';
  try {
    const res = await fetch(`https://firestore.googleapis.com/v1/projects/${targetProject}/databases/(default)`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      const data = await res.json();
      console.log('Source database details:', JSON.stringify(data, null, 2));
      return data.locationId;
    } else {
      console.log('Could not get source location:', res.status, await res.text());
    }
  } catch (err) {
    console.warn('checkSourceLocation error:', err.message);
  }
  return 'asia-south1';
}

async function enableService(serviceName, projectId, token) {
  console.log(`Enabling ${serviceName} on ${projectId}...`);
  const res = await fetch(`https://serviceusage.googleapis.com/v1/projects/${projectId}/services/${serviceName}:enable`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });

  const data = await res.json();
  console.log(`Enable ${serviceName} response:`, data);
  return data;
}

async function pollOperation(opName, token) {
  console.log(`Waiting for operation ${opName}...`);
  while (true) {
    const res = await fetch(`https://serviceusage.googleapis.com/v1/${opName}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.done) {
      console.log('Operation finished:', data);
      return data;
    }
    await new Promise(r => setTimeout(r, 3000));
  }
}

async function main() {
  const projectId = 'master-store-template';
  const token = await getAccessToken();

  // 1. Check source database location
  const sourceLocation = await checkSourceLocation(token);
  console.log(`Detected source location: ${sourceLocation}`);

  // 2. Enable Firestore API
  const op = await enableService('firestore.googleapis.com', projectId, token);
  if (op.name && !op.done) {
    await pollOperation(op.name, token);
  }

  // 3. Enable Firebase Rules API
  const opRules = await enableService('firebaserules.googleapis.com', projectId, token);
  if (opRules.name && !opRules.done) {
    await pollOperation(opRules.name, token);
  }

  console.log('Firestore and Firebase Rules APIs are enabled!');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});

