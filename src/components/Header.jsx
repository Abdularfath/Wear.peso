import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useCategories } from '../hooks/useCategories';
import { useSiteContent } from '../hooks/useSiteContent';
import { DEFAULT_CATEGORIES } from '../data/storeProducts';

const FALLBACK_LOGO =
  'https://default.club/cdn/shop/files/Default_Logo_Black_Transparent_fa62a455-cc69-4112-ac57-5bca589a4f3a.png?v=1786011587&width=160';

const buildWhatsAppUrl = (rawPhone, storeName) => {
  const digits = String(rawPhone || '').replace(/[^\d]/g, '');
  if (!digits) return '';
  const text = encodeURIComponent(`Hi ${storeName}, I need assistance with my order.`);
  return `https://wa.me/${digits}?text=${text}`;
};

const Header = () => {
  const { cartCount } = useCart();
  const { wishlistItems } = useWishlist();
  const { currentUser, userRole, logout } = useAuth();
  const { categories } = useCategories();
  const { content } = useSiteContent();
  const navigate = useNavigate();

  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const accountMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setAccountOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setAccountOpen(false);
        setCollectionsOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const navCategories = useMemo(
    () => (categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES),
    [categories]
  );

  const storeName = content?.identity?.name || 'Wear.peso';
  const logoUrl = content?.identity?.logoUrl || FALLBACK_LOGO;
  const searchPlaceholder =
    content?.newsletter?.searchPlaceholder || 'Search t-shirts, hoodies, cargos, jackets...';

  const contactPhone = content?.contact?.phone || '';
  const contactEmail = content?.contact?.email || '';
  const whatsappUrl = useMemo(
    () => buildWhatsAppUrl(contactPhone, storeName),
    [contactPhone, storeName]
  );

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    navigate(`/collections?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
  };

  const handleSignOut = async () => {
    try {
      await logout();
      setAccountOpen(false);
      setMobileMenuOpen(false);
      toast.success('Signed out successfully.');
      navigate('/');
    } catch (err) {
      toast.error(err?.message || 'Failed to sign out.');
    }
  };

  const renderContactLink = (className, onClick) => {
    if (whatsappUrl) {
      return (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClick}
          className={className}
        >
          Contact
        </a>
      );
    }
    if (contactEmail) {
      return (
        <a href={`mailto:${contactEmail}`} onClick={onClick} className={className}>
          Contact
        </a>
      );
    }
    return (
      <Link to="/contact" onClick={onClick} className={className}>
        Contact
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-[#EEEEEE] font-sans">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
        {/* Left: Primary Navigation */}
        <nav className="hidden md:flex items-center gap-7 text-[13px] font-normal text-[#111111]">
          <Link to="/" className="hover:underline underline-offset-4">
            Home
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setCollectionsOpen(true)}
            onMouseLeave={() => setCollectionsOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCollectionsOpen((o) => !o)}
              aria-expanded={collectionsOpen}
              className="flex items-center gap-1 hover:underline underline-offset-4 cursor-pointer py-2"
            >
              <span>Collections</span>
              <span className="material-symbols-outlined text-[16px]">
                {collectionsOpen ? 'expand_less' : 'expand_more'}
              </span>
            </button>

            {collectionsOpen && (
              <div className="absolute left-0 top-full w-52 bg-white border border-[#E5E5E5] shadow-lg py-2 z-50">
                <Link
                  to="/collections"
                  onClick={() => setCollectionsOpen(false)}
                  className="block px-4 py-2 text-[13px] font-medium text-[#111111] hover:bg-[#F5F5F5]"
                >
                  All Collections
                </Link>
                {navCategories.map((cat) => {
                  const catName = typeof cat === 'string' ? cat : cat.name;
                  return (
                    <Link
                      key={cat.id || catName}
                      to={`/collections?category=${encodeURIComponent(catName)}`}
                      onClick={() => setCollectionsOpen(false)}
                      className="block px-4 py-2 text-[13px] text-[#333333] hover:bg-[#F5F5F5]"
                    >
                      {catName}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {renderContactLink('hover:underline underline-offset-4')}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((o) => !o)}
          aria-label="Toggle menu"
          className="md:hidden p-2 -ml-2 text-[#111111] cursor-pointer"
        >
          <span className="material-symbols-outlined text-[24px]">
            {mobileMenuOpen ? 'close' : 'menu'}
          </span>
        </button>

        {/* Center: Dynamic Brand Logo */}
        <Link to="/" className="flex items-center justify-center">
          <img
            src={logoUrl}
            alt={storeName}
            className="h-7 sm:h-8 w-auto object-contain"
          />
        </Link>

        {/* Right: Secondary Navigation (Account Dropdown, Search, Wishlist, Cart) */}
        <div className="flex items-center gap-5 text-[13px] text-[#111111]">
          <div
            ref={accountMenuRef}
            className="relative hidden sm:block"
            onMouseEnter={() => setAccountOpen(true)}
            onMouseLeave={() => setAccountOpen(false)}
          >
            <button
              type="button"
              onClick={() => setAccountOpen((o) => !o)}
              aria-expanded={accountOpen}
              aria-haspopup="menu"
              className="flex items-center gap-1 hover:underline underline-offset-4 cursor-pointer py-2"
            >
              <span>{currentUser ? (userRole === 'admin' ? 'Admin' : 'Account') : 'Account'}</span>
              <span className="material-symbols-outlined text-[16px]">
                {accountOpen ? 'expand_less' : 'expand_more'}
              </span>
            </button>

            {accountOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full w-56 bg-white border border-[#E5E5E5] shadow-lg py-2 z-50"
              >
                {currentUser ? (
                  <>
                    <div className="px-4 py-2 border-b border-[#EEEEEE]">
                      <p className="text-[12px] font-medium text-[#111111] truncate">
                        {currentUser.displayName || 'Member'}
                      </p>
                      <p className="text-[11px] text-[#666666] truncate">
                        {currentUser.email}
                      </p>
                    </div>
                    <Link
                      to="/account"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#333333] hover:bg-[#F5F5F5]"
                    >
                      <span className="material-symbols-outlined text-[16px]">person</span>
                      <span>My Account</span>
                    </Link>
                    <Link
                      to="/account/orders"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#333333] hover:bg-[#F5F5F5]"
                    >
                      <span className="material-symbols-outlined text-[16px]">package_2</span>
                      <span>My Orders</span>
                    </Link>
                    <Link
                      to="/wishlist"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#333333] hover:bg-[#F5F5F5]"
                    >
                      <span className="material-symbols-outlined text-[16px]">favorite</span>
                      <span>Wishlist ({wishlistItems?.length || 0})</span>
                    </Link>
                    <Link
                      to="/account/addresses"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#333333] hover:bg-[#F5F5F5]"
                    >
                      <span className="material-symbols-outlined text-[16px]">location_on</span>
                      <span>Saved Addresses</span>
                    </Link>
                    {userRole === 'admin' && (
                      <Link
                        to="/admin"
                        role="menuitem"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-[13px] font-medium text-[#111111] hover:bg-[#F5F5F5] border-t border-[#EEEEEE] mt-1 pt-2"
                      >
                        <span className="material-symbols-outlined text-[16px]">admin_panel_settings</span>
                        <span>Admin Portal</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-[13px] text-red-600 hover:bg-red-50 border-t border-[#EEEEEE] mt-1 pt-2 cursor-pointer text-left"
                    >
                      <span className="material-symbols-outlined text-[16px]">logout</span>
                      <span>Sign Out</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-[13px] font-medium text-[#111111] hover:bg-[#F5F5F5]"
                    >
                      <span className="material-symbols-outlined text-[16px]">login</span>
                      <span>Sign In</span>
                    </Link>
                    <Link
                      to="/signup"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#333333] hover:bg-[#F5F5F5]"
                    >
                      <span className="material-symbols-outlined text-[16px]">person_add</span>
                      <span>Create Account</span>
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen((o) => !o)}
            aria-label="Search"
            className="hover:opacity-70 transition-opacity cursor-pointer flex items-center"
          >
            <span className="hidden sm:inline mr-1">Search</span>
            <span className="material-symbols-outlined text-[18px] sm:hidden">search</span>
          </button>

          <Link to="/wishlist" className="flex items-center gap-1 hover:underline underline-offset-4" aria-label="Wishlist">
            <span className="material-symbols-outlined text-[18px]">favorite</span>
            <span className="text-xs font-medium">({wishlistItems?.length || 0})</span>
          </Link>

          <Link to="/cart" className="flex items-center gap-1 hover:underline underline-offset-4">
            <span>Cart</span>
            <span className="text-xs font-medium">({cartCount})</span>
          </Link>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#EEEEEE] bg-white px-4 sm:px-8 py-3">
          <form onSubmit={handleSearchSubmit} className="max-w-xl mx-auto flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="flex-1 border border-[#D4D4D4] px-3 py-2 text-sm focus:outline-none focus:border-black"
              autoFocus
            />
            <button
              type="submit"
              className="bg-black text-white text-xs uppercase tracking-[0.12em] px-5 py-2 cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#EEEEEE] bg-white px-4 py-4 space-y-3 text-sm">
          <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block py-1">
            Home
          </Link>
          <div className="space-y-1.5 pl-3 border-l border-[#EEEEEE]">
            <Link
              to="/collections"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1 font-medium"
            >
              All Collections
            </Link>
            {navCategories.map((cat) => {
              const catName = typeof cat === 'string' ? cat : cat.name;
              return (
                <Link
                  key={cat.id || catName}
                  to={`/collections?category=${encodeURIComponent(catName)}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-1 text-[#555555]"
                >
                  {catName}
                </Link>
              );
            })}
          </div>
          {renderContactLink('block py-1', () => setMobileMenuOpen(false))}
          <div className="border-t border-[#EEEEEE] pt-3 space-y-2">
            {currentUser ? (
              <>
                <Link to="/account" onClick={() => setMobileMenuOpen(false)} className="block py-1 font-medium">
                  My Account
                </Link>
                <Link to="/account/orders" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-[#555555]">
                  My Orders
                </Link>
                <Link to="/wishlist" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-[#555555]">
                  Wishlist ({wishlistItems?.length || 0})
                </Link>
                <Link to="/account/addresses" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-[#555555]">
                  Saved Addresses
                </Link>
                {userRole === 'admin' && (
                  <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="block py-1 font-medium">
                    Admin Portal
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="block py-1 text-red-600 font-medium cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block py-1 font-medium">
                  Sign In
                </Link>
                <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-[#555555]">
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
