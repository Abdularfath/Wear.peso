import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useLocalization } from '../../context/LocalizationContext';
import { useStorefrontSettings } from '../../hooks/useStorefrontSettings';
import { useStoreConfig } from '../../context/StoreConfigContext';
import { useProducts } from '../../hooks/useProducts';
import toast from 'react-hot-toast';

const DEFAULT_WISHLIST_PAIRINGS = [
  {
    id: 'wish-rec-1',
    name: '24K Gold Dipper Wand',
    arabicName: 'ملعقة غمس العسل المطلية بالذهب عيار 24',
    price: 140,
    category: 'Confectionery Tool',
    categoryArabic: 'أدوات العسل الملكية',
    badge: 'Gold Plated',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCNSI8P4l-BGpVYX6ZnDuDBbuP4QnpWVtySedlzEwVns7OYLWHNJTNhaqmRaoKcs45Y00A8_Knf1boA_eMBsOTEziN35Cv9YaOEX-VhQ6EbEvpE0HKDGtLN6OsiRO-2xH112zfSvtJMzgi5NaxnG5NuBDE9S1Z3ngzV-ivkOmxuKTTPDxqUotDUe08_XvU1nQPUrD_4BddTZ3UgcrJckcGoVF-ziiIz9G2J3ySgIwgowlJMbxWC3P01LA'
  },
  {
    id: 'wish-rec-2',
    name: 'Damascus Rose Rahat',
    arabicName: 'راحة الحلقوم بورد دمشق والفستق',
    price: 165,
    category: 'Artisanal Delights',
    categoryArabic: 'حلويات ملكية فاخرة',
    badge: 'Boutique Recipe',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCaD3laezcD6HBK471xcUqHGQwfp78NLfF151W5WBfLlf7J_Sr3sksxbXJ_nDznKgs3bo4_ZqsiwsxumMLSCZFBPcC7FvPWnphXXUgsCLBFjpdlZ0Q3m3dXDEotz3YRybVTyCooeNvhJd1YhTmr5YGOI6P9tAvNZMLPS5oZJGTCxcQvce9e1Bxdq_MYW8Y39mBfr6kx6zbl9u8MxPKgPzK-pvdHw61Jd3SZNy6ez3t7WRgWvh4TY3qipQ'
  },
  {
    id: 'wish-rec-3',
    name: 'Private Reserve Blend',
    arabicName: 'خلطة المحمية الخاصة الملكية',
    price: 110,
    category: 'Gifting Heritage',
    categoryArabic: 'هدايا تراثية فاخرة',
    badge: 'Signature',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC486oDF2f0cnFVF6LRV7SAWOXw2AX0cAzJtul8Q1pgw6W5HzywqHk80sBqBBP_k69iRKhmWA2t8AB1ONz3vBFeZLLbrQ2IZkzbo8rZuxngBu_d4lfoqJw4DB5AVBbEYlgjwKhETHl4ss5dE_6DmvT6tau3zVqtU8mUmXM4iwz8gOmGBjhWlTURoKTDVMxm3wAqpL1tMk9OosOMokJJPfMDe-rMJdfjY7o6j6EdMXgaQiMeW7bL9pOa6Q'
  }
];

