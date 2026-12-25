import React, { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { useCategories } from '../../hooks/useCategories';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useLocalization } from '../../context/LocalizationContext';
import { DEFAULT_CATEGORIES } from '../../data/storeProducts';

const Products = () => {
  const { products: fetchedProducts, loading, updateProduct, deleteProduct } = useProducts();
  const { categories: firestoreCategories } = useCategories();
  const { content } = useSiteContent();
  const { currency } = useLocalization();
  const currencyCode =
    content?.identity?.baseCurrency ||
    content?.integrations?.defaultCurrency ||
    content?.identity?.defaultCurrency ||
    currency ||
    'INR';

  const [searchParams] = useSearchParams();
  const simulateEmpty =
    searchParams.get('empty') === 'true' || searchParams.get('simulateEmpty') === 'true';
  const products = simulateEmpty ? [] : fetchedProducts;
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || 'All');
  const navigate = useNavigate();

  const safeProducts = Array.isArray(products) ? products : [];

  const categoryTabs = useMemo(() => {
    const activeCats =
      firestoreCategories && firestoreCategories.length > 0
        ? firestoreCategories
            .filter((c) => !c.isDeleted && (typeof c === 'string' ? c : c.name))
            .map((c) => (typeof c === 'string' ? c : c.name))
        : DEFAULT_CATEGORIES.map((c) => c.name);
    const productCats = safeProducts.map((p) => p.category).filter(Boolean);
    const combined = Array.from(new Set([...activeCats, ...productCats]));
    return ['All', ...combined];
  }, [firestoreCategories, safeProducts]);

  const filteredProducts = safeProducts.filter((p) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      p.name?.toLowerCase().includes(q) ||
      p.sku?.toLowerCase().includes(q) ||
      p.colorway?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q);
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const lowStockCount = safeProducts.filter(
    (p) => (Number(p.stock) || 0) <= (Number(p.lowStockThreshold ?? p.minimumStockAlert) || 5)
  ).length;

  const handleDelete = async (id, imageUrl) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      await deleteProduct(id, imageUrl);
    }
  };

  const handleToggleStatus = async (product, e) => {
    e.stopPropagation();
    const newStatus = product.status === 'inactive' ? 'active' : 'inactive';
    try {
      await updateProduct(product.id, { ...product, status: newStatus });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="font-sans">
      <section className="flex flex-col gap-1 pt-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 bg-[#F5F5F5] px-2.5 py-1 rounded-full border border-[#E5E5E5]">
            <span className="material-symbols-outlined text-[#111111] text-[14px]">checkroom</span>
            <span className="text-[10px] text-[#111111] uppercase tracking-widest font-semibold">
              APPAREL CATALOG
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 mt-2">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl text-[#111111] font-medium leading-none tracking-tight">
              Products Master
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-[#F5F5F5] text-[#111111] border border-[#E5E5E5] text-[9px] uppercase tracking-widest font-semibold">
              {content?.identity?.name || 'WEAR.PESO'}
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 mt-2">
          <div className="flex items-center gap-2 text-xs text-[#666666]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#111111]"></span>
            <span className="font-medium text-[#111111]">{safeProducts.length} Products</span>
            <span className="text-[#CCCCCC]">•</span>
            <span className="text-red-600 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
              {lowStockCount} Low Stock
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/products/edit')}
            className="bg-black hover:bg-[#222222] text-white px-4 py-2.5 text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            <span>Add Product</span>
          </button>
        </div>
      </section>

      <div className="flex items-center gap-2 mt-4">
        <div className="relative flex-1 bg-white border border-[#E5E5E5] focus-within:border-black px-3 py-2 flex items-center gap-2 transition-colors">
          <span className="material-symbols-outlined text-[#777777] text-[18px]">search</span>
          <input
            className="w-full bg-transparent border-none p-0 text-xs text-[#111111] placeholder:text-[#888888] focus:outline-none focus:ring-0"
            placeholder="Search product name, SKU, colorway, or category..."
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="text-[#888888] hover:text-[#111111] p-0.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-3">
        {categoryTabs.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-1.5 text-xs whitespace-nowrap border transition-colors cursor-pointer ${
              categoryFilter === cat
                ? 'bg-black text-white border-black font-medium'
                : 'bg-white border-[#E5E5E5] text-[#333333] hover:border-black'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="w-8 h-8 rounded-full bg-[#111111] animate-pulse"></div>
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
          {filteredProducts.map((product) => {
            const threshold = Number(product.lowStockThreshold ?? product.minimumStockAlert) || 5;
            const stockVal = Number(product.stock) || 0;
            const today = new Date().toISOString().split('T')[0];
            const hasActiveOffer =
              Boolean(product.discountPrice) &&
              Number(product.discountPrice) < Number(product.price) &&
              (!product.discountStartDate || product.discountStartDate <= today) &&
              (!product.discountEndDate || product.discountEndDate >= today);

            return (
              <article
                key={product.id}
                className={`bg-white border border-[#EAEAEA] hover:border-[#111111]/40 p-4 space-y-3 transition-all group ${
                  product.status === 'inactive' ? 'opacity-70 grayscale-[35%]' : ''
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="relative w-20 h-24 overflow-hidden shrink-0 border border-[#EEEEEE] bg-[#F9F9F9] flex items-center justify-center">
                    {product.imageUrl ? (
                      <img
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        src={product.imageUrl}
                        alt={product.name}
                      />
                    ) : (
                      <span className="material-symbols-outlined text-[24px] text-[#888888]">
                        checkroom
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] tracking-wider text-[#666666] font-medium uppercase truncate">
                        {product.sku || 'NO-SKU'} • {product.category || 'Apparel'}
                      </span>

                      {product.status === 'inactive' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-[10px] font-medium">
                          Inactive
                        </span>
                      ) : stockVal <= threshold ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-medium">
                          Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-medium">
                          Active
                        </span>
                      )}
                    </div>

                    <h2 className="text-[#111111] font-medium text-[16px] leading-tight mt-1 truncate">
                      {product.name}
                    </h2>

                    <div className="flex items-baseline gap-2 mt-1.5">
                      {hasActiveOffer ? (
                        <>
                          <span className="text-base font-semibold text-red-600">
                            {currencyCode} {Number(product.discountPrice).toLocaleString()}
                          </span>
                          <span className="text-xs text-[#888888] line-through">
                            {currencyCode} {Number(product.price).toLocaleString()}
                          </span>
                        </>
                      ) : (
                        <span className="text-base font-semibold text-[#111111]">
                          {currencyCode} {Number(product.price || 0).toLocaleString()}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-[#666666]">
                      <span>
                        <strong className="text-[#111111]">{stockVal}</strong> in stock
                      </span>
                      {product.fit && <span>• {product.fit}</span>}
                      {Array.isArray(product.sizes) && product.sizes.length > 0 && (
                        <span>• {product.sizes.join(', ')}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-[#F0F0F0] bg-[#FAFAFA] px-3 py-1.5">
                  <span className="text-[11px] text-[#666666] truncate">
                    {product.colorway || product.fabric || 'Wear.peso Apparel'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => handleToggleStatus(product, e)}
                      className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider border cursor-pointer ${
                        product.status === 'inactive'
                          ? 'bg-gray-100 text-gray-700 border-gray-300'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {product.status === 'inactive' ? 'Inactive' : 'Active'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(product.id, product.imageUrl)}
                      className="w-8 h-8 flex items-center justify-center text-red-600 hover:bg-red-50 cursor-pointer"
                      title="Delete Product"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/admin/products/edit/${product.id}`)}
                      className="w-8 h-8 flex items-center justify-center text-[#111111] hover:bg-[#EEEEEE] cursor-pointer"
                      title="Edit Product"
                    >
                      <span className="material-symbols-outlined text-[18px]">edit</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-10 bg-white border border-[#EAEAEA] text-center mt-4">
          <span className="material-symbols-outlined text-[32px] text-[#666666] mb-3">
            {searchTerm ? 'manage_search' : 'checkroom'}
          </span>
          <h3 className="text-lg text-[#111111] font-medium">
            {searchTerm ? 'No Products Found' : 'No Products Yet'}
          </h3>
          <p className="text-xs text-[#666666] max-w-xs mt-1">
            {searchTerm
              ? 'No clothing items match your current search or category filter.'
              : 'Add your first clothing item to start building the Wear.peso catalog.'}
          </p>
          <button
            type="button"
            onClick={() => (searchTerm ? setSearchTerm('') : navigate('/admin/products/edit'))}
            className="mt-4 px-5 py-2.5 bg-black hover:bg-[#222222] text-white text-xs uppercase tracking-wider cursor-pointer"
          >
            {searchTerm ? 'Reset Filters' : '+ Add First Product'}
          </button>
        </div>
      )}
    </div>
  );
};

export default Products;
