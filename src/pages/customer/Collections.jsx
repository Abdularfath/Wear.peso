import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useProducts, isProductOutOfStock } from '../../hooks/useProducts';
import { useCategories } from '../../hooks/useCategories';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useLocalization } from '../../context/LocalizationContext';
import ProductCard from '../../components/ProductCard';

const slugify = (text) => {
  return (text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
};

const Collections = () => {
  const { language, isRTL } = useLocalization();
  const { products, loading } = useProducts();
  const { categories: firestoreCategories } = useCategories();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const initialCategory = searchParams.get('category') || 'All';
  const searchQuery = searchParams.get('search') || '';
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [stockFilter, setStockFilter] = useState('all'); // 'all' | 'in_stock' | 'out_of_stock'

  useEffect(() => {
    const cat = searchParams.get('category');
    setSelectedCategory(cat || 'All');
  }, [searchParams]);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    const newParams = new URLSearchParams(searchParams);
    if (cat === 'All') {
      newParams.delete('category');
    } else {
      newParams.set('category', cat);
    }
    newParams.delete('search');
    setSearchParams(newParams);
  };

  const categories = useMemo(() => {
    const defaultCats = ['Honey', 'Granola', 'Dates & Sweets', 'Gift Coffrets', 'Spices'];
    const deletedSlugs = new Set(
      (firestoreCategories || [])
        .filter(c => c.isDeleted)
        .map(c => slugify(c.slug || c.name))
    );
    const activeFromDb = (firestoreCategories || [])
      .filter(c => !c.isDeleted && c.name)
      .map(c => c.name);
    const productCats = products.map(p => p.category).filter(Boolean);

    const activeDefaults = defaultCats.filter(d => !deletedSlugs.has(slugify(d)));
    const combined = Array.from(new Set([...activeDefaults, ...activeFromDb, ...productCats]));
    return ['All', ...combined];
  }, [firestoreCategories, products]);

  // Out of stock products remain present in the collection
  const activeProducts = products.filter(p => p.status === 'active' || !p.status);
  
  const categoryMatchedProducts = activeProducts.filter(p => {
    const matchesCategory = selectedCategory === 'All' || 
      p.category === selectedCategory ||
      p.category?.toLowerCase() === selectedCategory?.toLowerCase() ||
      (slugify(p.category) && slugify(p.category) === slugify(selectedCategory));
    const matchesSearch = !searchQuery || p.name?.toLowerCase().includes(searchQuery.toLowerCase()) || (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const inStockCount = categoryMatchedProducts.filter(p => !isProductOutOfStock(p)).length;
  const outOfStockCount = categoryMatchedProducts.filter(p => isProductOutOfStock(p)).length;

  const filteredProducts = categoryMatchedProducts.filter(p => {
    if (stockFilter === 'in_stock') return !isProductOutOfStock(p);
    if (stockFilter === 'out_of_stock') return isProductOutOfStock(p);
    return true;
  });

  const handleAddToCart = (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    if (isProductOutOfStock(product)) {
      toast.error(`${product.name || 'This royal item'} is currently out of stock.`);
      return;
    }
    addToCart(product, 1);
  };

  const handleBuyNow = (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    if (isProductOutOfStock(product)) {
      toast.error(`${product.name || 'This royal item'} is currently out of stock.`);
      return;
    }
    const itemToAdd = { ...product, quantity: 1 };
    navigate('/checkout', { state: { buyNowItem: itemToAdd } });
  };

  return (
    <>
      <div dir={isRTL ? 'rtl' : 'ltr'} className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 text-on-surface">
        <section className="pt-space-md pb-space-sm flex flex-col items-center text-center">
          <div className="flex items-center gap-space-xs text-gold-antique mb-space-2xs">
            <span className="w-8 h-px bg-gradient-to-r from-transparent to-gold-antique"></span>
            <span className="material-symbols-outlined text-[18px]">stars</span>
            <span className="font-label-caps text-label-caps uppercase tracking-[0.25em] text-gold-burnished">{isRTL ? 'تأسس عام ١٩٩٧ • دبي' : 'EST. 1997 • DUBAI'}</span>
            <span className="material-symbols-outlined text-[18px]">stars</span>
            <span className="w-8 h-px bg-gradient-to-l from-transparent to-gold-antique"></span>
          </div>
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-burgundy-royal mb-space-2xs">
            {isRTL ? 'المجموعات الملكية الفاخرة' : 'The Royal Houses & Harvests'}
          </h1>
          <p className="font-title-editorial text-title-editorial text-gold-burnished italic mb-space-2xs">
            {isRTL ? 'Haute Confectionery & Pure Harvests' : 'المجموعات الملكية الفاخرة'}
          </p>
          <p className="font-body-sm text-body-sm text-charcoal-muted max-w-sm px-space-xs leading-relaxed">
            {searchQuery 
              ? (
                  <span className="flex flex-col items-center gap-2">
                    <span>{isRTL ? `عرض نتائج البحث عن "${searchQuery}"` : `Showing results for "${searchQuery}"`}</span>
                    <button 
                      onClick={() => {
                        const newParams = new URLSearchParams(searchParams);
                        newParams.delete('search');
                        setSearchParams(newParams);
                      }}
                      className="text-burgundy-royal hover:text-burgundy-deep font-label-caps text-[11px] uppercase tracking-wider underline underline-offset-2 flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">close</span>
                      {isRTL ? 'مسح البحث' : 'Clear Search'}
                    </button>
                  </span>
                )
              : isRTL 
                ? "من وديان حضرموت الجبلية العذراء إلى واحات التمور الإمبراطورية ومصانع الحلويات الفاخرة."
                : "From the untouched mountain valleys of Hadramaut to imperial date oases and grand confectionery ateliers."}
          </p>

          {/* Royal Vault Stock Availability Banner in Hero */}
          <div className="mt-space-sm w-full max-w-sm bg-cream-parchment/80 backdrop-blur-sm border border-gold-antique/30 rounded-[14px] py-1.5 px-3 flex items-center justify-between gap-2 shadow-xs">
            <span className="font-label-caps text-[10px] text-charcoal-noir uppercase tracking-wider font-semibold flex items-center gap-1 pl-1">
              <span className="material-symbols-outlined text-[15px] text-gold-burnished">warehouse</span>
              <span>{isRTL ? 'المخزون الملكي:' : 'Vault Stock:'}</span>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setStockFilter(stockFilter === 'in_stock' ? 'all' : 'in_stock')}
                className={`flex items-center gap-1 px-2.5 py-0.5 rounded-[10px] text-[10px] font-label-caps uppercase tracking-wider transition-all cursor-pointer ${
                  stockFilter === 'in_stock'
                    ? 'bg-emerald-800 text-cream-alabaster ring-1 ring-emerald-500 shadow-xs'
                    : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                }`}
                title="Filter to In Stock items"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="font-semibold">{inStockCount} {isRTL ? 'متوفر' : 'In Stock'}</span>
              </button>

              <button
                type="button"
                onClick={() => setStockFilter(stockFilter === 'out_of_stock' ? 'all' : 'out_of_stock')}
                className={`flex items-center gap-1 px-2.5 py-0.5 rounded-[10px] text-[10px] font-label-caps uppercase tracking-wider transition-all cursor-pointer ${
                  stockFilter === 'out_of_stock'
                    ? 'bg-burgundy-royal text-cream-alabaster ring-1 ring-rose-400 shadow-xs'
                    : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                }`}
                title="Filter to Out of Stock items"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                <span className="font-semibold">{outOfStockCount} {isRTL ? 'نفد' : 'Out of Stock'}</span>
              </button>

              {stockFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setStockFilter('all')}
                  className="text-[9px] text-burgundy-royal underline hover:text-burgundy-deep font-label-caps uppercase cursor-pointer px-1"
                >
                  {isRTL ? 'الكل' : 'All'}
                </button>
              )}
            </div>
          </div>
          
          <div className="w-full flex items-center justify-center gap-2 mt-space-sm">
            <div className="h-[1px] w-16 bg-gradient-to-r from-transparent via-gold-antique to-transparent opacity-60"></div>
            <div className="w-1.5 h-1.5 rotate-45 bg-gold-antique"></div>
            <div className="h-[1px] w-16 bg-gradient-to-l from-transparent via-gold-antique to-transparent opacity-60"></div>
          </div>
        </section>

        <section className="w-full overflow-x-auto no-scrollbar py-space-xs flex gap-space-xs">
          {categories.map(cat => {
            const isSelected = selectedCategory === cat || 
              (selectedCategory && cat && selectedCategory.toLowerCase() === cat.toLowerCase()) || 
              (cat !== 'All' && selectedCategory && slugify(selectedCategory) === slugify(cat));
            return (
              <button 
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`shrink-0 px-space-md py-space-xs rounded-[14px] font-label-button text-label-button transition-colors cursor-pointer ${isSelected ? 'bg-burgundy-royal text-cream-alabaster shadow-sm' : 'bg-cream-parchment text-charcoal-noir hover:bg-surface-container'}`}
              >
                {cat === 'All' ? (isRTL ? 'الكل • All Houses' : 'All Houses • الكل') : cat}
              </button>
            );
          })}
        </section>

        <section className="pt-space-md pb-space-xs flex items-center justify-between mt-4">
          <div>
            <span className="font-label-caps text-label-caps text-gold-burnished uppercase">{isRTL ? 'مجموعات مختارة' : 'Curated Portfolios'}</span>
            <h2 className="font-headline-md text-headline-md text-charcoal-noir">{isRTL ? 'التشكيلات الملكية' : 'The Sovereign Collections'}</h2>
          </div>
          <span className="font-title-editorial text-title-editorial text-gold-burnished">
            {filteredProducts.length} {isRTL ? 'منتج' : 'Items'} {stockFilter !== 'all' ? `(${stockFilter === 'in_stock' ? (isRTL ? 'متوفر' : 'In Stock') : (isRTL ? 'نفد' : 'Out of Stock')})` : ''}
          </span>
        </section>

        <section className="pt-2">
          {loading ? (
             <div className="flex justify-center p-12">
               <div className="w-8 h-8 rounded-full bg-gold-burnished animate-pulse"></div>
             </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center p-12 bg-surface-container-lowest rounded-[14px] border border-gold-border/20 max-w-md mx-auto">
              <span className="material-symbols-outlined text-[48px] text-charcoal-muted">inventory_2</span>
              <p className="text-charcoal-muted font-body-sm mt-2">
                {isRTL ? 'لم يتم العثور على منتجات مطابقة لخيارات التصفية.' : 'No items found matching your current filter.'}
              </p>
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setStockFilter('all');
                  setSearchParams({});
                }}
                className="mt-4 px-4 py-2 bg-burgundy-royal text-cream-alabaster rounded-[14px] text-xs font-label-caps uppercase tracking-wider font-semibold cursor-pointer"
              >
                {isRTL ? 'إعادة ضبط التصفية' : 'Reset Filters'}
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  );
};

export default Collections;
