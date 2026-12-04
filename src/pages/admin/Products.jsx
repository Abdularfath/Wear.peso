import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { useCategories } from '../../hooks/useCategories';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useLocalization } from '../../context/LocalizationContext';

const Products = () => {
  const { products: fetchedProducts, loading, updateProduct, deleteProduct } = useProducts();
  const { categories: firestoreCategories } = useCategories();
  const { content } = useSiteContent();
  const { currency } = useLocalization();
  const currencyCode = content?.integrations?.defaultCurrency || content?.identity?.defaultCurrency || currency || 'USD';
  const [searchParams] = useSearchParams();
  const simulateEmpty = searchParams.get('empty') === 'true' || searchParams.get('simulateEmpty') === 'true';
  const products = simulateEmpty ? [] : fetchedProducts;
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || 'All');
  const navigate = useNavigate();

  const safeProducts = Array.isArray(products) ? products : [];

  const categoryTabs = useMemo(() => {
    const defaults = ['Rolex CPO', 'Tourbillons', 'Chronographs', 'Automatic', 'Limited Edition', 'Watch Accessories'];
    const deletedSlugs = new Set(
      (firestoreCategories || [])
        .filter(c => c.isDeleted)
        .map(c => (c.slug || c.name || '').toLowerCase())
    );
    const activeCustom = (firestoreCategories || [])
      .filter(c => !c.isDeleted && c.name)
      .map(c => c.name);
    const productCats = safeProducts.map(p => p.category).filter(Boolean);
    const activeDefaults = defaults.filter(d => !deletedSlugs.has(d.toLowerCase()));
    const combined = Array.from(new Set([...activeDefaults, ...activeCustom, ...productCats]));
    return ['All', ...combined];
  }, [firestoreCategories, safeProducts]);

  const filteredProducts = safeProducts.filter(p => {
    const matchesSearch = p.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.brand?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleDelete = async (id, imageUrl) => {
    if(window.confirm('Are you sure you want to delete this timepiece?')) {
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
    <>
      <section className="flex flex-col gap-1 pt-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 bg-[#F5F5F5] px-2.5 py-1 rounded-full border border-[#E5E5E5] shadow-xs">
            <span className="material-symbols-outlined text-[#111827] text-[14px]">watch</span>
            <span className="font-blanka text-[9px] text-[#111111] uppercase tracking-widest font-semibold">HOROLOGY VAULT</span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 mt-2">
          <div className="flex items-center gap-2">
            <h1 className="font-caslon text-2xl text-[#111111] font-semibold leading-none tracking-tight">Timepieces Master</h1>
            <span className="px-2 py-0.5 rounded-full bg-[#DFDDD1] text-[#8B5A2B] border border-[#D5D1C3] font-blanka text-[9px] uppercase tracking-widest font-bold">1916 VAULT</span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 mt-1">
          <div className="flex items-center gap-1.5 text-xs text-[#666666]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8B5A2B]"></span>
            <span className="font-medium text-[#111111]">{safeProducts.length} Registered Timepieces</span>
            <span className="text-[#CCCCCC]">•</span>
            <span className="text-[#ba1a1a] font-semibold flex items-center gap-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ba1a1a] animate-pulse"></span>
              {safeProducts.filter(p => p.stock <= (p.minimumStockAlert || 5)).length} Low Stock
            </span>
          </div>
          <button onClick={() => navigate('/admin/products/edit')} className="bg-[#8B5A2B] hover:bg-[#6F441F] text-white px-4 py-2.5 rounded-lg shadow-sm flex items-center gap-2 font-blanka tracking-wider text-xs uppercase active:scale-95 transition-all shrink-0 cursor-pointer">
            <span className="material-symbols-outlined text-[16px] text-white">add</span>
            <span>+ Add Product</span>
          </button>
        </div>
      </section>

      <div className="flex items-center gap-2 mt-4">
        <div className="relative flex-1 bg-white border border-[#E5E5E5] focus-within:border-[#8B5A2B] rounded-xl px-3 py-2 flex items-center gap-2 shadow-xs transition-all">
          <span className="material-symbols-outlined text-[#777777] text-[18px]">search</span>
          <input 
            className="w-full bg-transparent border-none p-0 text-xs text-[#111111] placeholder:text-[#888888] focus:outline-none focus:ring-0 font-blanka" 
            placeholder="Search timepiece name, brand, or reference code (e.g. WSTA0117, Submariner)..." 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="text-[#888888] hover:text-[#111111] p-0.5">
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar pt-2">
        {categoryTabs.map(cat => (
          <button 
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-1.5 rounded-full font-blanka text-xs whitespace-nowrap shadow-xs transition-colors cursor-pointer ${categoryFilter === cat ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] font-bold' : 'bg-white border border-[#E5E5E5] text-[#333333] hover:border-[#8B5A2B]'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12">
            <div className="w-8 h-8 rounded-full bg-[#8B5A2B] animate-pulse"></div>
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
          {filteredProducts.map(product => (
            <article key={product.id} className={`bg-white border border-[#EAEAEA] hover:border-[#111827]/40 rounded-xl p-4 shadow-xs space-y-3 transition-all relative group ${product.status === 'inactive' ? 'opacity-70 grayscale-[35%]' : ''}`}>
              <div className="flex items-start gap-3.5">
                <div className="relative w-20 h-20 rounded-lg overflow-hidden shrink-0 border border-[#EEEEEE] bg-[#F8F8F7] shadow-xs flex items-center justify-center p-1">
                  {product.imageUrl ? (
                    <img className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300" src={product.imageUrl} alt={product.name} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#888888]"><span className="material-symbols-outlined text-[24px]">watch</span></div>
                  )}
                  {product.isVip && <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#111111] text-white font-blanka text-[8px] tracking-wider uppercase font-bold shadow-xs">VIP</span>}
                </div>
                
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[11px] font-blanka tracking-wider text-[#666666] font-semibold uppercase truncate">
                        {product.sku || 'NO-REF'} • {product.category || 'Timepiece'}
                      </span>
                      {Array.isArray(product.variants) && product.variants.length > 0 && (
                        <span className="shrink-0 px-1.5 py-0.5 rounded bg-[#F0FDF4] text-[#111827] border border-[#111827]/30 font-blanka text-[9px] font-bold">
                          {product.variants.length} Tiers
                        </span>
                      )}
                    </div>
                    
                    {product.status === 'inactive' ? (
                       <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-800 font-blanka text-[9px] font-semibold tracking-wide">
                         <span className="w-1.5 h-1.5 rounded-full bg-[#ba1a1a]"></span> Inactive
                       </span>
                    ) : product.stock <= (product.minimumStockAlert || 5) ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-blanka text-[9px] font-semibold tracking-wide">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span> Low Stock
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-blanka text-[9px] font-semibold tracking-wide">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#111827]"></span> Active
                      </span>
                    )}
                  </div>
                  
                  <h2 className="font-caslon text-[#111111] font-normal text-[17px] leading-tight mt-1 truncate group-hover:text-[#111827] transition-colors">{product.name}</h2>
                  
                  <div className="flex items-baseline gap-2 mt-1.5">
                    {(() => {
                      const today = new Date().toISOString().split('T')[0];
                      const hasActiveOffer =
                        Boolean(product.discountPrice) &&
                        (!product.discountStartDate || product.discountStartDate <= today) &&
                        (!product.discountEndDate || product.discountEndDate >= today);
                      return hasActiveOffer ? (
                        <>
                            <span className="font-blanka text-lg font-medium text-red-600 leading-none">{currencyCode} {Number(product.discountPrice).toLocaleString()}</span>
                            <span className="font-blanka text-xs text-[#888888] line-through">{currencyCode} {Number(product.price).toLocaleString()}</span>
                        </>
                      ) : (
                        <span className="font-blanka text-lg font-medium text-[#111111] leading-none">{currencyCode} {Number(product.price).toLocaleString()}</span>
                      );
                    })()}
                  </div>
                  
                  <div className="flex items-center gap-1.5 mt-1.5 text-xs text-[#666666]">
                    {product.stock <= 0 ? (
                        <><span className="material-symbols-outlined text-[15px] text-[#ba1a1a]">block</span><span className="text-[#ba1a1a]"><strong className="font-bold">0 in stock</strong> (Vault Depleted)</span></>
                    ) : (
                        <><span className="material-symbols-outlined text-[15px] text-[#111827]">inventory_2</span><span><strong className="text-[#111111] font-semibold">{product.stock} units</strong> in vault</span></>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between pt-2.5 border-t border-[#F0F0F0] bg-[#FAFAFA] px-3 py-1.5 rounded-lg">
                <div className="flex items-center gap-1.5 text-[10px] font-blanka text-[#666666]">
                  <span className="material-symbols-outlined text-[14px] text-[#111827]">verified</span>
                  <span>{product.botanicLabel || product.origin || 'Certified Authentic'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={(e) => handleToggleStatus(product, e)}
                    className={`px-2 py-0.5 rounded-full font-blanka text-[10px] font-bold uppercase tracking-wider transition-colors border cursor-pointer ${
                      product.status === 'inactive'
                        ? 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                        : 'bg-emerald-50 text-[#111827] border-emerald-200 hover:bg-emerald-100'
                    }`}
                    title="Click to toggle status (Active / Inactive)"
                  >
                    {product.status === 'inactive' ? 'Inactive' : 'Active'}
                  </button>
                  <button onClick={() => handleDelete(product.id, product.imageUrl)} className="w-8 h-8 rounded-lg flex items-center justify-center text-[#ba1a1a] hover:bg-[#ffdad6]/50 transition-colors cursor-pointer" title="Delete Timepiece">
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                  <button onClick={() => navigate(`/admin/products/edit/${product.id}`)} className="w-8 h-8 rounded-lg flex items-center justify-center text-[#111111] hover:bg-[#EEEEEE] transition-colors cursor-pointer" title="Edit Timepiece">
                    <span className="material-symbols-outlined text-[18px]">edit</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-8 bg-white border border-[#EAEAEA] rounded-xl shadow-xs text-center mt-4">
          <div className="w-14 h-14 rounded-full bg-[#F5F5F5] border border-[#E0E0E0] flex items-center justify-center text-[#111111] mb-3">
            <span className="material-symbols-outlined text-[28px] text-[#111827]">{searchTerm ? 'manage_search' : 'watch'}</span>
          </div>
          <h3 className="font-caslon text-lg text-[#111111] font-semibold">{searchTerm ? 'No Timepieces Found' : 'Empty Horology Vault'}</h3>
          <p className="font-blanka text-xs text-[#666666] max-w-xs mt-1 leading-relaxed">
            {searchTerm ? 'We could not find any timepieces matching your query or active criteria.' : 'Your vault has no registered items. Add your first certified luxury timepiece.'}
          </p>
          <button onClick={() => searchTerm ? setSearchTerm('') : navigate('/admin/products/edit')} className="mt-4 px-5 py-2.5 bg-[#8B5A2B] hover:bg-[#6F441F] text-white font-blanka text-xs uppercase font-medium tracking-wider rounded-lg shadow-xs active:scale-95 transition-all cursor-pointer">
            {searchTerm ? 'Reset All Filters' : '+ Register First Timepiece'}
          </button>
        </div>
      )}
    </>
  );
};

export default Products;
