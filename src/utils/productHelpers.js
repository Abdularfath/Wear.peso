/**
 * Al Sultan Luxury Webstore - Product Helper Utilities
 * Provides resilient image gallery resolution and Arabic translations for WoodMart theme.
 */

// Curated high-resolution secondary and tertiary angles
const DEFAULT_HONEY_GALLERY = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBz2GvkmM4kdKO6HRLvDbEr9bN0up91DwYY7iLlS4GQcvObLqXcAmfKBtchR3KxxyZIV2pDdU7p9LzxvQulTSlLGcFumQd-cChf4LHtguyW6W78tZHG30P9SB950NlRWDI3sG8gjGDswHv0VhgUHjSRLog2gfk6WriAdHzVwF1k_Jc-Ow3gSP7xrqiHgYgrH8XgONTdelPijb3V4Gn6BHpro7PryTpKNYJBj_lkGBkqaWhV9_5ObcHKMQ",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuAN_VIBkOADKtuSaog5V1qT39_SSXw06aF3p-qaYMzSacl8FM6784luhcwX3n76z5sEeQtnlRN7WpHtGL3mgLu3kqh9dfeM8IWT8E6VXs1_IdCmLt5sPT1A9GlxKA1IrL4FTxQZt4KtyoiuT45OxZc8DQA1o3xePR1lGZSxiaGsLYh7KLo_4IyO_1QggvFdN2xc3kZuiz9BxVnDocmjJzNBwaGH7VisKMO3GW_Hl5-yTb3VHfE_cI_00g"
];

const DEFAULT_DATES_GALLERY = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDqp2jiyQtF2-dVAl9ZtWX8lpQLn0At8AkR6CXY6hY2nr5jrUB0tLUXJR3i-WQhhlUfzEUePT2R3Sd_yntro0AIQaHK72cz4LOJ3aMh0B5GidLrYY_UjIgsI_-FRyKSxRVReuJV-HzGAF-TIqBFINhDC25gh7eav4wPgMTZRuQbl0kaitTOOCx7j_jWW9FjwpMEgI8N_PRPJlm57lnQwD0bHGvUjDiYRt3B8qNls5Iw5IdCPa0P5dkaKA",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuAlE8BZrq9tIeMW_63M5Meq2U79Ecb6WKBAGs-vyBQTmqw4TlyzhqOeQylbUTn8lAqj3tOdqZvyekqdwj7P2n8zDCYkz5OcsVhfB2m8_abC6hWhSe40R05ZfqcqR6Bv2TMbdO2h-On35lWWPK36v65UUhi4hEumeDuKzbH09FMoAfljoH8KTxwfEMW6g8z_u2Z_eY15joX0AiRyAgzZyneGEugiQlA1XeOEjc96t2kvKqFZvcgv4F_ykA"
];

const DEFAULT_COFFRET_GALLERY = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCIJ-xkHU13iTXAL7EmS_a58SsLjws2xFav1QXQaS2YWu_STlAzuGmytrKOTuTZPXMLwdIGC-RyGgoOo_y8QM5Ge00owAF_JRCU89fXwem0ROyIg7pBXvATvWBogj8syPYY9x1JOW0f41kNB1fiiIHu2vgqVbpu9crhvDtNun4StFpZFaN_cmXzS_4CkSV-A7tu72GPJrYO0uNjTc21qZ4bc-fyIhCyF9f72EeJ93SDqNb1sTYe3573Ug",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCi1uqtzLkhzEXLTYTaBNJFTazDqmSy9gO7K4ahIAHd1bgqqJeMLoLsvoGUJUhhgQkqQKOkFw8GUM98kS9SZ4h20lF2Xg3eTy3TJymrj8aGTp9yCQZO7eQzl5_tqPvkO6auIFwcje7gF86j8P29p0d3RnyQwRRSNwCFOxwPXjgrtZT1fTqzM_eWmx_B9ZNUF8lsM0sqqh6UR0Jftg0BPzKLpSECZYpNVSZyRdRshcgmfVmtfP1QSvOmfw"
];

const DEFAULT_SWEETS_GALLERY = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBinCqu7LsTdzGunMx0aN-gAVIuRxfqgPjTIeq086RV4cV2CSd_OCqqYSf0odfAm2l8xJXaUFKaBCuwVGhiDdA22TfFxMDssBrZKkyn-ymRVNnaqEzQG6qSCXkbx1B4SBHNtD0AIjg6tsQYOrIEAd-OteQjeIBgcZgK2r1l9wLJPeH8iFcK8CFgKzVdgoKjtv3YGow0qUiER06K399ppFlENNhNw50dgHBGoJdMgjfKv2lSr7D9sp7rQA",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDBOIypwyyq-CAJ339_MyE9NL1bEw8NFJEXmAdZiLOyiCmLTQg5hbhEw6opf7vrO54wbqoew2FFfjW-hXGyOSQGHZAJbf6gNx0kSyjbhmMiu1T1DTDqlYd0UqyhqOk9yBin6faN6Y3J3MoTUtBo3re198nyMS414FdYiZhbdjBdC-JvinIcjN6KHQKbpy5vW6pRj3Gm9Yo3W8enY0RIXlzKTB-fvp5QvoaqWn3ltWbT0c1FHeH36SbSQg"
];

const DEFAULT_GRANOLA_GALLERY = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDjOmhbrqZ2SumTvgWGmvocc3q9zsBYQ0bpHehobIUWIdcYNW01peftk-vHDoXMr3cmhvo6StS1lJA8uNKcVeOtSs7jgkBHFWYY6Fb_wv1Tb9jVt6LMFY_00dhLhc1qs9eAoOHrVjFE4t0hma1cIu3_oeqBi5mKZGgCKRcqmL2uBmjgYmNY6Fcc1sAM6edGHAgBj6gsH9841tK7yvlUXmlOzi2vkPG8mYgZB00Z1_JpTYQ9RX954knKHA"
];

