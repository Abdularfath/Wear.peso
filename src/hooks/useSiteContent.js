import { useState, useEffect, useCallback } from 'react';
import { useBackend } from '../core/context/BackendContext';
import { syncDocumentMeta } from '../utils/documentMeta';
import toast from 'react-hot-toast';

const STORAGE_KEY = 'wearpeso_site_content_cache_v1';
const SYNC_EVENT = 'wearpeso:site_content_updated';

export const WEARPESO_DEFAULT_SITE_CONTENT = {
  identity: {
    name: 'Wear.peso',
    seoTitle: 'Wear.peso — Elevated Essentials',
    tagline: 'Elevated Essentials',
    metaDescription: 'Minimalist streetwear & elevated essentials clothing store.',
    baseCurrency: 'INR',
    logoUrl: 'https://default.club/cdn/shop/files/Default_Logo_Black_Transparent_fa62a455-cc69-4112-ac57-5bca589a4f3a.png?v=1786011587&width=160',
    faviconUrl: ''
  },
  heroSlides: [
    {
      id: 'elevated-essentials',
      headline: 'Elevated Essentials',
      subtitle: 'Minimalist streetwear silhouettes crafted for everyday rotation.',
      ctaText: 'SHOP NOW',
      link: '/collections',
      image: 'https://default.club/cdn/shop/files/975398977124Blue_1.png?v=1785571491&width=1200'
    },
    {
      id: 'default-edit',
      headline: 'The Default Edit',
      subtitle: 'Heavyweight 240 GSM tees, washed denim, and utility cargos.',
      ctaText: 'SHOP NOW',
      link: '/collections?category=T-Shirts',
      image: 'https://default.club/cdn/shop/files/991526853257Beige_1.jpg?v=1786104339&width=1200'
    },
    {
      id: 'knitwear-drop',
      headline: 'Transitional Knitwear',
      subtitle: 'Open-weave mesh hoodies and cable-knit layers.',
      ctaText: 'SHOP NOW',
      link: '/collections?category=Sweaters',
      image: 'https://default.club/cdn/shop/files/984851870966Beige_1.jpg?v=1785498254&width=1200'
    },
    {
      id: 'outerwear-archive',
      headline: 'Outerwear Archive',
      subtitle: 'Cropped bombers and moto silhouettes built to last.',
      ctaText: 'SHOP NOW',
      link: '/collections?category=Jackets',
      image: 'https://default.club/cdn/shop/files/986700996063Black_1.png?v=1786104086&width=1200'
    }
  ],
  heroSettings: {
    enabled: true,
    autoSlide: true,
    intervalSec: 4.5
  },
  sections: {
    sectionOrder: ['collections', 'defaultEdit', 'shopLooks', 'productOfDay'],
    // Flat legacy keys preserved for backward compatibility
    collectionsTitle: 'COLLECTIONS',
    editEyebrow: 'HOT RIGHT NOW',
    editTitle: 'The Default Edit',
    looksTitle: 'Shop Our looks',
    potdTitle: 'Product of the day',
    // Full structured per-section controls
    collections: {
      enabled: true,
      title: 'COLLECTIONS',
      ctaText: 'VIEW ALL',
      ctaLink: '/collections',
      maxItems: 6
    },
    defaultEdit: {
      enabled: true,
      eyebrow: 'HOT RIGHT NOW',
      title: 'The Default Edit',
      ctaText: 'VIEW ALL',
      ctaLink: '/collections',
      source: 'featured', // 'featured' | 'category' | 'manual'
      categoryFilter: '',
      productIds: [],
      maxItems: 8
    },
    shopLooks: {
      enabled: true,
      eyebrow: 'FEATURED LOOK',
      title: 'Shop Our looks',
      ctaText: 'VIEW PRODUCT',
      productIds: []
    },
    productOfDay: {
      enabled: true,
      eyebrow: 'FEATURED DROP',
      title: 'Product of the day',
      productId: 'cable-knit-beige-button-sweater',
      ctaText: 'ADD TO CART',
      detailsLinkText: 'View full product details'
    }
  },
  policies: {
    qualityGuarantee: '100% Combed Heavyweight Cotton & Quality-Checked Stitching.',
    fitGuideNote: 'All silhouettes follow an oversized/relaxed streetwear block. Size down for a closer fit.',
    returnPolicy: '14-day hassle-free size exchange and returns on unworn items with tags attached.',
    shippingPolicy: 'Dispatched within 24–48 hours with tracked express delivery.'
  },
  newsletter: {
    searchPlaceholder: 'Search t-shirts, hoodies, cargos, jackets...',
    title: 'Signup for our newsletter',
    subtitle: 'Subscribe to receive updates, access to exclusive drops, and more.'
  },
  contact: {
    email: 'support@wearpeso.com',
    phone: '',
    instagramUrl: 'https://www.instagram.com/default.club/?hl=en',
    address: 'Online Flagship Store'
  },
  footer: {
    copyright: '© 2026 - Wear.peso',
    tagline: 'Elevated Essentials'
  }
};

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

