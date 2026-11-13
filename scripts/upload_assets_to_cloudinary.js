/**
 * BATCH ASSET UPLOADER TO CLOUDINARY
 * Uploads all 26 authentic storefront images from public/1916_files and public/
 * to Cloudinary (cloud: dwbrabkha, preset: alsultan_preset).
 * Generates src/data/cloudinaryAssets.js containing CDN URLs with automatic f_auto,q_auto optimizations.
 */

import fs from 'fs';
import path from 'path';

const CLOUD_NAME = 'dwbrabkha';
const UPLOAD_PRESET = 'alsultan_preset';

const ASSETS_TO_UPLOAD = [
  '202506_Walnut_5_3d4ebfef5a.png',
  '20251112_051250_296_PM_W2SA0034.png',
  '20251119_044306_000_PM_WSSA0096.png',
  '20251120_010044_957_PM_W3PN0015.png',
  '20251120_112404_983_AM_WSPN0013.png',
  '20251121_095058_357_AM_WGTA0342.png',
  '20251208_051153_834_PM_WSTA0117.png',
  '20260213_010858_457_PM_WGBA0080.png',
  '20260416_120028_552_PM_W2RD0009.png',
  '202605_Desktop_Homepage_Hero_Cartier_v5_b7557f4ffd.png',
  '20260616_105910_755_AM_WGRD0012_-01.png',
  '202606_Desktop_Homepage_Hero_RCP_Ov2_b3fe1c84b9.png',
  '202610_Desktop_Rolex_Homepage_Hero_WOM_3abd39542d.png',
  'Brand_Feature_Blocks_1546_x_1546_d17a568fb0.png',
  'Calatrava-Blog-Header-Image.jpg',
  'Category_Tiles_Handbags_61fe17cf4c.jpg',
  'Category_Tiles_Jewelry_d8297b961c.jpg',
  'Category_Tiles_New_Watches_1fa8a377b9.jpg',
  'Category_Tiles_Pre_Owned_Watches_c37227bf50.jpg',
  'CRWJBB0069_2.jpg',
  'Featured_Collection_Images_Gold_9131d48492.jpg',
  'Featured_Collection_Images_Handbags_84cac033dc.jpg',
  'Featured_Collection_Images_Roberto_Coin_e7682c9f7f.jpg',
  'hero_B02_B09_Breitling-scaled.jpg',
  'PatekPhilippe_authorized_retailer_Large_500pxl.webp',
  'TOCC_FESTIVE_banner_5000x2500px_01_5000x2500_1_0fbb7abfd6.jpg'
];

async function uploadFile(fileName) {
  const filePath = path.join('public', '1916_files', fileName);
  if (!fs.existsSync(filePath)) {
    console.warn(`File not found: ${filePath}`);
    return null;
  }

  const fileBuffer = fs.readFileSync(filePath);
  const ext = path.extname(fileName).toLowerCase();
  let mimeType = 'image/jpeg';
  if (ext === '.png') mimeType = 'image/png';
  else if (ext === '.webp') mimeType = 'image/webp';
  else if (ext === '.svg') mimeType = 'image/svg+xml';

  const blob = new Blob([fileBuffer], { type: mimeType });
  const fd = new FormData();
  fd.append('file', blob, fileName);
  fd.append('upload_preset', UPLOAD_PRESET);
  fd.append('folder', 'zsw_watches/1916');

  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
  const res = await fetch(endpoint, {
    method: 'POST',
    body: fd
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to upload ${fileName} (${res.status}): ${errText}`);
  }

  const json = await res.json();
  // Insert f_auto,q_auto transformation into Cloudinary secure_url for optimal CDN delivery
  const optimizedUrl = json.secure_url.replace('/upload/', '/upload/f_auto,q_auto/');
  return optimizedUrl;
}

async function main() {
  console.log('===============================================================');
  console.log('      UPLOADING AUTHENTIC STOREFRONT ASSETS TO CLOUDINARY      ');
  console.log(`      Cloud Name: ${CLOUD_NAME} | Preset: ${UPLOAD_PRESET}      `);
  console.log('===============================================================\n');

  const urlMap = {};

  for (let i = 0; i < ASSETS_TO_UPLOAD.length; i++) {
    const fileName = ASSETS_TO_UPLOAD[i];
    process.stdout.write(`[${i + 1}/${ASSETS_TO_UPLOAD.length}] Uploading ${fileName}... `);
    try {
      const url = await uploadFile(fileName);
      urlMap[fileName] = url;
      console.log(`✓ OK`);
    } catch (err) {
      console.error(`✗ FAILED:`, err.message);
    }
  }

  // Write mapping to src/data/cloudinaryAssets.js
  const fileContent = `/**
 * THE 1916 COMPANY — CLOUDINARY CDN ASSET REGISTRY
 * High-performance CDN assets with automatic WebP/AVIF format and responsive compression.
 * Generated automatically by scripts/upload_assets_to_cloudinary.js
 */

export const CLOUDINARY_1916_ASSETS = ${JSON.stringify(urlMap, null, 2)};

export const get1916Asset = (fileName, fallbackLocal = '') => {
  return CLOUDINARY_1916_ASSETS[fileName] || fallbackLocal || \`/1916_files/\${fileName}\`;
};
`;

  fs.writeFileSync('src/data/cloudinaryAssets.js', fileContent, 'utf-8');
  console.log('\n✓ Generated src/data/cloudinaryAssets.js with', Object.keys(urlMap).length, 'Cloudinary URLs!');
  console.log('===============================================================\n');
  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});