/**
 * Returns an array of at least 2 distinct image URLs for any product.
 * Combines product.imageUrl with product.galleryImages, falling back to curated
 * luxury angle shots if only 1 image is stored.
 */
export const getProductGallery = (product) => {
  if (!product) return [];
  
  const mainImg = product.imageUrl || '';
  const explicitGallery = Array.isArray(product.galleryImages)
    ? product.galleryImages.filter(img => typeof img === 'string' && img.trim().length > 0)
    : [];

  const combined = [mainImg, ...explicitGallery].filter(Boolean);
  const uniqueImages = Array.from(new Set(combined));

  if (uniqueImages.length >= 2) {
    return uniqueImages;
  }

  // Provide high-resolution contextual secondary angles
  const cat = (product.category || '').toLowerCase();
  const name = (product.name || '').toLowerCase();

  let fallbackAngles = DEFAULT_HONEY_GALLERY;
  if (cat.includes('dates')) {
    fallbackAngles = DEFAULT_DATES_GALLERY;
  } else if (cat.includes('coffret') || cat.includes('gift') || name.includes('hamper') || name.includes('coffret')) {
    fallbackAngles = DEFAULT_COFFRET_GALLERY;
  } else if (cat.includes('sweets') || cat.includes('baklava') || cat.includes('chocolate') || name.includes('sweet')) {
    fallbackAngles = DEFAULT_SWEETS_GALLERY;
  } else if (cat.includes('granola') || name.includes('granola')) {
    fallbackAngles = DEFAULT_GRANOLA_GALLERY;
  }

  const finalSet = Array.from(new Set([mainImg, ...fallbackAngles])).filter(Boolean);
  return finalSet;
};

/**
 * Returns localized badge label and emoji icon
 */
export const getLocalizedBadge = (badge, isRTL) => {
  if (!badge || badge === 'none') {
    return {
      text: isRTL ? 'إصدار ملكي خاص' : 'ROYAL RESERVE',
      icon: '👑',
      type: 'default'
    };
  }

  const lower = badge.toLowerCase();
  if (lower === 'hot' || lower.includes('hot')) {
    return {
      text: isRTL ? 'الأكثر طلباً' : 'HOT',
      icon: '🔥',
      type: 'hot'
    };
  }
  if (lower === 'sale' || lower.includes('sale')) {
    return {
      text: isRTL ? 'تخفيض حصري' : 'SALE',
      icon: '🏷️',
      type: 'sale'
    };
  }
  if (lower === 'new' || lower.includes('new')) {
    return {
      text: isRTL ? 'جديد الموسم' : 'NEW',
      icon: '✨',
      type: 'new'
    };
  }
  if (lower === 'bestseller' || lower.includes('best seller') || lower.includes('bestseller')) {
    return {
      text: isRTL ? 'الأكثر مبيعاً' : 'BESTSELLER',
      icon: '👑',
      type: 'bestseller'
    };
  }

  return {
    text: badge.toUpperCase(),
    icon: '👑',
    type: 'custom'
  };
};

/**
 * Returns localized description ensuring Arabic narrative is never English text
 */
export const getLocalizedDescription = (product, isRTL) => {
  if (!product) return '';
  if (isRTL) {
    if (product.arabicDescription && product.arabicDescription.trim()) {
      return product.arabicDescription;
    }
    const cat = (product.category || '').toLowerCase();
    if (cat.includes('dates')) {
      return 'تمور فاخرة منتقاة يدوياً من واحات الجزيرة العربية، محشوة بالمكسرات المحمصة وقشور البرتقال ومغلفة بعناية ملكية تليق بأرقى موائد الضيافة.';
    }
    if (cat.includes('coffret') || cat.includes('gift')) {
      return 'صندوق هدايا فاخر مكسو بالمخمل والجلد الملكي، يضم نخبة محاصيلنا من العسل والتمور الفاخرة مع بطاقة إهداء مذهبة بخط ديواني متقن.';
    }
    if (cat.includes('sweets') || cat.includes('baklava') || cat.includes('chocolate')) {
      return 'حلويات حرفية محضرة طازجة بالسمن البلدي والفستق الحلبي الفاخر والشوكولاتة النقية، معطرة بماء الورد والهيل الطبيعي.';
    }
    return 'مستخرج بعناية ملكية فائقة ومفحوص مخبرياً بنقاوة 100%. معبأ في أوعية زجاجية فاخرة محكمة الإغلاق لحفظ النكهة والخواص العلاجية الطبيعية.';
  }

  return product.description || 'Extracted with royal precision, tested for 100% purity, and packed in luxury sealed glass containers. Ideal for bespoke gifting and royal hospitality.';
};

/**
 * Returns dynamic weight and presentation variants with proportional pricing
 * for customer selection on ProductDetail page.
 * Strictly uses admin-configured variants from Firestore, returning empty array []
 * if no variants are allocated.
 */
export const getProductWeightVariants = (product, isRTL = false) => {
  if (!product) return [];

  // Strictly prioritize explicit variants array defined on product by admin
  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants
      .filter(v => v && (v.weight || v.nameEn || v.price !== undefined))
      .map((v, i) => ({
        id: v.id || `var-${i}`,
        weight: v.weight || v.size || 'Standard',
        nameEn: v.nameEn || v.label || v.weight || 'Standard',
        nameAr: v.nameAr || v.labelAr || v.weight || 'قياسي',
        price: Number(v.price) || Number(product.price) || 0
      }));
  }

  // If no custom variants are allocated in the Admin Panel, return empty array
  // (Customer storefront sells the single standard item at base price/weight)
  return [];
};
