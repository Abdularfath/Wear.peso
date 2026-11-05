import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useProducts } from '../../hooks/useProducts';
import { useLocalization } from '../../context/LocalizationContext';
import { useStorefrontSettings } from '../../hooks/useStorefrontSettings';
import { useCoupons } from '../../hooks/useCoupons';
import toast from 'react-hot-toast';
import ProductCard from '../../components/ProductCard';
import { useStoreConfig } from '../../context/StoreConfigContext';
import { SECTION_RHYTHM_MAP, BUTTON_SHADOW_MAP, formatButtonText } from '../../config/store.config';

const fallbackProducts = [
  {
    id: 'home-1',
    name: "Royal Do'ani Sidr Honey",
    arabicName: "عسل السدر دوعني الملكي",
    price: 420,
    category: "Honey",
    floralSource: 'Sidr',
    origin: "Wadi Do'an • Decanter 500g",
    description: "Rich notes of dry butterscotch, amber resin, and mountain herbs. Extracted from ancient Sidr trees in Wadi Do'an.",
    arabicDescription: "رحيق ملكي غني بنفحات الكراميل وعنبر الجبال، مستخرج من أشجار السدر المعمرة في وادي دوعن بحضرموت.",
    badge: "bestseller",
    stockStatus: "In Stock",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg",
    galleryImages: [
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBz2GvkmM4kdKO6HRLvDbEr9bN0up91DwYY7iLlS4GQcvObLqXcAmfKBtchR3KxxyZIV2pDdU7p9LzxvQulTSlLGcFumQd-cChf4LHtguyW6W78tZHG30P9SB950NlRWDI3sG8gjGDswHv0VhgUHjSRLog2gfk6WriAdHzVwF1k_Jc-Ow3gSP7xrqiHgYgrH8XgONTdelPijb3V4Gn6BHpro7PryTpKNYJBj_lkGBkqaWhV9_5ObcHKMQ",
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCIJ-xkHU13iTXAL7EmS_a58SsLjws2xFav1QXQaS2YWu_STlAzuGmytrKOTuTZPXMLwdIGC-RyGgoOo_y8QM5Ge00owAF_JRCU89fXwem0ROyIg7pBXvATvWBogj8syPYY9x1JOW0f41kNB1fiiIHu2vgqVbpu9crhvDtNun4StFpZFaN_cmXzS_4CkSV-A7tu72GPJrYO0uNjTc21qZ4bc-fyIhCyF9f72EeJ93SDqNb1sTYe3573Ug"
    ],
    isVip: true
  },
  {
    id: 'home-2',
    name: "Emirati Samar Nectar",
    arabicName: "عسل السمر الإماراتي",
    price: 280,
    category: "Honey",
    floralSource: 'Samar',
    origin: "Hajar Mountains • 450g",
    description: "Robust, smoky floral with deep mineral profile gathered by wild bees from the rugged ridges of the Hajar Range.",
    arabicDescription: "عسل نقي داكن ذو طابع دخاني غني بالمعادن، جمعته النحل البرية من قمم سلسلة جبال الحجر الوعرة بدولة الإمارات.",
    badge: "hot",
    stockStatus: "In Stock",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDjOmhbrqZ2SumTvgWGmvocc3q9zsBYQ0bpHehobIUWIdcYNW01peftk-vHDoXMr3cmhvo6StS1lJA8uNKcVeOtSs7jgkBHFWYY6Fb_wv1Tb9jVt6LMFY_00dhLhc1qs9eAoOHrVjFE4t0hma1cIu3_oeqBi5mKZGgCKRcqmL2uBmjgYmNY6Fcc1sAM6edGHAgBj6gsH9841tK7yvlUXmlOzi2vkPG8mYgZB00Z1_JpTYQ9RX954knKHA",
    galleryImages: [
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAN_VIBkOADKtuSaog5V1qT39_SSXw06aF3p-qaYMzSacl8FM6784luhcwX3n76z5sEeQtnlRN7WpHtGL3mgLu3kqh9dfeM8IWT8E6VXs1_IdCmLt5sPT1A9GlxKA1IrL4FTxQZt4KtyoiuT45OxZc8DQA1o3xePR1lGZSxiaGsLYh7KLo_4IyO_1QggvFdN2xc3kZuiz9BxVnDocmjJzNBwaGH7VisKMO3GW_Hl5-yTb3VHfE_cI_00g"
    ],
    isVip: false
  },
  {
    id: 'home-3',
    name: "White Mountain Honey",
    arabicName: "عسل الجبل الأبيض",
    price: 310,
    category: "Honey",
    floralSource: 'White',
    origin: "Alpine Velvet • 500g",
    description: "Silky whipped texture with delicate alpine flora and faint hints of vanilla blossom. Rare high-altitude harvest.",
    arabicDescription: "قوام كريمي مخملي ناصع البياض مستخلص من زهور جبال قيرغيزستان المرتفعة، بنفحات الفانيليا والزهور النادرة.",
    badge: "new",
    stockStatus: "In Stock",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCkvwOpYye1euzKHF1CQmHWOrVVbg6EAmSxj0o8dc994NRyNwE83KUsf0fuivbnSYuhLYPVFPU11bVCZyWF8aVJX68Llq9btYjQwiFrwlf4MZFlEn_gyUY8yLefcc8AS2oNQd9Dd4jiNGQ4bGRbEh9tK-oAqpH3IFaBvw9_NH1-iJKIYKVBlAMqs4bDrvgJfouY4UnerYzoGCIcsSBYudZtCqk7MhqsC5YfNE5zBXu1JKIo-NolN9qEeg",
    galleryImages: [
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBheDpRotK77Qi68fz8_2RO6XGMZ9rl1z7GusIvDbY5cFyBdlf7SOzxmjZGKnjrEdbXCTvr1e0t906FKejzmRZndWlAR4Extra2S8eDacSrg0MbtKLLKFgJ4mFNWxmUKDNB5RzbT36f9PeN7d62WTGQHNA8UPFvycpJWVT71ooV3hgTzP5WxQ2i4c6uuksZUR0BdVyAjowhXgQnJY69V2ahzkatNl_QKJIklkX_zBYr-Wql7X_wBEqSSg"
    ],
    isVip: true
  },
  {
    id: 'home-4',
    name: "Imperial Honey & Stuffed Dates Hamper",
    arabicName: "سلة العسل والتمر الفاخرة",
    price: 650,
    category: "Gift Coffrets",
    floralSource: null,
    origin: "Imperial Boxed Set",
    description: "Curated duo featuring our Sidr honey flacon paired with hand-stuffed Saudi Medjool dates with roasted pistachios and orange peel.",
    arabicDescription: "تشكيلة ملكية فاخرة تجمع بين دورق عسل السدر الصافي وأجود تمور المجدول المحشوة بالفستق الحلبي وقشور البرتقال المعسلة.",
    badge: "bestseller",
    stockStatus: "In Stock",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCi1uqtzLkhzEXLTYTaBNJFTazDqmSy9gO7K4ahIAHd1bgqqJeMLoLsvoGUJUhhgQkqQKOkFw8GUM98kS9SZ4h20lF2Xg3eTy3TJymrj8aGTp9yCQZO7eQzl5_tqPvkO6auIFwcje7gF86j8P29p0d3RnyQwRRSNwCFOxwPXjgrtZT1fTqzM_eWmx_B9ZNUF8lsM0sqqh6UR0Jftg0BPzKLpSECZYpNVSZyRdRshcgmfVmtfP1QSvOmfw",
    galleryImages: [
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCIJ-xkHU13iTXAL7EmS_a58SsLjws2xFav1QXQaS2YWu_STlAzuGmytrKOTuTZPXMLwdIGC-RyGgoOo_y8QM5Ge00owAF_JRCU89fXwem0ROyIg7pBXvATvWBogj8syPYY9x1JOW0f41kNB1fiiIHu2vgqVbpu9crhvDtNun4StFpZFaN_cmXzS_4CkSV-A7tu72GPJrYO0uNjTc21qZ4bc-fyIhCyF9f72EeJ93SDqNb1sTYe3573Ug"
    ],
    isVip: true
  },
  {
    id: 'home-5',
    name: "Crystal Virgin Honeycomb Dish",
    arabicName: "طبق قرص العسل البلوري",
    price: 240,
    category: "Honey",
    floralSource: 'Comb',
    origin: "Fresh Cut Raw Comb • 350g",
    description: "Intact pristine beeswax comb filled with raw unprocessed nectar inside a keepsake gold-trimmed crystal server.",
    arabicDescription: "قرص شمع عسل طبيعي خام ومقطوع طازجاً، يقدم داخل طبق كريستالي فاخر بحواف مذهبة مخصص للضيافة الرفيعة.",
    badge: "sale",
    stockStatus: "In Stock",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBz2GvkmM4kdKO6HRLvDbEr9bN0up91DwYY7iLlS4GQcvObLqXcAmfKBtchR3KxxyZIV2pDdU7p9LzxvQulTSlLGcFumQd-cChf4LHtguyW6W78tZHG30P9SB950NlRWDI3sG8gjGDswHv0VhgUHjSRLog2gfk6WriAdHzVwF1k_Jc-Ow3gSP7xrqiHgYgrH8XgONTdelPijb3V4Gn6BHpro7PryTpKNYJBj_lkGBkqaWhV9_5ObcHKMQ",
    galleryImages: [
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg"
    ],
    isVip: false
  },
  {
    id: 'home-6',
    name: "Black Seed Molasses Nectar",
    arabicName: "رحيق حبة البركة المركز",
    price: 350,
    category: "Honey",
    floralSource: 'Black Seed',
    origin: "Glass Flacon • 400g",
    description: "Habbatus Sauda infusion with deep warming spice and wellness restorative notes, revered in Arabic folk medicine.",
    arabicDescription: "مستخلص رحيق حبة البركة السوداء الطبيعي ذو الخواص العلاجية والوقائية العريقة، يمنح الجسم النشاط والمناعة.",
    badge: "hot",
    stockStatus: "In Stock",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAN_VIBkOADKtuSaog5V1qT39_SSXw06aF3p-qaYMzSacl8FM6784luhcwX3n76z5sEeQtnlRN7WpHtGL3mgLu3kqh9dfeM8IWT8E6VXs1_IdCmLt5sPT1A9GlxKA1IrL4FTxQZt4KtyoiuT45OxZc8DQA1o3xePR1lGZSxiaGsLYh7KLo_4IyO_1QggvFdN2xc3kZuiz9BxVnDocmjJzNBwaGH7VisKMO3GW_Hl5-yTb3VHfE_cI_00g",
    galleryImages: [
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDjOmhbrqZ2SumTvgWGmvocc3q9zsBYQ0bpHehobIUWIdcYNW01peftk-vHDoXMr3cmhvo6StS1lJA8uNKcVeOtSs7jgkBHFWYY6Fb_wv1Tb9jVt6LMFY_00dhLhc1qs9eAoOHrVjFE4t0hma1cIu3_oeqBi5mKZGgCKRcqmL2uBmjgYmNY6Fcc1sAM6edGHAgBj6gsH9841tK7yvlUXmlOzi2vkPG8mYgZB00Z1_JpTYQ9RX954knKHA"
    ],
    isVip: true
  }
];

