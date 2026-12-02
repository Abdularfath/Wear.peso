import zswManifest from './zsw-watches/store.manifest.json';
import storeBManifest from './store-b/store.manifest.json';

const MANIFESTS = {
  'zsw-watches': zswManifest,
  'store-b': storeBManifest
};

export function getActiveStoreManifest() {
  const storeId = (import.meta.env?.VITE_STORE_ID || '').trim();
  if (!storeId || !MANIFESTS[storeId]) {
    throw new Error(
      `[Store Manifest] Unknown or missing VITE_STORE_ID='${storeId}'. Valid stores: ${Object.keys(MANIFESTS).join(', ')}`
    );
  }
  return MANIFESTS[storeId];
}
