import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { useCollections, defaultCollectionsList } from '../../hooks/useCollections';
import toast from 'react-hot-toast';

const slugify = (text) => {
  return (text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
};

const defaultCollectionMeta = {
  'Available Now': { 
    arabicName: 'متوفر الآن للشحن الفوري', 
    icon: 'bolt', 
    subtitle: 'Curated In-Stock Timepieces Ready for Immediate Express Dispatch',
    isPermanent: true 
  },
  'Rolex CPO': { 
    arabicName: 'رولكس المستعملة المعتمدة', 
    icon: 'verified', 
    subtitle: 'Official Rolex Certified Pre-Owned Guarantee with 2-Year International Warranty' 
  },
  'Grand Complications': { 
    arabicName: 'التعقيدات الكبرى الفاخرة', 
    icon: 'timelapse', 
    subtitle: 'Perpetual Calendars, Minute Repeaters, Split-Seconds Chronographs & Celestial' 
  },
  'Tourbillons': { 
    arabicName: 'ساعات التوربيون الملكية', 
    icon: 'timelapse', 
    subtitle: 'Exposed Flying & Multi-Axis Escapements from Haute Horlogerie Ateliers' 
  },
  'Chronographs': { 
    arabicName: 'كرونوغراف رياضي فاخر', 
    icon: 'timer', 
    subtitle: 'Motorsport & Precision Timing Heritage' 
  },
  'Collector Vault': { 
    arabicName: 'خزينة المقتنين الخاصة', 
    icon: 'lock', 
    subtitle: 'Historical References, Numbered Editions & Discontinued Holy Grails' 
  },
  'Watch Accessories': { 
    arabicName: 'ملحقات وخزائن الساعات الفاخرة', 
    icon: 'diamond', 
    subtitle: 'Automated Multi-Watch Winders, Sovereign Leather Pouches & Straps' 
  }
};

const HOROLOGY_ICONS = [
  { value: 'bolt', label: '⚡ Available Now / Immediate Dispatch' },
  { value: 'watch', label: '⌚ Mechanical Watch Collection' },
  { value: 'timelapse', label: '⚙️ Tourbillon & Complications' },
  { value: 'timer', label: '⏱️ Chronograph & Racing' },
  { value: 'verified', label: '🛡️ Certified Pre-Owned (CPO)' },
  { value: 'lock', label: '🔒 Collector Vault & Rare Pieces' },
  { value: 'stars', label: '⭐ Limited & Special Editions' },
  { value: 'diamond', label: '💎 High Jewelry & Gemset Timepieces' }
];

const CollectionsAdmin = () => {
  const { products, loading: productsLoading, fetchProducts } = useProducts();
  const { 
    collections: firestoreCollections, 
    loading: colsLoading, 
    addCollection, 
    updateCollection, 
    deleteCollection,
    assignProductsToCollection
  } = useCollections();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [editingId, setEditingId] = useState(null);
  const [colName, setColName] = useState('');
  const [colArabicName, setColArabicName] = useState('');
  const [colIcon, setColIcon] = useState('watch');
  const [colSubtitle, setColSubtitle] = useState('');
  const [colImage, setColImage] = useState('');
  const [colSlug, setColSlug] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [colToDelete, setColToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Manage / Assign Products Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [activeCollection, setActiveCollection] = useState(null);
  const [selectedProductIds, setSelectedProductIds] = useState(new Set());
  const [productSearchTerm, setProductSearchTerm] = useState('');
  const [productBrandFilter, setProductBrandFilter] = useState('All');
  const [productStatusFilter, setProductStatusFilter] = useState('all');
  const [isAssigning, setIsAssigning] = useState(false);

  const collections = useMemo(() => {
    const stats = {};
    const safeFirestoreCols = Array.isArray(firestoreCollections) ? firestoreCollections : [];
    const safeProducts = Array.isArray(products) ? products : [];

    safeProducts.forEach(p => {
      const assigned = new Set();
      if (p.collection) assigned.add(p.collection);
      if (Array.isArray(p.collections)) {
        p.collections.forEach(c => c && assigned.add(c));
      }
      if (assigned.size === 0) {
        if (p.category) assigned.add(p.category);
        else assigned.add('General');
      }

      assigned.forEach(c => {
        if (!stats[c]) stats[c] = { count: 0, stock: 0, totalValue: 0, productIds: [] };
        stats[c].count += 1;
        stats[c].stock += (p.stock || 0);
        stats[c].totalValue += ((p.price || 0) * (p.stock || 1));
        stats[c].productIds.push(p.id);
      });
    });

    const deleted = new Set(
      safeFirestoreCols.filter(c => c.isDeleted).map(c => slugify(c.slug || c.name))
    );

    const fromDb = safeFirestoreCols
      .filter(c => !c.isDeleted)
      .map(c => {
        const meta = defaultCollectionMeta[c.name] || {};
        const isPerm = c.name === 'Available Now' || c.slug === 'available-now' || Boolean(c.isPermanent);
        
        const hasExplicitProductIds = Array.isArray(c.productIds);
        const explicitProductIds = hasExplicitProductIds ? c.productIds : null;
        const detectedProductIds = stats[c.name]?.productIds || [];
        
        // Authoritative resolution: When Firestore collection doc defines productIds, that list is authoritative.
        // Never union with detectedProductIds because doing so re-adds products the admin intentionally removed.
        const allProductIds = hasExplicitProductIds 
          ? explicitProductIds 
          : detectedProductIds;

        let count = allProductIds.length;
        let stock = 0;
        let totalValue = 0;

        if (count > 0) {
          const idSet = new Set(allProductIds);
          const matched = safeProducts.filter(p => idSet.has(p.id));
          stock = matched.reduce((acc, p) => acc + (p.stock || 1), 0);
          totalValue = matched.reduce((acc, p) => acc + ((p.price || 0) * (p.stock || 1)), 0);
        } else if (!hasExplicitProductIds) {
          count = stats[c.name]?.count || 0;
          stock = stats[c.name]?.stock || 0;
          totalValue = stats[c.name]?.totalValue || 0;
        }

        // Only fallback to in-stock for permanent collections if never explicitly configured
        if (isPerm && !hasExplicitProductIds && count === 0) {
          const inStock = safeProducts.filter(p => !p.stockStatus || p.stockStatus === 'instock');
          count = inStock.length;
          stock = inStock.reduce((acc, p) => acc + (p.stock || 1), 0);
          totalValue = inStock.reduce((acc, p) => acc + ((p.price || 0) * (p.stock || 1)), 0);
        }

        return {
          id: c.id,
          name: c.name,
          arabicName: c.arabicName || meta.arabicName || '',
          icon: c.icon || meta.icon || (isPerm ? 'bolt' : 'watch'),
          subtitle: c.subtitle || meta.subtitle || '',
          image: c.image || '',
          slug: slugify(c.slug || c.name),
          isPermanent: isPerm,
          hasExplicitAssignments: hasExplicitProductIds,
          productIds: allProductIds,
          count,
          stock,
          totalValue
        };
      });

    const existingSlugs = new Set(fromDb.map(c => c.slug));
    const defaults = Object.keys(defaultCollectionMeta);
    
    defaults.forEach(name => {
      const s = slugify(name);
      if (!existingSlugs.has(s) && !deleted.has(s)) {
        const meta = defaultCollectionMeta[name] || {};
        const isPerm = Boolean(meta.isPermanent);
        const detectedProductIds = stats[name]?.productIds || [];
        let count = detectedProductIds.length;
        let stock = stats[name]?.stock || 0;
        let totalValue = stats[name]?.totalValue || 0;

        if (isPerm && count === 0) {
          const inStock = safeProducts.filter(p => !p.stockStatus || p.stockStatus === 'instock');
          count = inStock.length;
          stock = inStock.reduce((acc, p) => acc + (p.stock || 1), 0);
          totalValue = inStock.reduce((acc, p) => acc + ((p.price || 0) * (p.stock || 1)), 0);
        }

        fromDb.push({
          id: `default-${s}`,
          name,
          arabicName: meta.arabicName || '',
          icon: meta.icon || 'watch',
          subtitle: meta.subtitle || '',
          image: '',
          slug: s,
          isPermanent: isPerm,
          isVirtual: true,
          productIds: detectedProductIds,
          count,
          stock,
          totalValue
        });
      }
    });

    return fromDb;
  }, [firestoreCollections, products]);

  // Unique brands in vault for modal filter
  const availableBrands = useMemo(() => {
    const set = new Set();
    (products || []).forEach(p => {
      if (p.brand) set.add(p.brand.toUpperCase());
    });
    return ['All', ...Array.from(set).sort()];
  }, [products]);

  // Open modal to assign/add products to a collection
  const handleOpenAssignProducts = (col) => {
    setActiveCollection(col);
    setProductSearchTerm('');
    setProductBrandFilter('All');
    setProductStatusFilter('all');
    
    const initialIds = new Set();
    const safeProducts = Array.isArray(products) ? products : [];
    
    // Authoritative explicit assignment resolution:
    // If the collection has explicit assignments, that set is authoritative.
    if (col.hasExplicitAssignments || (Array.isArray(col.productIds) && !col.isVirtual)) {
      (col.productIds || []).forEach(id => initialIds.add(id));
    } else {
      // Unconfigured / virtual collection fallback
      safeProducts.forEach(p => {
        const isColField = p.collection && p.collection.toLowerCase() === col.name.toLowerCase();
        const isColsArray = Array.isArray(p.collections) && p.collections.some(c => c && c.toLowerCase() === col.name.toLowerCase());
        const isCatField = p.category && p.category.toLowerCase() === col.name.toLowerCase();
        const isAvailablePerm = col.isPermanent && (!p.stockStatus || p.stockStatus === 'instock');

        if (isColField || isColsArray || isCatField || isAvailablePerm) {
          initialIds.add(p.id);
        }
      });
    }

    setSelectedProductIds(initialIds);
    setIsProductModalOpen(true);
  };

  const handleToggleProduct = (productId) => {
    setSelectedProductIds(prev => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });
  };

  const handleSaveProductAssignments = async () => {
    if (!activeCollection) return;
    setIsAssigning(true);
    try {
      await assignProductsToCollection(
        activeCollection.id,
        activeCollection.name,
        Array.from(selectedProductIds),
        products
      );
      if (fetchProducts) {
        await fetchProducts();
      }
      toast.success(`Updated '${activeCollection.name}': ${selectedProductIds.size} watches assigned.`);
      setIsProductModalOpen(false);
      setActiveCollection(null);
    } catch (err) {
      toast.error(`Error assigning watches: ${err.message}`);
    } finally {
      setIsAssigning(false);
    }
  };

  const modalFilteredProducts = useMemo(() => {
    const safeProducts = Array.isArray(products) ? products : [];
    return safeProducts.filter(p => {
      const q = productSearchTerm.trim().toLowerCase();
      const matchesSearch = !q ||
        p.name?.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.referenceNumber?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.model?.toLowerCase().includes(q);

      const matchesBrand = productBrandFilter === 'All' ||
        (p.brand && p.brand.toUpperCase() === productBrandFilter.toUpperCase()) ||
        (p.name && p.name.toUpperCase().includes(productBrandFilter.toUpperCase()));

      const isSelected = selectedProductIds.has(p.id);
      const matchesStatus = productStatusFilter === 'all' ||
        (productStatusFilter === 'in-col' && isSelected) ||
        (productStatusFilter === 'not-in-col' && !isSelected);

      return matchesSearch && matchesBrand && matchesStatus;
    });
  }, [products, productSearchTerm, productBrandFilter, productStatusFilter, selectedProductIds]);

  const handleOpenCreate = () => {
    setModalMode('create');
    setEditingId(null);
    setColName('');
    setColArabicName('');
    setColIcon('watch');
    setColSubtitle('');
    setColImage('');
    setColSlug('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (col) => {
    setModalMode('edit');
    setEditingId(col.id);
    setColName(col.name);
    setColArabicName(col.arabicName || '');
    setColIcon(col.icon || 'watch');
    setColSubtitle(col.subtitle || '');
    setColImage(col.image || '');
    setColSlug(col.slug || slugify(col.name));
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!colName.trim()) {
      toast.error('Collection name is required.');
      return;
    }
    setIsSaving(true);
    try {
      const payload = {
        name: colName.trim(),
        arabicName: colArabicName.trim(),
        icon: colIcon,
        subtitle: colSubtitle.trim(),
        image: colImage.trim(),
        slug: slugify(colSlug || colName),
        updatedAt: new Date().toISOString()
      };

      if (modalMode === 'create') {
        payload.createdAt = new Date().toISOString();
        await addCollection(payload);
        toast.success(`Collection '${payload.name}' created successfully!`);
      } else {
        await updateCollection(editingId, payload);
        toast.success(`Collection '${payload.name}' updated!`);
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Failed to save collection');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!colToDelete) return;
    setIsDeleting(true);
    try {
      await deleteCollection(colToDelete.id, colToDelete.name);
      toast.success(`Collection '${colToDelete.name}' removed.`);
      setIsDeleteModalOpen(false);
      setColToDelete(null);
    } catch (err) {
      toast.error(err.message || 'Failed to delete collection');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-[#E5E5E2] shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-blanka font-semibold uppercase tracking-wider text-[#8B5A2B]">
            <span className="material-symbols-outlined text-[16px]">auto_awesome_motion</span>
            <span>Product Grouping Architecture</span>
          </div>
          <h1 className="font-caslon text-2xl sm:text-3xl font-semibold text-[#111827] mt-1">
            Curated Collections
          </h1>
          <p className="text-xs text-[#64748B] mt-1 max-w-xl">
            Organize timepieces into client-facing themed groups (e.g. Available Now, Rolex CPO, Grand Complications, Collector Vault).
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 bg-[#8B5A2B] hover:bg-[#6F441F] text-white text-xs font-semibold uppercase tracking-wider rounded-lg transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer font-blanka shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Create Collection</span>
        </button>
      </div>

      {/* Collections Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {collections.map((col) => (
          <div 
            key={col.id} 
            className="bg-white rounded-xl border border-[#E5E5E2] hover:border-[#8B5A2B]/40 transition-all p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#DFDDD1] border border-[#D5D1C3] flex items-center justify-center text-[#8B5A2B]">
                  <span className="material-symbols-outlined text-[20px]">{col.icon}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {col.isPermanent && (
                    <span className="px-2 py-0.5 rounded-full bg-[#DFDDD1] text-[#8B5A2B] border border-[#D5D1C3] text-[9px] font-bold uppercase tracking-wider font-blanka">
                      Permanent
                    </span>
                  )}
                  <button
                    onClick={() => handleOpenAssignProducts(col)}
                    className="px-2.5 py-0.5 rounded-full bg-[#DFDDD1] hover:bg-[#D5D1C3] text-[#8B5A2B] border border-[#D5D1C3] text-[10px] font-semibold font-mono flex items-center gap-1 transition-all cursor-pointer shadow-2xs active:scale-95"
                    title="Click to manage or assign watches to this collection"
                  >
                    <span className="material-symbols-outlined text-[13px]">watch</span>
                    <span>{col.count} {col.count === 1 ? 'Watch' : 'Watches'}</span>
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <h3 className="font-caslon text-lg font-semibold text-[#111827] flex items-center gap-2">
                  <span>{col.name}</span>
                </h3>
                {col.arabicName && (
                  <p className="font-caslon text-xs text-[#8B5A2B] mt-0.5" dir="rtl">
                    {col.arabicName}
                  </p>
                )}
                <p className="text-xs text-[#64748B] mt-2 line-clamp-2 leading-relaxed">
                  {col.subtitle || 'No collection summary provided.'}
                </p>
              </div>

              {/* Member Timepieces Thumbnail Preview */}
              <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between">
                <span className="text-[10px] font-blanka uppercase text-[#64748B] font-semibold tracking-wider">
                  Assigned Pieces:
                </span>
                <div className="flex items-center -space-x-1.5 overflow-hidden">
                  {(col.productIds || []).slice(0, 4).map(pId => {
                    const p = (products || []).find(item => item.id === pId);
                    return p?.imageUrl ? (
                      <img key={pId} src={p.imageUrl} alt={p.name} title={p.name} className="w-6 h-6 rounded-full object-contain bg-white border border-[#D5D1C3] p-0.5 shadow-2xs" />
                    ) : null;
                  })}
                  {(col.count > 4) && (
                    <span className="w-6 h-6 rounded-full bg-[#DFDDD1] text-[#8B5A2B] text-[9px] font-mono font-bold flex items-center justify-center border border-[#D5D1C3]">
                      +{col.count - 4}
                    </span>
                  )}
                  {col.count === 0 && (
                    <span className="text-[10px] text-gray-400 font-sans italic">0 pieces</span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#F1F5F9] flex items-center justify-between flex-wrap gap-2">
              <span className="text-[11px] font-mono text-[#475569]">
                Slug: <strong className="text-[#111827]">/{col.slug}</strong>
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenAssignProducts(col)}
                  className="px-2.5 py-1 text-xs font-semibold bg-[#DFDDD1] hover:bg-[#D5D1C3] text-[#111111] border border-[#D5D1C3] rounded flex items-center gap-1 transition-all shadow-2xs cursor-pointer font-blanka active:scale-95"
                  title="Add or remove timepieces in this collection"
                >
                  <span className="material-symbols-outlined text-[15px] text-[#8B5A2B]">playlist_add</span>
                  <span>+ Add Products</span>
                </button>
                <button
                  onClick={() => handleOpenEdit(col)}
                  className="px-2.5 py-1 text-xs font-semibold text-[#111111] hover:bg-[#F8F8F7] rounded border border-[#E5E5E2] transition-colors cursor-pointer"
                >
                  Edit
                </button>
                {!col.isPermanent && (
                  <button
                    onClick={() => { setColToDelete(col); setIsDeleteModalOpen(true); }}
                    className="px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded border border-rose-200 transition-colors cursor-pointer"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#E5E5E2] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E5E2] pb-3">
              <h2 className="font-caslon text-xl font-bold text-[#111827]">
                {modalMode === 'create' ? 'Create New Watch Collection' : `Edit Collection: ${colName}`}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-[#94A3B8] hover:text-black">✕</button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="font-blanka uppercase text-[10px] font-bold text-[#475569] block mb-1">
                  Collection Title (English) *
                </label>
                <input
                  type="text"
                  required
                  value={colName}
                  onChange={(e) => {
                    setColName(e.target.value);
                    if (modalMode === 'create') setColSlug(slugify(e.target.value));
                  }}
                  placeholder="e.g. Holy Trinity Grails"
                  className="w-full bg-[#F8F8F7] border border-[#E5E5E2] rounded-lg px-3 py-2 text-xs text-[#111827] focus:outline-none focus:border-[#111827]"
                />
              </div>

              <div>
                <label className="font-blanka uppercase text-[10px] font-bold text-[#475569] block mb-1">
                  Arabic Title (عربي)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={colArabicName}
                  onChange={(e) => setColArabicName(e.target.value)}
                  placeholder="مثال: مجموعة القمة الكلاسيكية"
                  className="w-full bg-[#F8F8F7] border border-[#E5E5E2] rounded-lg px-3 py-2 text-xs text-[#111827] focus:outline-none focus:border-[#111827]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-blanka uppercase text-[10px] font-bold text-[#475569] block mb-1">
                    Display Icon
                  </label>
                  <select
                    value={colIcon}
                    onChange={(e) => setColIcon(e.target.value)}
                    className="w-full bg-[#F8F8F7] border border-[#E5E5E2] rounded-lg px-3 py-2 text-xs text-[#111827] focus:outline-none focus:border-[#111827]"
                  >
                    {HOROLOGY_ICONS.map(i => (
                      <option key={i.value} value={i.value}>{i.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-blanka uppercase text-[10px] font-bold text-[#475569] block mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={colSlug}
                    onChange={(e) => setColSlug(slugify(e.target.value))}
                    placeholder="holy-trinity"
                    className="w-full bg-[#F8F8F7] border border-[#E5E5E2] rounded-lg px-3 py-2 text-xs font-mono text-[#111827] focus:outline-none focus:border-[#111827]"
                  />
                </div>
              </div>

              <div>
                <label className="font-blanka uppercase text-[10px] font-bold text-[#475569] block mb-1">
                  Curator Subtitle & Context
                </label>
                <textarea
                  rows="2"
                  value={colSubtitle}
                  onChange={(e) => setColSubtitle(e.target.value)}
                  placeholder="Exclusive curation of Geneva Seal and master watchmaker certified pieces."
                  className="w-full bg-[#F8F8F7] border border-[#E5E5E2] rounded-lg px-3 py-2 text-xs text-[#111827] focus:outline-none focus:border-[#111827] resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E5E2]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-[#E5E5E2] text-xs font-semibold rounded-lg hover:bg-[#F8F8F7] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#8B5A2B] hover:bg-[#6F441F] text-white text-xs font-semibold uppercase tracking-wider rounded-lg transition-all shadow-xs disabled:opacity-50 cursor-pointer font-blanka"
                >
                  {isSaving ? 'Saving...' : 'Save Collection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && colToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-rose-200 space-y-4">
            <h3 className="font-caslon text-lg font-bold text-[#111827]">
              Delete Collection '{colToDelete.name}'?
            </h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              This will remove the collection grouping from the storefront. Individual watches in this collection will remain safe in inventory.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 py-2 border border-[#E5E5E2] text-xs font-semibold rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* PRODUCT ASSIGNMENT MODAL (Add Products to Collection)          */}
      {/* ============================================================== */}
      {isProductModalOpen && activeCollection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-[#E5E5E2] overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-[#EAEAEA] bg-[#FDFDFD] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-[#DFDDD1] border border-[#D5D1C3] flex items-center justify-center text-[#8B5A2B] shrink-0">
                  <span className="material-symbols-outlined text-[22px]">{activeCollection.icon}</span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-caslon text-xl sm:text-2xl font-bold text-[#111111] truncate">
                      Assign Watches: {activeCollection.name}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#DFDDD1] text-[#8B5A2B] border border-[#D5D1C3] text-[10px] font-mono font-bold">
                      {selectedProductIds.size} Selected
                    </span>
                  </div>
                  <p className="text-xs text-[#666666] font-blanka mt-0.5 truncate">
                    Select timepieces to showcase in this curated luxury collection on the live storefront.
                  </p>
                </div>
              </div>
              <button 
                onClick={() => { setIsProductModalOpen(false); setActiveCollection(null); }}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#94A3B8] hover:text-[#111111] hover:bg-[#F5F5F5] transition-colors cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {/* Filter & Search Bar */}
            <div className="p-4 bg-[#F8F8F7] border-b border-[#EAEAEA] flex flex-col gap-3 shrink-0">
              <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
                {/* Search Input */}
                <div className="relative flex-1">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">search</span>
                  <input
                    type="text"
                    value={productSearchTerm}
                    onChange={(e) => setProductSearchTerm(e.target.value)}
                    placeholder="Filter by timepiece name, model, brand, reference number (e.g. 5711, Daytona)..."
                    className="w-full pl-9 pr-8 py-2 rounded-lg bg-white border border-[#D4D4D4] text-xs text-[#111111] focus:outline-none focus:border-[#8B5A2B] transition-colors shadow-2xs"
                  />
                  {productSearchTerm && (
                    <button onClick={() => setProductSearchTerm('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black">
                      ✕
                    </button>
                  )}
                </div>

                {/* Batch Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProductIds(prev => {
                        const next = new Set(prev);
                        modalFilteredProducts.forEach(p => next.add(p.id));
                        return next;
                      });
                    }}
                    className="px-3 py-2 bg-white hover:bg-[#F4F2EB] text-[#111111] border border-[#D5D1C3] rounded-lg text-xs font-blanka font-semibold uppercase tracking-wider transition-colors cursor-pointer shadow-2xs"
                  >
                    + Select Filtered ({modalFilteredProducts.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProductIds(prev => {
                        const next = new Set(prev);
                        modalFilteredProducts.forEach(p => next.delete(p.id));
                        return next;
                      });
                    }}
                    className="px-3 py-2 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-blanka font-semibold uppercase tracking-wider transition-colors cursor-pointer shadow-2xs"
                  >
                    - Deselect Filtered
                  </button>
                </div>
              </div>

              {/* Brand & Status Filter Pills */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {/* Status Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-blanka">
                  <button
                    type="button"
                    onClick={() => setProductStatusFilter('all')}
                    className={`px-3 py-1 rounded-full uppercase tracking-wider transition-all cursor-pointer ${
                      productStatusFilter === 'all'
                        ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] font-bold shadow-xs'
                        : 'bg-white text-[#666666] border border-[#E5E5E2] hover:bg-[#F4F2EB]'
                    }`}
                  >
                    All Watches ({products.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setProductStatusFilter('in-col')}
                    className={`px-3 py-1 rounded-full uppercase tracking-wider transition-all cursor-pointer ${
                      productStatusFilter === 'in-col'
                        ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] font-bold shadow-xs'
                        : 'bg-white text-[#666666] border border-[#E5E5E2] hover:bg-[#F4F2EB]'
                    }`}
                  >
                    In Collection ({selectedProductIds.size})
                  </button>
                  <button
                    type="button"
                    onClick={() => setProductStatusFilter('not-in-col')}
                    className={`px-3 py-1 rounded-full uppercase tracking-wider transition-all cursor-pointer ${
                      productStatusFilter === 'not-in-col'
                        ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] font-bold shadow-xs'
                        : 'bg-white text-[#666666] border border-[#E5E5E2] hover:bg-[#F4F2EB]'
                    }`}
                  >
                    Not In Collection ({Math.max(0, products.length - selectedProductIds.size)})
                  </button>
                </div>

                {/* Brand Filter Dropdown */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-blanka uppercase text-[#666666] font-bold">Brand:</span>
                  <select
                    value={productBrandFilter}
                    onChange={(e) => setProductBrandFilter(e.target.value)}
                    className="px-2.5 py-1 bg-white border border-[#D5D1C3] rounded text-xs text-[#111111] focus:outline-none focus:border-[#8B5A2B] cursor-pointer"
                  >
                    {availableBrands.map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Timepiece Selection List */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 divide-y divide-[#F0F0F0] space-y-2.5">
              {modalFilteredProducts.length === 0 ? (
                <div className="text-center py-14 space-y-2">
                  <span className="material-symbols-outlined text-4xl text-gray-300">manage_search</span>
                  <p className="font-caslon text-lg text-[#111111]">No timepieces match your criteria.</p>
                  <p className="text-xs text-gray-400 font-blanka">Try clearing search filters or selecting 'All Watches'.</p>
                </div>
              ) : (
                modalFilteredProducts.map(p => {
                  const isSelected = selectedProductIds.has(p.id);
                  return (
                    <div
                      key={p.id}
                      onClick={() => handleToggleProduct(p.id)}
                      className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer group ${
                        isSelected
                          ? 'bg-[#DFDDD1]/25 border-[#8B5A2B] shadow-2xs'
                          : 'bg-white border-[#EAEAEA] hover:border-[#8B5A2B]/40 hover:bg-[#FDFDFD]'
                      }`}
                    >
                      {/* Left: Checkbox + Watch Photo + Metadata */}
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <div className="shrink-0 flex items-center">
                          <span className={`material-symbols-outlined text-[22px] transition-colors ${isSelected ? 'text-[#8B5A2B]' : 'text-gray-300 group-hover:text-gray-400'}`}>
                            {isSelected ? 'check_box' : 'check_box_outline_blank'}
                          </span>
                        </div>

                        <div className="w-14 h-14 rounded-lg bg-[#F8F8F7] border border-[#E5E5E2] p-1 shrink-0 flex items-center justify-center overflow-hidden">
                          {p.imageUrl ? (
                            <img src={p.imageUrl} alt={p.name} className="w-full h-full object-contain" />
                          ) : (
                            <span className="material-symbols-outlined text-gray-400 text-xl">watch</span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-blanka font-bold text-[#8B5A2B] uppercase tracking-wider">
                              {p.brand || 'Horology'}
                            </span>
                            {p.referenceNumber && (
                              <span className="text-[10px] font-mono text-[#666666] bg-gray-100 px-1.5 py-0.2 rounded">
                                Ref. {p.referenceNumber}
                              </span>
                            )}
                            {p.stockStatus === 'outofstock' && (
                              <span className="text-[9px] font-blanka text-rose-700 bg-rose-50 px-1.5 py-0.2 rounded border border-rose-200 uppercase font-bold">
                                Out of Stock
                              </span>
                            )}
                          </div>
                          
                          <h4 className="font-caslon text-base text-[#111111] font-semibold truncate leading-tight mt-0.5">
                            {p.name}
                          </h4>

                          <div className="flex items-center gap-3 text-xs text-[#666666] mt-1 flex-wrap">
                            <span className="font-mono font-semibold text-[#111111]">
                              USD ${Number(p.price || 0).toLocaleString()}
                            </span>
                            {p.caseSize && <span>• {p.caseSize}</span>}
                            {p.caseMaterial && <span className="hidden sm:inline">• {p.caseMaterial}</span>}
                          </div>
                        </div>
                      </div>

                      {/* Right: Current Collection status & Action Pill */}
                      <div className="shrink-0 flex items-center gap-2">
                        {isSelected ? (
                          <span className="px-3 py-1.5 rounded-full bg-[#DFDDD1] text-[#8B5A2B] border border-[#D5D1C3] text-[10px] font-blanka font-bold uppercase tracking-wider flex items-center gap-1 shadow-2xs">
                            <span className="material-symbols-outlined text-[13px]">check</span>
                            <span>In Collection</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); handleToggleProduct(p.id); }}
                            className="px-3 py-1.5 rounded-full bg-white hover:bg-[#F4F2EB] text-[#111111] border border-[#D5D1C3] text-[10px] font-blanka font-semibold uppercase tracking-wider flex items-center gap-1 transition-colors shadow-2xs cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[13px] text-[#8B5A2B]">add</span>
                            <span>Add to Collection</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Sticky Footer */}
            <div className="p-4 sm:p-5 border-t border-[#EAEAEA] bg-[#FDFDFD] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 text-xs font-blanka text-[#555555]">
                <span className="font-bold text-[#111111]">{selectedProductIds.size}</span>
                <span>timepieces selected for</span>
                <strong className="text-[#8B5A2B]">"{activeCollection.name}"</strong>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => { setIsProductModalOpen(false); setActiveCollection(null); }}
                  className="px-4 py-2 border border-[#E5E5E2] text-xs font-semibold rounded-lg hover:bg-[#F8F8F7] cursor-pointer transition-colors font-blanka uppercase"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isAssigning}
                  onClick={handleSaveProductAssignments}
                  className="px-5 py-2 bg-[#8B5A2B] hover:bg-[#6F441F] text-white text-xs font-semibold uppercase tracking-wider rounded-lg transition-all shadow-xs disabled:opacity-50 cursor-pointer font-blanka flex items-center gap-1.5"
                >
                  {isAssigning ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      <span>Updating Vault...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[16px]">save</span>
                      <span>Save &amp; Update Collection ({selectedProductIds.size})</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CollectionsAdmin;
