import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useLocalization } from '../context/LocalizationContext';
import { useStorefrontSettings } from '../hooks/useStorefrontSettings';
import { useCategories } from '../hooks/useCategories';
import { useStoreConfig } from '../context/StoreConfigContext';

// Fallback curated quick-nav categories matching screenshot
const DEFAULT_NAV_ITEMS = [
  {
    id: 'nav-1',
    titleEn: 'Royal Sidr',
    titleAr: 'عسل سدر دوعني',
    subtitleEn: "Do'ani",
    subtitleAr: 'دوعني ملكي',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg',
    link: '/collections?category=Honey',
    badge: '',
    isActive: true
  },
  {
    id: 'nav-2',
    titleEn: 'Stuffed Dates',
    titleAr: 'تمور محشوة فاخرة',
    subtitleEn: 'Medjool Reserve',
    subtitleAr: 'مجدول ملكي',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAREnQImJsNdn-dkjD4m22pYjPo7axdIEcK3mwCFD1leXrqZCMdxgC11CEZpa2GjNfEsG3JgxfM8k_CPZJBkx8mhRFUQu0D7iDB59qfCGBdJI_aH8WQc813J8dEEOI7tAtek8wy7H2iSZKfRnF6OmqDwFRnoA8aPvw8I0fFJdoxegIP87TQmjrAzN3uN68IL5CwfTJ_h52a8Z7YQVLVjs8BcEKryXEglKSmelwsCoMi6A59iA-_1Dq5yw',
    link: '/collections?category=Dates%20%26%20Sweets',
    badge: '',
    isActive: true
  },
  {
    id: 'nav-3',
    titleEn: 'Baklava',
    titleAr: 'بقلاوة تركية',
    subtitleEn: 'Hand-Rolled',
    subtitleAr: 'صناعة يدوية',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAvj-01afO3kMEBeghwc2tmn8iKS7VCc3RTTZ54i0BkGb5Y0niN3S4sR4tPXF7ZRLC09HfjXVbOBba4VKsgr6uZStwHxxAeVyDk0TNhzlZuKefPcyiZ42mj80aqXP6PfnkMkz4FeAzasf3OBMQ3d9eJfIkWTHMF406otNP7vsbPTpEjk_y9fHG9u5g8b8dxQ6H91mad6GcuGPz5dLgvkisKJw13SLso-xGuNO0bUE0kHl42QVSEW1d5MQ',
    link: '/collections?category=Dates%20%26%20Sweets',
    badge: '',
    isActive: true
  },
  {
    id: 'nav-4',
    titleEn: 'Prestige Box',
    titleAr: 'صندوق الهدايا الملكي',
    subtitleEn: 'Atelier Gifting',
    subtitleAr: 'أتيليه الإهداء',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCIJ-xkHU13iTXAL7EmS_a58SsLjws2xFav1QXQaS2YWu_STlAzuGmytrKOTuTZPXMLwdIGC-RyGgoOo_y8QM5Ge00owAF_JRCU89fXwem0ROyIg7pBXvATvWBogj8syPYY9x1JOW0f41kNB1fiiIHu2vgqVbpu9crhvDtNun4StFpZFaN_cmXzS_4CkSV-A7tu72GPJrYO0uNjTc21qZ4bc-fyIhCyF9f72EeJ93SDqNb1sTYe3573Ug',
    link: '/gift-box',
    badge: 'HOT',
    isActive: true
  },
  {
    id: 'nav-5',
    titleEn: 'VIP Concierge',
    titleAr: 'الكونسيرج الخاص',
    subtitleEn: 'Royal Protocol',
    subtitleAr: 'بروتوكول دبلوماسي',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB3KBRbT2oUkXELwSwY9YjJZ-fIUizNBnTSIRaK3k6DB7K-BXZwwSKdyTkfrsfQ52g4NsAUun33HP9bEwRV21LdL1zwPbk69NoftCiPRyehhH4I-5aZQLFOI3DO2wQzLbBysK581ZDcWDbQMu5FVLp3l_SDsBsgotKQkXGUxROL0GIMUagCvfnWTl1qsP2nKdv4uMkVNrl0yd3eehEux9H-OvWNMWvTXzJ9OTnC1RQ6FOslS_0UHsP1Ww',
    link: '/concierge',
    badge: '',
    isActive: true
  },
  {
    id: 'nav-6',
    titleEn: 'Limited Reserve',
    titleAr: 'محصول ملكي نادر',
    subtitleEn: 'Imperial Cellar',
    subtitleAr: 'مستودع الملوك',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg',
    link: '/collections?category=Honey',
    badge: 'SALE',
    isActive: true
  }
];

