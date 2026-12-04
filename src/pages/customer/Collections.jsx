import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { useCollections, slugify } from '../../hooks/useCollections';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useLocalization } from '../../context/LocalizationContext';
import { getOptimizedImageUrl } from '../../services/cloudinary';
import ProductCard from '../../components/ProductCard';

const Collections = () => {
  const { content } = useSiteContent();
  const { formatPrice } = useLocalization();
  const { products, loading: productsLoading } = useProducts();
  const { collections: firestoreCollections, loading: colsLoading } = useCollections();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const priceTiers = useMemo(() => {
    const rawBrackets = Array.isArray(content?.catalog?.priceBrackets) && content.catalog.priceBrackets.length > 0
      ? [...content.catalog.priceBrackets].map(Number).filter(n => !Number.isNaN(n) && n > 0).sort((a, b) => a - b)
      : [20000, 50000, 100000];

    const tiers = [{ label: 'All Values', min: 0, max: Infinity }];
    tiers.push({ label: `Under ${formatPrice(rawBrackets[0])}`, min: 0, max: rawBrackets[0] });
    for (let i = 0; i < rawBrackets.length - 1; i++) {
      tiers.push({
        label: `${formatPrice(rawBrackets[i])} – ${formatPrice(rawBrackets[i + 1])}`,
        min: rawBrackets[i],
        max: rawBrackets[i + 1]
      });
    }
    const last = rawBrackets[rawBrackets.length - 1];
    tiers.push({ label: `${formatPrice(last)}+`, min: last, max: Infinity });
    return tiers;
  }, [formatPrice, content?.catalog?.priceBrackets]);

  const conditionOptions = useMemo(() => {
    const configured = content?.catalog?.conditionFilters;
    if (Array.isArray(configured) && configured.length > 0) return configured;
    return [
      { id: 'All', label: 'All Conditions', keywords: '' },
      { id: 'CPO', label: 'Certified Pre-Owned', keywords: 'certified,pre-owned' },
      { id: 'Unworn', label: 'Unworn Condition', keywords: 'unworn' },
      { id: 'Vault', label: 'Collector Vault', keywords: 'vault' }
    ];
  }, [content?.catalog?.conditionFilters]);

  // URL Query Sync
  const collectionParam = searchParams.get('collection') || '';
  const categoryParam = searchParams.get('category') || '';
  const initialBrand = searchParams.get('brand') || 'All';
  const searchQuery = searchParams.get('search') || '';
  const resultsGridRef = useRef(null);

  useEffect(() => {
    if (searchQuery && resultsGridRef.current) {
      const timer = setTimeout(() => {
        resultsGridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [searchQuery]);

  const location = useLocation();

  // Match Navigation Category Banner (Direct Parity with Image 2)
  const activeNavBanner = useMemo(() => {
    const links = content?.navigation?.links || [];
    if (!links || links.length === 0) return null;

    const norm = (s) => (s ? decodeURIComponent(String(s)).toLowerCase().trim() : '');

    const currentPathAndSearch = norm(location.pathname + location.search);
    const cat = norm(categoryParam);
    const search = norm(searchQuery);
    const col = norm(collectionParam);

    // 1. Direct exact decoded URL match (e.g. "/collections?category=rolex cpo" === "/collections?category=rolex cpo")
    let matched = links.find(link => {
      const lp = norm(link.path);
      return lp && (currentPathAndSearch === lp || currentPathAndSearch.endsWith(lp));
    });

    // 2. Match parsed parameters from link.path
    if (!matched) {
      matched = links.find(link => {
        if (!link.path || !link.path.includes('?')) return false;
        try {
          const queryString = link.path.split('?')[1] || '';
          const lParams = new URLSearchParams(queryString);
          const lCat = norm(lParams.get('category'));
          const lSearch = norm(lParams.get('search'));
          const lCol = norm(lParams.get('collection'));
          const lBrand = norm(lParams.get('brand'));

          if (cat && lCat && (cat === lCat || slugify(cat) === slugify(lCat))) return true;
          if (search && lSearch && (search === lSearch || slugify(search) === slugify(lSearch))) return true;
          if (col && lCol && (col === lCol || slugify(col) === slugify(lCol))) return true;
          if (lBrand && search && (lBrand === search || slugify(lBrand) === slugify(search))) return true;
        } catch (e) {
          // ignore
        }
        return false;
      });
    }

    // 3. Match by link label or slug
    if (!matched) {
      matched = links.find(link => {
        const lLabel = norm(link.label);
        const lSlug = slugify(link.label || '');
        if (cat && (lLabel === cat || lSlug === slugify(cat) || lLabel.includes(cat) || cat.includes(lLabel))) return true;
        if (search && (lLabel === search || lSlug === slugify(search) || lLabel.includes(search) || search.includes(lLabel))) return true;
        if (col && (lLabel === col || lSlug === slugify(col))) return true;
        return false;
      });
    }

    if (matched) {
      const banner = matched.banner || {};
      let bannerImg = banner.imageUrl || '';
      if (bannerImg.includes('Category_Tiles_Pre_Owned') || norm(matched.label) === 'pre-owned') {
        bannerImg = 'https://strapi-five.imgix.net/page-maker/Category_Tiles_Pre_Owned_Watches_c37227bf50.jpg?dpr=2&w=2000&auto=format%2Ccompress';
      } else {
        bannerImg = getOptimizedImageUrl(bannerImg);
      }
      return {
        label: matched.label,
        title: banner.title || matched.label,
        subtitle: banner.subtitle || '',
        imageUrl: bannerImg
      };
    }

    // 4. Fallback ONLY on root /collections with no query parameters
    const isRootCollections = !categoryParam && !searchQuery && !collectionParam;
    if (isRootCollections) {
      const preOwnedLink = links.find(l => norm(l.label) === 'pre-owned');
      const banner = preOwnedLink?.banner || {};
      return {
        label: preOwnedLink?.label || content?.catalog?.defaultBreadcrumb || 'Collections',
        title: banner.title || content?.catalog?.defaultTitle || 'Curated Timepieces',
        subtitle: banner.subtitle || content?.catalog?.defaultSubtitle || '',
        imageUrl: banner.imageUrl
          ? getOptimizedImageUrl(banner.imageUrl)
          : (content?.catalog?.defaultBannerImage || 'https://strapi-five.imgix.net/page-maker/Category_Tiles_Pre_Owned_Watches_c37227bf50.jpg?dpr=2&w=2000&auto=format%2Ccompress')
      };
    }

    return null;
  }, [content?.navigation?.links, content?.catalog, location.pathname, location.search, categoryParam, searchQuery, collectionParam]);

  // Active Curated Collection resolution
  const activeCollection = useMemo(() => {
    if (!firestoreCollections || firestoreCollections.length === 0) return null;
    const targetSlug = collectionParam ? slugify(collectionParam) : (categoryParam ? slugify(categoryParam) : '');
    if (!targetSlug || targetSlug === 'all') return null;

    return firestoreCollections.find(c => 
      c.slug === targetSlug || 
      slugify(c.name) === targetSlug ||
      (c.id && c.id === collectionParam)
    ) || null;
  }, [firestoreCollections, collectionParam, categoryParam]);

  const [selectedBrand, setSelectedBrand] = useState(initialBrand);
  const [selectedCondition, setSelectedCondition] = useState('All');
  const [selectedPriceTier, setSelectedPriceTier] = useState(0);
  const [sortBy, setSortBy] = useState('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Synchronize URL query params & automatically reset conflicting filters on category/collection view
  useEffect(() => {
    const b = searchParams.get('brand');
    const c = searchParams.get('category');
    const col = searchParams.get('collection');
    
    setSelectedBrand(b || 'All');

    if (c || col) {
      setSelectedPriceTier(0);
      setSelectedCondition('All');
      setSortBy('featured');
      if (!b) setSelectedBrand('All');
    }
  }, [searchParams]);

  // Dynamic Maisons / Brands list derived from Admin Brands & live Firestore products
  const dynamicMaisons = useMemo(() => {
    const brandMap = new Map();

    // 1. Add active brands configured in Site Content -> Brands & Maisons
    const configuredBrands = Array.isArray(content?.brands) ? content.brands : [];
    configuredBrands.forEach(b => {
      if (!b || b.isActive === false || !b.name) return;
      const cleanName = b.name.trim();
      if (!cleanName || cleanName.toLowerCase() === 'other luxury watchmaker') return;
      const key = cleanName.toLowerCase();
      if (!brandMap.has(key)) {
        brandMap.set(key, cleanName);
      }
    });

    // 2. Merge distinct brands present on live products (case-insensitively preserving Admin casing if present)
    const safeProducts = Array.isArray(products) ? products : [];
    safeProducts.forEach(p => {
      if (!p || p.status === 'inactive' || !p.brand) return;
      const cleanBrand = String(p.brand).trim();
      if (!cleanBrand) return;
      const key = cleanBrand.toLowerCase();
      if (!brandMap.has(key)) {
        // Format all-caps brands like "ROLEX" -> "Rolex" cleanly when not in content.brands
        const formatted =
          cleanBrand === cleanBrand.toUpperCase() && cleanBrand.length > 3
            ? cleanBrand
                .toLowerCase()
                .replace(/\b\w/g, ch => ch.toUpperCase())
            : cleanBrand;
        brandMap.set(key, formatted);
      }
    });

    const sortedBrands = Array.from(brandMap.values()).sort((a, b) => a.localeCompare(b));
    return ['All', ...sortedBrands];
  }, [content?.brands, products]);

  // Compute live timepiece counts per curated collection
  const collectionsWithCounts = useMemo(() => {
    const safeProducts = Array.isArray(products) ? products : [];
    const list = Array.isArray(firestoreCollections) ? firestoreCollections : [];

    return list.map(col => {
      const colSlug = col.slug || slugify(col.name);
      const isAvailableNow = colSlug === 'available-now' || col.name?.toLowerCase() === 'available now';
      const hasExplicitIds = Array.isArray(col.productIds) && col.productIds.length > 0;
      const explicitSet = hasExplicitIds ? new Set(col.productIds) : null;

      const matchingCount = safeProducts.filter(p => {
        if (explicitSet) {
          return explicitSet.has(p.id);
        }
        if (isAvailableNow) {
          const hasCollectionTags = (Array.isArray(p.collections) && p.collections.length > 0) || Boolean(p.collection);
          if (hasCollectionTags) {
            return p.collection?.toLowerCase() === 'available now' ||
              (Array.isArray(p.collections) && p.collections.some(c => c && c.toLowerCase() === 'available now'));
          }
          return !p.stockStatus || p.stockStatus === 'instock' || Number(p.stock) > 0;
        }

        const inName = p.name && p.name.toLowerCase().includes(col.name.toLowerCase());
        const inCat = p.category && p.category.toLowerCase() === col.name.toLowerCase();
        const inCol = p.collection && (p.collection.toLowerCase() === col.name.toLowerCase() || slugify(p.collection) === colSlug);
        const inCols = Array.isArray(p.collections) && p.collections.some(c => c && (c.toLowerCase() === col.name.toLowerCase() || slugify(c) === colSlug));

        return inCat || inCol || inCols || inName;
      }).length;

      return {
        ...col,
        count: matchingCount
      };
    });
  }, [firestoreCollections, products]);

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

  const handleCollectionSelect = (col) => {
    setSelectedBrand('All');
    setSelectedCondition('All');
    setSelectedPriceTier(0);
    setSortBy('featured');

    const newParams = new URLSearchParams();
    if (!col || col === 'All') {
      newParams.delete('collection');
      newParams.delete('category');
    } else {
      newParams.set('collection', col.slug || slugify(col.name));
    }
    setSearchParams(newParams);
  };

  const clearAllFilters = () => {
    setSelectedBrand('All');
    setSelectedCondition('All');
    setSelectedPriceTier(0);
    setSortBy('featured');
    setSearchParams({});
  };

  // Authoritative Filter Algorithm
  const filteredProducts = useMemo(() => {
    const safeProducts = Array.isArray(products) ? products : [];

    return safeProducts.filter(p => {
      // 1. Brand match
      const brandMatches = selectedBrand === 'All' ||
        (p.brand && p.brand.toLowerCase() === selectedBrand.toLowerCase()) ||
        (p.name && p.name.toLowerCase().includes(selectedBrand.toLowerCase()));

      // 2. Curated Collection match
      let collectionMatches = true;
      if (activeCollection) {
        const colSlug = activeCollection.slug || slugify(activeCollection.name);
        const isAvailableNow = colSlug === 'available-now' || activeCollection.name?.toLowerCase() === 'available now';
        const hasExplicitIds = Array.isArray(activeCollection.productIds) && activeCollection.productIds.length > 0;

        if (hasExplicitIds) {
          collectionMatches = activeCollection.productIds.includes(p.id);
        } else if (isAvailableNow) {
          const hasCollectionTags = (Array.isArray(p.collections) && p.collections.length > 0) || Boolean(p.collection);
          if (hasCollectionTags) {
            collectionMatches = p.collection?.toLowerCase() === 'available now' ||
              (Array.isArray(p.collections) && p.collections.some(c => c && c.toLowerCase() === 'available now'));
          } else {
            collectionMatches = !p.stockStatus || p.stockStatus === 'instock' || Number(p.stock) > 0;
          }
        } else {
          const inName = p.name && p.name.toLowerCase().includes(activeCollection.name.toLowerCase());
          const inCat = p.category && p.category.toLowerCase() === activeCollection.name.toLowerCase();
          const inCol = p.collection && (p.collection.toLowerCase() === activeCollection.name.toLowerCase() || slugify(p.collection) === colSlug);
          const inCols = Array.isArray(p.collections) && p.collections.some(c => c && (c.toLowerCase() === activeCollection.name.toLowerCase() || slugify(c) === colSlug));
          collectionMatches = inCat || inCol || inCols || inName;
        }
      } else if (categoryParam && categoryParam !== 'All') {
        const catTarget = categoryParam.toLowerCase();
        collectionMatches = 
          (p.category && p.category.toLowerCase() === catTarget) ||
          (p.collection && p.collection.toLowerCase() === catTarget) ||
          (Array.isArray(p.collections) && p.collections.some(c => c && c.toLowerCase() === catTarget)) ||
          (p.name && p.name.toLowerCase().includes(catTarget));
      }

      // 3. Condition match
      let conditionMatches = selectedCondition === 'All';
      if (!conditionMatches) {
        const condObj = conditionOptions.find(c => c.id === selectedCondition);
        const kws = condObj?.keywords ? condObj.keywords.split(',').map(k => k.trim().toLowerCase()).filter(Boolean) : [];
        const hay = `${p.badge || ''} ${p.condition || ''} ${p.provenance || ''}`.toLowerCase();
        if (kws.length > 0) {
          conditionMatches = kws.some(kw => hay.includes(kw));
        } else if (condObj?.label) {
          const lbl = condObj.label.toLowerCase();
          conditionMatches = hay.includes(lbl) || (selectedCondition === 'Vault' && Boolean(p.isVip));
        } else {
          conditionMatches =
            (selectedCondition === 'CPO' && (p.badge?.includes('CERTIFIED') || p.condition?.includes('Pre-Owned'))) ||
            (selectedCondition === 'Unworn' && (p.badge?.includes('UNWORN') || p.condition?.includes('Unworn'))) ||
            (selectedCondition === 'Vault' && (p.badge?.includes('VAULT') || p.isVip));
        }
      }

      // 4. Price match
      const priceVal = Number(p.price) || 0;
      const tier = priceTiers[selectedPriceTier] || priceTiers[0];
      const priceMatches = priceVal >= tier.min && priceVal < tier.max;

      // 5. Search match
      const q = searchQuery.toLowerCase();
      const searchMatches = !q ||
        p.name?.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.referenceNumber?.toLowerCase().includes(q) ||
        p.model?.toLowerCase().includes(q) ||
        p.caseMaterial?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.collection?.toLowerCase().includes(q) ||
        (Array.isArray(p.collections) && p.collections.some(c => c && c.toLowerCase().includes(q)));

      return brandMatches && collectionMatches && conditionMatches && priceMatches && searchMatches;
    }).sort((a, b) => {
      const priceA = Number(a.price) || 0;
      const priceB = Number(b.price) || 0;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'name-asc') return (a.name || '').localeCompare(b.name || '');
      return 0; // default featured
    });
  }, [products, selectedBrand, activeCollection, categoryParam, selectedCondition, selectedPriceTier, searchQuery, sortBy]);

  const activeFiltersCount = (selectedBrand !== 'All' ? 1 : 0) +
    (activeCollection || (categoryParam && categoryParam !== 'All') ? 1 : 0) +
    (selectedCondition !== 'All' ? 1 : 0) +
    (selectedPriceTier !== 0 ? 1 : 0) +
    (searchQuery ? 1 : 0);

  // Horizontal Drag-to-Scroll & Button Navigation for Collections Bar
  const pillScrollRef = useRef(null);
  const isDraggingPillsRef = useRef(false);
  const startXPillRef = useRef(0);
  const scrollLeftPillRef = useRef(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScrollability = () => {
    if (!pillScrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = pillScrollRef.current;
    setCanScrollLeft(scrollLeft > 5);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 5);
  };

  useEffect(() => {
    checkScrollability();
    window.addEventListener('resize', checkScrollability);
    return () => window.removeEventListener('resize', checkScrollability);
  }, [collectionsWithCounts]);

  const handlePillScroll = (direction) => {
    if (!pillScrollRef.current) return;
    const distance = 280;
    pillScrollRef.current.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth'
    });
    setTimeout(checkScrollability, 300);
  };

  const handleMouseDown = (e) => {
    if (!pillScrollRef.current) return;
    isDraggingPillsRef.current = true;
    startXPillRef.current = e.pageX - pillScrollRef.current.offsetLeft;
    scrollLeftPillRef.current = pillScrollRef.current.scrollLeft;
  };

  const handleMouseLeave = () => {
    isDraggingPillsRef.current = false;
  };

  const handleMouseUp = () => {
    isDraggingPillsRef.current = false;
  };

  const handleMouseMove = (e) => {
    if (!isDraggingPillsRef.current || !pillScrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - pillScrollRef.current.offsetLeft;
    const walk = (x - startXPillRef.current) * 1.5;
    pillScrollRef.current.scrollLeft = scrollLeftPillRef.current - walk;
    checkScrollability();
  };

  useEffect(() => {
    const el = pillScrollRef.current;
    if (!el) return;
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
        checkScrollability();
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('scroll', checkScrollability, { passive: true });
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('scroll', checkScrollability);
    };
  }, []);

  return (
    <div className="bg-white text-[#111111] min-h-screen pb-24 font-sans" dir="ltr">
      {/* Breadcrumb Navigation */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-4 pb-2 text-[11px] font-sans text-[#777777] uppercase tracking-wider flex items-center gap-2">
        <Link to="/" className="hover:text-black transition-colors">HOME</Link>
        <span>/</span>
        <span className="text-[#111111] font-semibold">
          {activeNavBanner?.title?.toUpperCase() || (activeCollection?.name ? activeCollection.name.toUpperCase() : (content?.catalog?.defaultBreadcrumb || 'PRE-OWNED WATCHES'))}
        </span>
      </div>

      {/* Wide Panoramic Category Banner */}
      {activeNavBanner?.imageUrl && (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 mb-6">
          <div className="relative w-full aspect-[21/9] sm:aspect-[28/9] max-h-[420px] overflow-hidden rounded-[2px] border border-[#EAEAEA] bg-[#F4F2EE] shadow-2xs">
            <img
              src={activeNavBanner.imageUrl}
              alt={activeNavBanner.title || 'Category Banner'}
              loading="eager"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = content?.catalog?.defaultBannerImage || 'https://strapi-five.imgix.net/page-maker/Category_Tiles_Pre_Owned_Watches_c37227bf50.jpg?dpr=2&w=2000&auto=format%2Ccompress';
              }}
              style={{ imageRendering: '-webkit-optimize-contrast' }}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      )}

      {/* Editorial Horological Category Header */}
      <section className="border-b border-[#E5E5E5] bg-[#FAF9F8] py-8 sm:py-10 relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col items-start text-left">
            <div className="flex items-center gap-3 text-[#8B5A2B] mb-2">
              <span className="w-8 h-px bg-[#8B5A2B]/40"></span>
              <span className="text-xs uppercase tracking-[0.2em] font-bold flex items-center gap-1.5">
                <span>CURATED HOROLOGY • {content?.identity?.name?.toUpperCase() || 'YOUR STORE'}</span>
              </span>
            </div>

            <h1 className="font-caslon text-3xl sm:text-4xl lg:text-5xl text-[#111111] font-normal tracking-tight mb-2">
              {activeNavBanner?.title || activeCollection?.name || content?.catalog?.defaultTitle || 'Curated Timepieces'}
            </h1>
            
            <p className="text-[#555555] text-sm sm:text-base max-w-3xl font-light leading-relaxed mb-4">
              {activeNavBanner?.subtitle || activeCollection?.subtitle || content?.catalog?.defaultSubtitle || "Discover our curated collection of authenticated luxury watches."}
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="px-3 py-1 bg-white border border-[#D1D5DB] text-[#111111] font-semibold uppercase tracking-wider rounded-[2px] shadow-2xs">
                {filteredProducts.length} Timepieces Curated
              </span>
              {activeCollection && (
                <button
                  onClick={() => handleCollectionSelect('All')}
                  className="text-[#8B5A2B] hover:text-black underline underline-offset-4 font-medium uppercase tracking-wider cursor-pointer"
                >
                  View All Collections →
                </button>
              )}
            </div>
          </div>

          {searchQuery && (
            <div className="mt-4 text-left">
              <div className="inline-flex items-center gap-2 bg-white border border-[#D1D5DB] px-4 py-1 text-xs text-[#111111] shadow-2xs">
                <span>Results for "{searchQuery}"</span>
                <button
                  onClick={() => {
                    const p = new URLSearchParams(searchParams);
                    p.delete('search');
                    setSearchParams(p);
                  }}
                  className="hover:text-[#111111] font-bold ml-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Curated Collections Quick-Select Horizontal Scroller Bar */}
      {collectionsWithCounts.length > 0 && (
        <section className="w-full bg-[#FAF9F8] border-b border-[#EAEAEA] py-3 px-4 sm:px-8 relative group/pillbar">
          <div className="max-w-[1440px] mx-auto flex items-center gap-3">
            <span className="text-[11px] font-sans uppercase tracking-[0.16em] text-[#595959] font-bold shrink-0 hidden sm:inline">
              CURATED COLLECTIONS:
            </span>

            {/* Left Scroll Arrow Button */}
            <button
              type="button"
              onClick={() => handlePillScroll('left')}
              disabled={!canScrollLeft}
              className={`w-10 h-10 shrink-0 rounded-full bg-white border border-[#D1D5DB] flex items-center justify-center text-[#111111] shadow-2xs transition-all cursor-pointer ${
                canScrollLeft 
                  ? 'hover:border-black hover:bg-[#111111] hover:text-white opacity-100' 
                  : 'opacity-30 cursor-not-allowed border-[#EAEAEA]'
              }`}
              aria-label="Scroll curated collections left"
            >
              <span className="material-symbols-outlined text-base">chevron_left</span>
            </button>

            {/* Scrollable Track with mouse drag & horizontal wheel */}
            <div 
              ref={pillScrollRef}
              onMouseDown={handleMouseDown}
              onMouseLeave={handleMouseLeave}
              onMouseUp={handleMouseUp}
              onMouseMove={handleMouseMove}
              className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth cursor-grab active:cursor-grabbing select-none py-1 flex-1"
            >
              {/* "All" Pill */}
              <button
                onClick={() => handleCollectionSelect('All')}
                className={`shrink-0 px-3.5 py-1.5 rounded-[2px] text-xs uppercase tracking-wider font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                  !activeCollection && !categoryParam
                    ? 'bg-[#111111] text-white shadow-xs'
                    : 'bg-white border border-[#DCDCDC] text-[#444444] hover:text-black hover:border-black'
                }`}
              >
                <span>All Watches</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${!activeCollection && !categoryParam ? 'bg-white/20 text-white' : 'bg-[#EAEAEA] text-[#666666]'}`}>
                  {products?.length || 0}
                </span>
              </button>

              {/* Dynamic Collection Pills */}
              {collectionsWithCounts.map((col) => {
                const isSelected = activeCollection?.slug === col.slug || activeCollection?.name === col.name;
                return (
                  <button
                    key={col.slug || col.id || col.name}
                    onClick={() => handleCollectionSelect(col)}
                    className={`shrink-0 px-3.5 py-1.5 rounded-[2px] text-xs uppercase tracking-wider font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#111111] text-white shadow-xs'
                        : 'bg-white border border-[#DCDCDC] text-[#444444] hover:text-black hover:border-black'
                    }`}
                  >
                    {col.icon && <span className="material-symbols-outlined text-[14px] opacity-80">{col.icon}</span>}
                    <span className="whitespace-nowrap">{col.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-white/20 text-white' : 'bg-[#EAEAEA] text-[#666666]'}`}>
                      {col.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Scroll Arrow Button */}
            <button
              type="button"
              onClick={() => handlePillScroll('right')}
              disabled={!canScrollRight}
              className={`w-10 h-10 shrink-0 rounded-full bg-white border border-[#D1D5DB] flex items-center justify-center text-[#111111] shadow-2xs transition-all cursor-pointer ${
                canScrollRight 
                  ? 'hover:border-black hover:bg-[#111111] hover:text-white opacity-100' 
                  : 'opacity-30 cursor-not-allowed border-[#EAEAEA]'
              }`}
              aria-label="Scroll curated collections right"
            >
              <span className="material-symbols-outlined text-base">chevron_right</span>
            </button>
          </div>
        </section>
      )}

      {/* Main Filter & Grid Container */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8">
        {/* Top Control Bar: Active filters & sorting */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5E5E5]">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="lg:hidden flex items-center gap-2 px-3 py-1.5 bg-white border border-[#D1D5DB] text-xs font-semibold uppercase tracking-wider text-[#111111] cursor-pointer"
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
            <label htmlFor="collections-sort-select" className="text-xs text-[#595959] uppercase hidden sm:inline">SORT BY:</label>
            <select
              id="collections-sort-select"
              aria-label="Sort timepieces by"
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
          
          {(() => {
            const filterFacetsContent = (
              <>
                {/* Dynamic Curated Collections Sidebar Facet */}
                <div className="bg-[#F8F8F7] border border-[#EAEAEA] p-4 rounded-[2px]">
                  <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-[#E5E5E5]">
                    <h3 className="text-xs font-sans uppercase tracking-[0.16em] font-bold text-[#111111]">
                      Curated Collection
                    </h3>
                    {activeCollection && (
                      <button
                        onClick={() => handleCollectionSelect('All')}
                        className="text-[10px] text-[#8B5A2B] hover:underline uppercase font-medium cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  
                  <div className="space-y-1">
                    {/* All Collections Button */}
                    <button
                      onClick={() => handleCollectionSelect('All')}
                      className={`w-full text-left px-2.5 py-1.5 text-xs transition-colors flex items-center justify-between cursor-pointer rounded-[2px] ${
                        !activeCollection && !categoryParam
                          ? 'bg-[#111111] text-white font-semibold'
                          : 'text-[#444444] hover:text-black hover:bg-white'
                      }`}
                    >
                      <span>All Curated Timepieces</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${!activeCollection && !categoryParam ? 'bg-white/20 text-white' : 'bg-[#EAEAEA] text-[#666666]'}`}>
                        {products?.length || 0}
                      </span>
                    </button>

                    {/* Dynamic Collections List */}
                    {collectionsWithCounts.map(col => {
                      const isSelected = activeCollection?.slug === col.slug || activeCollection?.name === col.name;
                      return (
                        <button
                          key={col.slug || col.id || col.name}
                          onClick={() => handleCollectionSelect(col)}
                          className={`w-full text-left px-2.5 py-1.5 text-xs transition-colors flex items-center justify-between cursor-pointer rounded-[2px] ${
                            isSelected
                              ? 'bg-[#111111] text-white font-semibold'
                              : 'text-[#444444] hover:text-black hover:bg-white'
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate pr-2">
                            {col.icon && <span className="material-symbols-outlined text-[13px] opacity-80">{col.icon}</span>}
                            <span className="truncate">{col.name}</span>
                          </span>
                          <span className={`text-[10px] px-1.5 py-0.2 rounded-full shrink-0 ${isSelected ? 'bg-white/20 text-white' : 'bg-[#EAEAEA] text-[#666666]'}`}>
                            {col.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Maisons / Brands Filter (Dynamic from Admin & Catalog) */}
                <div className="bg-[#F8F8F7] border border-[#EAEAEA] p-4 rounded-[2px]">
                  <h3 className="text-xs font-sans uppercase tracking-[0.16em] font-bold text-[#111111] mb-2.5 pb-2 border-b border-[#E5E5E5]">
                    {content?.catalog?.brandHeading || 'Maison / Brand'}
                  </h3>
                  <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
                    {dynamicMaisons.map(brand => {
                      const isSelected = selectedBrand.toLowerCase() === brand.toLowerCase();
                      return (
                        <button
                          key={brand}
                          onClick={() => handleBrandChange(brand)}
                          className={`w-full text-left px-2.5 py-1.5 text-xs transition-colors flex items-center justify-between cursor-pointer rounded-[2px] ${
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

                {/* Price Tier Filter */}
                <div className="bg-[#F8F8F7] border border-[#EAEAEA] p-4 rounded-[2px]">
                  <h3 className="text-xs font-sans uppercase tracking-[0.16em] font-bold text-[#111111] mb-2.5 pb-2 border-b border-[#E5E5E5]">
                    {content?.catalog?.priceRangeHeading || 'Price Range'}
                  </h3>
                  <div className="space-y-1">
                    {priceTiers.map((tier, idx) => {
                      const isSelected = selectedPriceTier === idx;
                      return (
                        <button
                          key={tier.label}
                          onClick={() => setSelectedPriceTier(idx)}
                          className={`w-full text-left px-2.5 py-1.5 text-xs transition-colors flex items-center justify-between cursor-pointer rounded-[2px] ${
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
                    {content?.catalog?.conditionHeading || 'Provenance & Condition'}
                  </h3>
                  <div className="space-y-1">
                    {conditionOptions.map(cond => {
                      const isSelected = selectedCondition === cond.id;
                      return (
                        <button
                          key={cond.id}
                          onClick={() => setSelectedCondition(cond.id)}
                          className={`w-full text-left px-2.5 py-1.5 text-xs transition-colors flex items-center justify-between cursor-pointer rounded-[2px] ${
                            isSelected
                              ? 'bg-[#111111] text-white font-semibold'
                              : 'text-[#444444] hover:text-black hover:bg-white'
                          }`}
                        >
                          <span>{cond.label}</span>
                          {isSelected && <span className="material-symbols-outlined text-xs">check</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            );

            return (
              <>
                {/* Desktop Left Facets Sidebar */}
                <aside className="hidden lg:block lg:col-span-3 space-y-5">
                  {filterFacetsContent}
                </aside>

                {/* Mobile Slide-Over Filter Drawer */}
                {mobileFilterOpen && (
                  <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Vault Filters">
                    <div
                      className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
                      onClick={() => setMobileFilterOpen(false)}
                    />
                    <div className="relative z-10 w-full max-w-xs bg-white h-full flex flex-col shadow-2xl">
                      <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#E5E5E5] bg-[#FAF9F8]">
                        <span className="text-xs font-sans uppercase tracking-[0.16em] font-bold text-[#111111]">
                          Refine Timepieces ({activeFiltersCount})
                        </span>
                        <button
                          type="button"
                          onClick={() => setMobileFilterOpen(false)}
                          aria-label="Close filters"
                          className="w-10 h-10 -mr-2 flex items-center justify-center text-[#333333] hover:text-black cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-xl">close</span>
                        </button>
                      </div>

                      <div className="flex-1 overflow-y-auto p-4 space-y-5">
                        {filterFacetsContent}
                      </div>

                      <div className="p-4 border-t border-[#E5E5E5] bg-white flex items-center gap-2 shrink-0">
                        {activeFiltersCount > 0 && (
                          <button
                            type="button"
                            onClick={clearAllFilters}
                            className="px-4 py-3 border border-[#D1D5DB] text-xs font-semibold uppercase tracking-wider text-[#111111] cursor-pointer rounded-[2px]"
                          >
                            Reset
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setMobileFilterOpen(false)}
                          className="flex-1 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer rounded-[2px]"
                        >
                          View {filteredProducts.length} Timepieces
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            );
          })()}

          {/* Right Product Grid Column */}
          <main className="lg:col-span-9">
            {productsLoading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3">
                <div className="w-8 h-8 border-2 border-black border-t-[#8B5A2B] rounded-full animate-spin"></div>
                <span className="text-xs uppercase tracking-widest text-[#666666]">Loading Collection...</span>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="py-16 text-center border border-[#E5E5E5] bg-[#F8F8F7] p-8 rounded-[2px]">
                <span className="material-symbols-outlined text-4xl text-[#888888] mb-2">watch_off</span>
                <h3 className="font-caslon text-2xl text-[#111111]">No Matching Timepieces Found</h3>
                <p className="text-[#666666] text-xs sm:text-sm mt-1 max-w-md mx-auto">
                  No watches currently match your exact filter selection. Try adjusting the curated collection, maison, or price tier.
                </p>
                <button
                  onClick={clearAllFilters}
                  className="mt-5 py-2.5 px-6 bg-[#111111] text-white text-xs uppercase tracking-wider font-semibold cursor-pointer hover:bg-black rounded-[2px]"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div ref={resultsGridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 scroll-mt-28">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </main>

        </div>
      </div>
    </div>
  );
};

export default Collections;
