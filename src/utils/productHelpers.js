/**
 * Horological Helper Utilities
 * High-resolution watch gallery resolution, luxury horology badges, and descriptions.
 */

// Curated high-resolution multi-angle horology photography
const DEFAULT_WATCH_GALLERY = [
  "https://strapi-five.imgix.net/page-maker/Category_Tiles_New_Watches_1fa8a377b9.jpg?dpr=2&w=1200&auto=format%2Ccompress",
  "https://images.unsplash.com/photo-1508057198894-247b23fe5ade?q=80&w=1600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?q=80&w=1600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=1600&auto=format&fit=crop"
];

/**
 * Returns an array of at least 2 distinct image URLs for any watch timepiece.
 * Combines product.imageUrl with product.galleryImages, falling back to curated
 * luxury watch angles if only 1 image is stored.
 */
export const getProductGallery = (product) => {
  if (!product) return DEFAULT_WATCH_GALLERY.slice(0, 2);
  
  const mainImg = product.imageUrl || '';
  const explicitGallery = Array.isArray(product.galleryImages)
    ? product.galleryImages.filter(img => typeof img === 'string' && img.trim().length > 0)
    : [];

  const combined = [mainImg, ...explicitGallery].filter(Boolean);
  const uniqueImages = Array.from(new Set(combined));

  if (uniqueImages.length >= 2) {
    return uniqueImages;
  }

  // Provide high-resolution contextual secondary horology angles
  const finalSet = Array.from(new Set([mainImg, ...DEFAULT_WATCH_GALLERY])).filter(Boolean);
  return finalSet.length > 0 ? finalSet : DEFAULT_WATCH_GALLERY;
};

/**
 * Returns badge label and icon
 */
export const getLocalizedBadge = (badge) => {
  if (!badge || badge === 'none') {
    return {
      text: 'CERTIFIED PRE-OWNED',
      icon: 'verified',
      type: 'cpo'
    };
  }

  const lower = badge.toLowerCase();
  if (lower.includes('vault') || lower.includes('reserve')) {
    return {
      text: 'COLLECTOR VAULT',
      icon: 'lock',
      type: 'vault'
    };
  }
  if (lower.includes('unworn') || lower.includes('new')) {
    return {
      text: 'UNWORN ARCHIVE',
      icon: 'stars',
      type: 'unworn'
    };
  }
  if (lower.includes('cpo') || lower.includes('certified')) {
    return {
      text: 'CERTIFIED PRE-OWNED',
      icon: 'verified',
      type: 'cpo'
    };
  }

  return {
    text: badge.toUpperCase(),
    icon: 'verified',
    type: 'custom'
  };
};

/**
 * Returns description
 */
export const getLocalizedDescription = (product) => {
  if (!product) return '';
  return product.description || 'An exceptional certified luxury timepiece from our master vault. Inspected by our master watchmakers through a rigorous 30-point evaluation, accompanied by a 2-year mechanical warranty and original provenance documentation.';
};

/**
 * Returns dynamic size/strap variants with proportional pricing if configured
 */
export const getProductWeightVariants = (product) => {
  if (!product) return [];

  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants
      .filter(v => v && (v.weight || v.size || v.nameEn || v.price !== undefined))
      .map((v, i) => ({
        id: v.id || `var-${i}`,
        weight: v.size || v.weight || 'Standard',
        nameEn: v.nameEn || v.label || v.size || v.weight || 'Standard',
        price: Number(v.price) || Number(product.price) || 0
      }));
  }

  return [];
};

