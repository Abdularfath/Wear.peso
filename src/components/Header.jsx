import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useLocalization } from '../context/LocalizationContext';
import { useStorefrontSettings } from '../hooks/useStorefrontSettings';
import { useCategories } from '../hooks/useCategories';
import { useStoreConfig } from '../context/StoreConfigContext';

const CURRENCY_LIST = [
  { code: 'USD', flag: '🇺🇸', label: 'USD ($)' },
  { code: 'AED', flag: '🇦🇪', label: 'AED (د.إ)' },
  { code: 'EUR', flag: '🇪🇺', label: 'EUR (€)' },
  { code: 'GBP', flag: '🇬🇧', label: 'GBP (£)' },
  { code: 'SAR', flag: '🇸🇦', label: 'SAR (ر.س)' }
];

const FEATURED_BRANDS = [
  { name: 'Rolex', link: '/collections?search=Rolex', badge: 'Certified Pre-Owned' },
  { name: 'Patek Philippe', link: '/collections?search=Patek', badge: 'Grand Complications' },
  { name: 'Audemars Piguet', link: '/collections?search=Audemars', badge: 'Royal Oak' },
  { name: 'A. Lange & Söhne', link: '/collections?search=Lange', badge: 'Saxon Horology' },
  { name: 'F.P. Journe', link: '/collections?search=Journe', badge: 'Independent Master' },
  { name: 'Vacheron Constantin', link: '/collections?search=Vacheron', badge: 'Geneva Seal' },
  { name: 'Cartier', link: '/collections?search=Cartier', badge: 'Iconic Shapes' },
  { name: 'Omega', link: '/collections?search=Omega', badge: 'Speedmaster & Seamaster' },
  { name: 'De Bethune', link: '/collections?search=De%20Bethune', badge: 'High Horology' },
  { name: 'H. Moser & Cie', link: '/collections?search=Moser', badge: 'Very Rare' },
  { name: 'Tudor', link: '/collections?search=Tudor', badge: 'Born to Dare' },
  { name: 'IWC Schaffhausen', link: '/collections?search=IWC', badge: 'Pilot & Portugieser' }
];

const FEATURED_CATEGORIES = [
  { name: 'Chronographs', link: '/collections?category=Chronographs', count: '14 Models' },
  { name: 'Grand Complications', link: '/collections?category=Grand%20Complications', count: '8 Models' },
  { name: 'Tourbillons & Skeleton', link: '/collections?category=Tourbillons', count: '6 Models' },
  { name: 'Automatic & Mechanical', link: '/collections?category=Automatic', count: '18 Models' },
  { name: 'Modern Independents', link: '/collections?category=Modern%20Independents', count: '10 Models' },
  { name: 'Watch Winders & Cases', link: '/collections?category=Accessories', count: '5 Models' }
];

