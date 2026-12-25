import React, { createContext, useContext, useState, useEffect } from 'react';
import { DEFAULT_STORE_CONFIG, THEME_PRESETS, UNIVERSAL_HERO_STYLES, UNIVERSAL_NAVBAR_STYLES, UNIVERSAL_CARD_STYLES, BUTTON_SHADOW_MAP, CARD_SHADOW_MAP, CARD_PADDING_MAP } from '../config/store.config';
import { getActiveStoreManifest } from '@stores/index';
import { resolveStoreTheme } from '@ui/themes/registry';
import { useBackend } from '../core/context/BackendContext';
import { isPlaceholderValue, isLegacyBrandAsset, syncDocumentMeta, CURRENT_PROJECT_LOGO_URL } from '../utils/documentMeta';
import toast from 'react-hot-toast';

const StoreConfigContext = createContext();

export const useStoreConfig = () => useContext(StoreConfigContext);

const LOCAL_STORAGE_KEY = 'master_store_config';
const SITE_CONTENT_CACHE_KEY = 'site_content_cache';

const readCachedSiteContent = () => {
  try {
    const cached = localStorage.getItem(SITE_CONTENT_CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
};

const mergeSiteIdentity = (baseIdentity = {}, siteContent = {}) => {
  const siteId = siteContent?.identity || {};
  const siteBranding = siteContent?.branding || {};
  const next = { ...baseIdentity };

  if (siteId.name && !isPlaceholderValue(siteId.name)) next.name = siteId.name;
  if (siteId.tagline && !isPlaceholderValue(siteId.tagline)) next.tagline = siteId.tagline;
  if (siteId.seoTitle && !isPlaceholderValue(siteId.seoTitle)) next.seoTitle = siteId.seoTitle;
  if (siteId.seoDescription && !isPlaceholderValue(siteId.seoDescription)) next.seoDescription = siteId.seoDescription;
  const resolvedLogo =
    (siteId.logoUrl && !isLegacyBrandAsset(siteId.logoUrl) ? siteId.logoUrl : '') ||
    (siteBranding.logoUrl && !isLegacyBrandAsset(siteBranding.logoUrl) ? siteBranding.logoUrl : '');
  if (resolvedLogo) next.logoUrl = resolvedLogo;
  else if (!next.logoUrl || isLegacyBrandAsset(next.logoUrl)) next.logoUrl = CURRENT_PROJECT_LOGO_URL;

  const resolvedFavicon =
    (siteId.faviconUrl && !isLegacyBrandAsset(siteId.faviconUrl) ? siteId.faviconUrl : '') ||
    (siteId.logoUrl && !isLegacyBrandAsset(siteId.logoUrl) ? siteId.logoUrl : '') ||
    (siteBranding.faviconUrl && !isLegacyBrandAsset(siteBranding.faviconUrl) ? siteBranding.faviconUrl : '') ||
    (siteBranding.logoUrl && !isLegacyBrandAsset(siteBranding.logoUrl) ? siteBranding.logoUrl : '');
  if (resolvedFavicon) next.faviconUrl = resolvedFavicon;
  else if (!next.faviconUrl || isLegacyBrandAsset(next.faviconUrl)) next.faviconUrl = CURRENT_PROJECT_LOGO_URL;

  return next;
};

// Curated Google Fonts mapping for dynamic font loading
const GOOGLE_FONTS_MAP = {
  'EB Garamond': 'family=EB+Garamond:ital,wght@0,400..800;1,400..800',
  'Playfair Display': 'family=Playfair+Display:ital,wght@0,400..900;1,400..900',
  'Cinzel': 'family=Cinzel:wght@400..900',
  'Inter': 'family=Inter:wght@300..900',
  'Plus Jakarta Sans': 'family=Plus+Jakarta+Sans:wght@300..800',
  'Montserrat': 'family=Montserrat:ital,wght@0,300..900;1,300..900',
  'Manrope': 'family=Manrope:wght@300..800',
  'Outfit': 'family=Outfit:wght@300..900',
  'Roboto': 'family=Roboto:ital,wght@0,300..700;1,300..700',
  'Open Sans': 'family=Open+Sans:ital,wght@0,300..800;1,300..800',
  'Amiri': 'family=Amiri:ital,wght@0,400;0,700;1,400;1,700'
};

const SHADOW_MAP = {
  none: 'none',
  flat: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  sm: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
  luxury: '0 12px 30px -10px rgba(0, 0, 0, 0.18)',
  glow: '0 0 20px rgba(212, 175, 55, 0.35)'
};

const BUTTON_PADDING_MAP = {
  compact: { x: '12px', y: '6px', fontSize: '11px' },
  standard: { x: '20px', y: '10px', fontSize: '12px' },
  spacious: { x: '28px', y: '14px', fontSize: '13px' }
};

const SECTION_RHYTHM_MAP = {
  compact: '40px',
  balanced: '64px',
  grand: '96px'
};

const getInitialStoreBase = () => {
  try {
    const manifest = getActiveStoreManifest();
    const themeSkin = resolveStoreTheme(manifest.themeId);
    if (!themeSkin?.defaults) return DEFAULT_STORE_CONFIG;
    return {
      ...DEFAULT_STORE_CONFIG,
      identity: { ...DEFAULT_STORE_CONFIG.identity, ...(themeSkin.defaults.identity || {}) },
      theme: {
        ...DEFAULT_STORE_CONFIG.theme,
        ...(themeSkin.defaults.theme || {}),
        colors: { ...DEFAULT_STORE_CONFIG.theme.colors, ...(themeSkin.defaults.theme?.colors || {}) },
        universalArchetype: {
          ...(DEFAULT_STORE_CONFIG.theme.universalArchetype || {}),
          ...(themeSkin.defaults.theme?.universalArchetype || {})
        }
      }
    };
  } catch {
    return DEFAULT_STORE_CONFIG;
  }
};

export const StoreConfigProvider = ({ children }) => {
  const baseStoreConfig = getInitialStoreBase();
  const { cms } = useBackend();
  const [siteContent, setSiteContent] = useState(() => readCachedSiteContent() || {});
  const [storeConfig, setStoreConfig] = useState(() => {
    const cachedSite = readCachedSiteContent();
    try {
      const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        return {
          ...baseStoreConfig,
          ...parsed,
          identity: mergeSiteIdentity(
            { ...baseStoreConfig.identity, ...(parsed.identity || {}) },
            cachedSite
          ),
          theme: {
            ...baseStoreConfig.theme,
            ...(parsed.theme || {}),
            universalArchetype: { ...(baseStoreConfig.theme.universalArchetype || {}), ...(parsed.theme?.universalArchetype || {}) },
            colors: { ...baseStoreConfig.theme.colors, ...(parsed.theme?.colors || {}) },
            typography: { ...baseStoreConfig.theme.typography, ...(parsed.theme?.typography || {}) },
            buttons: { ...baseStoreConfig.theme.buttons, ...(parsed.theme?.buttons || {}) },
            cards: { ...baseStoreConfig.theme.cards, ...(parsed.theme?.cards || {}) },
            layout: { ...baseStoreConfig.theme.layout, ...(parsed.theme?.layout || {}) }
          },
          features: { ...baseStoreConfig.features, ...(parsed.features || {}) },
          shipping: { ...baseStoreConfig.shipping, ...(parsed.shipping || {}) },
          cloudinary: { ...baseStoreConfig.cloudinary, ...(parsed.cloudinary || {}) },
          notifications: { ...baseStoreConfig.notifications, ...(parsed.notifications || {}) }
        };
      }
    } catch (e) {
      console.warn('Could not read cached store config', e);
    }
    return {
      ...baseStoreConfig,
      identity: mergeSiteIdentity(baseStoreConfig.identity, cachedSite)
    };
  });

  const [loading, setLoading] = useState(true);

  // Sync with Firestore storefront_settings document and live settings/site_content
  useEffect(() => {
    let activeSiteContent = readCachedSiteContent() || {};

    const fetchRemoteConfig = async () => {
      try {
        const remoteData = await cms.getMasterStoreConfig();
        if (remoteData) {
          if (remoteData.masterStoreConfig) {
            setStoreConfig(prev => {
              const rConfig = remoteData.masterStoreConfig;
              const merged = {
                ...prev,
                ...rConfig,
                identity: mergeSiteIdentity(
                  { ...prev.identity, ...(rConfig.identity || {}) },
                  activeSiteContent
                ),
                theme: {
                  ...prev.theme,
                  ...(rConfig.theme || {}),
                  universalArchetype: { ...(prev.theme?.universalArchetype || {}), ...(rConfig.theme?.universalArchetype || {}) },
                  colors: { ...(prev.theme?.colors || {}), ...(rConfig.theme?.colors || {}) },
                  typography: { ...(prev.theme?.typography || {}), ...(rConfig.theme?.typography || {}) },
                  buttons: { ...(prev.theme?.buttons || {}), ...(rConfig.theme?.buttons || {}) },
                  cards: { ...(prev.theme?.cards || {}), ...(rConfig.theme?.cards || {}) },
                  layout: { ...(prev.theme?.layout || {}), ...(rConfig.theme?.layout || {}) }
                },
                features: { ...prev.features, ...(rConfig.features || {}) },
                shipping: { ...prev.shipping, ...(rConfig.shipping || {}) },
                cloudinary: { ...prev.cloudinary, ...(rConfig.cloudinary || {}) },
                notifications: { ...(prev.notifications || DEFAULT_STORE_CONFIG.notifications), ...(rConfig.notifications || {}) }
              };
              localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
              return merged;
            });
          }
        }
      } catch (err) {
        console.warn('Could not fetch remote store config from Firestore:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRemoteConfig();

    let unsubscribeSite = () => { };
    try {
      unsubscribeSite = cms.subscribeSiteContent(
        (liveData) => {
          if (!liveData) return;
          const liveSite = liveData || {};
          activeSiteContent = liveSite;
          setSiteContent(liveSite);
          try {
            localStorage.setItem(SITE_CONTENT_CACHE_KEY, JSON.stringify(liveSite));
          } catch {
            // ignore storage quota errors
          }
          setStoreConfig(prev => ({
            ...prev,
            identity: mergeSiteIdentity(prev.identity, liveSite)
          }));
        },
        (err) => {
          console.warn('Could not subscribe to site_content for branding sync:', err?.message);
        }
      );
    } catch (err) {
      console.warn('Site content subscription setup failed:', err?.message);
    }

    return () => unsubscribeSite();
  }, [cms]);

  // Apply Theme CSS variables & Document Meta whenever theme changes
  useEffect(() => {
    const root = document.documentElement;
    const { colors, typography, buttons, cards, layout, universalArchetype } = storeConfig.theme || {};

    if (colors) {
      root.style.setProperty('--theme-primary', colors.primary);
      root.style.setProperty('--theme-primary-hover', colors.primaryHover || colors.primary);
      root.style.setProperty('--theme-secondary', colors.secondary || colors.primary);
      root.style.setProperty('--theme-accent', colors.accent);
      root.style.setProperty('--theme-accent-light', colors.accentLight || colors.accent);
      root.style.setProperty('--theme-accent-gold', colors.accentGold || colors.accent);
      root.style.setProperty('--theme-background', colors.background);
      root.style.setProperty('--theme-surface', colors.surface);
      root.style.setProperty('--theme-surface-alt', colors.surfaceAlt || colors.surface);
      root.style.setProperty('--theme-card-bg', colors.cardBg || '#FFFFFF');
      root.style.setProperty('--theme-header-bg', colors.headerBg || colors.primary);
      root.style.setProperty('--theme-header-ticker-bg', colors.headerTickerBg || colors.primaryHover);
      root.style.setProperty('--theme-header-text', colors.headerText || '#FFFFFF');
      root.style.setProperty('--theme-header-text-muted', colors.headerTextMuted || colors.accentLight);
      root.style.setProperty('--theme-footer-bg', colors.footerBg || '#111111');
      root.style.setProperty('--theme-text-primary', colors.textPrimary);
      root.style.setProperty('--theme-text-muted', colors.textMuted);
      root.style.setProperty('--theme-border', colors.border);
    }

    if (typography) {
      root.style.setProperty('--theme-font-headline', `'${typography.fontHeadline}', serif`);
      root.style.setProperty('--theme-font-body', `'${typography.fontBody}', sans-serif`);

      // Load Google Fonts dynamically if needed
      [typography.fontHeadline, typography.fontBody].forEach(font => {
        if (font && GOOGLE_FONTS_MAP[font]) {
          const fontId = `gfont-${font.replace(/\s+/g, '-').toLowerCase()}`;
          if (!document.getElementById(fontId)) {
            const link = document.createElement('link');
            link.id = fontId;
            link.rel = 'stylesheet';
            link.href = `https://fonts.googleapis.com/css2?${GOOGLE_FONTS_MAP[font]}&display=swap`;
            document.head.appendChild(link);
          }
        }
      });
    }

    if (buttons) {
      root.style.setProperty('--theme-radius-btn', buttons.borderRadius || '14px');
      root.style.setProperty('--theme-btn-border-width', buttons.borderWidth || '1px');
      root.style.setProperty('--theme-btn-border-style', buttons.borderStyle || 'solid');
      root.style.setProperty('--theme-btn-border-color', buttons.borderColor || colors?.accent || 'transparent');
      root.style.setProperty('--theme-btn-transform', buttons.textTransform || 'uppercase');

      const padding = BUTTON_PADDING_MAP[buttons.spacing] || BUTTON_PADDING_MAP.standard;
      root.style.setProperty('--theme-btn-padding-x', padding.x);
      root.style.setProperty('--theme-btn-padding-y', padding.y);
      root.style.setProperty('--theme-btn-font-size', padding.fontSize);
      root.style.setProperty('--theme-btn-shadow', BUTTON_SHADOW_MAP[buttons.shadow] || 'none');
    }

    if (cards) {
      root.style.setProperty('--theme-radius-card', cards.borderRadius || '16px');
      root.style.setProperty('--theme-card-border-width', cards.borderWidth || '1px');
      root.style.setProperty('--theme-card-border-style', cards.borderStyle || 'solid');
      root.style.setProperty('--theme-card-border-color', cards.borderColor || colors?.border || 'rgba(0,0,0,0.1)');
      root.style.setProperty('--theme-card-shadow', CARD_SHADOW_MAP[cards.shadow] || CARD_SHADOW_MAP.sm);
      root.style.setProperty('--theme-card-padding', CARD_PADDING_MAP[cards.padding] || CARD_PADDING_MAP.comfortable);
    }

    if (layout) {
      root.style.setProperty('--theme-section-rhythm', SECTION_RHYTHM_MAP[layout.sectionRhythm] || '64px');
    }

    if (universalArchetype) {
      root.style.setProperty('--theme-hero-style', universalArchetype.heroStyle || 'luxury_editorial');
      root.style.setProperty('--theme-navbar-style', universalArchetype.navbarStyle || 'classic_luxury');
      root.style.setProperty('--theme-card-style', universalArchetype.cardStyle || 'luxury_framed');
    }

    // Update document title, SEO meta tags, and favicon dynamically from live site_content & storeConfig
    syncDocumentMeta(siteContent, storeConfig.identity);
  }, [storeConfig, siteContent]);

  // Save changes
  const updateStoreConfig = async (newPartialConfig) => {
    try {
      const updated = {
        ...storeConfig,
        ...newPartialConfig,
        identity: { ...storeConfig.identity, ...(newPartialConfig.identity || {}) },
        theme: {
          ...storeConfig.theme,
          ...(newPartialConfig.theme || {}),
          universalArchetype: { ...(storeConfig.theme?.universalArchetype || {}), ...(newPartialConfig.theme?.universalArchetype || {}) },
          colors: { ...storeConfig.theme.colors, ...(newPartialConfig.theme?.colors || {}) },
          typography: { ...storeConfig.theme.typography, ...(newPartialConfig.theme?.typography || {}) },
          buttons: { ...storeConfig.theme.buttons, ...(newPartialConfig.theme?.buttons || {}) },
          cards: { ...storeConfig.theme.cards, ...(newPartialConfig.theme?.cards || {}) },
          layout: { ...storeConfig.theme.layout, ...(newPartialConfig.theme?.layout || {}) }
        },
        features: { ...storeConfig.features, ...(newPartialConfig.features || {}) },
        shipping: { ...storeConfig.shipping, ...(newPartialConfig.shipping || {}) },
        cloudinary: { ...storeConfig.cloudinary, ...(newPartialConfig.cloudinary || {}) }
      };

      setStoreConfig(updated);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));

      // Persist to Firestore storefront_settings/default
      try {
        await cms.saveMasterStoreConfig(updated);
      } catch (err) {
        console.warn('Could not persist store config to Firestore (operating locally):', err);
      }

      toast.success('Store configuration saved successfully!');
      return updated;
    } catch (error) {
      toast.error('Failed to update store configuration: ' + error.message);
      throw error;
    }
  };

  // 1-Click Universal Theme Preset Application
  const applyThemePreset = async (presetId) => {
    const preset = THEME_PRESETS[presetId];
    if (!preset) {
      toast.error(`Unknown theme preset: ${presetId}`);
      return;
    }
    return updateStoreConfig({
      theme: {
        activePreset: presetId,
        ...preset
      }
    });
  };

  // Export current configuration as clean JSON file
  const exportConfigJson = () => {
    const jsonStr = JSON.stringify(storeConfig, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(storeConfig.identity?.name || 'store').toLowerCase().replace(/\s+/g, '-')}-config.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Store configuration exported!');
  };

  // Import configuration from JSON string
  const importConfigJson = async (jsonString) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed.identity && !parsed.theme) {
        throw new Error('Invalid store configuration JSON format.');
      }
      await updateStoreConfig(parsed);
      toast.success('Store configuration imported successfully!');
    } catch (e) {
      toast.error('Failed to import configuration: ' + e.message);
    }
  };

  return (
    <StoreConfigContext.Provider
      value={{
        storeConfig,
        loading,
        updateStoreConfig,
        applyThemePreset,
        exportConfigJson,
        importConfigJson,
        THEME_PRESETS,
        UNIVERSAL_HERO_STYLES,
        UNIVERSAL_NAVBAR_STYLES,
        UNIVERSAL_CARD_STYLES
      }}
    >
      {children}
    </StoreConfigContext.Provider>
  );
};