const normalizeSlug = (text) => {
  return (text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
};

const getProductCollectionTags = (product) => {
  const tags = [];
  if (product?.collection) tags.push(product.collection);
  if (Array.isArray(product?.collections)) {
    product.collections.forEach(c => {
      if (c) tags.push(c);
    });
  }
  return tags.map(t => t.toLowerCase().trim());
};

/**
 * Resolves live products for a homepage showcase panel.
 * Priority:
 * 1. Explicit Firestore collection assignment (`productIds` or tagged products on matching collection) if configured.
 * 2. Auto-match active products by collection tag, brand, category, or material.
 * Returns all matching live products (supporting > 3 cards) so carousels can display the full selection.
 */
export const resolveShowcaseProducts = (panelId, products = [], firestoreCollections = []) => {
  const activeProducts = (Array.isArray(products) ? products : []).filter(
    p => p && p.status !== 'inactive'
  );
  if (activeProducts.length === 0) return [];

  const safeCols = Array.isArray(firestoreCollections) ? firestoreCollections.filter(c => c && !c.isDeleted) : [];

  const targetKeysByPanel = {
    cartier: ['cartier', 'cartier-collection', 'now-available-online'],
    gold: ['wrapped-in-gold', 'gold', 'gold-collection'],
    'roberto-coin': ['roberto-coin', 'roberto-coin-for-the-holidays', 'jewelry', 'haute-joaillerie'],
    chanel: ['chanel', 'chanel-for-the-season', 'chanel-archives', 'handbags', 'pre-owned-luxury']
  };

  const targetKeys = targetKeysByPanel[panelId] || [normalizeSlug(panelId)];

  // 1. Check for an explicitly configured Firestore collection matching this showcase
  const matchedCollection = safeCols.find(col => {
    const cSlug = normalizeSlug(col.slug || col.name);
    const cName = (col.name || '').toLowerCase().trim();
    return targetKeys.includes(cSlug) || targetKeys.includes(cName);
  });

  if (matchedCollection && Array.isArray(matchedCollection.productIds) && matchedCollection.productIds.length > 0) {
    const productById = new Map(activeProducts.map(p => [p.id, p]));
    const explicitProducts = matchedCollection.productIds
      .map(id => productById.get(id))
      .filter(Boolean);
    if (explicitProducts.length > 0) {
      return explicitProducts;
    }
  }

  // 2. Otherwise auto-match by collection tag, brand, category, or material
  return activeProducts.filter(p => {
    const colTags = getProductCollectionTags(p);
    const colSlugs = colTags.map(normalizeSlug);
    const brand = (p.brand || '').toLowerCase();
    const category = (p.category || '').toLowerCase();
    const name = (p.name || '').toLowerCase();
    const material = (p.caseMaterial || '').toLowerCase();
    const bezel = (p.bezel || '').toLowerCase();
    const bracelet = (p.bracelet || '').toLowerCase();

    const hasMatchingColTag =
      colSlugs.some(s => targetKeys.includes(s)) ||
      colTags.some(t => targetKeys.includes(t));

    if (hasMatchingColTag) return true;

    switch (panelId) {
      case 'cartier':
        return brand.includes('cartier') || name.includes('cartier') || category.includes('cartier');
      case 'gold':
        return (
          material.includes('gold') ||
          name.includes('gold') ||
          category.includes('gold') ||
          (bracelet.includes('gold') && !material.includes('steel') && !material.includes('titanium')) ||
          (bezel.includes('gold') && !material.includes('steel') && !material.includes('titanium'))
        );
      case 'roberto-coin':
        return (
          brand.includes('roberto coin') ||
          name.includes('roberto coin') ||
          category.includes('jewelry') ||
          category.includes('joaillerie')
        );
      case 'chanel':
        return (
          brand.includes('chanel') ||
          name.includes('chanel') ||
          category.includes('handbag') ||
          category.includes('bag')
        );
      default:
        return false;
    }
  });
};

/**
 * Shared cart and checkout pricing engine so Cart and Checkout always agree mathematically.
 */
export const calculateOrderPricing = ({
  items = [],
  itemsSubtotal,
  appliedCoupon = null,
  commerce = {},
  integrations = {},
  settings = {}
} = {}) => {
  const safeSubtotal = itemsSubtotal !== undefined
    ? Number(itemsSubtotal) || 0
    : (items || []).reduce((acc, it) => acc + (Number(it.price) || 0) * (Number(it.quantity) || 1), 0);

  let effectiveDiscount = 0;
  if (appliedCoupon && safeSubtotal > 0) {
    if (appliedCoupon.minSpend && safeSubtotal < appliedCoupon.minSpend) {
      effectiveDiscount = 0;
    } else if (appliedCoupon.discountType === 'percentage') {
      effectiveDiscount = (safeSubtotal * (Number(appliedCoupon.discountValue) || 0)) / 100;
      if (appliedCoupon.maxDiscount && effectiveDiscount > appliedCoupon.maxDiscount) {
        effectiveDiscount = Number(appliedCoupon.maxDiscount);
      }
    } else {
      effectiveDiscount = Math.min(safeSubtotal, Number(appliedCoupon.discountValue) || 0);
    }
  }
  effectiveDiscount = Math.round(effectiveDiscount * 100) / 100;

  const productShippingTotal = (items || []).reduce((acc, item) => {
    const charge = Number(item.shippingCharge) || 0;
    return acc + charge * (Number(item.quantity) || 1);
  }, 0);

  const freeShippingThreshold = Number(
    integrations?.freeShippingThreshold ??
    commerce?.freeShippingThreshold ??
    settings?.freeShippingThreshold
  ) || 1000;
  const effectiveSubtotal = Math.max(0, safeSubtotal - effectiveDiscount);

  const isTransitActive = settings?.isChilledTransitActive ?? true;
  const transitBaseFee = Number(settings?.chilledTransitFee !== undefined ? settings.chilledTransitFee : 35);
  const qualifiesForFreeTransit = effectiveSubtotal >= freeShippingThreshold;
  const customDeduction = Number(settings?.chilledTransitDeductionAmount !== undefined ? settings.chilledTransitDeductionAmount : transitBaseFee);
  const transitDeduction = qualifiesForFreeTransit ? Math.min(transitBaseFee, customDeduction) : 0;
  const effectiveTransitCost = isTransitActive ? Math.max(0, transitBaseFee - transitDeduction) : 0;

  const shippingCost = productShippingTotal + effectiveTransitCost;
  const taxEnabled = commerce?.taxEnabled ?? true;
  const taxRatePercent = Number(commerce?.taxRatePercent ?? 5);
  const vat = taxEnabled ? Math.round(effectiveSubtotal * (taxRatePercent / 100) * 100) / 100 : 0;
  const totalPayable = effectiveSubtotal + shippingCost + vat;
  const totalSavings = effectiveDiscount + (transitDeduction || 0);
  const totalItemCount = (items || []).reduce((sum, it) => sum + (Number(it.quantity) || 1), 0);

  return {
    itemsSubtotal: safeSubtotal,
    effectiveDiscount,
    effectiveSubtotal,
    productShippingTotal,
    freeShippingThreshold,
    isTransitActive,
    transitBaseFee,
    transitDeduction,
    effectiveTransitCost,
    shippingCost,
    taxEnabled,
    taxRatePercent,
    vat,
    totalPayable,
    totalSavings,
    totalItemCount
  };
};
