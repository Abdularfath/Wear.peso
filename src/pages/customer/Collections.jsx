import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useProducts, isProductOutOfStock } from '../../hooks/useProducts';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useLocalization } from '../../context/LocalizationContext';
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
  'Rolex CPO',
  'Grand Complications',
  'Haute Horlogerie',
  'Sports & Icons',
  'Independent Watchmaking',
  'Luxury Accessories'
];

const PRICE_TIERS = [
  { label: 'All Values', min: 0, max: Infinity },
  { label: 'Under $20,000', min: 0, max: 20000 },
  { label: '$20,000 – $50,000', min: 20000, max: 50000 },
  { label: '$50,000 – $100,000', min: 50000, max: 100000 },
  { label: '$100,000+', min: 100000, max: Infinity }
];

const Collections = () => {
  const { language, isRTL, formatPrice } = useLocalization();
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

  useEffect(() => {
    const b = searchParams.get('brand');
    const c = searchParams.get('category');
    if (b) setSelectedBrand(b);
    if (c) setSelectedCategory(c);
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
    const newParams = new URLSearchParams(searchParams);
    if (cat === 'All') {
      newParams.delete('category');
    } else {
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

      // Category match
      const categoryMatches = selectedCategory === 'All' ||
        (p.category && p.category.toLowerCase() === selectedCategory.toLowerCase()) ||
        (p.name && p.name.toLowerCase().includes(selectedCategory.toLowerCase()));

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
    <div className="bg-[#0B0C10] text-[#E8E6E3] min-h-screen pb-24" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Editorial Horological Banner */}
      <section className="border-b border-[#1F2228] bg-gradient-to-b from-[#141519] to-[#0B0C10] py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-3 text-[#C5A880] mb-3">
            <span className="w-12 h-px bg-[#C5A880]/50"></span>
            <span className="font-mono text-xs uppercase tracking-[0.3em]">THE 1916 COMPANY ARCHIVE</span>
            <span className="w-12 h-px bg-[#C5A880]/50"></span>
          </div>

          <h1 className="font-['Cinzel',serif] text-3xl sm:text-4xl lg:text-5xl text-white font-normal tracking-tight mb-3">
            {isRTL ? 'خزينة الساعات المعتمدة' : 'The Certified Pre-Owned Watch Vault'}
          </h1>
          <p className="text-[#8E8E93] text-sm sm:text-base max-w-2xl mx-auto font-light leading-relaxed">
            {isRTL
              ? 'مجموعة منتقاة بدقة من أندر الساعات الفاخرة المعتمدة من رولكس وباتيك فيليب وأوديمار بيغيه، مع ضمان سنتين وتوصيل مؤمن.'
              : 'Explore exceptional certified pre-owned and collector timepieces from Rolex, Patek Philippe, Audemars Piguet, and leading independent maisons. Each watch backed by a 2-year warranty.'}
          </p>

          {searchQuery && (
            <div className="mt-4 inline-flex items-center gap-2 bg-[#1A1C22] border border-[#C5A880]/40 px-4 py-1.5 text-xs text-[#C5A880]">
              <span>Results for "{searchQuery}"</span>
              <button
                onClick={() => {
                  const p = new URLSearchParams(searchParams);
                  p.delete('search');
                  setSearchParams(p);
                }}
                className="hover:text-white"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Main Filter & Grid Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Top Control Bar: Active filters & sorting */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#1F2228]">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="lg:hidden flex items-center gap-2 px-4 py-2 bg-[#16171B] border border-[#242730] text-xs font-mono uppercase tracking-wider text-white"
            >
              <span className="material-symbols-outlined text-sm">tune</span>
              <span>Filters ({activeFiltersCount})</span>
            </button>

            <span className="text-xs font-mono text-[#8E8E93]">
              SHOWING <strong className="text-white">{filteredProducts.length}</strong> TIMEPIECES
            </span>

            {activeFiltersCount > 0 && (
              <button
                onClick={clearAllFilters}
                className="text-xs text-[#C5A880] hover:underline font-mono uppercase tracking-wider cursor-pointer"
              >
                Clear All ({activeFiltersCount})
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#8E8E93] font-mono uppercase hidden sm:inline">SORT BY:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#141519] border border-[#242730] text-xs text-white p-2 font-mono uppercase tracking-wider cursor-pointer focus:border-[#C5A880] outline-none"
            >
              <option value="featured">Curated & Featured</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="name-asc">Brand: A to Z</option>
            </select>
          </div>
        </div>

        {/* 2-Column: Left Sidebar Facets + Right Products Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-start">
          
          {/* Desktop Left Facets Sidebar */}
          <aside className={`lg:col-span-3 space-y-6 ${mobileFilterOpen ? 'block' : 'hidden lg:block'}`}>
            {/* Maisons / Brands Filter */}
            <div className="bg-[#141519] border border-[#1F2228] p-5">
              <h3 className="font-['Cinzel',serif] text-xs uppercase tracking-[0.2em] text-[#C5A880] mb-3 pb-2 border-b border-[#242730]">
                Maison / Brand
              </h3>
              <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                {MAISONS.map(brand => {
                  const isSelected = selectedBrand === brand;
                  return (
                    <button
                      key={brand}
                      onClick={() => handleBrandChange(brand)}
                      className={`w-full text-left px-2.5 py-1.5 text-xs transition-colors flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-[#1F2228] text-[#C5A880] font-semibold border-l-2 border-[#C5A880]'
                          : 'text-[#8E8E93] hover:text-white hover:bg-[#181A20]'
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
            <div className="bg-[#141519] border border-[#1F2228] p-5">
              <h3 className="font-['Cinzel',serif] text-xs uppercase tracking-[0.2em] text-[#C5A880] mb-3 pb-2 border-b border-[#242730]">
                Category & Complication
              </h3>
              <div className="space-y-1.5">
                {WATCH_CATEGORIES.map(cat => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => handleCategoryChange(cat)}
                      className={`w-full text-left px-2.5 py-1.5 text-xs transition-colors flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-[#1F2228] text-[#C5A880] font-semibold border-l-2 border-[#C5A880]'
                          : 'text-[#8E8E93] hover:text-white hover:bg-[#181A20]'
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
            <div className="bg-[#141519] border border-[#1F2228] p-5">
              <h3 className="font-['Cinzel',serif] text-xs uppercase tracking-[0.2em] text-[#C5A880] mb-3 pb-2 border-b border-[#242730]">
                Price Range
              </h3>
              <div className="space-y-1.5">
                {PRICE_TIERS.map((tier, idx) => {
                  const isSelected = selectedPriceTier === idx;
                  return (
                    <button
                      key={tier.label}
                      onClick={() => setSelectedPriceTier(idx)}
                      className={`w-full text-left px-2.5 py-1.5 text-xs transition-colors flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-[#1F2228] text-[#C5A880] font-semibold border-l-2 border-[#C5A880]'
                          : 'text-[#8E8E93] hover:text-white hover:bg-[#181A20]'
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
            <div className="bg-[#141519] border border-[#1F2228] p-5">
              <h3 className="font-['Cinzel',serif] text-xs uppercase tracking-[0.2em] text-[#C5A880] mb-3 pb-2 border-b border-[#242730]">
                Condition Grade
              </h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {['All', 'CPO', 'Unworn', 'Vault'].map(cond => (
                  <button
                    key={cond}
                    onClick={() => setSelectedCondition(cond)}
                    className={`p-2 border text-center transition-all cursor-pointer font-mono ${
                      selectedCondition === cond
                        ? 'border-[#C5A880] bg-[#1F2228] text-[#C5A880] font-bold'
                        : 'border-[#242730] text-[#8E8E93] hover:border-[#3A3D48]'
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
                <div className="w-8 h-8 border-2 border-[#C5A880] border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs font-mono text-[#8E8E93] uppercase tracking-widest">Accessing Vault...</span>
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center p-16 bg-[#141519] border border-[#242730] max-w-lg mx-auto">
                <span className="material-symbols-outlined text-[48px] text-[#C5A880] mb-3">inventory_2</span>
                <h3 className="font-['Cinzel',serif] text-xl text-white mb-2">No Matching References Found</h3>
                <p className="text-xs text-[#8E8E93] mb-6">
                  We could not locate timepieces matching your current filter criteria. Our horological advisors can assist with sourcing specific allocations.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={clearAllFilters}
                    className="px-6 py-2.5 bg-[#C5A880] text-black font-semibold text-xs uppercase tracking-wider hover:bg-[#d8be98] cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                  <Link
                    to="/concierge"
                    className="px-6 py-2.5 bg-transparent border border-[#3A3D48] text-white hover:border-[#C5A880] text-xs uppercase tracking-wider font-mono flex items-center justify-center"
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
