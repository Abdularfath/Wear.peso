import { spawn, execSync } from 'child_process';
import path from 'path';
import fs from 'fs';

const ARTIFACT_DIR = 'C:\\Users\\Arfath\\.gemini\\antigravity\\brain\\a085b660-58a8-492a-9115-e980b6d7a975';
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

async function waitForServer(url, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 200 || res.status === 304) {
        return true;
      }
    } catch (e) {
      // wait
    }
    await new Promise(r => setTimeout(r, 800));
  }
  throw new Error(`Server at ${url} failed to respond within ${timeoutMs}ms`);
}

async function main() {
  console.log('Starting Vite preview server on port 4173...');
  const server = spawn(process.execPath, ['./node_modules/vite/bin/vite.js', 'preview', '--port', '4173', '--strictPort'], {
    stdio: 'pipe'
  });

  server.stdout.on('data', d => console.log('[Vite stdout]:', d.toString().trim()));
  server.stderr.on('data', d => console.error('[Vite stderr]:', d.toString().trim()));

  try {
    await waitForServer('http://localhost:4173');
    console.log('Preview server ready at http://localhost:4173');

    const masterShotPath = path.join(ARTIFACT_DIR, 'master_template_portal.png');
    const adminShotPath = path.join(ARTIFACT_DIR, 'admin_portal.png');
    const storefrontShotPath = path.join(ARTIFACT_DIR, 'storefront_home_page.png');

    console.log('Capturing Standalone Master Template Portal screenshot...');
    execSync(`"${EDGE_PATH}" --headless --disable-gpu --hide-scrollbars --window-size=1440,1200 --virtual-time-budget=7000 --screenshot="${masterShotPath}" "http://localhost:4173/master-template"`);
    console.log('Saved:', masterShotPath);

    console.log('Capturing Store Operations Admin Portal screenshot...');
    execSync(`"${EDGE_PATH}" --headless --disable-gpu --hide-scrollbars --window-size=1440,1050 --virtual-time-budget=7000 --screenshot="${adminShotPath}" "http://localhost:4173/admin?adminPreview=true"`);
    console.log('Saved:', adminShotPath);

    console.log('Capturing Storefront Home Page screenshot...');
    execSync(`"${EDGE_PATH}" --headless --disable-gpu --hide-scrollbars --window-size=1440,1050 --virtual-time-budget=7000 --screenshot="${storefrontShotPath}" "http://localhost:4173/"`);
    console.log('Saved:', storefrontShotPath);

    console.log('Screenshots captured successfully!');
  } finally {
    server.kill();
  }
}

main().catch(err => {
  console.error('Screenshot script error:', err);
  process.exit(1);
});
