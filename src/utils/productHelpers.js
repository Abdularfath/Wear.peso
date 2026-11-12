/**
 * THE 1916 COMPANY — Horological Helper Utilities
 * High-resolution watch gallery resolution, luxury horology badges, and bilingual descriptions.
 */

// Curated high-resolution multi-angle horology photography
const DEFAULT_WATCH_GALLERY = [
  "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=1600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1508057198894-247b23fe5ade?q=80&w=1600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1547996160-71dfabb1a7b1?q=80&w=1600&auto=format&fit=crop",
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
 * Returns localized badge label and icon for The 1916 Company
 */
export const getLocalizedBadge = (badge, isRTL) => {
  if (!badge || badge === 'none') {
    return {
      text: isRTL ? 'معتمدة من 1916' : '1916 CERTIFIED PRE-OWNED',
      icon: 'verified',
      type: 'cpo'
    };
  }

  const lower = badge.toLowerCase();
  if (lower.includes('vault') || lower.includes('reserve')) {
    return {
      text: isRTL ? 'خزينة هواة الجمع' : 'COLLECTOR VAULT',
      icon: 'lock',
      type: 'vault'
    };
  }
  if (lower.includes('unworn') || lower.includes('new')) {
    return {
      text: isRTL ? 'غير ملبوسة • أرشيف جديد' : 'UNWORN ARCHIVE',
      icon: 'stars',
      type: 'unworn'
    };
  }
  if (lower.includes('cpo') || lower.includes('certified')) {
    return {
      text: isRTL ? 'معتمدة ومضمونة' : '1916 CERTIFIED CPO',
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
 * Returns localized description ensuring Arabic narrative is authentic horology
 */
export const getLocalizedDescription = (product, isRTL) => {
  if (!product) return '';
  if (isRTL) {
    if (product.arabicDescription && product.arabicDescription.trim()) {
      return product.arabicDescription;
    }
    return `تحفة ميكانيكية استثنائية من أرشيف The 1916 Company. خضعت لفحص شامل من 30 مرحلة على أيدي خبراء صناعة الساعات المعتمدين سويسرياً، وتشمل ضمان ميكانيكي دولي لمدة سنتين وعلبة التقديم الأصلية وشهادة الأصالة.`;
  }

  return product.description || 'An exceptional certified luxury timepiece from The 1916 Company master vault. Inspected by our master watchmakers through a rigorous 30-point evaluation, accompanied by a 2-year mechanical warranty and original provenance documentation.';
};

/**
 * Returns dynamic size/strap variants with proportional pricing if configured
 */
export const getProductWeightVariants = (product, isRTL = false) => {
  if (!product) return [];

  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants
      .filter(v => v && (v.weight || v.size || v.nameEn || v.price !== undefined))
      .map((v, i) => ({
        id: v.id || `var-${i}`,
        weight: v.size || v.weight || 'Standard',
        nameEn: v.nameEn || v.label || v.size || v.weight || 'Standard',
        nameAr: v.nameAr || v.labelAr || v.size || v.weight || 'قياسي',
        price: Number(v.price) || Number(product.price) || 0
      }));
  }

  return [];
};
