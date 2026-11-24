import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useLocalization } from '../../context/LocalizationContext';
import { useStorefrontSettings } from '../../hooks/useStorefrontSettings';
import { useStoreConfig } from '../../context/StoreConfigContext';
import { useProducts } from '../../hooks/useProducts';
import { getOptimizedImageUrl } from '../../services/cloudinary';
import toast from 'react-hot-toast';

const DEFAULT_WISHLIST_PAIRINGS = [
  {
    id: 'wish-rec-1',
    name: 'Heritage Leather Travel Pouch',
    price: 185,
    category: 'Watch Accessories',
    badge: 'Italian Calfskin',
    imageUrl: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'wish-rec-2',
    name: 'Dual Watch Automatic Winder Coffret',
    price: 490,
    category: 'Horology Maintenance',
    badge: 'Lacquered Piano Wood',
    imageUrl: 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?q=80&w=800&auto=format&fit=crop'
  },
  {
    id: 'wish-rec-3',
    name: 'Microfiber Horological Polishing Cloth',
    price: 45,
    category: 'Watch Care',
    badge: 'Signature',
    imageUrl: 'https://images.unsplash.com/photo-1547996160-71dfabb1a7b1?q=80&w=800&auto=format&fit=crop'
  }
];

const Wishlist = () => {
  const { formatPrice } = useLocalization();
  const { settings } = useStorefrontSettings();
  const { storeConfig } = useStoreConfig();
  const { products } = useProducts();
  const storeName = storeConfig?.identity?.name || 'ZSW_Watches';
  const [activeTab, setActiveTab] = useState('all');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [addedItemIds, setAddedItemIds] = useState([]);
  const { addToCart } = useCart();
  const { wishlistItems, removeFromWishlist, wishlistCount } = useWishlist();
  const navigate = useNavigate();

  const showToast = (message) => {
    const toastElem = document.getElementById('action-toast');
    const toastMessage = document.getElementById('toast-message-text');
    if (toastElem && toastMessage) {
      toastMessage.textContent = message;
      toastElem.classList.remove('translate-y-20', 'opacity-0');
      toastElem.classList.add('translate-y-0', 'opacity-100');
      setTimeout(() => {
        toastElem.classList.remove('translate-y-0', 'opacity-100');
        toastElem.classList.add('translate-y-20', 'opacity-0');
      }, 2500);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${storeName} Client Wishlist`,
        text: 'Curated luxury timepieces and gifting desires.',
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Wishlist link copied to clipboard.');
    }
  };

  const handleQuickAdd = (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(item, 1);
    setAddedItemIds(prev => [...prev, item.id]);
    showToast(`${item.name} added to your bag.`);
    setTimeout(() => {
      setAddedItemIds(prev => prev.filter(id => id !== item.id));
    }, 2000);
  };

  const isGiftingIdea = (item) => {
    const title = (item.name || item.title || '').toLowerCase();
    const cat = (item.category || '').toLowerCase();
    return cat.includes('gift') || cat.includes('accessories') || title.includes('coffret') || title.includes('pouch');
  };

  const sommelierPairings = useMemo(() => {
    if (products && products.length > 0) {
      const candidates = products
        .filter(p => !wishlistItems.some(w => w.id === p.id))
        .slice(0, 4);
      if (candidates.length >= 2) return candidates;
    }
    return DEFAULT_WISHLIST_PAIRINGS;
  }, [products, wishlistItems]);

  const categories = useMemo(() => {
    const set = new Set();
    wishlistItems.forEach(item => {
      if (item.category) set.add(item.category);
    });
    return ['All', ...Array.from(set)];
  }, [wishlistItems]);

  const filteredItems = useMemo(() => {
    let items = [...wishlistItems];
    if (activeTab === 'gifting') {
      items = items.filter(isGiftingIdea);
    }
    if (selectedCategory !== 'All') {
      items = items.filter(item => item.category === selectedCategory);
    }
    return items;
  }, [wishlistItems, activeTab, selectedCategory]);

  const giftingCount = wishlistItems.filter(isGiftingIdea).length;

  return (
    <>
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-28 space-y-space-md" dir="ltr">
        {/* Top Screen Navigation Ribbon */}
        <div className="w-full bg-cream-alabaster px-4 py-space-sm rounded-[14px] shadow-sm flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-charcoal-noir active:scale-95 transition-transform" type="button">
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-space-2xs">
              <span className="material-symbols-outlined text-gold-antique text-[18px]">verified</span>
              <span className="font-label-caps text-label-caps uppercase tracking-widest text-burgundy-royal">{storeName} Vault</span>
            </div>
            <span className="font-body-sm text-body-sm text-charcoal-muted">Client Curated Wishlist</span>
          </div>
          <div className="flex items-center gap-space-2xs">
            <button onClick={handleShare} className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-charcoal-noir active:scale-95 transition-transform" type="button">
              <span className="material-symbols-outlined text-[20px]">ios_share</span>
            </button>
          </div>
        </div>

        {/* Header Banner: Curations & Saved Treasures */}
        <section className="w-full bg-cream-alabaster px-4 sm:px-6 pt-space-md pb-space-lg rounded-[14px] shadow-sm">
          <div className="flex items-start justify-between gap-space-sm">
            <div className="flex flex-col gap-space-2xs">
              <div className="inline-flex items-center gap-space-2xs px-space-xs py-[2px] rounded-[10px] bg-burgundy-royal text-gold-antique w-fit">
                <span className="material-symbols-outlined text-[14px]">stars</span>
                <span className="font-label-caps text-label-caps uppercase tracking-wider">{wishlistCount} Saved Treasures</span>
              </div>
              <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-burgundy-royal tracking-tight pt-space-2xs">
                Royal Curations
              </h1>
              <p className="font-title-editorial text-title-editorial text-charcoal-muted italic">
                Curated Masterpieces &amp; Gifting Desires
              </p>
            </div>
            <button onClick={handleShare} className="px-space-sm py-space-xs rounded-[14px] bg-surface-container text-charcoal-noir active:scale-95 transition-transform flex items-center gap-space-2xs shadow-sm cursor-pointer" id="share-btn" type="button">
              <span className="material-symbols-outlined text-gold-antique text-[18px]">share</span>
              <span className="font-label-caps text-label-caps uppercase tracking-wider">Share</span>
            </button>
          </div>

          {/* Collection Toggle Filter Pills */}
          <div className="flex items-center gap-space-xs mt-space-md relative">
            <button 
              onClick={() => { setActiveTab('all'); setSelectedCategory('All'); }}
              className={`flex-1 py-space-xs px-space-sm rounded-[14px] font-label-caps text-label-caps tracking-widest uppercase flex items-center justify-center gap-space-2xs shadow-sm transition-colors cursor-pointer ${activeTab === 'all' ? 'bg-burgundy-royal text-pure-white' : 'bg-surface-container text-charcoal-muted'}`} type="button">
              <span>All Saved</span>
              <span className={`px-space-2xs py-[1px] rounded-full text-[10px] ${activeTab === 'all' ? 'bg-white/20' : 'bg-black/5'}`}>{wishlistCount}</span>
            </button>
            <button 
              onClick={() => { setActiveTab('gifting'); setSelectedCategory('All'); }}
              className={`flex-1 py-space-xs px-space-sm rounded-[14px] font-label-caps text-label-caps tracking-widest uppercase flex items-center justify-center gap-space-2xs shadow-sm transition-colors cursor-pointer ${activeTab === 'gifting' ? 'bg-burgundy-royal text-pure-white' : 'bg-surface-container text-charcoal-muted'}`} type="button">
              <span>Gifting Ideas</span>
              <span className={`px-space-2xs py-[1px] rounded-full text-[10px] ${activeTab === 'gifting' ? 'bg-white/20' : 'bg-black/5'}`}>{giftingCount}</span>
            </button>
            <div className="relative">
              <button onClick={() => setShowFilterMenu(!showFilterMenu)} className={`w-10 h-10 rounded-[14px] text-charcoal-noir flex items-center justify-center transition-colors cursor-pointer ${showFilterMenu ? 'bg-gold-antique/20' : 'bg-surface-container'}`} type="button">
                <span className="material-symbols-outlined text-[20px]">filter_list</span>
              </button>
              
              {/* Filter Dropdown Menu */}
              {showFilterMenu && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-pure-white rounded-[14px] shadow-xl z-50 py-2 border border-surface-container-high overflow-hidden">
                  <div className="px-3 py-1 text-[11px] font-label-caps uppercase text-charcoal-muted border-b border-surface-container">
                    Filter by Collection
                  </div>
                  {categories.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => { setSelectedCategory(cat); setShowFilterMenu(false); }}
                      className={`w-full text-left px-3 py-2 text-xs font-semibold hover:bg-cream-alabaster flex items-center justify-between ${selectedCategory === cat ? 'text-burgundy-royal bg-cream-alabaster/60' : 'text-charcoal-noir'}`}
                    >
                      <span>{cat}</span>
                      {selectedCategory === cat && <span className="material-symbols-outlined text-[14px]">check</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Wishlist Items List or Empty State */}
        {filteredItems.length === 0 ? (
          <div className="bg-cream-alabaster rounded-[14px] p-8 text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-[44px] text-charcoal-muted">bookmark_border</span>
            <h2 className="font-headline-sm text-headline-sm text-burgundy-royal">Your Wishlist is Empty</h2>
            <p className="font-body-sm text-xs text-charcoal-muted max-w-sm">
              Explore our master horology collection and click the bookmark icon on any timepiece to save it here.
            </p>
            <Link to="/collections" className="mt-2 px-6 py-2.5 bg-burgundy-royal text-pure-white rounded-[14px] font-label-caps text-xs tracking-wider uppercase">
              Explore Certified Timepieces
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map(item => (
              <div key={item.id} className="bg-white rounded-[14px] border border-gold-border/20 p-4 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="relative aspect-square w-full rounded-[10px] bg-cream-alabaster overflow-hidden p-2 flex items-center justify-center">
                    {item.imageUrl ? (
                      <img 
                        src={getOptimizedImageUrl(item.imageUrl)} 
                        alt={item.name} 
                        style={{ imageRendering: '-webkit-optimize-contrast' }}
                        className="w-full h-full object-contain" 
                      />
                    ) : (
                      <span className="material-symbols-outlined text-4xl text-gray-300">watch</span>
                    )}
                    <button
                      onClick={() => removeFromWishlist(item.id)}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 text-charcoal-muted hover:text-red-600 flex items-center justify-center shadow-xs"
                      title="Remove from wishlist"
                    >
                      <span className="material-symbols-outlined text-[18px]">close</span>
                    </button>
                  </div>
                  <div className="mt-3">
                    <span className="text-[10px] font-label-caps uppercase text-charcoal-muted tracking-wider block">
                      {item.brand || item.category || 'Certified Timepiece'}
                    </span>
                    <Link to={`/products/${item.id}`} className="font-headline-sm text-sm text-burgundy-royal font-bold hover:underline line-clamp-1 mt-0.5">
                      {item.name}
                    </Link>
                    <p className="font-bold text-sm text-charcoal-noir mt-1">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={(e) => handleQuickAdd(e, item)}
                    className="flex-1 py-2.5 bg-burgundy-royal hover:bg-burgundy-deep text-white rounded-[10px] font-label-caps text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <span className="material-symbols-outlined text-[16px]">shopping_bag</span>
                    <span>Add to Bag</span>
                  </button>
                  <Link
                    to={`/products/${item.id}`}
                    className="px-3 py-2.5 bg-surface-container hover:bg-gray-200 text-charcoal-noir rounded-[10px] flex items-center justify-center"
                    title="View details"
                  >
                    <span className="material-symbols-outlined text-[18px]">visibility</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Horological Pairings Section */}
        <section className="bg-cream-alabaster rounded-[14px] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-label-caps text-xs uppercase text-gold-burnished font-bold tracking-wider">Recommended Pairings</span>
              <h2 className="font-headline-sm text-base text-burgundy-royal">Accessories &amp; Vault Pairings</h2>
            </div>
            <Link to="/collections" className="text-xs font-bold text-burgundy-royal hover:underline flex items-center gap-1">
              <span>View All</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {sommelierPairings.map((pair, idx) => (
              <div key={pair.id || idx} className="bg-white rounded-[12px] p-3 border border-gold-border/20 flex flex-col justify-between">
                <div>
                  <div className="aspect-[4/3] w-full rounded-[8px] bg-cream-parchment overflow-hidden p-2 flex items-center justify-center">
                    {pair.imageUrl ? (
                      <img 
                        src={getOptimizedImageUrl(pair.imageUrl)} 
                        alt={pair.name} 
                        style={{ imageRendering: '-webkit-optimize-contrast' }}
                        className="w-full h-full object-contain" 
                      />
                    ) : (
                      <span className="material-symbols-outlined text-3xl text-gray-300">inventory_2</span>
                    )}
                  </div>
                  <div className="mt-2.5">
                    <span className="text-[10px] uppercase text-charcoal-muted font-label-caps tracking-wider block">{pair.category}</span>
                    <h3 className="font-bold text-xs text-charcoal-noir truncate mt-0.5">{pair.name}</h3>
                    <p className="font-bold text-xs text-burgundy-royal mt-1">{formatPrice(pair.price)}</p>
                  </div>
                </div>
                <button
                  onClick={(e) => handleQuickAdd(e, pair)}
                  className="mt-3 w-full py-2 bg-surface-container hover:bg-gold-burnished hover:text-white text-charcoal-noir rounded-[8px] font-label-caps text-[11px] uppercase tracking-wider flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px]">add</span>
                  <span>Add Pair</span>
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Authenticity Guarantee Footer Banner */}
        <footer className="w-full bg-cream-parchment px-gutter-mobile py-space-lg mb-space-3xl flex flex-col gap-space-md rounded-[14px]">
          <div className="flex items-start gap-space-sm">
            <div className="w-10 h-10 rounded-full bg-burgundy-royal text-gold-antique flex items-center justify-center flex-shrink-0 shadow-sm">
              <span className="material-symbols-outlined text-[20px]">workspace_premium</span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm text-burgundy-royal">{storeName} Authenticity Guarantee</span>
              <span className="font-body-sm text-body-sm text-charcoal-muted">Guaranteed Certified Authenticity &amp; Provenance</span>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm">
            <div className="flex items-start gap-space-2xs">
              <span className="material-symbols-outlined text-gold-burnished text-[18px]">verified_user</span>
              <div className="flex flex-col">
                <span className="font-label-caps text-label-caps text-charcoal-noir uppercase">100% Certified</span>
                <span className="font-body-sm text-[12px] text-charcoal-muted">Multi-point horological inspection</span>
              </div>
            </div>
            <div className="flex items-start gap-space-2xs">
              <span className="material-symbols-outlined text-gold-burnished text-[18px]">local_shipping</span>
              <div className="flex flex-col">
                <span className="font-label-caps text-label-caps text-charcoal-noir uppercase">Armored Courier</span>
                <span className="font-body-sm text-[12px] text-charcoal-muted">Fully insured door-to-door transit</span>
              </div>
            </div>
            <div className="flex items-start gap-space-2xs">
              <span className="material-symbols-outlined text-gold-burnished text-[18px]">verified</span>
              <div className="flex flex-col">
                <span className="font-label-caps text-label-caps text-charcoal-noir uppercase">2-Year Warranty</span>
                <span className="font-body-sm text-[12px] text-charcoal-muted">Full internal movement coverage</span>
              </div>
            </div>
          </div>
        </footer>

        {/* Action Toast notification */}
        <div id="action-toast" className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 transform translate-y-20 opacity-0 transition-all duration-300 bg-charcoal-noir text-white px-5 py-3 rounded-full shadow-2xl flex items-center gap-2 text-xs font-semibold pointer-events-none">
          <span className="material-symbols-outlined text-emerald-400 text-[18px]">check_circle</span>
          <span id="toast-message-text">Item updated in your bag</span>
        </div>
      </div>
    </>
  );
};

export default Wishlist;