const categoryTiles = [
  {
    titleEn: "Royal Sidr Honey",
    titleAr: "عسل السدر الملكي",
    subtitleEn: "Wadi Do'an & Hajar Mountains",
    subtitleAr: "وادي دوعن وجبال الحجر",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg",
    link: "/collections?category=Honey",
    badgeEn: "100% Raw Reserve",
    badgeAr: "محصول خام 100%"
  },
  {
    titleEn: "Gourmet Dates & Baklava",
    titleAr: "تمور محشوة وبقلاوة",
    subtitleEn: "Stuffed Medjool & Turkish Pistachio",
    subtitleAr: "مجدول فاخر وفستق حلبي",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDBOIypwyyq-CAJ339_MyE9NL1bEw8NFJEXmAdZiLOyiCmLTQg5hbhEw6opf7vrO54wbqoew2FFfjW-hXGyOSQGHZAJbf6gNx0kSyjbhmMiu1T1DTDqlYd0UqyhqOk9yBin6faN6Y3J3MoTUtBo3re198nyMS414FdYiZhbdjBdC-JvinIcjN6KHQKbpy5vW6pRj3Gm9Yo3W8enY0RIXlzKTB-fvp5QvoaqWn3ltWbT0c1FHeH36SbSQg",
    link: "/collections?category=Dates%20%26%20Sweets",
    badgeEn: "Fresh Baked Daily",
    badgeAr: "طازج يومياً"
  },
  {
    titleEn: "Bespoke Gift Coffrets",
    titleAr: "صناديق هدايا ملكية",
    subtitleEn: "Velvet Interiors & Gold Monograms",
    subtitleAr: "مخمل فاخر وحروف ذهبية",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCIJ-xkHU13iTXAL7EmS_a58SsLjws2xFav1QXQaS2YWu_STlAzuGmytrKOTuTZPXMLwdIGC-RyGgoOo_y8QM5Ge00owAF_JRCU89fXwem0ROyIg7pBXvATvWBogj8syPYY9x1JOW0f41kNB1fiiIHu2vgqVbpu9crhvDtNun4StFpZFaN_cmXzS_4CkSV-A7tu72GPJrYO0uNjTc21qZ4bc-fyIhCyF9f72EeJ93SDqNb1sTYe3573Ug",
    link: "/gift-box",
    badgeEn: "Custom Calligraphy",
    badgeAr: "خط عربي مذهب"
  },
  {
    titleEn: "Grand Cru Chocolates",
    titleAr: "شوكولاتة جراند كرو",
    subtitleEn: "Artisan Dubai Pralines & Truffles",
    subtitleAr: "برالين وترافل يدوي في دبي",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCi1uqtzLkhzEXLTYTaBNJFTazDqmSy9gO7K4ahIAHd1bgqqJeMLoLsvoGUJUhhgQkqQKOkFw8GUM98kS9SZ4h20lF2Xg3eTy3TJymrj8aGTp9yCQZO7eQzl5_tqPvkO6auIFwcje7gF86j8P29p0d3RnyQwRRSNwCFOxwPXjgrtZT1fTqzM_eWmx_B9ZNUF8lsM0sqqh6UR0Jftg0BPzKLpSECZYpNVSZyRdRshcgmfVmtfP1QSvOmfw",
    link: "/collections?category=Dates%20%26%20Sweets&search=Chocolate",
    badgeEn: "Pure Cacao",
    badgeAr: "كاكاو نقي"
  }
];