const CURRENCY_LIST = [
  { code: 'AED', flag: '🇦🇪', label: 'AED' },
  { code: 'USD', flag: '🇺🇸', label: 'USD' },
  { code: 'SAR', flag: '🇸🇦', label: 'SAR' },
  { code: 'EUR', flag: '🇪🇺', label: 'EUR' }
];

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  const { cartCount, cartTotal } = useCart();
  const { wishlistCount } = useWishlist();
  const { currentUser, userProfile, signOut } = useAuth();
  const { language, setLanguage, currency, setCurrency, formatPrice, isRTL, t } = useLocalization();
  const { settings: storefrontSettings } = useStorefrontSettings();
  const { categories: firestoreCategories } = useCategories();
  const { storeConfig } = useStoreConfig();

  const storeName = storeConfig?.identity?.name || 'AL SULTAN';
  const storeTagline = storeConfig?.identity?.tagline || 'HAUTE CONFECTIONERY & PERFUMES • DUBAI';
  const storeLogo = storeConfig?.identity?.logoUrl || '/logo.png';

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSearchCategory, setSelectedSearchCategory] = useState('All');
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isMobileCategoryDropdownOpen, setIsMobileCategoryDropdownOpen] = useState(false);
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const searchDropdownRef = useRef(null);
  const mobileSearchDropdownRef = useRef(null);
  const currencyDropdownRef = useRef(null);
  const accountDropdownRef = useRef(null);

  // Close popovers on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchDropdownRef.current && !searchDropdownRef.current.contains(e.target)) {
        setIsCategoryDropdownOpen(false);
      }
      if (mobileSearchDropdownRef.current && !mobileSearchDropdownRef.current.contains(e.target)) {
        setIsMobileCategoryDropdownOpen(false);
      }
      if (currencyDropdownRef.current && !currencyDropdownRef.current.contains(e.target)) {
        setIsCurrencyDropdownOpen(false);
      }
      if (accountDropdownRef.current && !accountDropdownRef.current.contains(e.target)) {
        setIsAccountDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) {
      params.set('search', searchQuery.trim());
    }
    if (selectedSearchCategory && selectedSearchCategory !== 'All') {
      params.set('category', selectedSearchCategory);
    }
    navigate(`/collections?${params.toString()}`);
  };

  // Nav items from admin settings or fallback
  const navItems = (storefrontSettings?.navigationBarItems && storefrontSettings.navigationBarItems.length > 0)
    ? storefrontSettings.navigationBarItems.filter(item => item.isActive !== false)
    : DEFAULT_NAV_ITEMS;

  // Active user display name
  const displayName = currentUser?.displayName || userProfile?.name || currentUser?.email?.split('@')[0] || 'Patron';

  // Dynamic category options for dropdown loaded directly from Firestore
  const dynamicCategories = firestoreCategories && firestoreCategories.length > 0
    ? [...new Set(firestoreCategories.map(c => (c.name || c.title || c.titleEn || '').trim()).filter(Boolean))]
    : [];
  const categoryOptions = ['All', ...dynamicCategories];

  const navbarStyle = storeConfig?.theme?.universalArchetype?.navbarStyle || 'classic_luxury';
  const themeColors = storeConfig?.theme?.colors || {};

  // Alternate Archetype: Floating Glass Island Navbar
  if (navbarStyle === 'floating_glass') {
    return (
      <header className="sticky top-2 w-full z-50 px-4 sm:px-6 pointer-events-none" data-testid="storefront-navbar" data-navbar-style={navbarStyle}>
        <div className="max-w-6xl mx-auto rounded-full px-5 py-2.5 shadow-2xl backdrop-blur-md border flex items-center justify-between gap-4 pointer-events-auto transition-all"
             style={{ backgroundColor: 'rgba(255, 255, 255, 0.92)', borderColor: themeColors.border || 'rgba(0,0,0,0.1)' }}>
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            {storeLogo ? (
              <img src={storeLogo} alt={storeName} className="h-7 w-auto object-contain" />
            ) : null}
            <span className="font-bold text-sm tracking-wider uppercase font-theme-headline" style={{ color: themeColors.primary || '#0A3B2C' }}>
              {storeName}
            </span>
          </Link>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-6 text-xs font-semibold" style={{ color: themeColors.textPrimary || '#1A1414' }}>
            <Link to="/collections?category=Honey" className="hover:opacity-75 transition-opacity">Honey Reserve</Link>
            <Link to="/collections?category=Dates%20%26%20Sweets" className="hover:opacity-75 transition-opacity">Dates & Sweets</Link>
            <Link to="/gift-box" className="hover:opacity-75 transition-opacity">Bespoke Atelier</Link>
            <Link to="/concierge" className="hover:opacity-75 transition-opacity">VIP Concierge</Link>
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2.5">
            <button type="button" onClick={() => setLanguage(language === 'EN' ? 'AR' : 'EN')} className="px-2 py-0.5 rounded-full text-[10px] font-bold border">
              {language}
            </button>
            <Link to="/account" className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-700 hover:text-black">
              <span className="material-symbols-outlined text-sm">person</span>
            </Link>
            <Link to="/cart" className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white shadow-sm" style={{ backgroundColor: themeColors.primary || '#0A3B2C' }}>
              <span className="material-symbols-outlined text-[16px]">shopping_bag</span>
              <span>{cartCount}</span>
            </Link>
          </div>
        </div>
      </header>
    );
  }

  // Alternate Archetype: Minimal Clean Edge-to-Edge
  if (navbarStyle === 'minimal_clean') {
    return (
      <header className="sticky top-0 w-full z-50 bg-white/95 backdrop-blur-sm border-b transition-colors"
              style={{ borderColor: themeColors.border || '#E5E5E5', color: themeColors.textPrimary || '#111111' }}
              data-testid="storefront-navbar" data-navbar-style={navbarStyle}>
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-3">
            {storeLogo && <img src={storeLogo} alt={storeName} className="h-6 w-auto object-contain" />}
            <span className="font-bold text-sm sm:text-base tracking-widest uppercase font-theme-headline">
              {storeName}
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-xs font-medium uppercase tracking-wider">
            <Link to="/collections?category=Honey" className="hover:underline">Collection</Link>
            <Link to="/collections?category=Dates%20%26%20Sweets" className="hover:underline">Confectionery</Link>
            <Link to="/gift-box" className="hover:underline">Gifting</Link>
            <Link to="/concierge" className="hover:underline">Services</Link>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <button type="button" onClick={() => setLanguage(language === 'EN' ? 'AR' : 'EN')} className="hover:underline">
              {language}
            </button>
            <Link to="/cart" className="flex items-center gap-1 hover:underline">
              <span>BAG ({cartCount})</span>
            </Link>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 w-full max-w-full z-50 shadow-md overflow-x-hidden sm:overflow-visible" data-testid="storefront-navbar" data-navbar-style={navbarStyle}>
      {/* ============================================================== */}
      {/* TIER 1: TOP UTILITY TICKER BAR                                */}
      {/* ============================================================== */}
      <div 
        className="border-b border-black/20 text-cream-alabaster text-xs py-1.5 sm:py-2 px-3 sm:px-8 transition-colors w-full overflow-hidden"
        style={{ backgroundColor: 'var(--theme-header-ticker-bg, #420b17)' }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4 w-full">
          {/* Left: Language Toggle & Currency Dropdown */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Language Switcher Pill */}
            <div className="flex items-center bg-[#2d0710] rounded-full p-0.5 border border-[#6b1e2e]">
              <button
                type="button"
                onClick={() => setLanguage('EN')}
                className={`px-2 sm:px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold transition-all cursor-pointer ${
                  language === 'EN'
                    ? 'bg-[#d4af37] text-charcoal-noir shadow-xs'
                    : 'text-cream-alabaster/70 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('AR')}
                className={`px-2 sm:px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold transition-all cursor-pointer ${
                  language === 'AR'
                    ? 'bg-[#d4af37] text-charcoal-noir shadow-xs'
                    : 'text-cream-alabaster/70 hover:text-white'
                }`}
              >
                العربية
              </button>
            </div>

            <span className="text-[#6b1e2e] hidden sm:inline">•</span>

            {/* Currency Selector Dropdown */}
            <div className="relative" ref={currencyDropdownRef}>
              <button
                type="button"
                onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
                className="flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-[#2d0710] border border-[#6b1e2e] text-[10px] sm:text-[11px] font-semibold text-cream-alabaster hover:border-[#d4af37] transition-colors cursor-pointer"
              >
                <span>{CURRENCY_LIST.find(c => c.code === currency)?.flag || '🇦🇪'}</span>
                <span>{currency}</span>
                <span className="material-symbols-outlined text-[13px] sm:text-[14px] text-gold-radiant">expand_more</span>
              </button>

              {isCurrencyDropdownOpen && (
                <div className="absolute left-0 mt-1.5 w-28 bg-[#2d0710] border border-[#6b1e2e] rounded-xl shadow-xl z-50 py-1 overflow-hidden">
                  {CURRENCY_LIST.map((curr) => (
                    <button
                      key={curr.code}
                      type="button"
                      onClick={() => {
                        setCurrency(curr.code);
                        setIsCurrencyDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-1.5 text-left text-xs flex items-center justify-between transition-colors ${
                        currency === curr.code
                          ? 'bg-[#d4af37] text-charcoal-noir font-bold'
                          : 'text-cream-alabaster hover:bg-[#480d19]'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <span>{curr.flag}</span>
                        <span>{curr.code}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Center: Live Dynamic Announcement Ticker */}
          {storefrontSettings?.isTickerActive !== false && (
            <div className="hidden md:flex items-center justify-center gap-2 text-center text-xs text-gold-radiant font-medium tracking-wide flex-1 truncate px-2">
              <span className="text-amber-300">✨</span>
              <span className="truncate">
                {language === 'AR' && storefrontSettings?.tickerAnnouncementArabic
                  ? storefrontSettings.tickerAnnouncementArabic
                  : (storefrontSettings?.tickerAnnouncement || 'FREE REFRIGERATED COLD-CHAIN DELIVERY ACROSS DUBAI & ABU DHABI ON ORDERS ABOVE AED 500')}
              </span>
            </div>
          )}

          {/* Right: Quick Action [ MY ORDERS ] */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/account/orders"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full border border-gold-burnished/60 text-gold-radiant hover:bg-gold-burnished/15 text-xs font-semibold uppercase tracking-wider transition-all"
            >
              <span className="material-symbols-outlined text-[15px]">inventory_2</span>
              <span>{language === 'AR' ? 'طلباتي' : 'MY ORDERS'}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* TIER 2: MAIN BRAND NAVIGATION & SEARCH BAR                     */}
      {/* ============================================================== */}
      <div 
        className="py-2 sm:py-3.5 px-3 sm:px-8 border-b border-black/20 transition-colors relative z-30 w-full"
        style={{ backgroundColor: 'var(--theme-header-bg, #4a0d1a)' }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4 lg:gap-8 w-full">
          {/* Left: Brand Emblem & Title */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-gold-radiant hover:text-white shrink-0 cursor-pointer"
              aria-label="Open Navigation Menu"
            >
              <span className="material-symbols-outlined text-[24px] sm:text-[28px]">menu</span>
            </button>

            <Link to="/" className="flex items-center gap-2 sm:gap-3 group min-w-0">
              {/* Crest Logo Box */}
              <div className="w-9 h-9 sm:w-12 sm:h-12 border border-gold-border/60 rounded-lg p-0.5 sm:p-1 flex items-center justify-center bg-black/20 shadow-inner group-hover:border-gold-radiant transition-colors overflow-hidden shrink-0">
                <img
                  src={storeLogo}
                  alt={storeName}
                  className="w-full h-full object-contain filter drop-shadow-sm"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'block';
                  }}
                />
                <span className="material-symbols-outlined text-gold-radiant text-xl sm:text-2xl hidden">storefront</span>
              </div>

              {/* Text Typography */}
              <div className="flex flex-col min-w-0">
                <span className="font-headline-sm text-base sm:text-2xl font-bold tracking-tight text-white group-hover:text-gold-radiant transition-colors leading-none font-theme-headline truncate">
                  {storeName}
                </span>
                <span className="text-[7.5px] sm:text-[10px] font-label-caps text-gold-burnished uppercase tracking-wider sm:tracking-widest mt-0.5 sm:mt-1 leading-tight truncate">
                  {storeTagline}
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Search Suite (Dropdown + Input + Gold Button) */}
          <div className="hidden lg:flex items-center flex-1 max-w-xl mx-4 relative z-30">
            <form onSubmit={handleSearchSubmit} className="w-full relative flex items-center bg-white rounded-full shadow-inner border border-gold-border/40 focus-within:border-gold-burnished transition-colors">
              {/* Category Dropdown */}
              <div className="relative shrink-0 border-r border-gray-200" ref={searchDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
                  aria-expanded={isCategoryDropdownOpen}
                  className="px-3.5 py-2.5 bg-gray-50 hover:bg-gray-100 text-charcoal-noir text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer rounded-l-full rtl:rounded-l-none rtl:rounded-r-full select-none"
                >
                  <span className="max-w-[120px] truncate">
                    {selectedSearchCategory === 'All' ? (language === 'AR' ? 'جميع الفئات' : 'ALL CATEGORIES') : selectedSearchCategory}
                  </span>
                  <span 
                    className="material-symbols-outlined text-[16px] text-gray-500 transition-transform duration-200"
                    style={{ transform: isCategoryDropdownOpen ? 'rotate(180deg)' : 'none' }}
                  >
                    expand_more
                  </span>
                </button>

                {isCategoryDropdownOpen && (
                  <div className="absolute left-0 rtl:left-auto rtl:right-0 top-full mt-2 min-w-[200px] max-h-72 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-2xl py-1 z-50">
                    {categoryOptions.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setSelectedSearchCategory(cat);
                          setIsCategoryDropdownOpen(false);
                        }}
                        className={`w-full px-3.5 py-2.5 text-left rtl:text-right text-xs font-medium hover:bg-amber-50/50 transition-colors flex items-center justify-between ${
                          selectedSearchCategory === cat ? 'text-burgundy-royal font-bold bg-amber-50' : 'text-gray-700'
                        }`}
                      >
                        <span className="truncate">{cat === 'All' ? (language === 'AR' ? 'جميع الفئات' : 'All Categories') : cat}</span>
                        {selectedSearchCategory === cat && (
                          <span className="material-symbols-outlined text-[16px] text-burgundy-royal">check</span>
                        )}
                      </button>
                    ))}
                    {dynamicCategories.length === 0 && (
                      <div className="px-3.5 py-2 text-[11px] text-gray-400 italic border-t border-gray-100">
                        {language === 'AR' ? 'لا توجد تصنيفات أخرى حالياً' : 'No extra categories configured'}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Input */}
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === 'AR' ? 'ابحث في المتجر...' : 'Search products, collections, categories...'}
                className="flex-1 px-4 py-2 text-xs sm:text-sm text-charcoal-noir focus:outline-none placeholder:text-gray-400 bg-transparent"
              />

              {/* Gold Magnifying Glass Search Button */}
              <button
                type="submit"
                aria-label="Submit Search"
                className="w-12 h-10 bg-[#e0b74c] hover:bg-[#eac45f] text-charcoal-noir flex items-center justify-center transition-colors cursor-pointer shrink-0 rounded-r-full rtl:rounded-r-none rtl:rounded-l-full"
              >
                <span className="material-symbols-outlined text-[20px] font-bold">search</span>
              </button>
            </form>
          </div>

          {/* Right: User Greeting + Wishlist + Prominent Gold Bag Pill */}
          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            {/* User Profile Greeting & Popover */}
            <div className="relative hidden md:block" ref={accountDropdownRef}>
              <button
                type="button"
                onClick={() => setIsAccountDropdownOpen(!isAccountDropdownOpen)}
                className="flex items-center gap-2 text-left text-cream-alabaster hover:text-gold-radiant transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[#350812] border border-[#6b1e2e] flex items-center justify-center text-gold-radiant">
                  <span className="material-symbols-outlined text-[20px]">person</span>
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="text-[10px] text-gold-burnished font-label-caps uppercase">Welcome</span>
                  <span className="text-xs font-semibold text-white max-w-[110px] truncate flex items-center gap-0.5">
                    {currentUser ? displayName : 'Sign In'}
                    <span className="material-symbols-outlined text-[14px]">expand_more</span>
                  </span>
                </div>
              </button>

              {isAccountDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-[#2d0710] border border-[#6b1e2e] rounded-xl shadow-2xl py-2 z-50 text-xs">
                  {currentUser ? (
                    <>
                      <div className="px-4 py-2 border-b border-[#5e1927]">
                        <span className="text-[10px] uppercase text-gold-burnished font-bold block">Signed In As</span>
                        <span className="text-white font-semibold truncate block">{currentUser.email}</span>
                      </div>
                      <Link
                        to="/account"
                        onClick={() => setIsAccountDropdownOpen(false)}
                        className="block px-4 py-2 text-cream-alabaster hover:bg-[#480d19] hover:text-gold-radiant"
                      >
                        {language === 'AR' ? 'حسابي الملكي' : 'My Account'}
                      </Link>
                      <Link
                        to="/account/orders"
                        onClick={() => setIsAccountDropdownOpen(false)}
                        className="block px-4 py-2 text-cream-alabaster hover:bg-[#480d19] hover:text-gold-radiant"
                      >
                        {language === 'AR' ? 'سجل الطلبات' : 'Order History'}
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          signOut();
                          setIsAccountDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-rose-300 hover:bg-[#480d19] border-t border-[#5e1927] mt-1"
                      >
                        {language === 'AR' ? 'تسجيل الخروج' : 'Sign Out'}
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={() => setIsAccountDropdownOpen(false)}
                        className="block px-4 py-2 text-white hover:bg-[#480d19] font-bold"
                      >
                        {language === 'AR' ? 'تسجيل الدخول' : 'Sign In'}
                      </Link>
                      <Link
                        to="/signup"
                        onClick={() => setIsAccountDropdownOpen(false)}
                        className="block px-4 py-2 text-gold-radiant hover:bg-[#480d19]"
                      >
                        {language === 'AR' ? 'إنشاء حساب جديد' : 'Create an Account'}
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Wishlist Heart Icon with Counter Badge */}
            <Link
              to="/wishlist"
              className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-cream-alabaster hover:text-gold-radiant transition-colors shrink-0"
              aria-label="Wishlist"
            >
              <span className="material-symbols-outlined text-[22px] sm:text-[24px]">favorite</span>
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-[#d4af37] text-charcoal-noir text-[10px] font-bold flex items-center justify-center shadow-xs">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Prominent Gold Shopping Bag Pill Button */}
            <Link
              to="/cart"
              className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[#e0b74c] hover:bg-[#eac45f] text-charcoal-noir shadow-md active:scale-98 transition-all cursor-pointer shrink-0"
              aria-label="View Shopping Bag"
            >
              <div className="relative flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px] sm:text-[24px] text-charcoal-noir">shopping_bag</span>
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 w-4 h-4 rounded-full bg-burgundy-royal text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
                    {cartCount}
                  </span>
                )}
              </div>
              <div className="flex flex-col text-left leading-tight hidden sm:flex">
                <span className="text-[9px] font-label-caps uppercase font-bold tracking-wider text-charcoal-noir/80">
                  {language === 'AR' ? 'الحقيبة' : 'SHOPPING BAG'}
                </span>
                <span className="text-xs sm:text-sm font-bold text-charcoal-noir">
                  {formatPrice(cartTotal)}
                </span>
              </div>
            </Link>
          </div>
        </div>

        {/* Mobile Search Input Bar (Fully Synchronized with Category Filter) */}
        <div className="lg:hidden mt-2 relative z-30 w-full">
          <form onSubmit={handleSearchSubmit} className="w-full max-w-full relative flex items-center bg-white rounded-full shadow-inner border border-gold-border/40 focus-within:border-gold-burnished transition-colors">
            {/* Mobile Category Dropdown Selector */}
            <div className="relative shrink-0 border-r border-gray-200" ref={mobileSearchDropdownRef}>
              <button
                type="button"
                onClick={() => setIsMobileCategoryDropdownOpen(!isMobileCategoryDropdownOpen)}
                aria-expanded={isMobileCategoryDropdownOpen}
                className="px-2.5 py-2 bg-gray-50 hover:bg-gray-100 text-charcoal-noir text-[11px] font-bold uppercase tracking-wider flex items-center gap-0.5 transition-colors cursor-pointer rounded-l-full rtl:rounded-l-none rtl:rounded-r-full select-none"
              >
                <span className="max-w-[72px] truncate">
                  {selectedSearchCategory === 'All' ? (language === 'AR' ? 'الفئات' : 'ALL') : selectedSearchCategory}
                </span>
                <span 
                  className="material-symbols-outlined text-[15px] text-gray-500 transition-transform duration-200"
                  style={{ transform: isMobileCategoryDropdownOpen ? 'rotate(180deg)' : 'none' }}
                >
                  expand_more
                </span>
              </button>

              {isMobileCategoryDropdownOpen && (
                <div className="absolute left-0 rtl:left-auto rtl:right-0 top-full mt-2 min-w-[190px] max-h-60 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-2xl py-1 z-50">
                  {categoryOptions.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedSearchCategory(cat);
                        setIsMobileCategoryDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left rtl:text-right text-xs font-medium hover:bg-amber-50/50 transition-colors flex items-center justify-between ${
                        selectedSearchCategory === cat ? 'text-burgundy-royal font-bold bg-amber-50' : 'text-gray-700'
                      }`}
                    >
                      <span className="truncate">{cat === 'All' ? (language === 'AR' ? 'جميع الفئات' : 'All Categories') : cat}</span>
                      {selectedSearchCategory === cat && (
                        <span className="material-symbols-outlined text-[14px] text-burgundy-royal">check</span>
                      )}
                    </button>
                  ))}
                  {dynamicCategories.length === 0 && (
                    <div className="px-3 py-2 text-[10px] text-gray-400 italic border-t border-gray-100">
                      {language === 'AR' ? 'لا توجد تصنيفات إضافية' : 'No extra categories configured'}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Input */}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'AR' ? 'ابحث في المتجر...' : 'Search in store...'}
              className="flex-1 px-3 py-2 text-xs text-charcoal-noir focus:outline-none placeholder:text-gray-400 bg-transparent min-w-0"
            />

            {/* Gold Search Button */}
            <button
              type="submit"
              aria-label="Submit Search"
              className="w-10 h-8 bg-[#e0b74c] hover:bg-[#eac45f] text-charcoal-noir flex items-center justify-center transition-colors cursor-pointer shrink-0 rounded-r-full rtl:rounded-r-none rtl:rounded-l-full mr-0.5"
            >
              <span className="material-symbols-outlined text-[18px] font-bold">search</span>
            </button>
          </form>
        </div>
      </div>

      {/* ============================================================== */}
      {/* TIER 3: VISUAL CATEGORY QUICK-NAV BAR (Strict Home-Only)       */}
      {/* ============================================================== */}
      {isHomePage && (
        <div 
          className="border-b border-black/20 py-3 px-4 sm:px-8 overflow-hidden transition-colors"
          style={{ backgroundColor: 'var(--theme-header-ticker-bg, #420b17)' }}
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-4 sm:gap-8 overflow-x-auto scrollbar-none touch-pan-x justify-start lg:justify-center py-1">
              {navItems.map((item) => (
                <Link
                  key={item.id}
                  to={item.link || '/collections'}
                  className="group flex flex-col items-center text-center shrink-0 min-w-[70px] sm:min-w-[80px]"
                >
                  {/* Thumbnail Container */}
                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl border border-gold-border/40 overflow-hidden bg-[#2d0710] shadow-sm group-hover:border-gold-radiant group-hover:scale-105 transition-all duration-300 p-0.5">
                    <img
                      src={item.image}
                      alt={item.titleEn}
                      className="w-full h-full object-cover rounded-lg"
                    />
                    {/* Badge */}
                    {item.badge && (
                      <span className={`absolute top-0.5 right-0.5 text-[8px] font-bold px-1 py-0.2 rounded-full uppercase leading-none shadow-xs ${
                        item.badge.toUpperCase() === 'HOT'
                          ? 'bg-[#d97706] text-white'
                          : item.badge.toUpperCase() === 'SALE'
                          ? 'bg-[#059669] text-white'
                          : 'bg-burgundy-royal text-gold-radiant border border-gold-border/40'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </div>

                  {/* Title & Subtitle */}
                  <span className="text-[11px] sm:text-xs font-bold text-white group-hover:text-gold-radiant transition-colors mt-1.5 leading-tight line-clamp-1">
                    {language === 'AR' && item.titleAr ? item.titleAr : item.titleEn}
                  </span>
                  <span className="text-[9px] text-gold-burnished font-serif tracking-tight line-clamp-1">
                    {language === 'AR' && item.subtitleAr ? item.subtitleAr : item.subtitleEn}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MOBILE FULL-DRAWER OVERLAY                                     */}
      {/* ============================================================== */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <aside className="relative w-4/5 max-w-sm h-full bg-[#350812] text-cream-alabaster flex flex-col justify-between p-6 shadow-2xl z-10 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#5e1927]">
                <div className="flex flex-col">
                  <span className="font-headline-sm text-lg font-bold text-white font-theme-headline">{storeName}</span>
                  <span className="text-[9px] font-label-caps text-gold-burnished uppercase">{storeTagline}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-8 h-8 flex items-center justify-center text-gold-radiant"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              {/* Mobile Navigation Links */}
              <div className="flex flex-col gap-1 py-3 text-sm font-medium">
                <Link
                  to="/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-2.5 px-3 rounded-lg hover:bg-[#480d19] hover:text-gold-radiant transition-colors flex items-center justify-between"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-[18px] text-gold-radiant">home</span>
                    <span>{language === 'AR' ? 'الرئيسية' : 'Home'}</span>
                  </span>
                  <span className="material-symbols-outlined text-[16px] text-gold-burnished/60">
                    {language === 'AR' ? 'chevron_left' : 'chevron_right'}
                  </span>
                </Link>

                <Link
                  to="/collections"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-2.5 px-3 rounded-lg hover:bg-[#480d19] hover:text-gold-radiant transition-colors flex items-center justify-between"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-[18px] text-gold-radiant">category</span>
                    <span>{language === 'AR' ? 'جميع المنتجات والتشكيلات' : 'All Collections'}</span>
                  </span>
                  <span className="material-symbols-outlined text-[16px] text-gold-burnished/60">
                    {language === 'AR' ? 'chevron_left' : 'chevron_right'}
                  </span>
                </Link>

                {/* Dynamic Category Links from Firestore */}
                {dynamicCategories.length > 0 && (
                  <div className="my-2 pt-2 border-t border-[#5e1927]/60">
                    <span className="px-3 text-[10px] uppercase font-bold tracking-wider text-gold-burnished/80 block mb-1">
                      {language === 'AR' ? 'التصنيفات' : 'Categories'}
                    </span>
                    {dynamicCategories.map((catName) => (
                      <Link
                        key={catName}
                        to={`/collections?category=${encodeURIComponent(catName)}`}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="py-2 px-3 rounded-lg text-xs text-cream-alabaster/90 hover:bg-[#480d19] hover:text-gold-radiant transition-colors flex items-center justify-between"
                      >
                        <span>{catName}</span>
                        <span className="material-symbols-outlined text-[14px] text-gold-burnished/50">
                          {language === 'AR' ? 'chevron_left' : 'chevron_right'}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Bespoke Services */}
                <div className="my-2 pt-2 border-t border-[#5e1927]/60">
                  <span className="px-3 text-[10px] uppercase font-bold tracking-wider text-gold-burnished/80 block mb-1">
                    {language === 'AR' ? 'الخدمات الخاصة' : 'Services'}
                  </span>
                  <Link
                    to="/gift-box"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-2 px-3 rounded-lg text-xs hover:bg-[#480d19] hover:text-gold-radiant transition-colors flex items-center gap-2.5"
                  >
                    <span className="material-symbols-outlined text-[16px] text-gold-radiant">featured_seasonal_and_gifts</span>
                    <span>{language === 'AR' ? 'صناديق الهدايا الملكية' : 'Bespoke Gift Boxes'}</span>
                  </Link>
                  <Link
                    to="/concierge"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-2 px-3 rounded-lg text-xs hover:bg-[#480d19] hover:text-gold-radiant transition-colors flex items-center gap-2.5"
                  >
                    <span className="material-symbols-outlined text-[16px] text-gold-radiant">room_service</span>
                    <span>{language === 'AR' ? 'المساعد الخاص والكونسيرج' : 'VIP Concierge Service'}</span>
                  </Link>
                </div>

                {/* Account & Orders Section */}
                <div className="my-2 pt-2 border-t border-[#5e1927]/60">
                  <Link
                    to="/cart"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-2.5 px-3 rounded-lg hover:bg-[#480d19] hover:text-gold-radiant transition-colors flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="material-symbols-outlined text-[18px] text-gold-radiant">shopping_bag</span>
                      <span>{language === 'AR' ? 'حقيبة المشتريات' : 'Shopping Bag'}</span>
                    </span>
                    {cartCount > 0 && (
                      <span className="bg-[#e0b74c] text-charcoal-noir text-xs font-bold px-2 py-0.5 rounded-full">
                        {cartCount}
                      </span>
                    )}
                  </Link>

                  <Link
                    to="/account/orders"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-2.5 px-3 rounded-lg hover:bg-[#480d19] hover:text-gold-radiant transition-colors flex items-center gap-2.5"
                  >
                    <span className="material-symbols-outlined text-[18px] text-gold-radiant">inventory_2</span>
                    <span>{language === 'AR' ? 'سجل الطلبات' : 'My Orders'}</span>
                  </Link>

                  <Link
                    to="/account"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-2.5 px-3 rounded-lg hover:bg-[#480d19] hover:text-gold-radiant transition-colors flex items-center gap-2.5"
                  >
                    <span className="material-symbols-outlined text-[18px] text-gold-radiant">person</span>
                    <span>{currentUser ? displayName : (language === 'AR' ? 'تسجيل الدخول / حسابي' : 'Sign In / Account')}</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Mobile Footer with Currency & Language Switchers */}
            <div className="pt-4 border-t border-[#5e1927] flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gold-burnished uppercase font-bold">Language</span>
                <button
                  type="button"
                  onClick={() => setLanguage(language === 'EN' ? 'AR' : 'EN')}
                  className="px-3 py-1 bg-[#d4af37] text-charcoal-noir rounded-full text-xs font-bold uppercase"
                >
                  {language === 'EN' ? 'العربية' : 'English'}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gold-burnished uppercase font-bold">Currency</span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="bg-[#2d0710] border border-[#6b1e2e] text-white text-xs font-bold rounded-lg px-2.5 py-1"
                >
                  {CURRENCY_LIST.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.code}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
};

export default Header;
