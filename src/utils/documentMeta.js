export const CURRENT_PROJECT_LOGO_URL =
  'https://default.club/cdn/shop/files/Default_Logo_Black_Transparent_fa62a455-cc69-4112-ac57-5bca589a4f3a.png?v=1786011587&width=160';

const LEGACY_BRAND_ASSET_PATHS = new Set([
  '/favicon.png',
  '/logo.png',
  '/1916_og_logo.png',
  'https://res.cloudinary.com/dwbrabkha/image/upload/v1794849311/zsw_watches/branding/your_store_logo.svg',
  'https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto:best,dpr_auto/v1795597981/mx0ezs955md3otbl9eod.svg',
]);

export const isLegacyBrandAsset = (url) => {
  if (!url || typeof url !== 'string') return false;
  return LEGACY_BRAND_ASSET_PATHS.has(url.trim());
};

const PLACEHOLDER_STRINGS = new Set([
  'your store',
  '[your store]',
  '[your store tagline — the premier destination for luxury timepieces]',
  '[your store] — luxury watches & certified pre-owned timepieces',
  '[shop authenticated luxury watches and fine timepieces at your store. explore curated collector collections and expert horological service.]',
]);

export const isPlaceholderValue = (value) => {
  if (!value || typeof value !== 'string') return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return PLACEHOLDER_STRINGS.has(trimmed.toLowerCase()) || /^\[your store/i.test(trimmed);
};

/**
 * Resolve the storefront browser tab title from live site_content & storeConfig identity.
 */
export const resolveStorefrontTitle = (siteContent = {}, fallbackIdentity = {}) => {
  const siteId = siteContent?.identity || {};
  const seoTitle = siteId.seoTitle?.trim();
  if (seoTitle && !isPlaceholderValue(seoTitle)) {
    return seoTitle;
  }

  const name =
    (!isPlaceholderValue(siteId.name) && siteId.name?.trim()) ||
    (!isPlaceholderValue(fallbackIdentity.name) && fallbackIdentity.name?.trim()) ||
    siteId.name?.trim() ||
    fallbackIdentity.name?.trim() ||
    'Online Store';

  const rawTagline = siteId.tagline?.trim() || fallbackIdentity.tagline?.trim() || '';
  if (rawTagline && !isPlaceholderValue(rawTagline)) {
    return `${name} — ${rawTagline}`;
  }

  return name;
};

/**
 * Resolve the active browser tab favicon URL, ignoring any legacy/placeholder paths
 * and falling back to the current project logo.
 */
export const resolveStorefrontFavicon = (siteContent = {}, fallbackIdentity = {}) => {
  const candidates = [
    siteContent?.identity?.faviconUrl,
    siteContent?.identity?.logoUrl,
    siteContent?.branding?.faviconUrl,
    siteContent?.branding?.logoUrl,
    fallbackIdentity?.faviconUrl,
    fallbackIdentity?.logoUrl,
  ]
    .map((u) => (typeof u === 'string' ? u.trim() : ''))
    .filter((u) => Boolean(u) && !isLegacyBrandAsset(u));

  return candidates[0] || CURRENT_PROJECT_LOGO_URL;
};

const upsertMetaTag = (attrName, attrValue, content) => {
  if (!content || typeof document === 'undefined') return;
  let meta = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attrName, attrValue);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
};

const syncIconLink = (relValue, href) => {
  if (!href || typeof document === 'undefined') return;
  const links = document.querySelectorAll(`link[rel="${relValue}"]`);
  const targets = links.length > 0 ? Array.from(links) : [];
  if (targets.length === 0) {
    const link = document.createElement('link');
    link.setAttribute('rel', relValue);
    document.head.appendChild(link);
    targets.push(link);
  }

  const isSvg = /\.svg(\?|$)/i.test(href) || href.startsWith('data:image/svg+xml');
  targets.forEach((link) => {
    if (relValue === 'icon') {
      if (isSvg) {
        link.setAttribute('type', 'image/svg+xml');
      } else {
        link.removeAttribute('type');
      }
    }
    link.setAttribute('href', href);
  });
};

/**
 * Synchronize document.title, favicon links, and SEO/OG meta tags with live Admin configuration.
 */
export const syncDocumentMeta = (siteContent = {}, fallbackIdentity = {}, options = {}) => {
  if (typeof document === 'undefined') return;

  const title = resolveStorefrontTitle(siteContent, fallbackIdentity);
  if (!options.preserveCurrentTitle && title) {
    document.title = title;
  }

  const faviconHref = resolveStorefrontFavicon(siteContent, fallbackIdentity);
  if (faviconHref) {
    syncIconLink('icon', faviconHref);
    syncIconLink('shortcut icon', faviconHref);
    syncIconLink('apple-touch-icon', faviconHref);
  }

  const rawDesc =
    siteContent?.identity?.seoDescription?.trim() ||
    siteContent?.identity?.metaDescription?.trim();
  const description = rawDesc && !isPlaceholderValue(rawDesc) ? rawDesc : '';
  const rawOg = siteContent?.branding?.ogImageUrl?.trim();
  const rawLogo =
    siteContent?.identity?.logoUrl?.trim() ||
    siteContent?.branding?.logoUrl?.trim();
  const ogImage =
    (rawOg && !isLegacyBrandAsset(rawOg) ? rawOg : '') ||
    (rawLogo && !isLegacyBrandAsset(rawLogo) ? rawLogo : '') ||
    faviconHref;

  if (title) {
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('name', 'twitter:title', title);
  }
  if (description) {
    upsertMetaTag('name', 'description', description);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('name', 'twitter:description', description);
  }
  if (ogImage) {
    upsertMetaTag('property', 'og:image', ogImage);
    upsertMetaTag('name', 'twitter:image', ogImage);
  }
};
