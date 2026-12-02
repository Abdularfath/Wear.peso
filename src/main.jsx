import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { getActiveStoreManifest } from '@stores/index';
import { resolveStoreTheme } from '@ui/themes/registry';

const manifest = getActiveStoreManifest();
const activeTheme = resolveStoreTheme(manifest.themeId);
document.documentElement.setAttribute('data-store-id', manifest.storeId);
document.documentElement.setAttribute('data-store-theme', activeTheme.id);
activeTheme.loadStyles().catch(() => {});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
