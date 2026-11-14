import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLocalization } from '../context/LocalizationContext';
import { useStoreConfig } from '../context/StoreConfigContext';

const Navbar = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { language, setLanguage, currency, setCurrency, isRTL, t } = useLocalization();
  const { storeConfig } = useStoreConfig();
  const navigate = useNavigate();

  const storeName = storeConfig?.identity?.name || 'ZSW_Watches';
  const storeLogo = storeConfig?.identity?.logoUrl || '/logo.png';
  const storeCity = storeConfig?.identity?.originCity || 'DUBAI';

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const toggleDrawer = () => {
    setIsDrawerOpen(!isDrawerOpen);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setIsSearchOpen(false);
    if (searchQuery.trim()) {
      navigate(`/collections?search=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate(`/collections`);
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === 'EN' ? 'AR' : 'EN');
  };

  return (
    <>
      <header className="fixed top-0 w-full z-50 pt-safe bg-cream-alabaster/95 backdrop-blur-xl shadow-[0_1px_8px_rgba(45,36,36,0.04)] border-b border-gold-border/20">
        <div className="h-20 px-4 md:px-8 flex items-center justify-between gap-2 max-w-7xl mx-auto">
          {/* Left: Mobile Menu Button & Brand */}
          <div className="flex items-center gap-3">
            <button 
              className="w-10 h-10 flex items-center justify-center text-charcoal-noir hover:text-burgundy-royal active:scale-95 transition-transform" 
              onClick={toggleDrawer} 
              type="button" 
              aria-label="Open Menu"
            >
              <span className="material-symbols-outlined text-[26px]">menu</span>
            </button>

            <Link to="/" className="flex items-center gap-2.5">
              <img 
                alt={`${storeName} Logo`} 
                className="h-10 w-auto object-contain rounded shadow-xs" 
                src={storeLogo} 
              />
              <div className="flex flex-col text-left">
                <span className="font-headline-sm text-lg md:text-xl tracking-tight text-burgundy-royal leading-none font-bold uppercase">{storeName}</span>
                <span className="font-label-caps text-[9px] md:text-[10px] text-gold-burnished tracking-widest uppercase mt-0.5">{storeCity} • TIMEPIECES</span>
              </div>
            </Link>
          </div>

          {/* Center: Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-charcoal-noir">
            <Link to="/collections?category=Rolex%20CPO" className="hover:text-black transition-colors font-blanka uppercase tracking-wider text-xs">
              Rolex CPO
            </Link>
            <Link to="/collections?category=Tourbillons" className="hover:text-black transition-colors font-blanka uppercase tracking-wider text-xs">
              Tourbillons
            </Link>
            <Link to="/collections?category=Chronographs" className="hover:text-black transition-colors font-blanka uppercase tracking-wider text-xs">
              Chronographs
            </Link>
            <Link to="/collections" className="hover:text-black transition-colors font-blanka uppercase tracking-wider text-xs">
              All Collections
            </Link>
            <Link to="/collections?category=Watch Accessories" className="hover:text-black transition-colors font-blanka uppercase tracking-wider text-xs">
              Accessories
            </Link>
          </nav>
          
          {/* Right: Currency, Language, Search, Wishlist, Cart, Account */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Currency Selector */}
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              aria-label="Currency"
              className="hidden sm:block text-xs font-semibold bg-cream-parchment text-charcoal-noir border border-gold-border/30 rounded-md px-2 py-1 focus:outline-none focus:border-burgundy-royal cursor-pointer"
            >
              <option value="AED">AED (د.إ)</option>
              <option value="USD">USD ($)</option>
              <option value="SAR">SAR (ر.س)</option>
              <option value="EUR">EUR (€)</option>
            </select>

            {/* Language Switcher */}
            <button
              type="button"
              onClick={toggleLanguage}
              className="hidden sm:flex text-xs font-bold px-2 py-1 rounded bg-cream-parchment hover:bg-gold-light/20 text-burgundy-royal border border-gold-border/30 transition-colors"
              title={language === 'EN' ? 'التحويل إلى العربية' : 'Switch to English'}
            >
              {language === 'EN' ? 'عربي' : 'EN'}
            </button>

            {/* Search Button */}
            <button 
              onClick={() => setIsSearchOpen(!isSearchOpen)} 
              className="w-10 h-10 flex items-center justify-center text-charcoal-noir hover:text-burgundy-royal transition-colors" 
              aria-label="Search" 
              type="button"
            >
              <span className="material-symbols-outlined text-[22px]">search</span>
            </button>

            {/* Wishlist Link */}
            <Link 
              to="/wishlist" 
              className="w-10 h-10 relative flex items-center justify-center text-charcoal-noir hover:text-burgundy-royal transition-colors" 
              aria-label="Wishlist"
            >
              <span className="material-symbols-outlined text-[22px]">favorite</span>
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-burgundy-royal text-pure-white text-[10px] font-bold flex items-center justify-center leading-none shadow-xs">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Bag Link */}
            <Link 
              to="/cart" 
              className="w-10 h-10 relative flex items-center justify-center text-charcoal-noir hover:text-burgundy-royal transition-colors" 
              aria-label="Shopping Bag"
            >
              <span className="material-symbols-outlined text-[22px]">shopping_bag</span>
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-burgundy-royal text-pure-white text-[10px] font-bold flex items-center justify-center leading-none shadow-xs">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Account Link */}
            <Link 
              to="/account" 
              className="w-10 h-10 flex items-center justify-center text-charcoal-noir hover:text-burgundy-royal transition-colors" 
              aria-label="Account"
            >
              <span className="material-symbols-outlined text-[22px]">person</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Search Overlay */}
      <div className={`fixed top-20 left-0 w-full bg-cream-alabaster shadow-md transition-all duration-300 z-40 overflow-hidden ${isSearchOpen ? 'max-h-24 py-4 border-b border-gold-border/20' : 'max-h-0 py-0 border-transparent border-b-0'}`}>
        <div className="px-4 flex justify-center max-w-7xl mx-auto">
          <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md">
            <input 
              ref={searchInputRef}
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'AR' ? 'ابحث عن العسل، التمور، الهدايا...' : 'Search collections, honeys, gifts...'} 
              className="w-full bg-surface-container-lowest border border-gold-border/40 rounded-full px-5 py-2.5 text-sm text-charcoal-noir focus:outline-none focus:border-burgundy-royal shadow-inner"
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-burgundy-royal">
              <span className="material-symbols-outlined text-[20px]">search</span>
            </button>
          </form>
        </div>
      </div>

      {/* Slide-out Drawer */}
      <div className={`fixed inset-0 z-50 transition-transform duration-300 ease-in-out flex justify-end ${isDrawerOpen ? '' : 'pointer-events-none translate-x-full'}`}>
        <div 
          className={`absolute inset-0 bg-charcoal-noir/40 backdrop-blur-sm transition-opacity duration-300 ${isDrawerOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} 
          onClick={toggleDrawer}
        ></div>
        <aside className="relative w-4/5 max-w-sm h-full bg-cream-alabaster flex flex-col justify-between pt-safe pb-safe shadow-[0_16px_36px_-8px_rgba(45,36,36,0.18)] z-10 overflow-y-auto">
          <div className="p-6 flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="font-headline-md text-xl text-burgundy-royal font-bold uppercase">{storeName}</span>
                <span className="font-label-caps text-xs text-gold-burnished uppercase tracking-wider">Luxury Timepieces</span>
              </div>
              <button 
                className="w-10 h-10 flex items-center justify-center text-charcoal-noir hover:text-burgundy-royal" 
                onClick={toggleDrawer} 
                type="button"
                aria-label="Close Menu"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="flex flex-col gap-3 font-title-editorial text-base divide-y divide-gold-border/10">
              <Link to="/" onClick={() => { toggleDrawer(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="pt-2 text-charcoal-noir hover:text-black transition-colors font-blanka">
                {language === 'AR' ? 'الرئيسية' : 'Home'}
              </Link>
              <Link to="/collections?category=Rolex%20CPO" onClick={() => { toggleDrawer(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="pt-2 text-charcoal-noir hover:text-black transition-colors font-blanka">
                Rolex Certified Pre-Owned
              </Link>
              <Link to="/collections?category=Tourbillons" onClick={() => { toggleDrawer(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="pt-2 text-charcoal-noir hover:text-black transition-colors font-blanka">
                Tourbillons & Grand Complications
              </Link>
              <Link to="/collections?category=Chronographs" onClick={() => { toggleDrawer(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="pt-2 text-charcoal-noir hover:text-black transition-colors font-blanka">
                Chronographs & Sport Icons
              </Link>
              <Link to="/collections" onClick={() => { toggleDrawer(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="pt-2 text-charcoal-noir hover:text-black transition-colors font-blanka">
                All Collections
              </Link>
              <Link to="/collections?category=Watch Accessories" onClick={() => { toggleDrawer(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="pt-2 text-charcoal-noir hover:text-black transition-colors font-blanka">
                Watch Accessories & Winders
              </Link>
              <Link to="/cart" onClick={() => { toggleDrawer(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="pt-2 text-charcoal-noir hover:text-burgundy-royal transition-colors flex items-center justify-between">
                <span>{language === 'AR' ? 'حقيبة المشتريات' : 'Shopping Bag'}</span>
                {cartCount > 0 && <span className="bg-burgundy-royal text-white text-xs px-2 py-0.5 rounded-full">{cartCount}</span>}
              </Link>
              <Link to="/wishlist" onClick={() => { toggleDrawer(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="pt-2 text-charcoal-noir hover:text-burgundy-royal transition-colors flex items-center justify-between">
                <span>{language === 'AR' ? 'قائمة الأمنيات' : 'Wishlist'}</span>
                {wishlistCount > 0 && <span className="bg-burgundy-royal text-white text-xs px-2 py-0.5 rounded-full">{wishlistCount}</span>}
              </Link>
              <Link to="/account" onClick={() => { toggleDrawer(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="pt-2 text-charcoal-noir hover:text-burgundy-royal transition-colors">
                {language === 'AR' ? 'حسابي' : 'My Account'}
              </Link>
            </div>
          </div>

          {/* Drawer Footer with Currency & Language Switchers */}
          <div className="p-6 bg-cream-parchment flex flex-col gap-4 border-t border-gold-border/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-muted">Language</span>
              <button 
                onClick={toggleLanguage} 
                className="px-3 py-1 bg-burgundy-royal text-cream-alabaster rounded text-xs font-bold tracking-wider uppercase" 
                type="button"
              >
                {language === 'EN' ? 'العربية' : 'English'}
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-muted">Currency</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="text-xs font-semibold bg-white border border-gold-border/40 rounded px-2 py-1 text-charcoal-noir"
              >
                <option value="AED">AED (د.إ)</option>
                <option value="USD">USD ($)</option>
                <option value="SAR">SAR (ر.س)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
};

export default Navbar;