export const useSiteContent = () => {
  const { cms } = useBackend();
  const [content, setContent] = useState(() => {
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        return deepMerge(WEARPESO_DEFAULT_SITE_CONTENT, JSON.parse(cached));
      }
    } catch {
      // ignore
    }
    return WEARPESO_DEFAULT_SITE_CONTENT;
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleSync = (e) => {
      if (e?.detail) {
        setContent(e.detail);
        syncDocumentMeta(e.detail);
      }
    };
    window.addEventListener(SYNC_EVENT, handleSync);
    return () => window.removeEventListener(SYNC_EVENT, handleSync);
  }, []);

  useEffect(() => {
    let unsubscribe = () => {};
    try {
      unsubscribe = cms.subscribeSiteContent(
        (liveData) => {
          if (liveData) {
            const merged = deepMerge(WEARPESO_DEFAULT_SITE_CONTENT, liveData);
            setContent(merged);
            setIsLive(true);
            syncDocumentMeta(merged);
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
            } catch {
              // ignore
            }
          } else {
            cms.saveSiteContent(WEARPESO_DEFAULT_SITE_CONTENT, true).catch(() => {});
            setContent(WEARPESO_DEFAULT_SITE_CONTENT);
            syncDocumentMeta(WEARPESO_DEFAULT_SITE_CONTENT);
          }
          setLoading(false);
        },
        (err) => {
          setError(err.message);
          setLoading(false);
        }
      );
    } catch {
      setLoading(false);
    }
    return () => unsubscribe();
  }, [cms]);

  const updateSiteContent = useCallback(async (partialUpdates) => {
    setSaving(true);
    try {
      const merged = deepMerge(content, partialUpdates);
      await cms.saveSiteContent(merged, true);
      setContent(merged);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      syncDocumentMeta(merged);
      window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: merged }));
      return true;
    } catch (err) {
      toast.error('Failed to save changes: ' + (err.message || 'Unknown error'));
      return false;
    } finally {
      setSaving(false);
    }
  }, [content, cms]);

  const resetToDefaults = useCallback(async () => {
    setSaving(true);
    try {
      await cms.saveSiteContent(WEARPESO_DEFAULT_SITE_CONTENT, true);
      setContent(WEARPESO_DEFAULT_SITE_CONTENT);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(WEARPESO_DEFAULT_SITE_CONTENT));
      syncDocumentMeta(WEARPESO_DEFAULT_SITE_CONTENT);
      window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: WEARPESO_DEFAULT_SITE_CONTENT }));
      return true;
    } catch (err) {
      toast.error('Failed to reset site content: ' + (err.message || 'Unknown error'));
      return false;
    } finally {
      setSaving(false);
    }
  }, [cms]);

  return {
    content,
    loading,
    saving,
    isLive,
    error,
    updateSiteContent,
    resetToDefaults
  };
};
