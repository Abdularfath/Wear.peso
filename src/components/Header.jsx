import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useCategories } from '../hooks/useCategories';
import { useSiteContent } from '../hooks/useSiteContent';
import { DEFAULT_CATEGORIES } from '../data/storeProducts';

const FALLBACK_LOGO =
  'https://default.club/cdn/shop/files/Default_Logo_Black_Transparent_fa62a455-cc69-4112-ac57-5bca589a4f3a.png?v=1786011587&width=160';

const Header = () => {
  const { cartCount } = useCart();
  const { wishlistItems } = useWishlist();
  const { user, userRole } = useAuth();
  const { categories } = useCategories();
  const { content } = useSiteContent();
  const navigate = useNavigate();

  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const navCategories = useMemo(
    () => (categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES),
    [categories]
  );

  const storeName = content?.identity?.name || 'Wear.peso';
  const logoUrl = content?.identity?.logoUrl || FALLBACK_LOGO;
  const searchPlaceholder =
    content?.newsletter?.searchPlaceholder || 'Search t-shirts, hoodies, cargos, jackets...';

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    navigate(`/collections?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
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

          <Link to="/contact" className="hover:underline underline-offset-4">
            Contact
          </Link>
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

        {/* Right: Secondary Navigation (Account, Search, Cart) */}
        <div className="flex items-center gap-5 text-[13px] text-[#111111]">
          {user ? (
            <Link
              to={userRole === 'admin' ? '/admin' : '/account'}
              className="hidden sm:inline-block hover:underline underline-offset-4"
            >
              {userRole === 'admin' ? 'Admin' : 'Account'}
            </Link>
          ) : (
            <Link to="/login" className="hidden sm:inline-block hover:underline underline-offset-4">
              Account
            </Link>
          )}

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
          <Link to="/wishlist" onClick={() => setMobileMenuOpen(false)} className="block py-1">
            Wishlist ({wishlistItems?.length || 0})
          </Link>
          <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="block py-1">
            Contact
          </Link>
          <Link
            to={user ? (userRole === 'admin' ? '/admin' : '/account') : '/login'}
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1 font-medium"
          >
            {user ? (userRole === 'admin' ? 'Admin Portal' : 'My Account') : 'Account / Sign In'}
          </Link>
        </div>
      )}
    </header>
  );
};

export default Header;
