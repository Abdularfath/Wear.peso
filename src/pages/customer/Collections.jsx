import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { useCategories } from '../../hooks/useCategories';
import ProductCard from '../../components/ProductCard';
import { DEFAULT_CATEGORIES } from '../../data/storeProducts';

const SIZES = ['ALL', 'XS', 'S', 'M', 'L', 'XL'];

const Collections = () => {
  const { products, loading } = useProducts();
  const { categories } = useCategories();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategories = useMemo(
    () => (categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES),
    [categories]
  );

  const initialCategory = searchParams.get('category') || 'All';
  const initialSearch = searchParams.get('search') || '';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedSize, setSelectedSize] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'All');
    setSearchQuery(searchParams.get('search') || '');
  }, [searchParams]);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') {
      next.delete('category');
    } else {
      next.set('category', cat);
    }
    setSearchParams(next);
  };

  const filteredProducts = useMemo(() => {
    let list = [...(products || [])];

    if (selectedCategory && selectedCategory !== 'All') {
      list = list.filter(
        (p) => (p.category || '').toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (selectedSize !== 'ALL') {
      list = list.filter((p) => {
        const sizes = Array.isArray(p.sizes) ? p.sizes : ['XS', 'S', 'M', 'L', 'XL'];
        return sizes.includes(selectedSize);
      });
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          (p.name || '').toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q) ||
          (p.colorway || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    }

    return list;
  }, [products, selectedCategory, selectedSize, searchQuery, sortBy]);

  return (
    <div className="bg-white text-[#111111] font-sans min-h-[70vh]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-[#EEEEEE]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#666666] mb-1">
              WEAR.PESO ARCHIVE
            </p>
            <h1 className="text-2xl sm:text-3xl font-normal tracking-tight">
              {selectedCategory === 'All' ? 'All Collections' : selectedCategory}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="border border-[#D4D4D4] px-3 py-2 text-xs uppercase tracking-[0.08em] bg-white focus:outline-none focus:border-black"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category & Size Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleCategoryChange('All')}
              className={`px-4 py-2 text-xs uppercase tracking-[0.1em] border transition-colors cursor-pointer ${
                selectedCategory === 'All'
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-[#111111] border-[#D4D4D4] hover:border-black'
              }`}
            >
              All
            </button>
            {activeCategories.map((cat) => {
              const catName = typeof cat === 'string' ? cat : cat.name;
              return (
                <button
                  key={cat.id || catName}
                  type="button"
                  onClick={() => handleCategoryChange(catName)}
                  className={`px-4 py-2 text-xs uppercase tracking-[0.1em] border transition-colors cursor-pointer ${
                    selectedCategory === catName
                      ? 'bg-black text-white border-black'
                      : 'bg-white text-[#111111] border-[#D4D4D4] hover:border-black'
                  }`}
                >
                  {catName}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs uppercase tracking-[0.1em] text-[#666666] mr-2">Size:</span>
            {SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setSelectedSize(sz)}
                className={`min-w-[36px] h-8 px-2 text-xs border transition-colors cursor-pointer ${
                  selectedSize === sz
                    ? 'bg-black text-white border-black'
                    : 'bg-white text-[#111111] border-[#D4D4D4] hover:border-black'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="aspect-[4/5] bg-[#F5F5F5] animate-pulse" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-sm text-[#666666] mb-4">No clothing items match your current filters.</p>
            <button
              type="button"
              onClick={() => {
                handleCategoryChange('All');
                setSelectedSize('ALL');
                setSearchQuery('');
              }}
              className="bg-black text-white text-xs uppercase tracking-[0.12em] px-6 py-3 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Collections;
