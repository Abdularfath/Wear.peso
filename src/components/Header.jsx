import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useLocalization } from '../context/LocalizationContext';
import { useSiteContent } from '../hooks/useSiteContent';

const CURRENCY_LIST = [
  { code: 'USD', flag: '🇺🇸', label: 'USD ($)' },
  { code: 'AED', flag: '🇦🇪', label: 'AED (د.إ)' },
  { code: 'EUR', flag: '🇪🇺', label: 'EUR (€)' },
  { code: 'GBP', flag: '🇬🇧', label: 'GBP (£)' },
  { code: 'SAR', flag: '🇸🇦', label: 'SAR (ر.س)' }
];

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { currentUser, userProfile, userRole, isStoreAdmin, signOut, logout } = useAuth();
  const { language, setLanguage, currency, setCurrency, isRTL } = useLocalization();
  const { content } = useSiteContent();

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState(null); // 'preowned' | 'watches' | 'rolex' | 'patek'
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);

  const searchInputRef = useRef(null);
  const currencyDropdownRef = useRef(null);
  const accountDropdownRef = useRef(null);
  const megaMenuTimeoutRef = useRef(null);

  // Track scroll position to decouple Image 1 and Image 2 sticky navigation
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Focus search input when opened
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

  const handleMouseEnterMenu = (menuKey) => {
    if (megaMenuTimeoutRef.current) clearTimeout(megaMenuTimeoutRef.current);
    setActiveMegaMenu(menuKey);
  };

  const handleMouseLeaveMenu = () => {
    megaMenuTimeoutRef.current = setTimeout(() => {
      setActiveMegaMenu(null);
    }, 120);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/collections?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  const displayName = currentUser?.displayName || userProfile?.name || currentUser?.email?.split('@')[0] || 'Account';

  return (
    <>
      {/* ============================================================== */}
      {/* PART 1 (IMAGE 1): TOP UTILITY BAR + MAIN BRAND HEADER          */}
      {/* (In standard flow: smoothly scrolls off-screen when scrolling) */}
      {/* ============================================================== */}
      <header
        className="w-full bg-white text-[#111111] font-sans relative sticky lg:static top-0 z-40 lg:z-auto"
        data-testid="storefront-navbar"
      >
        {/* ============================================================== */}
        {/* TIER 1: TOP UTILITY & ANNOUNCEMENT BAR (From Image 1)          */}
        {/* ============================================================== */}
        <div className="bg-[#F6F6F6] border-b border-[#E5E5E5] text-[12px] text-[#444444] px-4 sm:px-8 py-2 relative">
          <div className="max-w-[1440px] mx-auto flex items-center justify-between">
            
            {/* Left Links: Locations | Contact Us | Sell & Trade | Telephone */}
            <div className="hidden md:flex items-center gap-5 text-[12px] font-normal">
              <Link to="/collections" className="hover:text-black transition-colors">Locations</Link>
              <Link to="/collections" className="hover:text-black transition-colors">Contact Us</Link>
              <Link to="/collections" className="hover:text-black transition-colors">Sell & Trade</Link>
              <a href={`tel:${(content?.contact?.phone || '+18668535388').replace(/[^0-9+]/g, '')}`} className="hover:text-black transition-colors font-medium text-[#111111] flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px]">call</span>
                <span>{content?.contact?.phone || '+1 (866) 853-5388'}</span>
              </a>
            </div>

            {/* Center Announcement: Dynamic Configurable Announcement Bar */}
            {showAnnouncement && content?.navigation?.announcementActive !== false && (
              <div className="flex-1 text-center text-[12px] text-[#222222] truncate px-2">
                <span>{content?.navigation?.announcementText || `${content?.identity?.name || 'Your Store'} • Curated Luxury Timepieces`}</span>
                {content?.identity?.anniversaryTagline && (
                  <Link to={content?.navigation?.announcementLink || '/collections'} className="underline hover:text-black font-medium ml-1">
                    {content.identity.anniversaryTagline}
                  </Link>
                )}
              </div>
            )}

            {/* Right Utility: Search | Account | Wishlist | Bag */}
            <div className="flex items-center gap-5 shrink-0 ml-auto md:ml-0">
              {/* Search Trigger */}
              <button
                type="button"
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="flex items-center gap-1.5 hover:text-black transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[17px]">search</span>
                <span className="hidden sm:inline">Search</span>
              </button>

              {/* Currency Selector */}
              <div className="relative" ref={currencyDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
                  className="flex items-center gap-1 hover:text-black transition-colors cursor-pointer"
                >
                  <span>{currency}</span>
                  <span className="material-symbols-outlined text-[14px]">expand_more</span>
                </button>

                {isCurrencyDropdownOpen && (
                  <div className="absolute right-0 mt-1.5 w-32 bg-white border border-[#E5E5E5] shadow-xl z-50 py-1">
                    {CURRENCY_LIST.map((curr) => (
                      <button
                        key={curr.code}
                        type="button"
                        onClick={() => {
                          setCurrency(curr.code);
                          setIsCurrencyDropdownOpen(false);
                        }}
                        className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs text-left hover:bg-[#F6F6F6] cursor-pointer transition-colors ${
                          currency === curr.code ? 'font-bold text-[#111827]' : 'text-[#333333]'
                        }`}
                      >
                        <span>{curr.flag}</span>
                        <span>{curr.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Account */}
              <div className="relative" ref={accountDropdownRef}>
                {currentUser ? (
                  <button
                    type="button"
                    onClick={() => setIsAccountDropdownOpen(!isAccountDropdownOpen)}
                    className="flex items-center gap-1 hover:text-black transition-colors cursor-pointer"
                  >
                    <span className="truncate max-w-[90px]">{displayName}</span>
                    <span className="material-symbols-outlined text-[14px]">expand_more</span>
                  </button>
                ) : (
                  <Link to="/login" className="hover:text-black transition-colors">
                    Account
                  </Link>
                )}

                {isAccountDropdownOpen && currentUser && (
                  <div className="absolute right-0 mt-1.5 w-44 bg-white border border-[#E5E5E5] shadow-xl z-50 py-2 text-xs">
                    <div className="px-3 py-1 text-gray-500 border-b border-gray-100">
                      Signed in as <strong className="text-black block truncate">{currentUser.email}</strong>
                    </div>
                    {(userProfile?.role === 'admin' || userRole === 'admin' || isStoreAdmin) && (
                      <Link to="/admin" className="block px-3 py-1.5 text-black hover:bg-gray-100 font-medium">
                        Admin Dashboard
                      </Link>
                    )}
                    <Link to="/account" className="block px-3 py-1.5 text-gray-700 hover:bg-gray-100">
                      My Account
                    </Link>
                    <button
                      type="button"
                      onClick={() => (logout ? logout() : (signOut ? signOut() : null))}
                      className="w-full text-left px-3 py-1.5 text-red-600 hover:bg-gray-100 border-t border-gray-100 cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>

              {/* Wishlist */}
              <Link to="/wishlist" className="hover:text-black transition-colors relative flex items-center">
                <span>Wishlist</span>
                {wishlistCount > 0 && (
                  <span className="ml-1 text-[10px] bg-[#111111] text-white rounded-full w-4 h-4 flex items-center justify-center font-bold">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Shopping Bag */}
              <Link to="/cart" className="hover:text-black transition-colors relative flex items-center" aria-label="Shopping Bag">
                <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 text-[10px] bg-[#111827] text-white rounded-full w-4 h-4 flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Close Announcement Button */}
              {showAnnouncement && (
                <button
                  type="button"
                  onClick={() => setShowAnnouncement(false)}
                  className="text-gray-400 hover:text-black ml-1 text-xs"
                  title="Dismiss"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* TIER 2: MAIN BRAND HEADER (Patek Plaque + Logo + Rolex Plaque)  */}
        {/* ============================================================== */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-between border-b border-[#EAEAEA]">
          
          {/* Left: Patek Philippe Authorized Retailer Plaque (From Image 1 & 2) */}
          <div className="hidden lg:flex items-center">
            {content?.branding?.patekPlaque?.enabled !== false && (
              <Link
                to={content?.branding?.patekPlaque?.link || "/collections?search=Patek"}
                className="border border-[#D4D4D4] bg-white px-4 py-2 flex flex-col items-center justify-center text-center shadow-xs hover:border-[#111111] transition-colors"
              >
                {/* Calatrava Cross Icon */}
                <span className="text-[#8B5A2B] text-base leading-none mb-0.5">✤</span>
                <span className="font-serif text-[11px] tracking-[0.14em] uppercase text-[#111111] font-semibold leading-tight">
                  {content?.branding?.patekPlaque?.title || 'PATEK PHILIPPE'}
                </span>
                <span className="text-[9px] tracking-[0.2em] uppercase text-[#666666] leading-tight">
                  {content?.branding?.patekPlaque?.subtitle?.split('•')?.[0]?.trim() || 'GENEVE'}
                </span>
                <span className="text-[7.5px] tracking-[0.18em] uppercase text-[#888888] mt-0.5">
                  {content?.branding?.patekPlaque?.subtitle?.includes('•') ? content.branding.patekPlaque.subtitle.split('•')[1]?.trim() : 'AUTHORIZED RETAILER'}
                </span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Hamburger (Visible on small screens) */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 text-black hover:text-[#111827]"
            aria-label="Toggle Navigation"
          >
            <span className="material-symbols-outlined text-[28px]">
              {isMobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>

          {/* Center: DYNAMIC STORE LOGO & CREST */}
          <Link to="/" className="flex flex-col items-center text-center group">
            {content?.branding?.logoUrl ? (
              <img
                src={content.branding.logoUrl}
                alt={content?.identity?.name || 'Your Store Logo'}
                className="h-10 sm:h-12 object-contain"
              />
            ) : content?.branding?.logoType === 'crest' ? (
              <>
                <span className="font-caslon italic text-base sm:text-lg text-[#111111] leading-none">
                  {content?.branding?.crestPrefix || 'Your'}
                </span>
                <span className="font-caslon font-bold text-3xl sm:text-4xl tracking-tight text-[#111111] leading-none my-0.5 group-hover:text-[#111827] transition-colors">
                  {content?.branding?.crestYear || 'Store'}
                </span>
                <span className="font-caslon italic text-sm sm:text-base text-[#111111] leading-none">
                  {content?.branding?.crestSuffix || 'Atelier'}
                </span>
              </>
            ) : (
              <span className="font-caslon font-bold text-2xl sm:text-3xl text-[#111111] tracking-tight group-hover:text-[#8B5A2B] transition-colors">
                {content?.identity?.name || 'YOUR STORE'}
              </span>
            )}
          </Link>

          {/* Right: Rolex Official Jeweler Plaque (From Image 1 & 2) */}
          <div className="hidden lg:flex items-center">
            {content?.branding?.rolexPlaque?.enabled !== false && (
              <Link
                to={content?.branding?.rolexPlaque?.link || "/collections?search=Rolex"}
                className="border border-[#D4D4D4] bg-white px-3.5 py-1.5 flex items-center gap-3 shadow-xs hover:border-[#111827] transition-colors"
              >
                {/* Watch Dial Graphic / Rolex Crown */}
                <div className="w-8 h-8 rounded-full border border-[#D4D4D4] bg-[#FAF8F5] overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
                  <img
                    src={content?.branding?.rolexPlaque?.image || "https://strapi-five.imgix.net/page-maker/202611_Mobile_Rolex_WOM_8745d6d3f9.png?w=80&auto=format%2Ccompress"}
                    alt={content?.branding?.rolexPlaque?.title || "Rolex Datejust Fluted Bezel"}
                    className="w-full h-full object-cover scale-150"
                  />
                </div>
                <div className="flex flex-col items-start leading-tight">
                  <span className="text-[#111827] font-sans font-bold text-[12px] tracking-[0.16em] uppercase flex items-center gap-1">
                    <span className="text-[10px]">♛</span> {content?.branding?.rolexPlaque?.title || 'ROLEX'}
                  </span>
                  <span className="text-[8px] font-sans tracking-[0.18em] uppercase text-[#666666]">
                    {content?.branding?.rolexPlaque?.subtitle || 'OFFICIAL JEWELER'}
                  </span>
                </div>
              </Link>
            )}
          </div>

          {/* Mobile Bag Link */}
          <div className="flex lg:hidden items-center gap-2">
            <Link to="/cart" className="p-2 relative text-black" aria-label="Cart">
              <span className="material-symbols-outlined text-[24px]">shopping_bag</span>
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 text-[10px] bg-[#111827] text-white rounded-full w-4 h-4 flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Mobile Search Overlay */}
        {isSearchOpen && (
          <div className="lg:hidden bg-[#FAF9F8] border-b border-[#E5E5E5] px-4 py-4 animate-in slide-in-from-top duration-200 shadow-lg">
            <div className="max-w-3xl mx-auto flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#666666]">search</span>
                <form onSubmit={handleSearchSubmit} className="flex-1">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={content?.navigation?.searchPlaceholder || "Search reference numbers, Rolex, Patek Philippe, Daytona..."}
                    className="w-full bg-transparent border-none text-sm text-[#111111] focus:outline-none placeholder:text-[#888888]"
                  />
                </form>
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="text-[#666666] hover:text-black text-sm p-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Mobile Trending Search Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EAEAEA] text-xs">
                <span className="text-[10px] font-blanka uppercase text-[#888888] font-semibold tracking-wider">
                  TRENDING:
                </span>
                {(content?.navigation?.searchPills || ['Rolex Daytona', 'Nautilus', 'Cartier', 'Available Now']).map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      navigate(`/collections?search=${encodeURIComponent(tag)}`);
                      setIsSearchOpen(false);
                    }}
                    className="px-2 py-0.5 bg-white border border-[#DDDDDD] rounded-full text-[11px] text-[#444444]"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Mobile Drawer Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 top-[110px] bg-white z-40 overflow-y-auto p-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="border-b border-gray-200 pb-3">
                <h4 className="text-xs uppercase font-bold text-gray-500 tracking-wider mb-2">Navigation</h4>
                <ul className="space-y-3 text-sm font-medium">
                  <li><Link to="/collections?search=Rolex" className="block text-black">Rolex</Link></li>
                  <li><Link to="/collections?category=Available%20Now" className="block text-[#111827] font-semibold flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse"></span>Available Now</Link></li>
                  <li><Link to="/collections?category=Rolex%20CPO" className="block text-[#111827]">Rolex Certified Pre-Owned</Link></li>
                  <li><Link to="/collections?search=Patek" className="block text-black">Patek Philippe</Link></li>
                  <li><Link to="/collections" className="block text-black">Watches</Link></li>
                  <li><Link to="/collections" className="block text-black">Pre-Owned</Link></li>
                  <li><Link to="/collections?category=Jewelry" className="block text-black">Jewelry</Link></li>
                  <li><Link to="/collections?category=Handbags" className="block text-black">Handbags</Link></li>
                  <li><Link to="/collections" className="block text-black">Collector Lounges</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="text-xs uppercase font-bold text-gray-500 tracking-wider mb-2">Client Services</h4>
                <div className="space-y-2 text-sm text-gray-700">
                  <Link to="/collections" className="block">Sell & Trade Your Watch</Link>
                  <Link to="/collections" className="block">Book Lounge Appointment</Link>
                  <a href="tel:+18668535388" className="block font-mono text-[#111827] font-bold">+1 (866) 853-5388</a>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ============================================================== */}
      {/* PART 2 (IMAGE 2): STICKY HORIZONTAL CATEGORY NAVIGATION BAR     */}
      {/* Stays pinned to the top (sticky top-0) across all page scrolls */}
      {/* ============================================================== */}
      <nav
        className={`hidden lg:block sticky top-0 w-full z-50 bg-white border-b border-[#EAEAEA] transition-shadow duration-200 font-sans ${
          isScrolled ? 'shadow-[0_4px_20px_rgba(0,0,0,0.06)]' : ''
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-8 flex items-center justify-between h-12">
          
          {/* Left: Dynamic Brand Logo or Wordmark when docked */}
          <div className="w-36 shrink-0 flex items-center">
            <Link
              to="/"
              className={`font-caslon text-[#111111] hover:text-[#111827] transition-all duration-300 flex items-center gap-1.5 ${
                isScrolled ? 'opacity-100 translate-x-0' : 'opacity-0 pointer-events-none -translate-x-2'
              }`}
            >
              {content?.branding?.logoUrl ? (
                <img
                  src={content.branding.logoUrl}
                  alt={content?.identity?.name || 'Your Store'}
                  className="h-7 max-w-[130px] object-contain"
                />
              ) : (
                <span className="font-caslon font-bold text-sm tracking-tight leading-none text-[#111111] truncate max-w-[140px]">
                  {content?.identity?.name || 'YOUR STORE'}
                </span>
              )}
            </Link>
          </div>

          {/* Center: Image 2 Category Navigation Links */}
          <div className="flex items-center justify-center gap-8 h-full text-[13px] font-sans font-normal text-[#111111]">
            <Link
              to="/collections?search=Rolex"
              className="h-full flex items-center hover:text-[#111827] transition-colors border-b-2 border-transparent hover:border-[#111827] cursor-pointer"
            >
              Rolex
            </Link>

            <Link
              to="/collections?category=Rolex%20CPO"
              className="h-full flex items-center hover:text-[#111827] transition-colors border-b-2 border-transparent hover:border-[#111827] cursor-pointer"
            >
              Rolex Certified Pre-Owned
            </Link>

            <Link
              to="/collections?search=Patek"
              className="h-full flex items-center hover:text-[#111827] transition-colors border-b-2 border-transparent hover:border-[#111827] cursor-pointer"
            >
              Patek Philippe
            </Link>

            <Link
              to="/collections"
              className="h-full flex items-center hover:text-[#111827] transition-colors border-b-2 border-transparent hover:border-[#111827] cursor-pointer"
            >
              Watches
            </Link>

            {/* Pre-Owned (Mega Menu as shown in Image 2) */}
            <div
              className="h-full flex items-center"
              onMouseEnter={() => handleMouseEnterMenu('preowned')}
              onMouseLeave={handleMouseLeaveMenu}
            >
              <Link
                to="/collections"
                className={`h-full flex items-center hover:text-[#111827] transition-colors border-b-2 cursor-pointer ${
                  activeMegaMenu === 'preowned' ? 'border-[#111111] text-[#111111] font-medium' : 'border-transparent'
                }`}
              >
                Pre-Owned
              </Link>
            </div>

            <Link
              to="/collections?category=Jewelry"
              className="h-full flex items-center hover:text-[#111827] transition-colors border-b-2 border-transparent hover:border-[#111827] cursor-pointer"
            >
              Jewelry
            </Link>

            <Link
              to="/collections?category=Handbags"
              className="h-full flex items-center hover:text-[#111827] transition-colors border-b-2 border-transparent hover:border-[#111827] cursor-pointer"
            >
              Handbags
            </Link>

            <Link
              to="/collections?search=David%20Yurman"
              className="h-full flex items-center hover:text-[#111827] transition-colors border-b-2 border-transparent hover:border-[#111827] cursor-pointer"
            >
              David Yurman
            </Link>

            <Link
              to="/collections"
              className="h-full flex items-center hover:text-[#111827] transition-colors border-b-2 border-transparent hover:border-[#111827] cursor-pointer"
            >
              Journal
            </Link>
          </div>

          {/* Right: Docked Subtle Search & Shopping Bag shortcuts (Per Suggestion 4 Choice) */}
          <div className="w-36 shrink-0 flex items-center justify-end">
            <div
              className={`flex items-center gap-3.5 transition-all duration-300 ${
                isScrolled ? 'opacity-100 translate-x-0' : 'opacity-0 pointer-events-none translate-x-2'
              }`}
            >
              {/* Subtle Search Icon Button */}
              <button
                type="button"
                onClick={() => setIsSearchOpen(prev => !prev)}
                className="p-1 text-[#222222] hover:text-[#111827] transition-colors cursor-pointer flex items-center justify-center"
                title="Search Timepieces"
                aria-label="Search"
              >
                <span className="material-symbols-outlined text-[19px]">search</span>
              </button>

              {/* Subtle Shopping Bag Icon with Live Count Badge */}
              <Link
                to="/cart"
                className="p-1 text-[#222222] hover:text-[#111827] transition-colors relative flex items-center justify-center"
                title="Shopping Bag"
                aria-label="Shopping Bag"
              >
                <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 text-[10px] bg-[#111827] text-white rounded-full w-4 h-4 flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* MEGA MENU: PRE-OWNED (Exact 1-to-1 match of Image 2)           */}
        {/* ============================================================== */}
        {activeMegaMenu === 'preowned' && (
          <div
            className="absolute top-full left-0 w-full bg-white border-b border-[#E5E5E5] shadow-2xl z-50 animate-in fade-in duration-150"
            onMouseEnter={() => handleMouseEnterMenu('preowned')}
            onMouseLeave={handleMouseLeaveMenu}
          >
            <div className="max-w-[1440px] mx-auto px-8 py-8 grid grid-cols-12 gap-8 items-start">
              
              {/* Column 1: By Collection (Col 1-2) */}
              <div className="col-span-2">
                <h4 className="text-[13px] font-blanka font-normal text-[#555555] mb-3">
                  By Collection
                </h4>
                <ul className="space-y-2.5 text-[13px] text-[#222222]">
                  <li>
                    <Link to="/collections?category=Available%20Now" className="hover:text-[#111827] transition-colors flex items-center gap-1.5 font-medium text-[#111827]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse"></span>
                      Available Now
                    </Link>
                  </li>
                  <li><Link to="/collections?filter=new" className="hover:text-[#111827] transition-colors block">New Arrivals</Link></li>
                  <li><Link to="/collections?filter=mens" className="hover:text-[#111827] transition-colors block">Men's Watches</Link></li>
                  <li><Link to="/collections?filter=womens" className="hover:text-[#111827] transition-colors block">Women's Watches</Link></li>
                  <li><Link to="/collections?category=Jewelry" className="hover:text-[#111827] transition-colors block">Pre-Owned Jewelry</Link></li>
                  <li><Link to="/collections?category=Handbags" className="hover:text-[#111827] transition-colors block">Pre-Owned Handbags</Link></li>
                  <li><Link to="/collections?filter=sale" className="text-[#b93535] hover:opacity-80 font-normal transition-colors block">Sale</Link></li>
                  <li className="pt-3">
                    <Link to="/collections" className="font-semibold text-black underline underline-offset-4 hover:text-[#111827] transition-colors block">
                      Shop All
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Column 2: Popular Brands - Col A (Col 3-4) */}
              <div className="col-span-2">
                <h4 className="text-[13px] font-blanka font-normal text-[#555555] mb-3">
                  Popular Brands
                </h4>
                <ul className="space-y-2.5 text-[13px] text-[#222222]">
                  <li><Link to="/collections?category=Rolex%20CPO" className="hover:text-[#111827] transition-colors block">Rolex Certified Pre-Owned</Link></li>
                  <li><Link to="/collections?search=Lange" className="hover:text-[#111827] transition-colors block">A. Lange & Söhne</Link></li>
                  <li><Link to="/collections?search=Audemars" className="hover:text-[#111827] transition-colors block">Audemars Piguet</Link></li>
                  <li><Link to="/collections?search=Breguet" className="hover:text-[#111827] transition-colors block">Breguet</Link></li>
                  <li><Link to="/collections?search=Breitling" className="hover:text-[#111827] transition-colors block">Breitling</Link></li>
                  <li><Link to="/collections?search=Cartier" className="hover:text-[#111827] transition-colors block">Cartier</Link></li>
                  <li className="pt-3">
                    <Link to="/collections" className="font-semibold text-black underline underline-offset-4 hover:text-[#111827] transition-colors block">
                      View All Brands
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Column 3: Popular Brands - Col B (Col 5-6) */}
              <div className="col-span-2 pt-6">
                <ul className="space-y-2.5 text-[13px] text-[#222222]">
                  <li><Link to="/collections?search=De%20Bethune" className="hover:text-[#111827] transition-colors block">De Bethune</Link></li>
                  <li><Link to="/collections?search=Journe" className="hover:text-[#111827] transition-colors block">F.P. Journe</Link></li>
                  <li><Link to="/collections?search=Grand%20Seiko" className="hover:text-[#111827] transition-colors block">Grand Seiko</Link></li>
                  <li><Link to="/collections?search=Moser" className="hover:text-[#111827] transition-colors block">H. Moser & Cie.</Link></li>
                  <li><Link to="/collections?search=IWC" className="hover:text-[#111827] transition-colors block">IWC Schaffhausen</Link></li>
                  <li><Link to="/collections?search=Jaeger" className="hover:text-[#111827] transition-colors block">Jaeger-LeCoultre</Link></li>
                </ul>
              </div>

              {/* Column 4: Popular Brands - Col C (Col 7-8) */}
              <div className="col-span-2 pt-6">
                <ul className="space-y-2.5 text-[13px] text-[#222222]">
                  <li><Link to="/collections?search=Omega" className="hover:text-[#111827] transition-colors block">OMEGA</Link></li>
                  <li><Link to="/collections?search=Patek" className="hover:text-[#111827] transition-colors block">Patek Philippe</Link></li>
                  <li><Link to="/collections?search=Tudor" className="hover:text-[#111827] transition-colors block">TUDOR</Link></li>
                  <li><Link to="/collections?search=Vacheron" className="hover:text-[#111827] transition-colors block">Vacheron Constantin</Link></li>
                </ul>
              </div>

              {/* Column 5: Right Promo Card (Col 9-12) (From Image 2) */}
              <div className="col-span-4">
                <Link
                  to="/collections?filter=gold"
                  className="block relative aspect-[16/10] overflow-hidden bg-[#222222] group shadow-md"
                >
                  <img
                    src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=1200&auto=format&fit=crop"
                    alt="Gold Watches for the Holidays"
                    className="w-full h-full object-cover filter brightness-90 group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex flex-col justify-end p-6 text-white">
                    <h3 className="font-caslon text-2xl font-normal leading-tight text-white">
                      Gold Watches
                    </h3>
                    <p className="font-caslon italic text-2xl text-[#EFE8DC] leading-tight mb-3">
                      for the Holidays
                    </p>
                    <span className="text-xs uppercase font-blanka font-semibold tracking-wider underline underline-offset-4 text-white">
                      SHOP NOW
                    </span>
                  </div>
                </Link>
              </div>

            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* DESKTOP INSTANT SEARCH OVERLAY                                 */}
        {/* ============================================================== */}
        {isSearchOpen && (
          <div className="absolute top-full left-0 w-full bg-[#FAF9F8] border-b border-[#E5E5E5] px-4 py-4 animate-in slide-in-from-top duration-200 shadow-lg z-50">
            <div className="max-w-3xl mx-auto flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#666666]">search</span>
                <form onSubmit={handleSearchSubmit} className="flex-1">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={content?.navigation?.searchPlaceholder || "Search reference numbers, Rolex, Patek Philippe, Daytona, 116500LN..."}
                    className="w-full bg-transparent border-none text-sm text-[#111111] focus:outline-none placeholder:text-[#888888]"
                  />
                </form>
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="text-[#666666] hover:text-black text-sm p-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Trending Horological Search Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EAEAEA] text-xs">
                <span className="text-[10px] font-blanka uppercase text-[#888888] font-semibold tracking-wider">
                  TRENDING SEARCHES:
                </span>
                {(content?.navigation?.searchPills || [
                  'Rolex Daytona',
                  'Patek Philippe Nautilus',
                  'Cartier Santos',
                  'Available Now',
                  'Submariner',
                  'Audemars Piguet'
                ]).map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      navigate(`/collections?search=${encodeURIComponent(tag)}`);
                      setIsSearchOpen(false);
                    }}
                    className="px-2.5 py-1 bg-white hover:bg-black hover:text-white border border-[#DDDDDD] rounded-full text-[11px] text-[#444444] transition-all cursor-pointer shadow-2xs"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Header;
