import React, { createContext, useContext, useState, useEffect } from 'react';

const LocalizationContext = createContext();

export const useLocalization = () => useContext(LocalizationContext);

// Exchange rates relative to USD (The 1916 Company master horology currency)
const CURRENCY_RATES = {
  USD: { rate: 1.0, symbolEn: '$', symbolAr: '$', nameEn: 'US Dollar', nameAr: 'دولار أمريكي' },
  AED: { rate: 3.6725, symbolEn: 'AED', symbolAr: 'د.إ', nameEn: 'UAE Dirham', nameAr: 'درهم إماراتي' },
  EUR: { rate: 0.92, symbolEn: '€', symbolAr: '€', nameEn: 'Euro', nameAr: 'يورو' },
  GBP: { rate: 0.79, symbolEn: '£', symbolAr: '£', nameEn: 'British Pound', nameAr: 'جنيه إسترليني' },
  SAR: { rate: 3.75, symbolEn: 'SAR', symbolAr: 'ر.س', nameEn: 'Saudi Riyal', nameAr: 'ريال سعودي' },
};

// Comprehensive English / Arabic dictionary
const TRANSLATIONS = {
  // Top bar & Header
  announcementTicker: {
    EN: "✨ Complimentary White-Glove Chilled Delivery across UAE on orders over AED 500",
    AR: "✨ توصيل ملكي مبرد ومجاني لجميع أنحاء الإمارات للطلبات التي تتجاوز 500 درهم"
  },
  vipConcierge: {
    EN: "VIP Concierge",
    AR: "المساعد الملكي الخاص"
  },
  trackOrder: {
    EN: "My Orders",
    AR: "طلباتي"
  },
  myOrders: {
    EN: "My Orders",
    AR: "طلباتي"
  },
  myAccount: {
    EN: "My Account",
    AR: "حسابي الملكي"
  },
  signIn: {
    EN: "Sign In",
    AR: "تسجيل الدخول"
  },
  welcome: {
    EN: "Welcome",
    AR: "أهلاً بك"
  },
  royalVip: {
    EN: "Royal VIP",
    AR: "ضيف ملكي"
  },
  shoppingBag: {
    EN: "Shopping Bag",
    AR: "حقيبة المشتريات"
  },
  allCategories: {
    EN: "All Categories",
    AR: "جميع الفئات"
  },
  searchPlaceholder: {
    EN: "Search royal Sidr honey, chocolates, bespoke gift boxes...",
    AR: "ابحث عن عسل السدر الملكي، الشوكولاتة، وصناديق الهدايا الفاخرة..."
  },
  bespokeCategories: {
    EN: "Bespoke Categories",
    AR: "الفئات الملكية"
  },
  home: {
    EN: "Home",
    AR: "الرئيسية"
  },
  royalHoney: {
    EN: "Royal Honey",
    AR: "عسل السدر الملكي"
  },
  gourmetDates: {
    EN: "Gourmet Dates & Sweets",
    AR: "تمور وحلويات فاخرة"
  },
  giftAtelier: {
    EN: "Gift Atelier",
    AR: "أتيليه الهدايا الفاخرة"
  },
  limitedReserve: {
    EN: "Limited Reserve",
    AR: "محصول محدود"
  },
  vipHotline: {
    EN: "VIP Hotline",
    AR: "الخط الملكي المباشر"
  },
  hot: {
    EN: "HOT",
    AR: "مميز"
  },
  sale: {
    EN: "SALE",
    AR: "عرض"
  },

  // 4 Pillars
  chilledVansTitle: {
    EN: "Chilled UAE Vans",
    AR: "مركبات مبردة مخصصة"
  },
  chilledVansDesc: {
    EN: "Guaranteed crisp & melt-proof in Dubai summer heat.",
    AR: "توصيل بدرجة حرارة مثالية تضمن سلامة العسل والتمور في حر الصيف."
  },
  certifiedSidrTitle: {
    EN: "100% Certified Sidr",
    AR: "سدر أصلي 100% ومفحوص"
  },
  certifiedSidrDesc: {
    EN: "Direct harvest lab certificates with each flacon.",
    AR: "شهادة فحص مخبري معتمدة مرفقة مع كل زجاجة ملكية."
  },
  imperialGiftingTitle: {
    EN: "Imperial Gifting",
    AR: "إهداء ملكي استثنائي"
  },
  imperialGiftingDesc: {
    EN: "Handmade royal wooden boxes & wax monogram.",
    AR: "صناديق خشبية ومخملية مصنوعة يدوياً بختم شمعي مذهب."
  },
  stripeApplePayTitle: {
    EN: "Stripe & Apple Pay",
    AR: "دفع آمن وسريع"
  },
  stripeApplePayDesc: {
    EN: "Encrypted checkout with White-Glove COD option.",
    AR: "مدفوعات مشفرة بالكامل مع خيار الدفع عند الاستلام الملكي."
  },

  // Hero Section
  heroBadge: {
    EN: "Royal Harvest 2026 Reserve",
    AR: "محصول ملكي خاص 2026"
  },
  heroArabicTag: {
    EN: "عسل السدر الملكي الفاخر • DUBAI",
    AR: "عسل السدر الملكي الفاخر • دبي"
  },
  heroTitle: {
    EN: "Imperial Yemeni Sidr & Haute Confectionery",
    AR: "عسل السدر الدوعني الملكي والحلويات الفاخرة"
  },
  heroSubtitle: {
    EN: "Hand-filtered nectar from century-old Sidr trees in Wadi Do'an, artisan stuffed Medjool dates, and velvet monogrammed coffrets delivered in refrigerated transit.",
    AR: "رحيق منقى بعناية فائقة من أشجار السدر المعمرة في وادي دوعن، مع أجود أنواع التمور المحشوة وصناديق الإهداء المخملية."
  },
  exploreReserve: {
    EN: "Explore Reserve",
    AR: "استكشف المحصول"
  },
  bespokeGiftAtelier: {
    EN: "Bespoke Gift Atelier",
    AR: "صمم صندوق الهدايا"
  },

  // Side cards
  sideCard1Category: {
    EN: "Artisan Confectionery",
    AR: "حلويات حرفية فاخرة"
  },
  sideCard1Title: {
    EN: "Gourmet Stuffed Medjool Dates",
    AR: "تمور المجدول الفاخرة والمحشوة"
  },
  sideCard1Desc: {
    EN: "Stuffed with caramelized pecans, orange zest & raw honey.",
    AR: "محشوة بالبيكان المكرمل وبشر البرتقال والعسل الصافي."
  },
  sideCard1Link: {
    EN: "Shop Dates & Sweets",
    AR: "تسوق التمور والحلويات"
  },

  sideCard2Category: {
    EN: "Royal Gifting Atelier",
    AR: "أتيليه الهدايا الملكية"
  },
  sideCard2Title: {
    EN: "Monogrammed Velvet Coffrets",
    AR: "صناديق مخملية بالحروف الذهبية"
  },
  sideCard2Desc: {
    EN: "Custom gold-leaf seal, calligraphed cards & wax emblem.",
    AR: "ختم مذهب بالورق الخالص وبطاقات خط عربي مخصصة."
  },
  sideCard2Link: {
    EN: "Design Gift Box",
    AR: "صمم صندوقك الخاص"
  },

  // Category Section
  curatedRoyalCategories: {
    EN: "Curated Royal Categories",
    AR: "التشكيلات الملكية المختارة"
  },
  hautePortfolios: {
    EN: "Haute Portfolios",
    AR: "مجموعات السلاطين"
  },
  viewAllCollections: {
    EN: "View All Collections",
    AR: "عرض كافة المجموعات"
  },

  // Product Tabs & Showcase
  theImperialCollection: {
    EN: "The Imperial Collection",
    AR: "المجموعة الإمبراطورية"
  },
  artisanalReserveHoneycomb: {
    EN: "Artisanal Reserve & Honeycomb",
    AR: "محاصيل حصرية وأقراص عسل برية"
  },
  tabFeatured: {
    EN: "Featured Harvest",
    AR: "المحصول المميز"
  },
  tabBestSellers: {
    EN: "Best Sellers",
    AR: "الأكثر طلباً"
  },
  tabRoyalReserve: {
    EN: "Royal Reserve",
    AR: "المحصول الملكي"
  },
  tabDatesGifting: {
    EN: "Dates & Gifting",
    AR: "تمور وهدايا"
  },

  // Product Card
  inStock: {
    EN: "In Stock",
    AR: "متوفر بالمستودع"
  },
  outOfStock: {
    EN: "Out of Stock",
    AR: "نفذت الكمية"
  },
  price: {
    EN: "Price",
    AR: "السعر"
  },
  add: {
    EN: "Add",
    AR: "أضف"
  },
  sold: {
    EN: "Sold",
    AR: "نفذ"
  },
  quickView: {
    EN: "Quick View",
    AR: "نظرة سريعة"
  },
  addToBag: {
    EN: "Add to Royal Bag",
    AR: "أضف إلى الحقيبة الملكية"
  },
  saveToVault: {
    EN: "Save to Vault",
    AR: "حفظ في الخزينة"
  },
  removeFromVault: {
    EN: "Remove from Vault",
    AR: "إزالة من الخزينة"
  },

  // Urgency Banner
  limitedBatchBannerBadge: {
    EN: "Limited Harvest Allocation • Batch 04",
    AR: "تخصيص محصول محدود • الدفعة الرابعة"
  },
  urgencyProductTitle: {
    EN: "Royal Do'ani Sidr Decanter (1000g Wooden Coffret)",
    AR: "دورق عسل السدر الدوعني الملكي (صندوق خشبي فاخر 1000 جم)"
  },
  urgencyProductDesc: {
    EN: "Extracted from high-altitude ancient Sidr groves in Wadi Do'an. Hand-numbered crystal decanter with stamped brass seal and certificate of floral purity.",
    AR: "مستخرج من وديان دوعن التاريخية الشاهقة. دورق كريستالي مرقم يدوياً مع ختم نحاسي بارز وشهادة نقاوة الأزهار."
  },
  saveAED: {
    EN: "Save",
    AR: "وفر"
  },
  soldCount: {
    EN: "Sold",
    AR: "تم حجز"
  },
  remainingCount: {
    EN: "Remaining",
    AR: "المتبقي"
  },
  decanters: {
    EN: "Decanters",
    AR: "دوارق"
  },
  allocationClosesIn: {
    EN: "Allocation Closes In",
    AR: "ينتهي الحجز الملكي خلال"
  },
  hours: {
    EN: "Hours",
    AR: "ساعات"
  },
  mins: {
    EN: "Mins",
    AR: "دقائق"
  },
  secs: {
    EN: "Secs",
    AR: "ثوانٍ"
  },
  oneClickReserve: {
    EN: "1-Click Reserve with Stripe",
    AR: "حجز فوري بنقرة واحدة عبر سترايب"
  },

  // Testimonials
  patronTestimonials: {
    EN: "Patron Testimonials",
    AR: "آراء عملائنا الكرام"
  },
  reveredAcrossTheEmirates: {
    EN: "Revered Across the Emirates",
    AR: "ثقة واعتزاز عبر إمارات الدولة"
  },

  // Cart Drawer
  royalShoppingBag: {
    EN: "Royal Shopping Bag",
    AR: "حقيبة التسوق الملكية"
  },
  woodMartDrawer: {
    EN: "WoodMart Luxury Drawer",
    AR: "حقيبة وودمارت الفاخرة"
  },
  freeShippingQualified: {
    EN: "You qualify for FREE White-Glove Chilled UAE Delivery!",
    AR: "تهانينا! طلبيتك مؤهلة للتوصيل الملكي المبرد المجاني في الإمارات!"
  },
  addMoreForFreeDelivery: {
    EN: "for FREE White-Glove Chilled Delivery",
    AR: "للحصول على توصيل ملكي مبرد مجاني"
  },
  addText: {
    EN: "Add",
    AR: "أضف بقيمة"
  },
  bagEmptyTitle: {
    EN: "Your Bag is Empty",
    AR: "حقيبتك الملكية فارغة"
  },
  bagEmptyDesc: {
    EN: "Discover our royal Yemeni Sidr reserves, stuffed Medjool dates, and imperial perfumes.",
    AR: "استكشف محاصيلنا النادرة من عسل السدر، والتمور المحشوة، والعطور الإمبراطورية."
  },
  exploreCollections: {
    EN: "Explore Collections",
    AR: "استكشف المجموعات"
  },
  subtotal: {
    EN: "Subtotal",
    AR: "المجموع الفرعي"
  },
  items: {
    EN: "items",
    AR: "منتجات"
  },
  totalDue: {
    EN: "Total Due",
    AR: "الإجمالي المستحق"
  },
  viewFullBag: {
    EN: "View Full Bag",
    AR: "عرض كامل الحقيبة"
  },
  proceedToCheckout: {
    EN: "Proceed to Checkout",
    AR: "إتمام الشراء والدفع الآمن"
  },
  haveVoucher: {
    EN: "Have a VIP voucher / promo code?",
    AR: "هل لديك قسيمة أو كود خصم ملكي؟"
  },
  apply: {
    EN: "Apply",
    AR: "تطبيق"
  },

  // Footer
  sovereignCircle: {
    EN: "The Sovereign Circle",
    AR: "دائرة السلاطين الحصرية"
  },
  newsletterTitle: {
    EN: "Receive VIP Allocations & 10% Royal Welcome",
    AR: "احصل على دعوات حصرية وخصم ترحيبي 10%"
  },
  newsletterDesc: {
    EN: "Be the first to access rare mountain honey harvests, seasonal Ramadan coffrets, and bespoke gifting previews.",
    AR: "كن أول من يحصل على حصص محاصيل الجبال النادرة، وصناديق رمضان الحصرية، ومعاينات الهدايا الخاصة."
  },
  newsletterPlaceholder: {
    EN: "Enter your VIP email address...",
    AR: "أدخل بريدك الإلكتروني هنا..."
  },
  joinCircle: {
    EN: "Join Circle",
    AR: "انضم الآن"
  },
  brandStoryDesc: {
    EN: "Curators of royal Yemeni Sidr Do'ani honey, artisanal stuffed Medjool dates, and imperial perfumes. Handcrafted in Dubai and delivered across the UAE with temperature-controlled white-glove transit.",
    AR: "نقدم لكم أفخر أنواع عسل السدر الدوعني الأصيل، وتمور المجدول المحشوة بأيدي أمهر الحرفيين، والعطور الشرقية الفاخرة، مع شحن مبرد بعناية ملكية."
  },
  flagship1Title: {
    EN: "The Dubai Mall Flagship",
    AR: "متجر دبي مول الرئيسي"
  },
  flagship1Desc: {
    EN: "Fashion Avenue, Ground Level",
    AR: "جناح الأزياء (فاشن أفينيو)، الطابق الأرضي"
  },
  flagship2Title: {
    EN: "Mall of the Emirates Salon",
    AR: "صالون مول الإمارات"
  },
  flagship2Desc: {
    EN: "VIP Grand Hall, Level 1",
    AR: "القاعة الكبرى للشخصيات الهامة، الطابق الأول"
  },
  dailyHoursMall: {
    EN: "Daily: 10:00 AM – 12:00 AM",
    AR: "يومياً: 10:00 صباحاً – 12:00 منتصف الليل"
  },
  dailyHoursMOE: {
    EN: "Daily: 10:00 AM – 11:00 PM",
    AR: "يومياً: 10:00 صباحاً – 11:00 مساءً"
  },
  copyright: {
    EN: "© 2026 ZSW_Watches. Curated Luxury Timepieces & Fine Horology.",
    AR: "© 2026 ZSW_Watches. ساعات فاخرة وتصميمات استثنائية."
  }
};

