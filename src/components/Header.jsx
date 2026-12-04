import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useSiteContent } from '../hooks/useSiteContent';
import { useCollections } from '../hooks/useCollections';
import { DEFAULT_PRE_OWNED_SUBMENUS, DEFAULT_PRE_OWNED_PROMO_CARD } from '../data/storeDefaults';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { currentUser, userProfile, userRole, isStoreAdmin, signOut, logout } = useAuth();
  const { content } = useSiteContent();
  const { collections: firestoreCollections } = useCollections();

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState(null);
  const [expandedMobileMenuKey, setExpandedMobileMenuKey] = useState(null);
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);

  const searchInputRef = useRef(null);
  const accountDropdownRef = useRef(null);
  const megaMenuTimeoutRef = useRef(null);
  const isAuthRoute = ['/login', '/signup'].includes(location.pathname);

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

  const defaultTopNavLinks = [
    { id: 'rolex', label: 'Rolex', path: '/collections?search=Rolex' },
    { id: 'rolex-cpo', label: 'Rolex Certified Pre-Owned', path: '/collections?category=Rolex%20CPO' },
    { id: 'patek', label: 'Patek Philippe', path: '/collections?search=Patek' },
    { id: 'watches', label: 'Watches', path: '/collections' },
    { id: 'pre-owned', label: 'Pre-Owned', path: '/collections?category=Pre-Owned' },
    { id: 'jewelry', label: 'Jewelry', path: '/collections?category=Jewelry' },
    { id: 'handbags', label: 'Handbags', path: '/collections?category=Handbags' },
    { id: 'david-yurman', label: 'David Yurman', path: '/collections?search=David%20Yurman' }
  ];

  const navLinks = (content?.navigation?.links && content.navigation.links.length > 0)
    ? content.navigation.links
    : defaultTopNavLinks;

  const rawWhatsapp = content?.contact?.whatsapp || '+971500000000';
  const whatsappDigits = String(rawWhatsapp).replace(/[^0-9]/g, '') || '971500000000';
  const whatsappGreeting = content?.navigation?.sellTradeWhatsappMessage || 'Hello, I would like to inquire about selling or trading a timepiece.';
  const sellAndTradeWhatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(whatsappGreeting)}`;
  const contactLabel = content?.navigation?.contactLabel || 'Contact Us';
  const contactPath = content?.navigation?.contactPath || '/team';
  const sellTradeLabel = content?.navigation?.sellTradeLabel || 'Sell & Trade';
  const mobileAppointmentLabel = content?.navigation?.mobileAppointmentLabel || 'Book Lounge Appointment';
  const mobileAppointmentPath = content?.navigation?.mobileAppointmentPath || '/team';
  const storePhone = content?.contact?.phone || '+1 (800) 000-0000';
  const cleanStorePhone = String(storePhone).replace(/[^0-9+]/g, '') || '+18000000000';

  const getNavMegaMenuData = (link) => {
    if (!link) return { groups: [], promoCard: null, hasSubMenus: false };
    const isPreOwnedDefault =
      link.id === 'nav-pre-owned' ||
      link.id === 'pre-owned' ||
      link.label?.trim().toLowerCase() === 'pre-owned';

    let groups = [];
    if (Array.isArray(link.subMenuGroups)) {
      groups = link.subMenuGroups;
    } else if (isPreOwnedDefault) {
      const dynamicByCollection = {
        ...DEFAULT_PRE_OWNED_SUBMENUS[0],
        items: [
          { id: 'po-col-avail', label: 'Available Now', path: '/collections?collection=available-now', isHighlighted: true },
          ...(firestoreCollections && firestoreCollections.length > 0
            ? firestoreCollections
                .filter(c => c.slug !== 'available-now')
                .slice(0, 5)
                .map((col, idx) => ({
                  id: col.id || `col-${idx}`,
                  label: col.name,
                  path: `/collections?collection=${col.slug}`,
                  isHighlighted: false
                }))
            : DEFAULT_PRE_OWNED_SUBMENUS[0].items.slice(1, 5)),
          { id: 'po-col-jewelry', label: 'Pre-Owned Jewelry', path: '/collections?category=Jewelry', isHighlighted: false },
          { id: 'po-col-handbags', label: 'Pre-Owned Handbags', path: '/collections?category=Handbags', isHighlighted: false }
        ]
      };
      groups = [dynamicByCollection, ...DEFAULT_PRE_OWNED_SUBMENUS.slice(1)];
    }

    const promoCard =
      link.promoCard !== undefined
        ? link.promoCard
        : isPreOwnedDefault
        ? DEFAULT_PRE_OWNED_PROMO_CARD
        : null;

    const hasSubMenus =
      groups.some(g => (Array.isArray(g.items) && g.items.length > 0) || Boolean(g.footerLabel)) ||
      Boolean(promoCard?.enabled);

    return { groups, promoCard, hasSubMenus };
  };

  const renderMenuLink = (path, children, className = '') => {
    const target = path || '/collections';
    if (/^https?:\/\//i.test(target)) {
      return (
        <a href={target} target="_blank" rel="noopener noreferrer" className={className}>
          {children}
        </a>
      );
    }
    return (
      <Link to={target} className={className}>
        {children}
      </Link>
    );
  };

  const activeMenuLink = activeMegaMenu
    ? navLinks.find(l => (l.id || l.label) === activeMegaMenu)
    : null;
  const activeMegaMenuData = activeMenuLink ? getNavMegaMenuData(activeMenuLink) : null;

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
        {/* TIER 1: TOP UTILITY & ANNOUNCEMENT BAR (Hidden on Auth Pages)  */}
        {/* ============================================================== */}
        {!isAuthRoute && (
        <div className="bg-[#F6F6F6] border-b border-[#E5E5E5] text-[12px] text-[#444444] px-4 sm:px-8 py-2 relative">
          <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
            
            {/* Left Links: Dynamic Contact & Sell & Trade */}
            <div className="hidden md:flex items-center gap-5 text-[12px] font-normal">
              <Link to={contactPath} className="hover:text-black transition-colors">{contactLabel}</Link>
              <a
                href={sellAndTradeWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-black transition-colors"
              >
                {sellTradeLabel}
              </a>
            </div>

            {/* Center Announcement: Dynamic Tagline Link */}
            {showAnnouncement && content?.navigation?.announcementActive !== false && content?.identity?.anniversaryTagline && (
              <div className="w-full md:w-auto md:flex-1 order-last md:order-none text-center text-[11px] sm:text-[12px] text-[#222222] truncate px-2 pt-1 md:pt-0 border-t border-[#E5E5E5] md:border-t-0">
                <Link to={content?.navigation?.announcementLink || '/collections'} className="underline hover:text-black font-medium">
                  {content.identity.anniversaryTagline}
                </Link>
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

              {/* Shopping Bag (Desktop utility bar — mobile uses Tier 2 bag icon) */}
              <Link to="/cart" className="hover:text-black transition-colors relative hidden lg:flex items-center" aria-label="Shopping Bag">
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
        )}

        {/* ============================================================== */}
        {/* TIER 2: MAIN BRAND HEADER (Patek Plaque + Logo + Rolex Plaque)  */}
        {/* ============================================================== */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-between border-b border-[#EAEAEA]">
          
          {/* Left: Partner Plaque 1 */}
          <div className="hidden lg:flex items-center">
            {content?.branding?.patekPlaque?.enabled !== false && (
              <Link
                to={content?.branding?.patekPlaque?.link || "/collections?search=Patek"}
                className="border border-[#D4D4D4] bg-white px-4 py-2 flex flex-col items-center justify-center text-center shadow-xs hover:border-[#111111] transition-colors"
              >
                {content?.branding?.patekPlaque?.image ? (
                  <img
                    src={content.branding.patekPlaque.image}
                    alt={content?.branding?.patekPlaque?.title || 'Partner Logo'}
                    className="h-6 w-auto max-w-[120px] object-contain mb-1"
                  />
                ) : (
                  <span className="text-[#8B5A2B] text-base leading-none mb-0.5">✤</span>
                )}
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
            {content?.branding?.logoType !== 'crest' && content?.branding?.logoUrl ? (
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
                {/* Watch Dial Graphic / Partner Logo */}
                <div className="w-8 h-8 rounded-full border border-[#D4D4D4] bg-[#FAF8F5] overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
                  {content?.branding?.rolexPlaque?.image !== '' ? (
                    <img
                      src={content?.branding?.rolexPlaque?.image || "https://strapi-five.imgix.net/page-maker/202611_Mobile_Rolex_WOM_8745d6d3f9.png?w=80&auto=format%2Ccompress"}
                      alt={content?.branding?.rolexPlaque?.title || "Rolex Datejust Fluted Bezel"}
                      className={`w-full h-full ${content?.branding?.rolexPlaque?.image ? 'object-contain p-0.5' : 'object-cover scale-150'}`}
                    />
                  ) : (
                    <span className="text-[#111827] text-xs font-bold">♛</span>
                  )}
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
                  {navLinks.map((link) => {
                    const menuKey = link.id || link.label;
                    const { groups, hasSubMenus } = getNavMegaMenuData(link);
                    const isMobileExpanded = expandedMobileMenuKey === menuKey;

                    return (
                      <li key={menuKey} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Link to={link.path || '/collections'} className="block text-black hover:text-[#8B5A2B] transition-colors flex-1">
                            {link.label}
                          </Link>
                          {hasSubMenus && (
                            <button
                              type="button"
                              onClick={() => setExpandedMobileMenuKey(isMobileExpanded ? null : menuKey)}
                              className="p-1 text-gray-500 hover:text-black cursor-pointer"
                              aria-label={`Toggle ${link.label} sub-menus`}
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                {isMobileExpanded ? 'expand_less' : 'expand_more'}
                              </span>
                            </button>
                          )}
                        </div>
                        {hasSubMenus && isMobileExpanded && (
                          <div className="pl-3 border-l border-[#E5E5E5] space-y-3 py-1">
                            {groups.map((grp, gIdx) => (
                              <div key={grp.id || gIdx} className="space-y-1.5">
                                {grp.title && (
                                  <span className="block text-[11px] font-blanka uppercase tracking-wider text-[#888888]">
                                    {grp.title}
                                  </span>
                                )}
                                <ul className="space-y-1.5 text-xs font-normal text-[#333333]">
                                  {(grp.items || []).map((sub, sIdx) => (
                                    <li key={sub.id || sIdx}>
                                      {renderMenuLink(
                                        sub.path,
                                        <span className="flex items-center gap-1.5">
                                          {sub.isHighlighted && <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>}
                                          <span>{sub.label}</span>
                                        </span>,
                                        'hover:text-black transition-colors block'
                                      )}
                                    </li>
                                  ))}
                                  {grp.footerLabel && (
                                    <li className="pt-1">
                                      {renderMenuLink(grp.footerPath, grp.footerLabel, 'font-semibold text-black underline underline-offset-4 block')}
                                    </li>
                                  )}
                                </ul>
                              </div>
                            ))}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div>
                <h4 className="text-xs uppercase font-bold text-gray-500 tracking-wider mb-2">Client Services</h4>
                <div className="space-y-2 text-sm text-gray-700">
                  <a
                    href={sellAndTradeWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                  >
                    {sellTradeLabel}
                  </a>
                  <Link to={mobileAppointmentPath} className="block">{mobileAppointmentLabel}</Link>
                  <a href={`tel:${cleanStorePhone}`} className="block font-mono text-[#111827] font-bold">{storePhone}</a>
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
      {!isAuthRoute && (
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
              {content?.branding?.logoType !== 'crest' && content?.branding?.logoUrl ? (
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

          {/* Center: Dynamic Category Navigation Links (Direct Image 2 Parity) */}
          <div className="flex items-center justify-center gap-6 xl:gap-8 h-full text-[13px] font-sans font-normal text-[#111111] overflow-x-auto scrollbar-none">
            {navLinks.map((link) => {
              const menuKey = link.id || link.label;
              const { hasSubMenus } = getNavMegaMenuData(link);
              return (
                <div
                  key={menuKey}
                  className="h-full flex items-center shrink-0"
                  onMouseEnter={() => (hasSubMenus ? handleMouseEnterMenu(menuKey) : setActiveMegaMenu(null))}
                  onMouseLeave={() => hasSubMenus && handleMouseLeaveMenu()}
                >
                  <Link
                    to={link.path || '/collections'}
                    className={`h-full flex items-center hover:text-[#111827] transition-colors border-b-2 cursor-pointer ${
                      hasSubMenus && activeMegaMenu === menuKey
                        ? 'border-[#111111] text-[#111111] font-medium'
                        : 'border-transparent hover:border-[#111827]'
                    }`}
                  >
                    {link.label}
                  </Link>
                </div>
              );
            })}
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
        {/* DYNAMIC FULL-WIDTH MEGA MENU (Supports Any Nav Menu & Sub-Menus) */}
        {/* ============================================================== */}
        {activeMegaMenu && activeMegaMenuData?.hasSubMenus && (
          <div
            className="absolute top-full left-0 w-full bg-white border-b border-[#E5E5E5] shadow-2xl z-50 animate-in fade-in duration-150"
            onMouseEnter={() => handleMouseEnterMenu(activeMegaMenu)}
            onMouseLeave={handleMouseLeaveMenu}
          >
            <div className="max-w-[1440px] mx-auto px-8 py-8 grid grid-cols-12 gap-8 items-start">
              {/* Sub-Menu Columns */}
              <div
                className={`${
                  activeMegaMenuData.promoCard?.enabled ? 'col-span-8' : 'col-span-12'
                } grid grid-cols-2 sm:grid-cols-3 ${
                  activeMegaMenuData.promoCard?.enabled ? 'lg:grid-cols-4' : 'lg:grid-cols-5'
                } gap-8 items-start`}
              >
                {activeMegaMenuData.groups.map((group, gIdx) => (
                  <div key={group.id || gIdx}>
                    {group.title ? (
                      <h4 className="text-[13px] font-blanka font-normal text-[#555555] mb-3 min-h-[1.25rem]">
                        {group.title}
                      </h4>
                    ) : (
                      <div className="h-[1.25rem] mb-3" aria-hidden="true" />
                    )}
                    <ul className="space-y-2.5 text-[13px] text-[#222222]">
                      {(group.items || []).map((item, iIdx) => (
                        <li key={item.id || iIdx}>
                          {renderMenuLink(
                            item.path,
                            item.isHighlighted ? (
                              <>
                                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse shrink-0"></span>
                                <span>{item.label}</span>
                              </>
                            ) : (
                              item.label
                            ),
                            item.isHighlighted
                              ? 'hover:text-[#111827] transition-colors flex items-center gap-1.5 font-medium text-[#111827]'
                              : 'hover:text-[#111827] transition-colors block'
                          )}
                        </li>
                      ))}
                      {group.footerLabel && (
                        <li className="pt-2">
                          {renderMenuLink(
                            group.footerPath,
                            group.footerLabel,
                            'font-semibold text-black underline underline-offset-4 hover:text-[#111827] transition-colors block'
                          )}
                        </li>
                      )}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Optional Right-Side Featured Promo Card */}
              {activeMegaMenuData.promoCard?.enabled && (
                <div className="col-span-4">
                  {renderMenuLink(
                    activeMegaMenuData.promoCard.link || '/collections',
                    <>
                      <img
                        src={
                          activeMegaMenuData.promoCard.imageUrl ||
                          'https://strapi-five.imgix.net/page-maker/Featured_Collection_Images_Gold_9131d48492.jpg?dpr=2&w=1200&auto=format%2Ccompress'
                        }
                        alt={activeMegaMenuData.promoCard.title || 'Featured Showcase'}
                        className="w-full h-full object-cover filter brightness-90 group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex flex-col justify-end p-6 text-white">
                        {activeMegaMenuData.promoCard.title && (
                          <h3 className="font-caslon text-2xl font-normal leading-tight text-white">
                            {activeMegaMenuData.promoCard.title}
                          </h3>
                        )}
                        {activeMegaMenuData.promoCard.italicTitle && (
                          <p className="font-caslon italic text-2xl text-[#EFE8DC] leading-tight mb-3">
                            {activeMegaMenuData.promoCard.italicTitle}
                          </p>
                        )}
                        {activeMegaMenuData.promoCard.ctaText && (
                          <span className="text-xs uppercase font-blanka font-semibold tracking-wider underline underline-offset-4 text-white">
                            {activeMegaMenuData.promoCard.ctaText}
                          </span>
                        )}
                      </div>
                    </>,
                    'block relative aspect-[16/10] overflow-hidden bg-[#222222] group shadow-md'
                  )}
                </div>
              )}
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
      )}
    </>
  );
};

export default Header;
