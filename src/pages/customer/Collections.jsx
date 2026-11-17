import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { useLocalization } from '../../context/LocalizationContext';
import { useSiteContent } from '../../hooks/useSiteContent';
import ProductCard from '../../components/ProductCard';

const MAISONS = [
  'All',
  'Rolex',
  'Patek Philippe',
  'Audemars Piguet',
  'F.P. Journe',
  'A. Lange & Söhne',
  'Vacheron Constantin',
  'Cartier',
  'Omega',
  'De Bethune'
];

const WATCH_CATEGORIES = [
  'All',
  'Available Now',
  'Rolex CPO',
  'Grand Complications',
  'Tourbillons',
  'Chronographs',
  'Automatic',
  'Limited Edition',
  'Watch Accessories'
];

const PRICE_TIERS = [
  { label: 'All Values', min: 0, max: Infinity },
  { label: 'Under $20,000', min: 0, max: 20000 },
  { label: '$20,000 – $50,000', min: 20000, max: 50000 },
  { label: '$50,000 – $100,000', min: 50000, max: 100000 },
  { label: '$100,000+', min: 100000, max: Infinity }
];

const Collections = () => {
  const { isRTL } = useLocalization();
  const { content } = useSiteContent();
  const { products, loading } = useProducts();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL Query Sync
  const initialBrand = searchParams.get('brand') || 'All';
  const initialCategory = searchParams.get('category') || 'All';
  const searchQuery = searchParams.get('search') || '';

  const [selectedBrand, setSelectedBrand] = useState(initialBrand);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedCondition, setSelectedCondition] = useState('All');
  const [selectedPriceTier, setSelectedPriceTier] = useState(0);
  const [sortBy, setSortBy] = useState('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Synchronize URL query params & automatically reset conflicting filters on category view
  useEffect(() => {
    const b = searchParams.get('brand');
    const c = searchParams.get('category');
    
    setSelectedCategory(c || 'All');
    setSelectedBrand(b || 'All');

    // Automatically reset secondary filters whenever a category is viewed
    if (c) {
      setSelectedPriceTier(0);
      setSelectedCondition('All');
      setSortBy('featured');
      if (!b) setSelectedBrand('All');
    }
  }, [searchParams]);

  const handleBrandChange = (brand) => {
    setSelectedBrand(brand);
    const newParams = new URLSearchParams(searchParams);
    if (brand === 'All') {
      newParams.delete('brand');
    } else {
      newParams.set('brand', brand);
    }
    setSearchParams(newParams);
  };

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    // Automatic filter reset on category selection
    setSelectedBrand('All');
    setSelectedCondition('All');
    setSelectedPriceTier(0);
    setSortBy('featured');

    const newParams = new URLSearchParams();
    if (cat !== 'All') {
      newParams.set('category', cat);
    }
    setSearchParams(newParams);
  };

  const clearAllFilters = () => {
    setSelectedBrand('All');
    setSelectedCategory('All');
    setSelectedCondition('All');
    setSelectedPriceTier(0);
    setSortBy('featured');
    setSearchParams({});
  };

  // Filter Algorithm
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      // Brand match
      const brandMatches = selectedBrand === 'All' ||
        (p.brand && p.brand.toLowerCase() === selectedBrand.toLowerCase()) ||
        (p.name && p.name.toLowerCase().includes(selectedBrand.toLowerCase()));

      // Category & Collection match
      const isAvailableNow = selectedCategory.toLowerCase() === 'available now' || selectedCategory.toLowerCase() === 'available-now';
      const hasCollectionTags = (Array.isArray(p.collections) && p.collections.length > 0) || Boolean(p.collection);
      const inAvailableNowTags = p.collection?.toLowerCase() === 'available now' ||
        (Array.isArray(p.collections) && p.collections.some(c => c && c.toLowerCase() === 'available now'));

      const categoryMatches = selectedCategory === 'All' ||
        (isAvailableNow 
          ? (hasCollectionTags 
              ? inAvailableNowTags 
              : (p.category?.toLowerCase() === 'available now' || !p.stockStatus || p.stockStatus === 'instock' || (Number(p.stock) > 0)))
          : ((p.category && p.category.toLowerCase() === selectedCategory.toLowerCase()) ||
             (p.collection && p.collection.toLowerCase() === selectedCategory.toLowerCase()) ||
             (Array.isArray(p.collections) && p.collections.some(c => c && c.toLowerCase() === selectedCategory.toLowerCase())) ||
             (p.name && p.name.toLowerCase().includes(selectedCategory.toLowerCase())))
        );

      // Condition match
      const conditionMatches = selectedCondition === 'All' ||
        (selectedCondition === 'CPO' && (p.badge?.includes('CERTIFIED') || p.condition?.includes('Pre-Owned'))) ||
        (selectedCondition === 'Unworn' && (p.badge?.includes('UNWORN') || p.condition?.includes('Unworn'))) ||
        (selectedCondition === 'Vault' && (p.badge?.includes('VAULT') || p.isVip));

      // Price match
      const priceVal = Number(p.price) || 0;
      const tier = PRICE_TIERS[selectedPriceTier] || PRICE_TIERS[0];
      const priceMatches = priceVal >= tier.min && priceVal < tier.max;

      // Search match
      const searchMatches = !searchQuery ||
        p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.referenceNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.model?.toLowerCase().includes(searchQuery.toLowerCase());

      return brandMatches && categoryMatches && conditionMatches && priceMatches && searchMatches;
    }).sort((a, b) => {
      const priceA = Number(a.price) || 0;
      const priceB = Number(b.price) || 0;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'name-asc') return (a.name || '').localeCompare(b.name || '');
      return 0; // default featured
    });
  }, [products, selectedBrand, selectedCategory, selectedCondition, selectedPriceTier, searchQuery, sortBy]);

  const activeFiltersCount = (selectedBrand !== 'All' ? 1 : 0) +
    (selectedCategory !== 'All' ? 1 : 0) +
    (selectedCondition !== 'All' ? 1 : 0) +
    (selectedPriceTier !== 0 ? 1 : 0) +
    (searchQuery ? 1 : 0);

  return (
    <div className="bg-white text-[#111111] min-h-screen pb-24 font-sans" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Editorial Horological Banner */}
      <section className="border-b border-[#E5E5E5] bg-[#F4F2EE] py-10 sm:py-14">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 text-center">
          <div className="flex items-center justify-center gap-3 text-[#8B5A2B] mb-2">
            <span className="w-10 h-px bg-[#8B5A2B]/40"></span>
            <span className="text-xs uppercase tracking-[0.2em] font-bold">
              {content?.identity?.name ? `${content.identity.name.toUpperCase()} INVENTORY` : '[YOUR STORE INVENTORY]'}
            </span>
            <span className="w-10 h-px bg-[#8B5A2B]/40"></span>
          </div>

          <h1 className="font-caslon text-3xl sm:text-4xl lg:text-5xl text-[#111111] font-normal tracking-tight mb-2">
            {isRTL ? 'خزينة الساعات المعتمدة' : 'Certified Pre-Owned Watches'}
          </h1>
          <p className="text-[#666666] text-sm sm:text-base max-w-2xl mx-auto font-light leading-relaxed">
            {isRTL
              ? 'مجموعة منتقاة بدقة من أندر الساعات الفاخرة المعتمدة من رولكس وباتيك فيليب وأوديمار بيغيه، مع ضمان سنتين وتوصيل مؤمن.'
              : 'Explore certified pre-owned timepieces from Rolex, Patek Philippe, Audemars Piguet, and leading independent maisons. Each watch backed by a 2-year warranty.'}
          </p>

          {searchQuery && (
            <div className="mt-4 inline-flex items-center gap-2 bg-white border border-[#D1D5DB] px-4 py-1 text-xs text-[#111111] shadow-2xs">
              <span>Results for "{searchQuery}"</span>
              <button
                onClick={() => {
                  const p = new URLSearchParams(searchParams);
                  p.delete('search');
                  setSearchParams(p);
                }}
                className="hover:text-[#111111] font-bold ml-1"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Main Filter & Grid Container */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8">
        {/* Top Control Bar: Active filters & sorting */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5E5E5]">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="lg:hidden flex items-center gap-2 px-3 py-1.5 bg-white border border-[#D1D5DB] text-xs font-semibold uppercase tracking-wider text-[#111111]"
            >
              <span className="material-symbols-outlined text-sm">tune</span>
              <span>Filters ({activeFiltersCount})</span>
            </button>

            <span className="text-xs text-[#666666]">
              SHOWING <strong className="text-[#111111]">{filteredProducts.length}</strong> TIMEPIECES
            </span>

            {activeFiltersCount > 0 && (
              <button
                onClick={clearAllFilters}
                className="text-xs text-[#111111] hover:underline font-semibold uppercase tracking-wider cursor-pointer"
              >
                Clear All ({activeFiltersCount})
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#777777] uppercase hidden sm:inline">SORT BY:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white border border-[#D1D5DB] text-xs text-[#111111] p-1.5 font-sans uppercase tracking-wider cursor-pointer focus:border-[#111111] outline-none rounded-[2px]"
            >
              <option value="featured">Featured</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="name-asc">Brand: A to Z</option>
            </select>
          </div>
        </div>

        {/* 2-Column: Left Sidebar Facets + Right Products Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-start">
          
          {/* Desktop Left Facets Sidebar */}
          <aside className={`lg:col-span-3 space-y-5 ${mobileFilterOpen ? 'block' : 'hidden lg:block'}`}>
            {/* Maisons / Brands Filter */}
            <div className="bg-[#F8F8F7] border border-[#EAEAEA] p-4 rounded-[2px]">
              <h3 className="text-xs font-sans uppercase tracking-[0.16em] font-bold text-[#111111] mb-2.5 pb-2 border-b border-[#E5E5E5]">
                Maison / Brand
              </h3>
              <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
                {MAISONS.map(brand => {
                  const isSelected = selectedBrand === brand;
                  return (
                    <button
                      key={brand}
                      onClick={() => handleBrandChange(brand)}
                      className={`w-full text-left px-2 py-1 text-xs transition-colors flex items-center justify-between cursor-pointer rounded-[2px] ${
                        isSelected
                          ? 'bg-[#111111] text-white font-semibold'
                          : 'text-[#444444] hover:text-black hover:bg-white'
                      }`}
                    >
                      <span>{brand}</span>
                      {isSelected && <span className="material-symbols-outlined text-xs">check</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Complications / Categories */}
            <div className="bg-[#F8F8F7] border border-[#EAEAEA] p-4 rounded-[2px]">
              <h3 className="text-xs font-sans uppercase tracking-[0.16em] font-bold text-[#111111] mb-2.5 pb-2 border-b border-[#E5E5E5]">
                Category & Complication
              </h3>
              <div className="space-y-1">
                {WATCH_CATEGORIES.map(cat => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => handleCategoryChange(cat)}
                      className={`w-full text-left px-2 py-1 text-xs transition-colors flex items-center justify-between cursor-pointer rounded-[2px] ${
                        isSelected
                          ? 'bg-[#111111] text-white font-semibold'
                          : 'text-[#444444] hover:text-black hover:bg-white'
                      }`}
                    >
                      <span>{cat}</span>
                      {isSelected && <span className="material-symbols-outlined text-xs">check</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Price Tier Filter */}
            <div className="bg-[#F8F8F7] border border-[#EAEAEA] p-4 rounded-[2px]">
              <h3 className="text-xs font-sans uppercase tracking-[0.16em] font-bold text-[#111111] mb-2.5 pb-2 border-b border-[#E5E5E5]">
                Price Range
              </h3>
              <div className="space-y-1">
                {PRICE_TIERS.map((tier, idx) => {
                  const isSelected = selectedPriceTier === idx;
                  return (
                    <button
                      key={tier.label}
                      onClick={() => setSelectedPriceTier(idx)}
                      className={`w-full text-left px-2 py-1 text-xs transition-colors flex items-center justify-between cursor-pointer rounded-[2px] ${
                        isSelected
                          ? 'bg-[#111111] text-white font-semibold'
                          : 'text-[#444444] hover:text-black hover:bg-white'
                      }`}
                    >
                      <span>{tier.label}</span>
                      {isSelected && <span className="material-symbols-outlined text-xs">check</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Condition Filter */}
            <div className="bg-[#F8F8F7] border border-[#EAEAEA] p-4 rounded-[2px]">
              <h3 className="text-xs font-sans uppercase tracking-[0.16em] font-bold text-[#111111] mb-2.5 pb-2 border-b border-[#E5E5E5]">
                Condition Grade
              </h3>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {['All', 'CPO', 'Unworn', 'Vault'].map(cond => (
                  <button
                    key={cond}
                    onClick={() => setSelectedCondition(cond)}
                    className={`p-1.5 border text-center transition-all cursor-pointer rounded-[2px] ${
                      selectedCondition === cond
                        ? 'border-[#111111] bg-[#111111] text-white font-bold'
                        : 'border-[#D1D5DB] bg-white text-[#444444] hover:border-black'
                    }`}
                  >
                    {cond === 'All' ? 'All Grades' : cond}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Product Grid */}
          <main className="lg:col-span-9">
            {loading ? (
              <div className="flex flex-col items-center justify-center p-20 gap-3">
                <div className="w-8 h-8 border-2 border-[#111111] border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs font-sans text-[#666666] uppercase tracking-widest">Accessing Vault...</span>
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center p-16 bg-[#F8F8F7] border border-[#EAEAEA] max-w-lg mx-auto rounded-[2px]">
                <span className="material-symbols-outlined text-[48px] text-[#888888] mb-2">inventory_2</span>
                <h3 className="font-['Playfair_Display',serif] text-xl text-[#111111] mb-1">No Matching References Found</h3>
                <p className="text-xs text-[#666666] mb-5">
                  We could not locate timepieces matching your current filter criteria. Our horological advisors can assist with sourcing specific allocations.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={clearAllFilters}
                    className="px-5 py-2 bg-[#111111] text-white font-sans font-semibold text-xs uppercase tracking-wider hover:bg-[#333333] cursor-pointer rounded-[2px]"
                  >
                    Reset All Filters
                  </button>
                  <Link
                    to="/collections"
                    className="px-5 py-2 bg-white border border-[#111111] text-[#111111] hover:bg-[#F6F6F6] text-xs uppercase tracking-wider font-semibold rounded-[2px]"
                  >
                    Request Timepiece Sourcing
                  </Link>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Collections;
