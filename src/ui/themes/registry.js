import { STORE_B_DEFAULTS } from '@stores/store-b/defaults';

export const THEME_REGISTRY = {
  'zsw-luxury': {
    id: 'zsw-luxury',
    label: 'ZSW Luxury Editorial',
    defaults: null,
    loadStyles: () => Promise.resolve()
  },
  'store-b-minimal': {
    id: 'store-b-minimal',
    label: 'Store B Minimalist Atelier',
    defaults: STORE_B_DEFAULTS,
    loadStyles: () => import('./store-b-minimal/theme.css')
  }
};

export function resolveStoreTheme(themeId) {
  return THEME_REGISTRY[themeId] || THEME_REGISTRY['zsw-luxury'];
}