export const LocalizationProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    return localStorage.getItem('al_sultan_language') || 'EN';
  });

  const [currency, setCurrencyState] = useState(() => {
    const saved = localStorage.getItem('al_sultan_currency');
    return (saved && CURRENCY_RATES[saved]) ? saved : 'USD';
  });

  // Apply direction and language attributes to <html>
  useEffect(() => {
    const isArabic = language === 'AR';
    document.documentElement.setAttribute('dir', isArabic ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', isArabic ? 'ar' : 'en');
    localStorage.setItem('al_sultan_language', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('al_sultan_currency', currency);
  }, [currency]);

  const setLanguage = (lang) => {
    const normalized = String(lang || '').toUpperCase();
    if (normalized === 'AR' || normalized === 'EN') {
      setLanguageState(normalized);
    }
  };

  const setCurrency = (curr) => {
    if (CURRENCY_RATES[curr]) {
      setCurrencyState(curr);
    }
  };

  // Translation helper
  const t = (key, fallback = '') => {
    if (TRANSLATIONS[key]) {
      return TRANSLATIONS[key][language] || TRANSLATIONS[key]['EN'] || fallback;
    }
    return fallback || key;
  };

  // Convert and format price according to current currency and language
  const formatPrice = (amountInAED) => {
    const num = Number(amountInAED) || 0;
    const currData = CURRENCY_RATES[currency] || CURRENCY_RATES.AED;
    const converted = num * currData.rate;

    const formattedNum = converted.toLocaleString(language === 'AR' ? 'ar-AE' : 'en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    if (language === 'AR') {
      return `${formattedNum} ${currData.symbolAr}`;
    }
    return `${currData.symbolEn} ${formattedNum}`;
  };

  // Raw numerical converted value for checkout/cart calculations
  const convertPrice = (amountInAED) => {
    const num = Number(amountInAED) || 0;
    const currData = CURRENCY_RATES[currency] || CURRENCY_RATES.AED;
    return num * currData.rate;
  };

  const isRTL = language === 'AR';

  const value = {
    language,
    setLanguage,
    currency,
    setCurrency,
    formatPrice,
    convertPrice,
    t,
    isRTL,
    availableCurrencies: Object.keys(CURRENCY_RATES),
    currencyData: CURRENCY_RATES[currency] || CURRENCY_RATES.AED
  };

  return (
    <LocalizationContext.Provider value={value}>
      {children}
    </LocalizationContext.Provider>
  );
};