const Home = () => {
  const { products } = useProducts();
  const { addToCart, applyCoupon } = useCart();
  const { validateCoupon, coupons } = useCoupons();
  const { formatPrice, t, isRTL, language } = useLocalization();
  const { settings: storefrontSettings } = useStorefrontSettings();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('FEATURED');

  // Real-time ticking countdown for Deal of the Day Urgency Banner
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 28, seconds: 45 });

  // Dynamically sync countdown with Admin Firestore settings
  useEffect(() => {
    if (storefrontSettings) {
      const h = Number(storefrontSettings.countdownHours);
      const m = Number(storefrontSettings.countdownMinutes);
      const s = Number(storefrontSettings.countdownSeconds);
      setTimeLeft({
        hours: !isNaN(h) && h >= 0 ? h : 14,
        minutes: !isNaN(m) && m >= 0 ? m : 28,
        seconds: !isNaN(s) && s >= 0 ? s : 45,
      });
    }
  }, [storefrontSettings?.countdownHours, storefrontSettings?.countdownMinutes, storefrontSettings?.countdownSeconds]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return { hours: 23, minutes: 59, seconds: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const displayProducts = products && products.length > 0 ? products : fallbackProducts;

  // Selected Deal Product linked by Admin in Storefront Settings
  const dealProduct = (products && products.length > 0)
    ? (products.find(p => p.id === storefrontSettings?.dealProductId) || products[0])
    : (fallbackProducts.find(p => p.id === storefrontSettings?.dealProductId) || fallbackProducts[0]);

  const getFilteredProducts = () => {
    switch (activeTab) {
      case 'BEST_SELLERS':
        return displayProducts.filter(p => p.badge === 'bestseller' || p.badge === 'hot' || p.badge === 'Best Seller' || p.price > 350).slice(0, 8);
      case 'ROYAL_RESERVE':
        return displayProducts.filter(p => p.isVip || p.price >= 400).slice(0, 8);
      case 'SWEETS':
        return displayProducts.filter(p => p.category?.includes('Dates') || p.category?.includes('Sweets') || p.category?.includes('Coffrets')).slice(0, 8);
      case 'FEATURED':
      default:
        // Prioritize items marked as featured by Admin
        return [...displayProducts].sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0)).slice(0, 8);
    }
  };

  const handle1ClickReserve = () => {
    if (!dealProduct) {
      navigate('/checkout');
      return;
    }

    // Use admin-configured dealPrice if set, otherwise fallback to item's normal price
    const promoPrice = (storefrontSettings?.dealPrice !== undefined && storefrontSettings?.dealPrice !== '' && !isNaN(Number(storefrontSettings.dealPrice)))
      ? Number(storefrontSettings.dealPrice)
      : dealProduct.price;

    const promotionalItem = {
      ...dealProduct,
      price: promoPrice,
      isDealItem: true
    };

    addToCart(promotionalItem, 1);

    // Auto-apply promotional coupon if active and valid
    if (storefrontSettings?.couponCode && validateCoupon && applyCoupon) {
      const res = validateCoupon(storefrontSettings.couponCode, promoPrice);
      if (res.valid && res.coupon) {
        applyCoupon(res.coupon);
      }
    }

    navigate('/checkout');
  };

  const { storeConfig } = useStoreConfig();
  const theme = storeConfig?.theme || {};
  const colors = theme.colors || {};
  const buttons = theme.buttons || {};
  const heroStyle = theme.universalArchetype?.heroStyle || 'luxury_editorial';
  const layout = theme.layout || {};
  const sectionRhythm = layout.sectionRhythm || 'balanced';
  const rhythmConfig = SECTION_RHYTHM_MAP[sectionRhythm] || SECTION_RHYTHM_MAP.balanced;

  const btnPadding = buttons.spacing === 'compact' ? '6px 14px' : buttons.spacing === 'spacious' ? '12px 28px' : '10px 22px';
  const btnShadow = BUTTON_SHADOW_MAP[buttons.shadow] || 'none';

  const primaryBtnStyle = {
    backgroundColor: colors.primary || '#58111A',
    color: '#FFFFFF',
    borderRadius: buttons.borderRadius || '14px',
    borderWidth: buttons.borderWidth || '1px',
    borderStyle: buttons.borderStyle || 'solid',
    borderColor: buttons.borderColor || colors.accent || 'transparent',
    textTransform: buttons.textTransform || 'uppercase',
    boxShadow: btnShadow,
    padding: btnPadding,
    transition: 'all 0.2s ease-in-out'
  };

  const outlineBtnStyle = {
    backgroundColor: 'transparent',
    color: colors.textPrimary || '#1A1414',
    borderRadius: buttons.borderRadius || '14px',
    borderWidth: buttons.borderWidth || '1px',
    borderStyle: buttons.borderStyle || 'solid',
    borderColor: buttons.borderColor || colors.border || '#D4AF37',
    textTransform: buttons.textTransform || 'uppercase',
    boxShadow: btnShadow,
    padding: btnPadding,
    transition: 'all 0.2s ease-in-out'
  };

  return (
    <div className="flex flex-col w-full bg-surface" data-testid="storefront-home-page" data-hero-style={heroStyle}>
      {/* 1. DYNAMIC UNIVERSAL HERO STAGE */}
      {heroStyle === 'modern_minimal' ? (
        /* Modern Minimal Centered Hero */
        <section className="px-6 py-20 text-center border-b flex flex-col items-center justify-center max-w-5xl mx-auto w-full" style={{ borderColor: colors.border }}>
          <span className="text-xs uppercase font-bold tracking-widest px-3.5 py-1 rounded-full border mb-4 shadow-2xs" style={{ borderColor: colors.border, color: colors.textMuted }}>
            {t('heroBadge') || 'EXCLUSIVE RESERVE'}
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold leading-tight font-theme-headline" style={{ color: colors.textPrimary }}>
            {t('heroTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-4 max-w-lg leading-relaxed">
            {t('heroSubtitle')}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
            <Link to="/collections?category=Honey" style={primaryBtnStyle} className="font-bold flex items-center gap-2 hover:opacity-90 active:scale-95">
              <span>{formatButtonText(t('exploreReserve'), buttons.textTransform)}</span>
              <span className="material-symbols-outlined text-sm">{isRTL ? 'arrow_back' : 'arrow_forward'}</span>
            </Link>
            <Link to="/gift-box" style={outlineBtnStyle} className="font-semibold hover:bg-black/5 active:scale-95">
              <span>{formatButtonText(t('bespokeGiftAtelier'), buttons.textTransform)}</span>
            </Link>
          </div>
        </section>
      ) : heroStyle === 'bold_showcase' ? (
        /* Bold Showcase Asymmetric Spotlight Hero */
        <section className="px-4 sm:px-8 py-10 max-w-7xl mx-auto w-full">
          <div className="p-8 sm:p-12 rounded-3xl border shadow-xl grid grid-cols-1 md:grid-cols-12 gap-8 items-center" style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
            <div className="md:col-span-7 flex flex-col items-start gap-4">
              <span className="px-3.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider shadow-xs" style={{ backgroundColor: colors.accent, color: '#000' }}>
                {t('heroBadge') || 'ROYAL HARVEST'}
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight font-theme-headline" style={{ color: colors.textPrimary }}>
                {t('heroTitle')}
              </h1>
              <p className="text-xs sm:text-sm max-w-md leading-relaxed" style={{ color: colors.textMuted }}>
                {t('heroSubtitle')}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to="/collections?category=Honey" style={primaryBtnStyle} className="font-bold flex items-center gap-2 hover:opacity-90 active:scale-95">
                  <span>{formatButtonText(t('exploreReserve'), buttons.textTransform)}</span>
                  <span className="material-symbols-outlined text-sm">{isRTL ? 'arrow_back' : 'arrow_forward'}</span>
                </Link>
                <Link to="/gift-box" style={outlineBtnStyle} className="font-semibold hover:bg-black/5 active:scale-95">
                  <span>{formatButtonText(t('bespokeGiftAtelier'), buttons.textTransform)}</span>
                </Link>
              </div>
            </div>

            <div className="md:col-span-5 flex justify-center">
              <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-2xl p-6 shadow-2xl flex items-center justify-center relative overflow-hidden bg-white" style={{ border: `2px solid ${colors.accent}` }}>
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg"
                  alt="Spotlight Product"
                  className="w-full h-full object-contain filter drop-shadow-md hover:scale-105 transition-transform"
                />
              </div>
            </div>
          </div>
        </section>
      ) : heroStyle === 'boutique_artisan' ? (
        /* Boutique Artisan Framed Canvas Hero */
        <section className="px-4 sm:px-8 py-8 max-w-7xl mx-auto w-full">
          <div className="rounded-3xl p-6 sm:p-12 border-2 border-dashed flex flex-col md:flex-row items-center justify-between gap-8 shadow-sm" style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
            <div className="flex flex-col items-start gap-4 max-w-lg">
              <span className="text-xs uppercase font-bold tracking-widest px-3 py-1 rounded-full text-white" style={{ backgroundColor: colors.primary }}>
                {t('heroArabicTag') || 'ORGANIC HARVEST'}
              </span>
              <h1 className="text-3xl sm:text-5xl font-bold font-theme-headline leading-tight" style={{ color: colors.textPrimary }}>
                {t('heroTitle')}
              </h1>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: colors.textMuted }}>
                {t('heroSubtitle')}
              </p>
              <div className="flex items-center gap-3 pt-2">
                <Link to="/collections?category=Honey" style={primaryBtnStyle} className="font-bold active:scale-95">
                  {formatButtonText(t('exploreReserve'), buttons.textTransform)}
                </Link>
                <Link to="/gift-box" style={outlineBtnStyle} className="font-semibold active:scale-95">
                  {formatButtonText(t('bespokeGiftAtelier'), buttons.textTransform)}
                </Link>
              </div>
            </div>
            <div className="w-full md:w-96 h-72 rounded-2xl overflow-hidden shadow-lg border relative" style={{ borderColor: colors.border }}>
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg"
                alt="Artisan Honey"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>
      ) : heroStyle === 'neo_brutalist' ? (
        /* Neo Brutalist High Impact Grid Hero */
        <section className="px-4 sm:px-8 py-8 max-w-7xl mx-auto w-full">
          <div className="border-4 border-black p-8 sm:p-14 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-white flex flex-col gap-5">
            <span className="px-3 py-1 bg-black text-white font-mono text-xs font-bold uppercase w-fit">
              {t('heroBadge') || 'DROP 2026'}
            </span>
            <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tight text-black font-theme-headline">
              {t('heroTitle')}
            </h1>
            <p className="text-xs sm:text-sm font-mono max-w-xl text-black">
              {t('heroSubtitle')}
            </p>
            <div className="flex flex-wrap gap-4 pt-3">
              <Link to="/collections?category=Honey" style={{ ...primaryBtnStyle, backgroundColor: '#000', color: '#fff', borderRadius: '0px', borderWidth: '3px', borderColor: '#000', padding: '14px 28px' }} className="font-black text-xs active:scale-95">
                {formatButtonText(t('exploreReserve'), buttons.textTransform)}
              </Link>
              <Link to="/gift-box" style={{ ...outlineBtnStyle, borderRadius: '0px', borderWidth: '3px', borderColor: '#000', color: '#000', padding: '14px 28px' }} className="font-black text-xs active:scale-95">
                {formatButtonText(t('bespokeGiftAtelier'), buttons.textTransform)}
              </Link>
            </div>
          </div>
        </section>
      ) : (
        /* Classic Luxury Editorial Split Hero (Default) */
        <section className="relative px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Main Hero Slider / Banner (8 cols) */}
            <div className="lg:col-span-8 rounded-[14px] overflow-hidden relative min-h-[460px] md:min-h-[520px] flex flex-col justify-end p-6 md:p-12 border border-gold-border/30 shadow-xl group">
              {/* Background Image */}
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-105"
                style={{
                  backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg')`
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-noir/95 via-charcoal-noir/65 to-transparent" />

              {/* Top Tag */}
              <div className={`absolute top-6 ${isRTL ? 'right-6 md:right-8' : 'left-6 md:left-8'} flex items-center gap-2 z-10`}>
                <span className="px-3 py-1 bg-gold-burnished text-charcoal-noir text-[11px] font-label-caps uppercase tracking-widest font-bold rounded-[10px] shadow-sm">
                  {t('heroBadge')}
                </span>
                <span className="px-3 py-1 bg-charcoal-noir/80 text-gold-radiant text-[11px] font-label-caps uppercase tracking-wider rounded-[10px] border border-gold-border/40 backdrop-blur-sm hidden sm:inline">
                  {isRTL ? '⚡ توصيل في نفس اليوم بدبي' : '⚡ Same-Day Dubai Delivery'}
                </span>
              </div>

              {/* Hero Copy */}
              <div className="max-w-xl text-left z-10">
                <span className="font-headline-sm text-sm md:text-base text-gold-radiant font-semibold tracking-wider block mb-2">
                  {t('heroArabicTag')}
                </span>
                <h1 className="font-headline-lg text-3xl sm:text-4xl md:text-5xl text-cream-alabaster font-normal leading-tight drop-shadow-md">
                  {t('heroTitle')}
                </h1>
                <p className="font-body-sm text-xs sm:text-sm text-cream-alabaster/90 mt-3 leading-relaxed max-w-lg">
                  {t('heroSubtitle')}
                </p>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 mt-6">
                  <Link
                    to="/collections?category=Honey"
                    style={primaryBtnStyle}
                    className="flex items-center gap-2 active:scale-95 transition-all"
                  >
                    <span>{formatButtonText(t('exploreReserve'), buttons.textTransform)}</span>
                    <span className="material-symbols-outlined text-sm">
                      {isRTL ? 'arrow_back' : 'arrow_forward'}
                    </span>
                  </Link>
                  <Link
                    to="/gift-box"
                    style={{
                      ...outlineBtnStyle,
                      color: '#FFFFFF',
                      borderColor: 'rgba(212, 175, 55, 0.6)',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)'
                    }}
                    className="backdrop-blur-sm transition-all active:scale-95"
                  >
                    {formatButtonText(t('bespokeGiftAtelier'), buttons.textTransform)}
                  </Link>
                </div>
              </div>
            </div>

            {/* Right WoodMart Side Promos (4 cols) */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              {/* Side Card 1: Stuffed Dates & Confectionery */}
              <div className="flex-1 rounded-[14px] overflow-hidden relative p-6 flex flex-col justify-end border border-gold-border/30 shadow-md group min-h-[220px]">
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                  style={{
                    backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuDBOIypwyyq-CAJ339_MyE9NL1bEw8NFJEXmAdZiLOyiCmLTQg5hbhEw6opf7vrO54wbqoew2FFfjW-hXGyOSQGHZAJbf6gNx0kSyjbhmMiu1T1DTDqlYd0UqyhqOk9yBin6faN6Y3J3MoTUtBo3re198nyMS414FdYiZhbdjBdC-JvinIcjN6KHQKbpy5vW6pRj3Gm9Yo3W8enY0RIXlzKTB-fvp5QvoaqWn3ltWbT0c1FHeH36SbSQg')`
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-noir/95 via-charcoal-noir/50 to-transparent" />

                <div className="relative z-10">
                  <span className="text-[10px] font-label-caps text-gold-radiant uppercase tracking-widest font-bold">
                    {t('sideCard1Category')}
                  </span>
                  <h3 className="font-headline-sm text-xl text-cream-alabaster font-normal mt-1">
                    {t('sideCard1Title')}
                  </h3>
                  <p className="text-[11px] text-cream-alabaster/80 font-body-sm mt-0.5">
                    {t('sideCard1Desc')}
                  </p>
                  <Link
                    to="/collections?category=Dates%20%26%20Sweets"
                    className="mt-3 text-xs text-gold-radiant font-semibold hover:underline flex items-center gap-1"
                  >
                    <span>{t('sideCard1Link')}</span>
                    <span className="material-symbols-outlined text-sm">
                      {isRTL ? 'chevron_left' : 'chevron_right'}
                    </span>
                  </Link>
                </div>
              </div>

              {/* Side Card 2: Bespoke VIP Coffrets */}
              <div className="flex-1 rounded-[14px] overflow-hidden relative p-6 flex flex-col justify-end border border-gold-border/30 shadow-md group min-h-[220px]">
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                  style={{
                    backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCIJ-xkHU13iTXAL7EmS_a58SsLjws2xFav1QXQaS2YWu_STlAzuGmytrKOTuTZPXMLwdIGC-RyGgoOo_y8QM5Ge00owAF_JRCU89fXwem0ROyIg7pBXvATvWBogj8syPYY9x1JOW0f41kNB1fiiIHu2vgqVbpu9crhvDtNun4StFpZFaN_cmXzS_4CkSV-A7tu72GPJrYO0uNjTc21qZ4bc-fyIhCyF9f72EeJ93SDqNb1sTYe3573Ug')`
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-noir/95 via-charcoal-noir/50 to-transparent" />

                <div className="relative z-10">
                  <span className="text-[10px] font-label-caps text-gold-radiant uppercase tracking-widest font-bold">
                    {t('sideCard2Category')}
                  </span>
                  <h3 className="font-headline-sm text-xl text-cream-alabaster font-normal mt-1">
                    {t('sideCard2Title')}
                  </h3>
                  <p className="text-[11px] text-cream-alabaster/80 font-body-sm mt-0.5">
                    {t('sideCard2Desc')}
                  </p>
                  <Link
                    to="/gift-box"
                    className="mt-3 text-xs text-gold-radiant font-semibold hover:underline flex items-center gap-1"
                  >
                    <span>{t('sideCard2Link')}</span>
                    <span className="material-symbols-outlined text-sm">
                      {isRTL ? 'chevron_left' : 'chevron_right'}
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* IMPERIAL PRIVILEGE & ACTIVE PROMOTIONAL PRIVILEGES BANNER */}
      {storefrontSettings?.isComplimentaryGiftActive !== false && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 w-full">
          <div className="bg-gradient-to-r from-[#350812] via-[#480d19] to-[#350812] text-cream-alabaster rounded-2xl p-4 sm:p-5 border border-gold-border/40 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-center md:text-left">
              <div className="w-10 h-10 rounded-full bg-gold-burnished/20 border border-gold-burnished/40 flex items-center justify-center text-gold-radiant shrink-0">
                <span className="material-symbols-outlined text-[22px]">featured_seasonal_and_gifts</span>
              </div>
              <div className="flex flex-col">
                <span className="font-label-caps text-[10px] text-gold-radiant uppercase tracking-widest font-bold">
                  {language === 'AR' ? 'امتياز ملكي حصري' : 'Imperial Royal Privilege'}
                </span>
                <span className="text-xs sm:text-sm font-semibold text-white">
                  {language === 'AR'
                    ? `هدية مجانية فاخرة (${storefrontSettings?.complimentaryGiftNameArabic || 'قارورة تذوق عسل السدر الدوعني الملكي'}) عند الطلب بقيمة تتجاوز ${formatPrice(storefrontSettings?.complimentaryGiftThreshold || 500)}`
                    : `Complimentary ${storefrontSettings?.complimentaryGiftName || "Royal Sidr Tasting Flacon (50g)"} on orders above ${formatPrice(storefrontSettings?.complimentaryGiftThreshold || 500)}`}
                </span>
              </div>
            </div>

            {/* Active Coupon Privilege Chips */}
            {coupons && coupons.filter(c => c.isActive !== false).length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-label-caps text-gold-burnished uppercase font-bold">
                  {language === 'AR' ? 'كوبونات نشطة:' : 'Active Privileges:'}
                </span>
                {coupons.filter(c => c.isActive !== false).slice(0, 2).map((cpn) => (
                  <button
                    key={cpn.id}
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(cpn.code);
                      toast.success(language === 'AR' ? `تم نسخ الكوبون ${cpn.code}` : `Copied code ${cpn.code} to clipboard!`);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-burnished/20 hover:bg-gold-burnished/30 border border-gold-burnished/50 text-gold-radiant text-xs font-mono font-bold transition-all active:scale-95 cursor-pointer shadow-xs"
                    title="Click to copy coupon code"
                  >
                    <span>{cpn.code}</span>
                    <span className="text-[10px] font-sans text-amber-200">
                      ({cpn.discountType === 'percentage' ? `${cpn.discountValue}% OFF` : `-${formatPrice(cpn.discountValue)}`})
                    </span>
                    <span className="material-symbols-outlined text-[13px]">content_copy</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. WOODMART 4-PILLAR VALUE PROPOSITIONS BAR */}
      <section
        className="bg-cream-alabaster border-y border-gold-border/25 w-full transition-all"
        style={{
          paddingTop: `calc(${rhythmConfig.paddingY} / 1.5)`,
          paddingBottom: `calc(${rhythmConfig.paddingY} / 1.5)`,
          marginBottom: rhythmConfig.marginBottom
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3.5 p-2">
            <div className="w-12 h-12 rounded-[14px] bg-burgundy-royal/10 text-burgundy-royal flex items-center justify-center shrink-0 border border-burgundy-royal/20">
              <span className="material-symbols-outlined text-2xl">ac_unit</span>
            </div>
            <div>
              <h4 className="font-label-caps text-xs text-charcoal-noir uppercase tracking-wider font-bold">
                {t('chilledVansTitle')}
              </h4>
              <p className="text-[11px] text-charcoal-muted font-body-sm">
                {t('chilledVansDesc')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-2">
            <div className="w-12 h-12 rounded-[14px] bg-gold-burnished/15 text-charcoal-noir flex items-center justify-center shrink-0 border border-gold-burnished/30">
              <span className="material-symbols-outlined text-2xl">verified</span>
            </div>
            <div>
              <h4 className="font-label-caps text-xs text-charcoal-noir uppercase tracking-wider font-bold">
                {t('certifiedSidrTitle')}
              </h4>
              <p className="text-[11px] text-charcoal-muted font-body-sm">
                {t('certifiedSidrDesc')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-2">
            <div className="w-12 h-12 rounded-[14px] bg-burgundy-royal/10 text-burgundy-royal flex items-center justify-center shrink-0 border border-burgundy-royal/20">
              <span className="material-symbols-outlined text-2xl">featured_seasonal_and_gifts</span>
            </div>
            <div>
              <h4 className="font-label-caps text-xs text-charcoal-noir uppercase tracking-wider font-bold">
                {t('imperialGiftingTitle')}
              </h4>
              <p className="text-[11px] text-charcoal-muted font-body-sm">
                {t('imperialGiftingDesc')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-2">
            <div className="w-12 h-12 rounded-[14px] bg-gold-burnished/15 text-charcoal-noir flex items-center justify-center shrink-0 border border-gold-burnished/30">
              <span className="material-symbols-outlined text-2xl">lock</span>
            </div>
            <div>
              <h4 className="font-label-caps text-xs text-charcoal-noir uppercase tracking-wider font-bold">
                {t('stripeApplePayTitle')}
              </h4>
              <p className="text-[11px] text-charcoal-muted font-body-sm">
                {t('stripeApplePayDesc')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. WOODMART VISUAL CATEGORY GRID */}
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full transition-all"
        style={{
          paddingTop: rhythmConfig.paddingY,
          paddingBottom: rhythmConfig.paddingY,
          marginBottom: rhythmConfig.marginBottom
        }}
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-2">
          <div>
            <span className="text-xs font-label-caps text-gold-burnished uppercase tracking-widest font-bold">
              {t('hautePortfolios')}
            </span>
            <h2 className="font-headline-md text-3xl text-burgundy-royal font-normal mt-1">
              {t('curatedRoyalCategories')}
            </h2>
          </div>
          <Link
            to="/collections"
            className="text-xs font-label-caps text-charcoal-noir hover:text-burgundy-royal uppercase tracking-wider font-bold flex items-center gap-1"
          >
            <span>{t('viewAllCollections')}</span>
            <span className="material-symbols-outlined text-sm">
              {isRTL ? 'arrow_back' : 'arrow_forward'}
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {(storefrontSettings?.homepageCategoryTiles && storefrontSettings.homepageCategoryTiles.length > 0
            ? storefrontSettings.homepageCategoryTiles.filter(t => t.isActive !== false)
            : categoryTiles
          ).map((cat, idx) => (
            <Link
              key={cat.id || idx}
              to={cat.link}
              className="group relative rounded-[14px] overflow-hidden aspect-[4/5] flex flex-col justify-end p-6 border border-gold-border/30 shadow-md"
            >
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                style={{ backgroundImage: `url('${cat.image}')` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-noir/95 via-charcoal-noir/50 to-transparent" />

              <div className="relative z-10 flex flex-col">
                <span className="px-2 py-0.5 bg-burgundy-royal text-gold-radiant text-[9px] font-label-caps uppercase rounded-[10px] tracking-wider font-bold self-start mb-2">
                  {isRTL ? cat.badgeAr : cat.badgeEn}
                </span>
                <h3 className="font-headline-sm text-xl text-cream-alabaster font-normal group-hover:text-gold-radiant transition-colors">
                  {isRTL ? cat.titleAr : cat.titleEn}
                </h3>
                <p className="text-xs text-cream-alabaster/80 font-body-sm mt-0.5">
                  {isRTL ? cat.subtitleAr : cat.subtitleEn}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. WOODMART TABBED PRODUCT SHOWCASE */}
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full transition-all"
        style={{
          paddingTop: rhythmConfig.paddingY,
          paddingBottom: rhythmConfig.paddingY,
          marginBottom: rhythmConfig.marginBottom
        }}
      >
        {/* Section Header & Tab Controls */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-label-caps text-gold-burnished uppercase tracking-widest font-bold">
            {t('theImperialCollection')}
          </span>
          <h2 className="font-headline-md text-3xl md:text-4xl text-burgundy-royal font-normal mt-1">
            {t('artisanalReserveHoneycomb')}
          </h2>
          <div className="w-16 h-0.5 bg-gold-burnished mx-auto mt-3" />
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8 border-b border-gold-border/20 pb-4">
          {[
            { id: 'FEATURED', label: t('tabFeatured') },
            { id: 'BEST_SELLERS', label: t('tabBestSellers') },
            { id: 'ROYAL_RESERVE', label: t('tabRoyalReserve') },
            { id: 'SWEETS', label: t('tabDatesGifting') }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2 rounded-[14px] text-xs font-label-caps uppercase tracking-wider font-bold transition-all ${activeTab === tab.id
                  ? 'bg-burgundy-royal text-cream-alabaster shadow-md'
                  : 'bg-surface-container-low text-charcoal-muted hover:text-charcoal-noir'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Products Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {getFilteredProducts().map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. WOODMART DEAL OF THE DAY COUNTDOWN BANNER WITH LIVE CURRENCY */}
      {storefrontSettings.isBannerActive !== false && (
        <section
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full transition-all"
          style={{
            paddingTop: rhythmConfig.paddingY,
            paddingBottom: rhythmConfig.paddingY,
            marginBottom: rhythmConfig.marginBottom
          }}
        >
          <div className="bg-gradient-to-r from-charcoal-espresso via-charcoal-noir to-charcoal-espresso text-cream-alabaster rounded-[14px] p-6 md:p-12 border border-gold-border/40 shadow-2xl relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-gold-burnished/10 rounded-full blur-3xl pointer-events-none" />

            {/* Left Details */}
            <div className="max-w-xl text-center lg:text-left">
              <span className="px-3 py-1 bg-burgundy-royal text-gold-radiant text-[10px] font-label-caps uppercase rounded-[10px] tracking-wider font-bold inline-block mb-3">
                {isRTL && storefrontSettings.bannerBadgeArabic ? storefrontSettings.bannerBadgeArabic : (storefrontSettings.bannerBadge || t('limitedBatchBannerBadge'))}
              </span>
              <h3 className="font-headline-lg text-2xl md:text-3xl font-normal leading-snug">
                {isRTL && storefrontSettings.bannerTitleArabic ? storefrontSettings.bannerTitleArabic : (storefrontSettings.bannerTitle || t('urgencyProductTitle'))}
              </h3>
              <p className="font-body-sm text-xs text-charcoal-muted mt-2 leading-relaxed">
                {isRTL && storefrontSettings.bannerDescriptionArabic ? storefrontSettings.bannerDescriptionArabic : (storefrontSettings.bannerDescription || t('urgencyProductDesc'))}
              </p>

              {/* Price comparison with live active currency */}
              <div className="flex items-baseline justify-center lg:justify-start gap-3 mt-4">
                <span className="font-headline-md text-3xl font-bold text-gold-radiant">
                  {formatPrice(storefrontSettings.dealPrice || 750)}
                </span>
                <span className="text-sm text-charcoal-muted line-through font-body-sm">
                  {formatPrice(storefrontSettings.originalPrice || 920)}
                </span>
                <span className="text-xs font-bold text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-[10px] border border-emerald-500/30">
                  {storefrontSettings.discountPercentage || '20% OFF'}
                </span>
              </div>

              {/* Inventory claim progress */}
              <div className="mt-5 max-w-sm mx-auto lg:mx-0">
                <div className="flex justify-between text-xs text-charcoal-muted mb-1.5 font-body-sm">
                  <span>{t('soldCount')}: <strong className="text-cream-alabaster">{storefrontSettings.soldCount || 41} {t('decanters')}</strong></span>
                  <span>{t('remainingCount')}: <strong className="text-gold-radiant">{storefrontSettings.remainingCount || 9} {t('decanters')}</strong></span>
                </div>
                <div className="w-full h-2 bg-charcoal-noir rounded-full overflow-hidden border border-gold-border/30">
                  <div
                    className="h-full bg-gradient-to-r from-gold-burnished to-gold-radiant rounded-full"
                    style={{ width: `${Math.min(100, Math.round(((storefrontSettings.soldCount || 41) / ((storefrontSettings.soldCount || 41) + (storefrontSettings.remainingCount || 9))) * 100))}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Linked Deal Product Spotlight Showcase */}
            {dealProduct?.imageUrl && (
              <div className="relative group shrink-0 hidden md:flex flex-col items-center">
                <div className="w-36 h-36 lg:w-44 lg:h-44 rounded-[14px] overflow-hidden border border-gold-border/60 shadow-2xl relative bg-charcoal-noir/80 p-2 flex items-center justify-center">
                  <img
                    src={dealProduct.imageUrl}
                    alt={dealProduct.name}
                    className="w-full h-full object-contain filter drop-shadow-md rounded-[10px] group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <span className="mt-2 text-center text-[10px] font-label-caps uppercase text-gold-radiant bg-charcoal-noir/90 px-2 py-0.5 rounded-[10px] border border-gold-border/30 font-bold max-w-[170px] truncate">
                  {dealProduct.name}
                </span>
              </div>
            )}

            {/* Right Countdown Boxes & Action */}
            <div className="flex flex-col items-center gap-5">
              <span className="text-xs font-label-caps text-gold-burnished uppercase tracking-widest font-semibold">
                {t('allocationClosesIn')}
              </span>

              {/* Countdown Flip Units */}
              <div className="flex items-center gap-3" dir="ltr">
                <div className="w-16 h-16 rounded-[14px] bg-charcoal-noir/90 border border-gold-border/40 flex flex-col items-center justify-center shadow-lg">
                  <span className="font-headline-md text-2xl font-bold text-cream-alabaster">
                    {String(timeLeft.hours).padStart(2, '0')}
                  </span>
                  <span className="text-[9px] font-label-caps uppercase text-charcoal-muted">{t('hours')}</span>
                </div>
                <span className="text-gold-burnished text-xl font-bold">:</span>
                <div className="w-16 h-16 rounded-[14px] bg-charcoal-noir/90 border border-gold-border/40 flex flex-col items-center justify-center shadow-lg">
                  <span className="font-headline-md text-2xl font-bold text-cream-alabaster">
                    {String(timeLeft.minutes).padStart(2, '0')}
                  </span>
                  <span className="text-[9px] font-label-caps uppercase text-charcoal-muted">{t('mins')}</span>
                </div>
                <span className="text-gold-burnished text-xl font-bold">:</span>
                <div className="w-16 h-16 rounded-[14px] bg-charcoal-noir/90 border border-gold-border/40 flex flex-col items-center justify-center shadow-lg">
                  <span className="font-headline-md text-2xl font-bold text-gold-radiant">
                    {String(timeLeft.seconds).padStart(2, '0')}
                  </span>
                  <span className="text-[9px] font-label-caps uppercase text-charcoal-muted">{t('secs')}</span>
                </div>
              </div>

              <button
                onClick={handle1ClickReserve}
                style={{
                  ...primaryBtnStyle,
                  padding: '12px 28px'
                }}
                className="w-full sm:w-auto font-bold active:scale-95 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <span className="material-symbols-outlined text-base">bolt</span>
                <span>{formatButtonText(t('oneClickReserve'), buttons.textTransform)}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 5.5 VIP MASTER SOMMELIER & CONCIERGE ATELIER */}
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full transition-all"
        style={{
          paddingTop: rhythmConfig.paddingY,
          paddingBottom: rhythmConfig.paddingY,
          marginBottom: rhythmConfig.marginBottom
        }}
      >
        <div className="bg-gradient-to-r from-[#201a1e] via-[#2a2227] to-[#201a1e] rounded-2xl border border-gold-border/30 p-6 md:p-10 shadow-xl flex flex-col md:flex-row items-center gap-8 text-cream-alabaster">
          {/* Sommelier Photo */}
          <div className="relative shrink-0">
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden border-2 border-gold-burnished/60 shadow-xl p-1 bg-[#151214]">
              <img
                src={storefrontSettings?.sommelierAvatarUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAfaHQI-1Yz5VYL6KvdHASYYnprHQJwiStZ_u1dLQehV_UqJAGIhw9NZr-h5CA3s5Y7zMpL0Zo_jxPJ7tUWDHi4C2sifNDPJyOx-z279lUT60LJZOATC10yEjULmNR_4RmsiBj3V-MXVrtiR6tGfi7tSEj4ETtboeWn5ezAKJNZrZiSpebyZwsxXmkNIFl_CqqU9eb9WsRnCEKHduz7JHutpaGbAhCmhQ6wDhg4VZqT1aYiFuJ7oI3z2A'}
                alt={storefrontSettings?.sommelierName || 'H.E. Tareq Al-Husseini'}
                className="w-full h-full object-cover rounded-xl"
              />
            </div>
            <span className="absolute -bottom-2 inset-x-0 mx-auto w-max px-2.5 py-0.5 bg-burgundy-royal border border-gold-burnished/40 text-gold-radiant text-[9px] font-label-caps uppercase rounded-full font-bold shadow-md">
              {language === 'AR' ? 'كبير السقاة' : 'GRAND MASTER SOMMELIER'}
            </span>
          </div>

          {/* Sommelier Bio & Protocol Booking */}
          <div className="flex-1 text-center md:text-left">
            <span className="text-xs font-label-caps text-gold-burnished uppercase tracking-widest font-bold">
              {storefrontSettings?.sommelierTitle || 'Dubai Flagship Cellar Master'}
            </span>
            <h3 className="font-headline-lg text-2xl sm:text-3xl font-bold text-white mt-1">
              {storefrontSettings?.sommelierName || 'H.E. Tareq Al-Husseini'}
            </h3>
            <p className="text-xs sm:text-sm text-charcoal-muted mt-2 leading-relaxed max-w-2xl font-body-sm">
              {language === 'AR'
                ? 'جلسات تذوق العسل الملكي النادر واستشارات الإهداء الدبلوماسي لقصور الضيافة والمجالس الرفيعة. خمسة محاصيل عسل خام معتقة بإشراف مباشر.'
                : 'Exclusive private guided tastings of 5 rare, unpasteurized reserve harvests tailored for diplomatic protocol, royal majlis gatherings, and bespoke connoisseurs.'}
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-5">
              <Link
                to="/concierge"
                style={{
                  ...primaryBtnStyle,
                  backgroundColor: colors.accent || '#C5A059',
                  color: '#1A1414',
                  padding: '10px 22px'
                }}
                className="text-xs font-bold active:scale-95 flex items-center gap-1.5 transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">wine_bar</span>
                <span>{language === 'AR' ? 'حجز جلسة تذوق خاصة' : formatButtonText('Reserve Private Tasting', buttons.textTransform)}</span>
              </Link>
              <a
                href={`https://wa.me/${(storefrontSettings?.whatsappNumber || '+971501234567').replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  ...outlineBtnStyle,
                  borderColor: colors.accent || 'rgba(212, 175, 55, 0.6)',
                  color: colors.accentLight || '#E5C158',
                  padding: '10px 20px'
                }}
                className="text-xs font-bold flex items-center gap-1.5 transition-all hover:bg-gold-burnished/10"
              >
                <span className="material-symbols-outlined text-[18px]">chat</span>
                <span>{language === 'AR' ? 'محادثة المساعد الخاص' : formatButtonText('WhatsApp Concierge', buttons.textTransform)}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 5.6 BOUTIQUE SALONS & PHYSICAL FLAGSHIPS */}
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full transition-all"
        style={{
          paddingTop: rhythmConfig.paddingY,
          paddingBottom: rhythmConfig.paddingY,
          marginBottom: rhythmConfig.marginBottom
        }}
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 gap-2">
          <div>
            <span className="text-xs font-label-caps text-gold-burnished uppercase tracking-widest font-bold">
              {language === 'AR' ? 'صالات العرض الحصرية' : 'FLAGSHIP DESTINATIONS'}
            </span>
            <h2 className="font-headline-md text-2xl sm:text-3xl text-burgundy-royal font-normal mt-1">
              {language === 'AR' ? 'صالونات ومتاجر السلطان' : 'Boutique Salons & Flagships'}
            </h2>
          </div>
          <Link
            to="/concierge"
            className="text-xs font-label-caps text-charcoal-noir hover:text-burgundy-royal uppercase tracking-wider font-bold flex items-center gap-1"
          >
            <span>{language === 'AR' ? 'خدمات الاستقبال والبروتوكول' : 'Book a Salon Appointment'}</span>
            <span className="material-symbols-outlined text-sm">
              {isRTL ? 'arrow_back' : 'arrow_forward'}
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(storefrontSettings?.boutiqueSalons && storefrontSettings.boutiqueSalons.length > 0
            ? storefrontSettings.boutiqueSalons.filter(s => s.isActive !== false)
            : [
                {
                  id: 'salon-1',
                  nameEn: 'The Dubai Mall Flagship',
                  nameAr: 'متجر دبي مول الرئيسي',
                  locationEn: 'Fashion Avenue, Ground Level',
                  locationAr: 'جناح الأزياء (فاشن أفينيو)، الطابق الأرضي',
                  hoursEn: 'Daily: 10:00 AM – 12:00 AM',
                  hoursAr: 'يومياً: 10:00 صباحاً – 12:00 منتصف الليل',
                  phone: '+971 4 362 7500'
                },
                {
                  id: 'salon-2',
                  nameEn: 'Mall of the Emirates Salon',
                  nameAr: 'صالون مول الإمارات',
                  locationEn: 'VIP Grand Hall, Level 1',
                  locationAr: 'القاعة الكبرى للشخصيات الهامة، الطابق الأول',
                  hoursEn: 'Daily: 10:00 AM – 11:00 PM',
                  hoursAr: 'يومياً: 10:00 صباحاً – 11:00 مساءً',
                  phone: '+971 4 409 9000'
                },
                {
                  id: 'salon-3',
                  nameEn: 'The LULU Mall Flagship',
                  nameAr: 'متجر لولو مول الرئيسي',
                  locationEn: 'Food floor, first floor',
                  locationAr: 'طابق المأكولات، الطابق الأول',
                  hoursEn: 'Daily: 10:00 AM – 11:00 PM',
                  hoursAr: 'يومياً: 10:00 صباحاً – 11:00 مساءً',
                  phone: '+971 4 000 0000'
                }
              ]
          ).map((salon) => (
            <div
              key={salon.id}
              className="bg-surface-container-lowest rounded-2xl p-5 border border-gold-border/30 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
            >
              <div>
                <span className="text-[10px] font-label-caps text-gold-burnished uppercase tracking-widest font-bold">
                  {language === 'AR' ? 'وجهة رسمية' : 'OFFICIAL SALON'}
                </span>
                <h3 className="font-headline-sm text-lg font-bold text-burgundy-royal mt-0.5">
                  {language === 'AR' && salon.nameAr ? salon.nameAr : salon.nameEn}
                </h3>
                <p className="text-xs text-charcoal-muted mt-1 font-body-sm">
                  {language === 'AR' && salon.locationAr ? salon.locationAr : salon.locationEn}
                </p>
                <div className="mt-2 text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>{language === 'AR' && salon.hoursAr ? salon.hoursAr : salon.hoursEn}</span>
                </div>
              </div>

              {salon.phone && (
                <a
                  href={`tel:${salon.phone.replace(/[^0-9+]/g, '')}`}
                  className="w-full py-2 px-3 rounded-lg bg-cream-parchment hover:bg-gold-light/20 text-charcoal-noir text-xs font-bold flex items-center justify-center gap-1.5 border border-gold-border/30 transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">call</span>
                  <span>{salon.phone}</span>
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 6. WOODMART CLIENT REVIEWS / ROYAL TESTIMONIALS */}
      <section className="bg-cream-parchment/60 border-t border-gold-border/20 py-14 mt-6 w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs font-label-caps text-gold-burnished uppercase tracking-widest font-bold">
            {t('patronTestimonials')}
          </span>
          <h2 className="font-headline-md text-3xl text-burgundy-royal font-normal mt-1">
            {t('reveredAcrossTheEmirates')}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10 text-left">
            <div className="bg-surface-container-lowest p-6 rounded-[14px] border border-gold-border/25 shadow-xs">
              <div className="flex text-gold-burnished text-sm mb-3">★★★★★</div>
              <p className="font-body-sm text-xs text-charcoal-muted leading-relaxed italic">
                {isRTL
                  ? '"وصل عسل السدر الدوعني في مركبة مبردة إلى نخلة جميرا في أقل من 3 ساعات. الصندوق الخشبي الفاخر والختم الشمعي الذهبي تجربة لا مثيل لها في دبي."'
                  : '"The Sidr Do\'ani honey arrived in a refrigerated van in Palm Jumeirah in under 3 hours. The wooden presentation coffret and gold wax seal are unmatched in Dubai."'}
              </p>
              <div className="mt-4 pt-4 border-t border-gold-border/15">
                <strong className="font-headline-sm text-sm text-charcoal-noir block">
                  {isRTL ? 'سعادة طارق النعيمي' : 'H.E. Tariq Al-Nuaimi'}
                </strong>
                <span className="text-[10px] font-label-caps text-gold-burnished uppercase">
                  {isRTL ? 'نخلة جميرا، دبي' : 'Palm Jumeirah, Dubai'}
                </span>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-6 rounded-[14px] border border-gold-border/25 shadow-xs">
              <div className="flex text-gold-burnished text-sm mb-3">★★★★★</div>
              <p className="font-body-sm text-xs text-charcoal-muted leading-relaxed italic">
                {isRTL
                  ? '"طلبنا 50 صندوق هدايا مخصص بالخط العربي لإهداءات شهر رمضان التنفيذية. أذهلت بطاقات الخط العربي والتمور المحشوة جميع شركائنا."'
                  : '"We ordered 50 bespoke monogrammed gift boxes for our executive Ramadan gifting. The calligraphy cards and stuffed Medjool dates left our clients completely captivated."'}
              </p>
              <div className="mt-4 pt-4 border-t border-gold-border/15">
                <strong className="font-headline-sm text-sm text-charcoal-noir block">
                  {isRTL ? 'فاطمة الفلاسي' : 'Fatima Al-Falasi'}
                </strong>
                <span className="text-[10px] font-label-caps text-gold-burnished uppercase">
                  {isRTL ? 'مركز دبي المالي العالمي' : 'DIFC Executive Group'}
                </span>
              </div>
            </div>

            <div className="bg-surface-container-lowest p-6 rounded-[14px] border border-gold-border/25 shadow-xs">
              <div className="flex text-gold-burnished text-sm mb-3">★★★★★</div>
              <p className="font-body-sm text-xs text-charcoal-muted leading-relaxed italic">
                {isRTL
                  ? '"عسل الجبل الأبيض يتميز بقوام مخملي ناعم يذوب في الفم برقة لا توصف. نقاوة لا تضاهى تمثل قمة الحرفية الجبلية العريقة."'
                  : '"The white mountain honey has a silky whipped consistency that melts on the tongue like velvet. You can truly taste the purity and alpine craftsmanship."'}
              </p>
              <div className="mt-4 pt-4 border-t border-gold-border/15">
                <strong className="font-headline-sm text-sm text-charcoal-noir block">
                  {isRTL ? 'د. منصور الكتبي' : 'Dr. Mansoor Al-Ketbi'}
                </strong>
                <span className="text-[10px] font-label-caps text-gold-burnished uppercase">
                  {isRTL ? 'أبوظبي' : 'Abu Dhabi'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
