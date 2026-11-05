import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { useCategories } from '../../hooks/useCategories';

const Products = () => {
  const { products: fetchedProducts, loading, updateProduct, deleteProduct } = useProducts();
  const { categories: firestoreCategories } = useCategories();
  const [searchParams] = useSearchParams();
  const simulateEmpty = searchParams.get('empty') === 'true' || searchParams.get('simulateEmpty') === 'true';
  const products = simulateEmpty ? [] : fetchedProducts;
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || 'All');
  const navigate = useNavigate();

  const categoryTabs = useMemo(() => {
    const defaults = ['Honey', 'Granola', 'Dates & Sweets', 'Gift Coffrets', 'Spices'];
    const deletedSlugs = new Set(
      (firestoreCategories || [])
        .filter(c => c.isDeleted)
        .map(c => (c.slug || c.name || '').toLowerCase())
    );
    const activeCustom = (firestoreCategories || [])
      .filter(c => !c.isDeleted && c.name)
      .map(c => c.name);
    const productCats = products.map(p => p.category).filter(Boolean);
    const activeDefaults = defaults.filter(d => !deletedSlugs.has(d.toLowerCase()));
    const combined = Array.from(new Set([...activeDefaults, ...activeCustom, ...productCats]));
    return ['All', ...combined];
  }, [firestoreCategories, products]);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.sku?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleDelete = async (id, imageUrl) => {
    if(window.confirm('Are you sure you want to delete this product?')) {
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
          <div className="flex items-center gap-1.5 bg-[#F4EFEB] px-2.5 py-1 rounded-full border border-[#D4AF37]/30 shadow-sm">
            <span className="material-symbols-outlined text-[#C5A059] text-[14px]">workspace_premium</span>
            <span className="font-sans text-[9px] text-[#58111A] uppercase tracking-widest font-bold">IMPERIAL CATALOGUE</span>
          </div>
          <span className="font-serif text-[#C5A059] text-xs font-medium tracking-wide">إدارة المنتجات</span>
        </div>
        <div className="flex items-center justify-between gap-2 mt-2">
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-2xl text-[#58111A] font-semibold leading-none tracking-tight">Products Master</h1>
            <span className="px-2 py-0.5 rounded-full bg-[#F4EFEB] text-[#58111A] border border-[#D4AF37]/40 font-sans text-[9px] uppercase tracking-widest font-bold">GCC CATALOG</span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 mt-1">
          <div className="flex items-center gap-1.5 text-xs text-[#6B5E5E]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]"></span>
            <span className="font-medium text-[#1A1414]">{products.length} Total Products</span>
            <span className="text-[#D4AF37]/60">•</span>
            <span className="text-[#ba1a1a] font-semibold flex items-center gap-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ba1a1a] animate-pulse"></span>
              {products.filter(p => p.stock <= (p.minimumStockAlert || 5)).length} Low Stock
            </span>
          </div>
          <button onClick={() => navigate('/admin/products/edit')} className="bg-[#4a0e17] text-white px-4 py-2.5 rounded-lg shadow-sm hover:bg-[#3d0b13] flex items-center gap-2 font-serif tracking-wide text-xs uppercase active:scale-95 transition-all shrink-0">
            <span className="material-symbols-outlined text-[16px] text-[#E5C158]">add</span>
            <span>+ Add Product</span>
          </button>
        </div>
      </section>

      <div className="flex items-center gap-2 mt-4">
        <div className="relative flex-1 bg-white border border-[#e8e2d8] focus-within:border-[#D4AF37] rounded-xl px-3 py-2 flex items-center gap-2 shadow-sm transition-all">
          <span className="material-symbols-outlined text-[#C5A059] text-[18px]">search</span>
          <input 
            className="w-full bg-transparent border-none p-0 text-xs text-[#1A1414] placeholder:text-[#6B5E5E]/70 focus:outline-none focus:ring-0 font-sans" 
            placeholder="Search title or SKU (e.g. HON-001)..." 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="text-[#6B5E5E] hover:text-[#1A1414] p-0.5">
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
            className={`px-3.5 py-1.5 rounded-full font-sans text-xs whitespace-nowrap shadow-sm transition-colors cursor-pointer ${categoryFilter === cat ? 'bg-[#4a0e17] text-white font-semibold' : 'bg-white border border-[#dfd7ca] text-[#2b2520] hover:border-[#D4AF37]'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-8">
            <div className="w-8 h-8 rounded-full bg-[#D4AF37] animate-pulse"></div>
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
          {filteredProducts.map(product => (
            <article key={product.id} className={`bg-white border border-[#e8e2d8] hover:border-[#D4AF37]/50 rounded-xl p-4 shadow-sm space-y-3 transition-all relative group ${product.status === 'inactive' ? 'opacity-70 grayscale-[35%]' : ''}`}>
              <div className="flex items-start gap-3.5">
                <div className="relative w-20 h-20 rounded-lg overflow-hidden shrink-0 border border-[#D4AF37]/35 bg-[#FAF7F2] shadow-xs flex items-center justify-center p-1">
                  {product.imageUrl ? (
                    <img className="w-full h-full object-contain filter drop-shadow-xs group-hover:scale-105 transition-transform duration-300" src={product.imageUrl} alt={product.name} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#C5A059]"><span className="material-symbols-outlined text-[24px]">image</span></div>
                  )}
                  {product.isVip && <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#D4AF37] text-[#1A1414] font-sans text-[8px] tracking-wider uppercase font-bold shadow-xs">VIP</span>}
                </div>
                
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[11px] font-mono tracking-wider text-[#8c7355] font-semibold uppercase truncate">
                        {product.sku || 'NO-SKU'} • {product.category || 'N/A'}{product.weight ? ` • ${product.weight}` : ''}
                      </span>
                      {Array.isArray(product.variants) && product.variants.length > 0 && (
                        <span className="shrink-0 px-1.5 py-0.5 rounded bg-[#D4AF37]/20 text-[#58111A] border border-[#D4AF37]/40 font-mono text-[9px] font-bold">
                          {product.variants.length} Tiers
                        </span>
                      )}
                    </div>
                    
                    {product.status === 'inactive' ? (
                       <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-800 font-sans text-[9px] font-semibold tracking-wide">
                         <span className="w-1.5 h-1.5 rounded-full bg-[#ba1a1a]"></span> Inactive
                       </span>
                    ) : product.stock <= (product.minimumStockAlert || 5) ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-sans text-[9px] font-semibold tracking-wide">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span> Low Stock
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-sans text-[9px] font-semibold tracking-wide">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span> Active
                      </span>
                    )}
                  </div>
                  
                  <h2 className="font-serif text-[#58111A] font-semibold text-[17px] leading-tight mt-1 truncate">{product.name}</h2>
                  <p className="font-serif text-xs text-[#C5A059] leading-snug">{product.arabicName}</p>
                  
                  <div className="flex items-baseline gap-2 mt-1.5">
                    {product.discountPrice ? (
                        <>
                            <span className="font-serif text-lg font-bold text-red-600 leading-none">AED {product.discountPrice}</span>
                            <span className="font-sans text-xs text-[#6B5E5E]/60 line-through">AED {product.price}</span>
                        </>
                    ) : (
                        <span className="font-serif text-lg font-bold text-[#1A1414] leading-none">AED {product.price}</span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-1.5 mt-1.5 text-xs text-[#6B5E5E]">
                    {product.stock <= 0 ? (
                        <><span className="material-symbols-outlined text-[15px] text-[#ba1a1a]">block</span><span className="text-[#ba1a1a]"><strong className="font-bold">0 in stock</strong> (Out of Stock)</span></>
                    ) : (
                        <><span className="material-symbols-outlined text-[15px] text-emerald-700">warehouse</span><span><strong className="text-[#1A1414] font-semibold">{product.stock} units</strong> in stock</span></>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between pt-2.5 border-t border-[#F4EFEB] bg-[#FAF7F2]/60 px-3 py-1.5 rounded-lg">
                <div className="flex items-center gap-1.5 text-[10px] font-sans text-[#6B5E5E]">
                  <span className="material-symbols-outlined text-[14px] text-[#C5A059]">verified</span>
                  <span>{product.botanicLabel || product.origin || 'Certified Authentic'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={(e) => handleToggleStatus(product, e)}
                    className={`px-2 py-0.5 rounded-full font-sans text-[10px] font-bold uppercase tracking-wider transition-colors border cursor-pointer ${
                      product.status === 'inactive'
                        ? 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                    }`}
                    title="Click to toggle status (Active / Inactive)"
                  >
                    {product.status === 'inactive' ? 'Inactive' : 'Active'}
                  </button>
                  <button onClick={() => handleDelete(product.id, product.imageUrl)} className="w-8 h-8 rounded-lg flex items-center justify-center text-[#ba1a1a] hover:bg-[#ffdad6]/50 transition-colors" title="Delete Product">
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                  <button onClick={() => navigate(`/admin/products/edit/${product.id}`)} className="w-8 h-8 rounded-lg flex items-center justify-center text-[#58111A] hover:bg-[#F4EFEB] transition-colors" title="Edit Product">
                    <span className="material-symbols-outlined text-[18px]">edit</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-8 bg-white border border-[#e8e2d8] rounded-xl shadow-sm text-center mt-4">
          <div className="w-14 h-14 rounded-full bg-[#FAF7F2] border border-[#D4AF37]/30 flex items-center justify-center text-[#58111A] mb-3">
            <span className="material-symbols-outlined text-[28px] text-[#C5A059]">{searchTerm ? 'manage_search' : 'inventory_2'}</span>
          </div>
          <h3 className="font-serif text-lg text-[#58111A] font-semibold">{searchTerm ? 'No Confections Found' : 'Empty Royal Inventory'}</h3>
          <p className="font-sans text-xs text-[#6B5E5E] max-w-xs mt-1 leading-relaxed">
            {searchTerm ? 'We could not find any products matching your query or active criteria.' : 'Your back-office vault has no registered items. Add your first signature honey or confection.'}
          </p>
          <button onClick={() => searchTerm ? setSearchTerm('') : navigate('/admin/products/edit')} className="mt-4 px-5 py-2.5 bg-[#D4AF37] text-[#1A1414] font-serif text-xs uppercase font-bold tracking-wider rounded-lg shadow-sm active:scale-95 transition-transform">
            {searchTerm ? 'Reset All Filters' : '+ Register First Product'}
          </button>
        </div>
      )}
    </>
  );
};

export default Products;
