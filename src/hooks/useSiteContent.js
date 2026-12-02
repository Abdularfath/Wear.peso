import { useState, useEffect, useCallback } from 'react';
import { useBackend } from '../core/context/BackendContext';
import { DEFAULT_SITE_CONTENT } from '../data/storeDefaults';
import { getActiveStoreManifest } from '@stores/index';
import { resolveStoreTheme } from '@ui/themes/registry';
import { syncDocumentMeta } from '../utils/documentMeta';
import toast from 'react-hot-toast';

const STORAGE_KEY = 'site_content_cache';

/**
 * Deep merge utility to ensure fallback to DEFAULT_SITE_CONTENT for any missing nested keys
 */
const deepMerge = (target, source) => {
  if (!source) return target;
  const output = { ...target };
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      output[key] = deepMerge(target[key] || {}, source[key]);
    } else if (source[key] !== undefined) {
      output[key] = source[key];
    }
  }
  return output;
};

const getBaseSiteContent = () => {
  try {
    const manifest = getActiveStoreManifest();
    const theme = resolveStoreTheme(manifest.themeId);
    return theme?.defaults ? deepMerge(DEFAULT_SITE_CONTENT, theme.defaults) : DEFAULT_SITE_CONTENT;
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
};

/**
 * Hook to manage live reactive site content and white-label branding
 */
export const useSiteContent = () => {
  const baseDefaults = getBaseSiteContent();
  const { cms } = useBackend();
  const [content, setContent] = useState(() => {
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        return deepMerge(baseDefaults, JSON.parse(cached));
      }
    } catch (e) {
      console.warn('Failed to parse site content cache:', e);
    }
    return baseDefaults;
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let unsubscribe = () => { };

    try {
      unsubscribe = cms.subscribeSiteContent(
        (liveData) => {
          if (liveData) {
            const merged = deepMerge(baseDefaults, liveData);
            setContent(merged);
            setIsLive(true);
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
            } catch (e) {
              console.error('Storage cache failed:', e);
            }
          } else {
            cms.saveSiteContent(baseDefaults, true).catch(err => {
              console.warn('Initial default seeding failed:', err.message);
            });
            setContent(baseDefaults);
          }
          setLoading(false);
        },
        (err) => {
          console.warn('Firestore snapshot error for site_content, using cached fallback:', err.message);
          setError(err.message);
          setLoading(false);
        }
      );
    } catch (err) {
      console.error('Snapshot initialization error:', err);
      setLoading(false);
    }

    return () => unsubscribe();
  }, [cms]);

  /**
   * Save content updates to Firestore and local storage
   */
  const updateSiteContent = useCallback(async (partialUpdates) => {
    setSaving(true);
    try {
      const merged = deepMerge(content, partialUpdates);
      await cms.saveSiteContent(merged, true);
      setContent(merged);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      syncDocumentMeta(merged);
      toast.success('Site content & brand changes published live!');
      return true;
    } catch (err) {
      console.error('Failed to update site content:', err);
      toast.error('Failed to save changes: ' + (err.message || 'Unknown error'));
      return false;
    } finally {
      setSaving(false);
    }
  }, [content, cms]);

  /**
   * Reset all site content back to The 1916 Company defaults
   */
  const resetToDefaults = useCallback(async () => {
    setSaving(true);
    try {
      await cms.saveSiteContent(DEFAULT_SITE_CONTENT, false);
      setContent(DEFAULT_SITE_CONTENT);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SITE_CONTENT));
      syncDocumentMeta(DEFAULT_SITE_CONTENT);
      toast.success('Successfully reset to The 1916 Company defaults');
      return true;
    } catch (err) {
      console.error('Failed to reset site content:', err);
      toast.error('Reset failed: ' + err.message);
      return false;
    } finally {
      setSaving(false);
    }
  }, [cms]);

  /**
   * Export current configuration to a downloadable JSON file
   */
  const exportConfigJson = useCallback(() => {
    try {
      const jsonStr = JSON.stringify(content, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const filename = `${content.identity?.name?.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'site'}_content_config.json`;
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(`Exported ${filename}`);
    } catch (err) {
      toast.error('Export failed: ' + err.message);
    }
  }, [content]);

  /**
   * Import configuration from a JSON object and publish
   */
  const importConfigJson = useCallback(async (jsonConfig) => {
    if (!jsonConfig || typeof jsonConfig !== 'object') {
      toast.error('Invalid configuration format.');
      return false;
    }
    setSaving(true);
    try {
      const merged = deepMerge(DEFAULT_SITE_CONTENT, jsonConfig);
      await cms.saveSiteContent(merged, false);
      setContent(merged);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      syncDocumentMeta(merged);
      toast.success('Client configuration imported and published successfully!');
      return true;
    } catch (err) {
      console.error('Failed to import config:', err);
      toast.error('Import failed: ' + err.message);
      return false;
    } finally {
      setSaving(false);
    }
  }, []);

  return {
    content,
    loading,
    saving,
    isLive,
    error,
    updateSiteContent,
    resetToDefaults,
    exportConfigJson,
    importConfigJson
  };
};