const Wishlist = () => {
  const { formatPrice, language, isRTL, t } = useLocalization();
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
    const toast = document.getElementById('action-toast');
    const toastMessage = document.getElementById('toast-message-text');
    if (toast) {
      if (toastMessage) toastMessage.innerText = message;
      toast.classList.remove('opacity-0');
      toast.classList.add('opacity-100');
      setTimeout(() => {
        toast.classList.remove('opacity-100');
        toast.classList.add('opacity-0');
      }, 3000);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    const title = `My ${storeName} Wishlist`;
    
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch (err) {
            toast.error(err?.message || err || "An error occurred");
        if (err.name !== 'AbortError') {
          navigator.clipboard.writeText(url);
          showToast('Share link copied to clipboard!');
        }
      }
    } else {
      navigator.clipboard.writeText(url);
      showToast('Share link copied to clipboard!');
    }
  };

  const handleAddToCart = (e, product) => {
    if (e && e.preventDefault) e.preventDefault();
    addToCart(product, 1);
    showToast('Treasures moved to your Royal Bag successfully.');
  };

  const handleQuickAdd = (e, product) => {
    if (e && e.preventDefault) e.preventDefault();
    if (e && e.stopPropagation) e.stopPropagation();
    handleAddToCart(e, product);
    setAddedItemIds(prev => [...prev, product.id]);
    setTimeout(() => {
      setAddedItemIds(prev => prev.filter(id => id !== product.id));
    }, 2000);
  };

  const sommelierPairings = useMemo(() => {
    const configuredIds = settings?.wishlistPairingProductIds;
    if (Array.isArray(configuredIds) && configuredIds.length > 0) {
      const matched = configuredIds
        .map(id => (products || []).find(p => p.id === id))
        .filter(Boolean);
      if (matched.length > 0) return matched;
    }
    // Fallback: Check if storewide default curated pairings exist
    const globalIds = settings?.curatedPairingProductIds;
    if (Array.isArray(globalIds) && globalIds.length > 0) {
      const matchedGlobal = globalIds
        .map(id => (products || []).find(p => p.id === id))
        .filter(Boolean);
      if (matchedGlobal.length > 0) return matchedGlobal;
    }
    // Fallback: If products exist in catalogue, take top items
    if (products && products.length >= 3) {
      return products.slice(0, 4);
    }
    return DEFAULT_WISHLIST_PAIRINGS;
  }, [settings?.wishlistPairingProductIds, settings?.curatedPairingProductIds, products]);

  const handleAddAllToCart = () => {
    let added = 0;
    filteredItems.forEach(item => {
      addToCart(item, 1);
      added++;
    });
    if (added > 0) showToast(`${added} available items moved to your Royal Bag.`);
    else showToast('No available items to add.');
  };

  const isGiftingIdea = (item) => {
    const giftCategories = ['gift', 'box', 'accessories', 'sweets', 'heritage'];
    return item.category && giftCategories.some(cat => item.category.toLowerCase().includes(cat));
  };

  const availableCategories = useMemo(() => {
    let items = wishlistItems;
    if (activeTab === 'gifting') {
      items = items.filter(isGiftingIdea);
    }
    const cats = new Set(items.map(item => item.category).filter(Boolean));
    return ['All', ...cats];
  }, [wishlistItems, activeTab]);

  const filteredItems = useMemo(() => {
    let items = wishlistItems;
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
<div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-28 space-y-space-md" dir={isRTL ? 'rtl' : 'ltr'}>
{/* Top Screen Navigation Ribbon (Integrated Context Bar) */}
<div className="w-full bg-cream-alabaster px-4 py-space-sm rounded-[14px] shadow-sm flex items-center justify-between">
<button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-charcoal-noir active:scale-95 transition-transform" type="button">
<span className="material-symbols-outlined text-[20px]">{isRTL ? 'arrow_forward' : 'arrow_back'}</span>
</button>
<div className="flex flex-col items-center">
<div className="flex items-center gap-space-2xs">
<span className="material-symbols-outlined text-gold-antique text-[18px]">verified</span>
<span className="font-label-caps text-label-caps uppercase tracking-widest text-burgundy-royal">{isRTL ? 'خزينة السلطان' : 'Al Sultan Vault'}</span>
</div>
<span className="font-body-sm text-body-sm text-charcoal-muted">{isRTL ? 'قائمة الرغبات الملكية' : 'Royal Client Wishlist'}</span>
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
<span className="font-label-caps text-label-caps uppercase tracking-wider">{wishlistCount} {isRTL ? 'مقتنيات محفوظة' : 'Saved Treasures'}</span>
</div>
<h1 className="font-headline-lg-mobile text-headline-lg-mobile text-burgundy-royal tracking-tight pt-space-2xs">
          {isRTL ? 'المختارات الملكية المحفوظة' : 'Royal Curations'}
        </h1>
<p className="font-title-editorial text-title-editorial text-charcoal-muted italic">
          {isRTL ? 'المقتنيات الفاخرة ورغبات الإهداء الملكي' : 'Curated Masterpieces & Gifting Desires'}
        </p>
</div>
<button onClick={handleShare} className="px-space-sm py-space-xs rounded-[14px] bg-surface-container text-charcoal-noir active:scale-95 transition-transform flex items-center gap-space-2xs shadow-sm" id="share-btn"  type="button">
<span className="material-symbols-outlined text-gold-antique text-[18px]">share</span>
<span className="font-label-caps text-label-caps uppercase tracking-wider">{isRTL ? 'مشاركة' : 'Share'}</span>
</button>
</div>
{/* Collection Toggle Filter Pills */}
<div className="flex items-center gap-space-xs mt-space-md relative">
<button 
  onClick={() => { setActiveTab('all'); setSelectedCategory('All'); }}
  className={`flex-1 py-space-xs px-space-sm rounded-[14px] font-label-caps text-label-caps tracking-widest uppercase flex items-center justify-center gap-space-2xs shadow-sm transition-colors ${activeTab === 'all' ? 'bg-burgundy-royal text-pure-white' : 'bg-surface-container text-charcoal-muted'}`} type="button">
<span>{isRTL ? 'جميع المحفوظات' : 'All Saved'}</span>
<span className={`px-space-2xs py-[1px] rounded-full text-[10px] ${activeTab === 'all' ? 'bg-white/20' : 'bg-black/5'}`}>{wishlistCount}</span>
</button>
<button 
  onClick={() => { setActiveTab('gifting'); setSelectedCategory('All'); }}
  className={`flex-1 py-space-xs px-space-sm rounded-[14px] font-label-caps text-label-caps tracking-widest uppercase flex items-center justify-center gap-space-2xs shadow-sm transition-colors ${activeTab === 'gifting' ? 'bg-burgundy-royal text-pure-white' : 'bg-surface-container text-charcoal-muted'}`} type="button">
<span>{isRTL ? 'أفكار الهدايا' : 'Gifting Ideas'}</span>
<span className={`px-space-2xs py-[1px] rounded-full text-[10px] ${activeTab === 'gifting' ? 'bg-white/20' : 'bg-black/5'}`}>{giftingCount}</span>
</button>
<div className="relative">
  <button onClick={() => setShowFilterMenu(!showFilterMenu)} className={`w-10 h-10 rounded-[14px] text-charcoal-noir flex items-center justify-center transition-colors ${showFilterMenu ? 'bg-gold-antique/20' : 'bg-surface-container'}`} type="button">
  <span className="material-symbols-outlined text-[20px]">filter_list</span>
  </button>
  
  {/* Filter Dropdown Menu */}
  {showFilterMenu && (
    <div className="absolute right-0 top-full mt-2 w-48 bg-pure-white rounded-[14px] shadow-xl z-50 py-2 border border-surface-container-high overflow-hidden">
      <div className="px-4 py-2 font-label-caps text-[10px] uppercase text-charcoal-muted tracking-widest border-b border-surface-container-highest">
        Filter by Category
      </div>
      <div className="flex flex-col max-h-48 overflow-y-auto">
        {availableCategories.map(cat => (
          <button 
            key={cat}
            onClick={() => {
              setSelectedCategory(cat);
              setShowFilterMenu(false);
            }}
            className={`text-left px-4 py-2 font-body-sm hover:bg-cream-alabaster transition-colors ${selectedCategory === cat ? 'text-burgundy-royal font-bold bg-cream-parchment' : 'text-charcoal-noir'}`}
          >
            {cat}
          </button>
        ))}
      </div>
    </div>
  )}
</div>
</div>
</section>
{/* Bulk Action Bar */}
<div className="px-4 py-space-sm bg-cream-parchment rounded-[14px] flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="w-2.5 h-2.5 rounded-full bg-gold-antique animate-pulse"></span>
<span className="font-body-sm text-body-sm text-charcoal-noir font-medium">{filteredItems.length} items available today in Dubai</span>
</div>
<button onClick={handleAddAllToCart} className="font-label-caps text-label-caps uppercase tracking-wider text-burgundy-royal font-bold flex items-center gap-space-2xs"  type="button">
<span>Add Available</span>
<span className="material-symbols-outlined text-[16px]">arrow_forward</span>
</button>
</div>
{/* Wishlist Items List */}
<div className="flex flex-col gap-space-md py-space-xs">
{filteredItems.length === 0 ? (
  <div className="text-center p-8 bg-surface-container-lowest rounded-[14px]">
    <p className="text-charcoal-muted font-body-sm">No items found matching your filters.</p>
  </div>
) : (
  filteredItems.map((item) => (
<article key={item.id} className="bg-surface-container-lowest rounded-[14px] p-space-md shadow-sm flex flex-col gap-space-sm relative">
<div className="flex gap-space-sm">
{/* Thumbnail */}
<Link to={`/products/${item.id}`} className="relative w-24 h-24 sm:w-28 sm:h-28 aspect-square rounded-[10px] overflow-hidden bg-cream-alabaster flex-shrink-0 hover:opacity-90 transition-opacity flex items-center justify-center p-2 border border-gold-border/20">
{item.imageUrl ? (
  <img className="w-full h-full object-contain filter drop-shadow-xs" alt={item.name} src={item.imageUrl} />
) : (
  <span className="material-symbols-outlined text-gold-burnished text-[40px] m-auto flex h-full items-center justify-center">image</span>
)}
</Link>
{/* Info */}
<div className="flex flex-col justify-between flex-1 min-w-0">
<div className="flex flex-col">
<div className="flex items-start justify-between gap-space-xs">
<span className="font-label-caps text-label-caps uppercase tracking-widest text-gold-burnished">{item.category || 'Collection'}</span>
<button onClick={() => removeFromWishlist(item.id)} className="text-charcoal-muted hover:text-burgundy-royal transition-colors p-2 -mr-2 -mt-2 min-w-[48px] min-h-[48px] flex items-center justify-center z-30 relative cursor-pointer active:bg-surface-container/50 rounded-full" type="button">
<span className="material-symbols-outlined text-[18px] pointer-events-none">close</span>
</button>
</div>
<h2 className="font-headline-sm text-headline-sm text-burgundy-royal leading-tight mt-[2px] truncate">
              {item.name}
            </h2>
{item.arabicName && <span className="font-body-sm text-body-sm text-charcoal-muted">{item.arabicName}</span>}
</div>
<div className="flex items-baseline justify-between mt-space-xs">
<div className="flex items-baseline gap-space-2xs">
<span className="font-headline-sm text-headline-sm text-burgundy-royal font-semibold">{formatPrice(item.price)}</span>
</div>
</div>
</div>
</div>
{/* Actions */}
<div className="flex items-center gap-space-xs pt-space-2xs">
<button onClick={(e) => handleAddToCart(e, item)} className="flex-1 py-space-sm px-space-md rounded-[14px] bg-burgundy-royal text-pure-white font-label-button text-label-button tracking-wider uppercase flex items-center justify-center gap-space-2xs shadow-md active:scale-95 transition-transform" type="button">
<span className="material-symbols-outlined text-[18px]">shopping_bag</span>
<span>Move to Royal Bag</span>
</button>
</div>
</article>
  ))
)}
</div>
{/* Primary Bulk Transfer Bar Sticky/Floating Trigger */}
<div className="mb-space-lg">
<button onClick={handleAddAllToCart} className="w-full py-space-md px-space-lg rounded-[14px] bg-burgundy-royal text-pure-white font-label-button text-label-button tracking-widest uppercase flex items-center justify-between shadow-xl active:scale-[0.98] transition-transform"  type="button">
<div className="flex items-center gap-space-sm">
<span className="material-symbols-outlined text-gold-antique text-[22px]">shopping_bag</span>
<span>Move All Available to Bag</span>
</div>
<span className="font-headline-sm text-headline-sm text-gold-antique"></span>
</button>
</div>
{/* Sommelier Curations Recommendation Ribbon */}
<section className="w-full bg-cream-alabaster p-space-md rounded-[14px] flex flex-col gap-space-sm shadow-sm">
<div className="flex items-end justify-between">
<div className="flex flex-col">
<span className="font-label-caps text-label-caps uppercase tracking-widest text-gold-burnished">Pairing Suggestions</span>
<h3 className="font-headline-sm text-headline-sm text-burgundy-royal">Curated by Sommelier</h3>
</div>
<Link className="font-label-caps text-label-caps uppercase tracking-wider text-burgundy-royal flex items-center gap-[2px]" to="/collections">
<span>Explore</span>
<span className="material-symbols-outlined text-[14px]">chevron_right</span>
</Link>
</div>
{/* Horizontal Product Carousel */}
<div className="w-full overflow-x-auto no-scrollbar flex gap-space-sm pt-space-xs pb-space-xs">
  {sommelierPairings.map((item, idx) => {
    const isAdded = addedItemIds.includes(item.id);
    const displayName = (isRTL && item.arabicName) ? item.arabicName : (item.name || item.title || 'Royal Delicacy');
    const displayCategory = (isRTL && item.categoryArabic) ? item.categoryArabic : (item.category || 'Collection');
    const badgeText = item.badge || (item.isSignature ? 'Signature' : (item.featured ? 'Exclusive' : (idx === 0 ? 'Sommelier Pick' : null)));
    const productLink = item.id && !item.id.toString().startsWith('wish-rec') ? `/products/${item.id}` : '/collections';

    return (
      <div
        key={item.id || idx}
        className="min-w-[200px] w-[200px] bg-surface-container-lowest rounded-[14px] p-space-sm shadow-sm flex flex-col justify-between flex-shrink-0 border border-gold-border/10 transition-all hover:shadow-md"
      >
        <Link
          to={productLink}
          className="relative w-full h-32 rounded-[10px] bg-cream-alabaster overflow-hidden flex items-center justify-center p-2 border border-gold-border/20 group"
        >
          {item.imageUrl ? (
            <img
              className="w-full h-full object-contain filter drop-shadow-xs group-hover:scale-105 transition-transform duration-300"
              alt={displayName}
              src={item.imageUrl}
            />
          ) : (
            <span className="material-symbols-outlined text-gold-burnished text-[32px]">inventory_2</span>
          )}
          {badgeText && (
            <span className="absolute top-1 right-1 bg-burgundy-royal text-gold-antique px-space-2xs py-[1px] rounded-[10px] font-label-caps text-[9px] shadow-2xs font-semibold">
              {badgeText}
            </span>
          )}
        </Link>
        <div className="flex flex-col mt-space-xs min-w-0">
          <span className="font-label-caps text-[10px] text-charcoal-muted uppercase truncate">
            {displayCategory}
          </span>
          <Link
            to={productLink}
            className="font-headline-sm text-[15px] text-burgundy-royal truncate hover:text-gold-burnished transition-colors font-medium mt-0.5"
            title={displayName}
          >
            {displayName}
          </Link>
          <span className="font-body-sm text-body-sm text-burgundy-royal font-bold mt-1">
            {formatPrice(item.price)}
          </span>
        </div>
        <button
          onClick={(e) => handleQuickAdd(e, item)}
          className={`mt-space-xs w-full py-space-2xs rounded-[14px] font-label-caps text-label-caps uppercase tracking-wider flex items-center justify-center gap-space-2xs active:scale-95 transition-all cursor-pointer ${
            isAdded
              ? 'bg-gold-burnished text-pure-white shadow-sm'
              : 'bg-surface-container text-burgundy-royal hover:bg-gold-burnished/15'
          }`}
          type="button"
        >
          <span className="material-symbols-outlined text-[14px]">
            {isAdded ? 'check' : 'add'}
          </span>
          <span>{isAdded ? 'Added' : 'Quick Add'}</span>
        </button>
      </div>
    );
  })}
</div>
</section>
{/* White-Glove VIP Gifting Guarantee Footer Banner */}
<footer className="w-full bg-cream-parchment px-gutter-mobile py-space-lg mb-space-3xl flex flex-col gap-space-md rounded-[14px]">
<div className="flex items-start gap-space-sm">
<div className="w-10 h-10 rounded-full bg-burgundy-royal text-gold-antique flex items-center justify-center flex-shrink-0 shadow-sm">
<span className="material-symbols-outlined text-[20px]">workspace_premium</span>
</div>
<div className="flex flex-col">
<span className="font-headline-sm text-headline-sm text-burgundy-royal">{storeName} Authenticity Guarantee</span>
<span className="font-body-sm text-body-sm text-charcoal-muted">ضمان الأصالة والجودة العالية</span>
</div>
</div>
<div className="grid grid-cols-2 gap-space-sm">
<div className="flex items-start gap-space-2xs">
<span className="material-symbols-outlined text-gold-burnished text-[18px]">verified_user</span>
<div className="flex flex-col">
<span className="font-label-caps text-label-caps text-charcoal-noir uppercase">100% Raw Sidr</span>
<span className="font-body-sm text-[12px] text-charcoal-muted">Certified organic Yemeni harvest</span>
</div>
</div>
<div className="flex items-start gap-space-2xs">
<span className="material-symbols-outlined text-gold-burnished text-[18px]">local_shipping</span>
<div className="flex flex-col">
<span className="font-label-caps text-label-caps text-charcoal-noir uppercase">Chilled Courier</span>
<span className="font-body-sm text-[12px] text-charcoal-muted">Temp-controlled across UAE</span>
</div>
</div>
<div className="flex items-start gap-space-2xs">
<span className="material-symbols-outlined text-gold-burnished text-[18px]">card_giftcard</span>
<div className="flex flex-col">
<span className="font-label-caps text-label-caps text-charcoal-noir uppercase">Embossed Card</span>
<span className="font-body-sm text-[12px] text-charcoal-muted">Handwritten royal calligraphy</span>
</div>
</div>
<div className="flex items-start gap-space-2xs">
<span className="material-symbols-outlined text-gold-burnished text-[18px]">support_agent</span>
<div className="flex flex-col">
<span className="font-label-caps text-label-caps text-charcoal-noir uppercase">VIP Concierge</span>
<span className="font-body-sm text-[12px] text-charcoal-muted">Dubai Mall flagship assistance</span>
</div>
</div>
</div>
</footer>
{/* Notification Toast Simulation */}
<div className="fixed bottom-24 left-4 right-4 z-50 transition-opacity duration-300 pointer-events-none opacity-0 flex justify-center" id="action-toast">
<div className="bg-charcoal-noir text-pure-white px-space-md py-space-sm rounded-[14px] shadow-2xl flex items-center gap-space-sm max-w-sm">
<span className="material-symbols-outlined text-gold-radiant text-[22px]">check_circle</span>
<div className="flex flex-col">
<span className="font-label-caps text-label-caps tracking-widest uppercase text-gold-burnished">Vault Updated</span>
<span className="font-body-sm text-body-sm text-pure-white" id="toast-message-text">Treasures moved to your Royal Bag successfully.</span>
</div>
</div>
</div>
</div>

    </>
  );
};

export default Wishlist;