const GLOBAL_LOUNGES = [
  { city: 'New York', address: 'Madison Avenue Penthouse, NYC', phone: '+1 (212) 465-2255' },
  { city: 'Geneva', address: 'Rue du Rhône 42, 1204 Genève', phone: '+41 22 819 94 00' },
  { city: 'Dubai', address: 'Gate Village, Building 3, DIFC', phone: '+971 4 800 92824' },
  { city: 'Zurich', address: 'Bahnhofstrasse 28, 8001 Zürich', phone: '+41 44 214 60 00' },
  { city: 'Hong Kong', address: 'Two International Finance Centre, Central', phone: '+852 3018 3045' },
  { city: 'Singapore', address: 'Marina Bay Financial Centre Tower 1', phone: '+65 6817 8390' }
];

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { currentUser, userProfile, signOut } = useAuth();
  const { language, setLanguage, currency, setCurrency, isRTL } = useLocalization();
  const { storeConfig } = useStoreConfig();

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState(null); // 'preowned' | 'brands' | 'lounges'
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const searchInputRef = useRef(null);
  const currencyDropdownRef = useRef(null);
  const accountDropdownRef = useRef(null);

  // Focus search input when open
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  // Close menus on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setActiveMegaMenu(null);
    setIsSearchOpen(false);
  }, [location.pathname]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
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
    if (searchQuery.trim()) {
      navigate(`/collections?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  const displayName = currentUser?.displayName || userProfile?.name || currentUser?.email?.split('@')[0] || 'Patron';

  return (
    <header className="sticky top-0 w-full z-50 bg-[#0B0C10] text-white shadow-xl transition-all" data-testid="storefront-navbar">
      {/* ============================================================== */}
      {/* TIER 1: TOP 1916 ANNOUNCEMENT & CLIENT ADVISORY BAR           */}
      {/* ============================================================== */}
      <div className="bg-[#000000] border-b border-white/10 text-xs py-2 px-4 sm:px-8 text-[#A1A1A6]">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          {/* Left: Global Lounges Hotline */}
          <div className="hidden lg:flex items-center gap-3 text-[11px] font-mono tracking-wider">
            <span className="text-[#C5A880] flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">call</span>
              <span>+1 (866) 853-5388</span>
            </span>
            <span className="text-white/20">•</span>
            <span>DUBAI</span>
            <span className="text-white/20">•</span>
            <span>GENEVA</span>
            <span className="text-white/20">•</span>
            <span>NEW YORK</span>
            <span className="text-white/20">•</span>
            <span>ZURICH</span>
          </div>

          {/* Center: Trust Guarantee Ticker */}
          <div className="flex-1 text-center font-mono text-[10px] sm:text-[11px] uppercase tracking-widest text-white/90 truncate">
            <span className="text-[#C5A880]">100% CERTIFIED AUTHENTIC</span> &nbsp;|&nbsp; 
            <span>COMPLIMENTARY INSURED OVERNIGHT SHIPPING & 2-YEAR WARRANTY</span>
          </div>

          {/* Right: Currency & Language Controls */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Currency Dropdown */}
            <div className="relative" ref={currencyDropdownRef}>
              <button
                type="button"
                onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-none bg-[#16171B] border border-white/15 text-[11px] font-mono font-semibold text-white hover:border-[#C5A880] transition-colors cursor-pointer"
              >
                <span>{CURRENCY_LIST.find(c => c.code === currency)?.flag || '🇺🇸'}</span>
                <span>{currency}</span>
                <span className="material-symbols-outlined text-[13px] text-[#C5A880]">expand_more</span>
              </button>

              {isCurrencyDropdownOpen && (
                <div className="absolute right-0 mt-1 w-32 bg-[#16171B] border border-white/15 shadow-2xl z-50 py-1">
                  {CURRENCY_LIST.map((curr) => (
                    <button
                      key={curr.code}
                      type="button"
                      onClick={() => {
                        setCurrency(curr.code);
                        setIsCurrencyDropdownOpen(false);
                      }}
                      className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs text-left hover:bg-[#25262C] cursor-pointer transition-colors ${
                        currency === curr.code ? 'text-[#C5A880] font-bold bg-white/5' : 'text-white/80'
                      }`}
                    >
                      <span>{curr.flag}</span>
                      <span>{curr.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Language Switcher */}
            <button
              type="button"
              onClick={() => setLanguage(language === 'EN' ? 'AR' : 'EN')}
              className="text-[11px] font-mono font-bold px-2 py-0.5 border border-white/15 hover:border-[#C5A880] text-[#C5A880] transition-colors"
            >
              {language === 'EN' ? 'عربي' : 'EN'}
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* TIER 2: MAIN BRAND NAVBAR                                     */}
      {/* ============================================================== */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-20 flex items-center justify-between gap-6">
        {/* Left: Mobile Menu Trigger + Brand Emblem */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 text-white hover:text-[#C5A880] transition-colors"
            aria-label="Toggle menu"
          >
            <span className="material-symbols-outlined text-[26px]">
              {isMobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>

          {/* THE 1916 COMPANY LOGO */}
          <Link to="/" className="flex flex-col items-start leading-none group">
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-[0.18em] uppercase text-white group-hover:text-[#C5A880] transition-colors">
              THE 1916 COMPANY
            </span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[8px] font-mono tracking-[0.25em] text-[#C5A880] uppercase">
                EST. 1916 • SWISS HOROLOGY
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#C5A880]"></span>
              <span className="text-[8px] font-mono tracking-[0.2em] text-[#8E8E93] uppercase">
                ZSW WATCHES
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Desktop Navigation Links with Mega Menus */}
        <nav className="hidden lg:flex items-center gap-7 h-full text-[13px] font-mono uppercase tracking-[0.14em]">
          {/* Pre-Owned Watches */}
          <div
            className="relative h-full flex items-center"
            onMouseEnter={() => setActiveMegaMenu('preowned')}
            onMouseLeave={() => setActiveMegaMenu(null)}
          >
            <Link 
              to="/collections" 
              className="hover:text-[#C5A880] transition-colors py-4 flex items-center gap-1"
            >
              <span>PRE-OWNED</span>
              <span className="material-symbols-outlined text-[14px] text-[#C5A880]">expand_more</span>
            </Link>

            {/* Pre-Owned Mega Menu */}
            {activeMegaMenu === 'preowned' && (
              <div className="absolute top-full left-0 w-[800px] bg-[#16171B] border border-white/10 shadow-2xl p-6 grid grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-2 duration-150">
                <div>
                  <h4 className="text-[11px] font-bold tracking-[0.2em] text-[#C5A880] uppercase mb-3 border-b border-white/10 pb-2">
                    POPULAR CATEGORIES
                  </h4>
                  <ul className="space-y-2 text-[12px] text-white/80">
                    {FEATURED_CATEGORIES.map(cat => (
                      <li key={cat.name}>
                        <Link to={cat.link} className="hover:text-[#C5A880] transition-colors flex justify-between">
                          <span>{cat.name}</span>
                          <span className="text-white/40 text-[10px]">{cat.count}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-[11px] font-bold tracking-[0.2em] text-[#C5A880] uppercase mb-3 border-b border-white/10 pb-2">
                    FEATURED MAISONS
                  </h4>
                  <ul className="space-y-2 text-[12px] text-white/80">
                    <li><Link to="/collections?search=Rolex" className="hover:text-[#C5A880] transition-colors">Rolex Certified Pre-Owned</Link></li>
                    <li><Link to="/collections?search=Patek" className="hover:text-[#C5A880] transition-colors">Patek Philippe</Link></li>
                    <li><Link to="/collections?search=Audemars" className="hover:text-[#C5A880] transition-colors">Audemars Piguet</Link></li>
                    <li><Link to="/collections?search=Lange" className="hover:text-[#C5A880] transition-colors">A. Lange & Söhne</Link></li>
                    <li><Link to="/collections?search=Journe" className="hover:text-[#C5A880] transition-colors">F.P. Journe</Link></li>
                    <li><Link to="/collections?search=Vacheron" className="hover:text-[#C5A880] transition-colors">Vacheron Constantin</Link></li>
                  </ul>
                </div>

                <div className="bg-[#0B0C10] p-4 border border-white/5 flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] font-mono text-[#C5A880] uppercase tracking-widest block mb-1">
                      1916 VAULT CURATION
                    </span>
                    <h5 className="font-serif text-sm font-semibold text-white mb-2">
                      Rolex Daytona & Patek Nautilus
                    </h5>
                    <p className="text-[11px] text-[#A1A1A6] leading-relaxed">
                      Hand-inspected, serialized timepieces backed by our comprehensive 2-Year Global Warranty.
                    </p>
                  </div>
                  <Link
                    to="/collections"
                    className="mt-4 inline-block text-center py-2 bg-[#C5A880] text-black text-[10px] font-bold uppercase tracking-widest hover:bg-[#B38E5D] transition-colors"
                  >
                    EXPLORE FULL VAULT
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Brands */}
          <div
            className="relative h-full flex items-center"
            onMouseEnter={() => setActiveMegaMenu('brands')}
            onMouseLeave={() => setActiveMegaMenu(null)}
          >
            <Link 
              to="/collections" 
              className="hover:text-[#C5A880] transition-colors py-4 flex items-center gap-1"
            >
              <span>BRANDS</span>
              <span className="material-symbols-outlined text-[14px] text-[#C5A880]">expand_more</span>
            </Link>

            {/* Brands Mega Menu */}
            {activeMegaMenu === 'brands' && (
              <div className="absolute top-full -left-20 w-[840px] bg-[#16171B] border border-white/10 shadow-2xl p-6 grid grid-cols-4 gap-4 animate-in fade-in slide-in-from-top-2 duration-150">
                {FEATURED_BRANDS.map(brand => (
                  <Link
                    key={brand.name}
                    to={brand.link}
                    className="p-3 bg-[#111215] border border-white/5 hover:border-[#C5A880]/60 transition-all flex flex-col group"
                  >
                    <span className="font-serif text-sm font-semibold text-white group-hover:text-[#C5A880] transition-colors">
                      {brand.name}
                    </span>
                    <span className="text-[10px] font-mono text-[#8E8E93] uppercase tracking-wider mt-0.5">
                      {brand.badge}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Sell & Trade */}
          <Link to="/concierge" className="hover:text-[#C5A880] transition-colors py-4">
            SELL & TRADE
          </Link>

          {/* Collector Lounges */}
          <div
            className="relative h-full flex items-center"
            onMouseEnter={() => setActiveMegaMenu('lounges')}
            onMouseLeave={() => setActiveMegaMenu(null)}
          >
            <Link to="/concierge" className="hover:text-[#C5A880] transition-colors py-4 flex items-center gap-1">
              <span>LOUNGES</span>
              <span className="material-symbols-outlined text-[14px] text-[#C5A880]">expand_more</span>
            </Link>

            {/* Lounges Mega Menu */}
            {activeMegaMenu === 'lounges' && (
              <div className="absolute top-full -left-40 w-[720px] bg-[#16171B] border border-white/10 shadow-2xl p-6 grid grid-cols-3 gap-4 animate-in fade-in slide-in-from-top-2 duration-150">
                {GLOBAL_LOUNGES.map(lounge => (
                  <div key={lounge.city} className="p-3 bg-[#111215] border border-white/5">
                    <span className="text-[11px] font-mono text-[#C5A880] uppercase tracking-widest block font-bold">
                      {lounge.city}
                    </span>
                    <p className="text-[11px] text-white/80 mt-1 line-clamp-1">{lounge.address}</p>
                    <p className="text-[10px] text-[#8E8E93] font-mono mt-1">{lounge.phone}</p>
                  </div>
                ))}
                <div className="col-span-3 pt-2 border-t border-white/10 flex justify-between items-center text-[11px]">
                  <span className="text-[#A1A1A6]">Schedule a private 1-on-1 viewing at any salon worldwide</span>
                  <Link to="/concierge" className="text-[#C5A880] font-bold hover:underline">
                    BOOK APPOINTMENT →
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* The 1916 Journal */}
          <Link to="/collections?category=Limited%20Edition" className="hover:text-[#C5A880] transition-colors py-4">
            JOURNAL
          </Link>
        </nav>

        {/* Right: Search, Wishlist, User, Bag */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Search Trigger Button */}
          <button
            type="button"
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className="p-2 text-white hover:text-[#C5A880] transition-colors cursor-pointer"
            aria-label="Search watches"
          >
            <span className="material-symbols-outlined text-[22px]">search</span>
          </button>

          {/* Wishlist Link with Badge */}
          <Link
            to="/wishlist"
            className="relative p-2 text-white hover:text-[#C5A880] transition-colors"
            aria-label="Wishlist"
          >
            <span className="material-symbols-outlined text-[22px]">favorite_border</span>
            {wishlistCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#C5A880] text-black text-[9px] font-mono font-bold flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Account Profile / VIP Portal */}
          <div className="relative" ref={accountDropdownRef}>
            <button
              type="button"
              onClick={() => setIsAccountDropdownOpen(!isAccountDropdownOpen)}
              className="p-2 text-white hover:text-[#C5A880] transition-colors cursor-pointer flex items-center"
              aria-label="Client Account"
            >
              <span className="material-symbols-outlined text-[22px]">person</span>
            </button>

            {isAccountDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-[#16171B] border border-white/15 shadow-2xl z-50 py-2">
                {currentUser ? (
                  <>
                    <div className="px-4 py-2 border-b border-white/10">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#C5A880] block">
                        AUTHENTICATED PATRON
                      </span>
                      <p className="text-xs font-semibold text-white truncate">{displayName}</p>
                    </div>
                    <Link to="/account" className="block px-4 py-2 text-xs text-white/80 hover:bg-[#25262C] hover:text-[#C5A880]">
                      Client Lounge / Dashboard
                    </Link>
                    <Link to="/admin" className="block px-4 py-2 text-xs text-white/80 hover:bg-[#25262C] hover:text-[#C5A880]">
                      Store Admin Portal
                    </Link>
                    <button
                      type="button"
                      onClick={() => { signOut(); setIsAccountDropdownOpen(false); }}
                      className="w-full text-left px-4 py-2 text-xs text-rose-400 hover:bg-rose-950/20"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <div className="px-4 py-2 border-b border-white/10">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#C5A880] block">
                        THE 1916 COMPANY
                      </span>
                      <p className="text-xs text-white/70">Client Sign In / Register</p>
                    </div>
                    <Link to="/login" className="block px-4 py-2 text-xs text-white/80 hover:bg-[#25262C] hover:text-[#C5A880]">
                      Sign In to Account
                    </Link>
                    <Link to="/signup" className="block px-4 py-2 text-xs text-[#C5A880] font-semibold hover:bg-[#25262C]">
                      Create Collector Profile
                    </Link>
                    <Link to="/admin" className="block px-4 py-2 text-xs text-white/50 hover:bg-[#25262C] hover:text-white border-t border-white/5">
                      Admin Portal
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Cart Bag Pill */}
          <Link
            to="/cart"
            className="flex items-center gap-2 py-1.5 px-3 bg-[#C5A880] hover:bg-[#B38E5D] text-black font-mono font-bold text-[12px] tracking-wider transition-all"
            aria-label="Shopping Bag"
          >
            <span className="material-symbols-outlined text-[17px]">shopping_bag</span>
            <span>{cartCount}</span>
          </Link>
        </div>
      </div>

      {/* ============================================================== */}
      {/* EXPANDABLE SEARCH OVERLAY                                      */}
      {/* ============================================================== */}
      {isSearchOpen && (
        <div className="bg-[#111215] border-t border-b border-white/10 px-4 sm:px-8 py-5 animate-in fade-in duration-200">
          <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-4 text-[#C5A880] text-[24px]">search</span>
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by brand, reference number, model, or complication (e.g. Rolex Daytona, 5711, Chronograph)..."
                className="w-full bg-[#16171B] border border-white/20 pl-13 pr-24 py-3.5 text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#C5A880] font-mono"
              />
              <button
                type="submit"
                className="absolute right-2 px-4 py-2 bg-[#C5A880] text-black text-xs font-mono font-bold tracking-widest hover:bg-[#B38E5D] cursor-pointer"
              >
                SEARCH
              </button>
            </form>

            {/* Quick Keyword Pills */}
            <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px] font-mono">
              <span className="text-[#8E8E93]">POPULAR:</span>
              {['Rolex Daytona', 'Nautilus', 'Royal Oak', 'Moonwatch', 'Santos', 'F.P. Journe'].map(term => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    navigate(`/collections?search=${encodeURIComponent(term)}`);
                    setIsSearchOpen(false);
                  }}
                  className="px-2.5 py-1 bg-[#16171B] border border-white/10 text-white/80 hover:border-[#C5A880] hover:text-[#C5A880] transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MOBILE NAVIGATION DRAWER                                      */}
      {/* ============================================================== */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-[#111215] border-t border-white/10 p-6 flex flex-col gap-4 font-mono uppercase tracking-wider text-sm max-h-[80vh] overflow-y-auto">
          <Link to="/collections" className="py-2.5 border-b border-white/10 hover:text-[#C5A880]">
            Pre-Owned Watches
          </Link>
          <Link to="/collections?category=Chronographs" className="py-2.5 border-b border-white/10 hover:text-[#C5A880]">
            Chronographs & Complications
          </Link>
          <Link to="/collections?search=Rolex" className="py-2.5 border-b border-white/10 hover:text-[#C5A880]">
            Rolex Certified Pre-Owned
          </Link>
          <Link to="/collections?search=Patek" className="py-2.5 border-b border-white/10 hover:text-[#C5A880]">
            Patek Philippe
          </Link>
          <Link to="/collections?search=Audemars" className="py-2.5 border-b border-white/10 hover:text-[#C5A880]">
            Audemars Piguet
          </Link>
          <Link to="/concierge" className="py-2.5 border-b border-white/10 hover:text-[#C5A880]">
            Sell & Trade Your Watch
          </Link>
          <Link to="/concierge" className="py-2.5 border-b border-white/10 hover:text-[#C5A880]">
            Global Collector Lounges
          </Link>
          <div className="pt-4 flex flex-col gap-2 text-xs">
            <span className="text-[#C5A880]">CLIENT CONCIERGE HOTLINE</span>
            <span className="text-white font-mono text-sm">+1 (866) 853-5388</span>
            <span className="text-[#8E8E93] text-[11px]">Dubai • New York • Geneva • Zurich</span>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
