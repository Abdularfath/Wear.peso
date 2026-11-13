import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { useCategories } from '../../hooks/useCategories';
import toast from 'react-hot-toast';

const slugify = (text) => {
  return (text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
};

const defaultCategoryMeta = {
  'Available Now': { 
    arabicName: 'متوفر الآن', 
    icon: 'bolt', 
    subtitle: 'Curated In-Stock Timepieces Ready for Immediate Dispatch',
    isPermanent: true 
  },
  'Rolex CPO': { arabicName: 'رولكس المستعملة المعتمدة', icon: 'verified', subtitle: 'Official Rolex Certified Pre-Owned Guarantee' },
  'Grand Complications': { arabicName: 'التعقيدات الكبرى الفاخرة', icon: 'timelapse', subtitle: 'Perpetual Calendars, Minute Repeaters & Celestial' },
  'Tourbillons': { arabicName: 'ساعات التوربيون الملكية', icon: 'timelapse', subtitle: 'Flying & Multi-Axis Escapements' },
  'Chronographs': { arabicName: 'كرونوغراف رياضي فاخر', icon: 'timer', subtitle: 'Precision Timing & Motorsport Heritage' },
  'Automatic': { arabicName: 'ساعات ميكانيكية أوتوماتيكية', icon: 'watch', subtitle: 'Self-Winding Mechanical Precision' },
  'Limited Edition': { arabicName: 'إصدارات مرقمة محدودة', icon: 'stars', subtitle: 'Vault & Historical Collector Pieces' },
  'Watch Accessories': { arabicName: 'ملحقات وصناديق الساعات', icon: 'diamond', subtitle: 'Automated Winders, Storage Cases & Straps' }
};

const HOROLOGY_ICONS = [
  { value: 'bolt', label: '⚡ Available Now / Immediate Dispatch (bolt)' },
  { value: 'watch', label: '⌚ Mechanical Watch (watch)' },
  { value: 'timelapse', label: '⚙️ Tourbillon / Movement (timelapse)' },
  { value: 'timer', label: '⏱️ Chronograph (timer)' },
  { value: 'verified', label: '🛡️ Certified Pre-Owned (verified)' },
  { value: 'stars', label: '⭐ Limited / Signature (stars)' },
  { value: 'diamond', label: '💎 High Jewelry & Gemset (diamond)' },
  { value: 'category', label: '📦 Curated Collection (category)' }
];

const isPermanentCollection = (cat) => {
  if (!cat) return false;
  const s = slugify(typeof cat === 'string' ? cat : (cat.slug || cat.name || ''));
  return s === 'available-now' || (cat.name || '').trim().toLowerCase() === 'available now' || Boolean(cat.isPermanent);
};

const Categories = () => {
  const { products, loading: productsLoading } = useProducts();
  const { 
    categories: firestoreCategories, 
    loading: catsLoading, 
    addCategory, 
    updateCategory, 
    deleteCategory 
  } = useCategories();
  const [searchParams] = useSearchParams();

  // Create / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit'
  const [editingCatId, setEditingCatId] = useState(null);
  const [editingOldName, setEditingOldName] = useState('');
  const [editingOldSlug, setEditingOldSlug] = useState('');

  const [catName, setCatName] = useState('');
  const [catArabicName, setCatArabicName] = useState('');
  const [catIcon, setCatIcon] = useState('watch');
  const [catSubtitle, setCatSubtitle] = useState('');
  const [catImage, setCatImage] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Delete Confirmation Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [catToDelete, setCatToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const categories = useMemo(() => {
    // Extract unique categories and their product counts
    const productStats = {};
    products.forEach(p => {
      const cName = p.category || 'Uncategorized';
      if (!productStats[cName]) productStats[cName] = { count: 0, stock: 0 };
      productStats[cName].count += 1;
      productStats[cName].stock += (p.stock || 0);
    });

    const deletedSlugs = new Set(
      firestoreCategories.filter(c => c.isDeleted).map(c => slugify(c.slug || c.name))
    );
    
    const allCats = firestoreCategories
      .filter(c => !c.isDeleted)
      .map(c => {
        const meta = defaultCategoryMeta[c.name] || {};
        const isPerm = isPermanentCollection({ slug: c.slug, name: c.name, isPermanent: meta.isPermanent });
        
        // For Available Now, compute active stock count if not explicitly tagged
        let count = productStats[c.name]?.count || 0;
        let stock = productStats[c.name]?.stock || 0;
        if (isPerm && count === 0) {
          const inStock = products.filter(p => !p.stockStatus || p.stockStatus === 'instock');
          count = inStock.length;
          stock = inStock.reduce((acc, p) => acc + (p.stock || 1), 0);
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
          count,
          stock,
        };
      });
    
    const existingCatSlugs = new Set(allCats.map(c => c.slug));
    
    // Default system categories to show if not deleted
    const defaultCats = Object.keys(defaultCategoryMeta);
    defaultCats.forEach(cName => {
      const cleanS = slugify(cName);
      if (!existingCatSlugs.has(cleanS) && !deletedSlugs.has(cleanS)) {
        const meta = defaultCategoryMeta[cName] || {};
        const isPerm = isPermanentCollection({ slug: cleanS, name: cName, isPermanent: meta.isPermanent });
        
        let count = productStats[cName]?.count || 0;
        let stock = productStats[cName]?.stock || 0;
        if (isPerm && count === 0) {
          const inStock = products.filter(p => !p.stockStatus || p.stockStatus === 'instock');
          count = inStock.length;
          stock = inStock.reduce((acc, p) => acc + (p.stock || 1), 0);
        }

        allCats.push({
          id: `default-${cleanS}`,
          name: cName,
          arabicName: meta.arabicName || '',
          icon: meta.icon || (isPerm ? 'bolt' : 'watch'),
          subtitle: meta.subtitle || '',
          image: '',
          slug: cleanS,
          isPermanent: isPerm,
          count,
          stock
        });
        existingCatSlugs.add(cleanS);
      }
    });

    // Also include any categories present on products that aren't listed
    Object.entries(productStats).forEach(([name, data]) => {
      const cleanS = slugify(name);
      if (!existingCatSlugs.has(cleanS) && !deletedSlugs.has(cleanS) && name !== 'Uncategorized') {
        const meta = defaultCategoryMeta[name] || {};
        const isPerm = isPermanentCollection({ slug: cleanS, name, isPermanent: meta.isPermanent });
        allCats.push({
          id: `product-${cleanS}`,
          name,
          arabicName: meta.arabicName || '',
          icon: meta.icon || 'watch',
          subtitle: meta.subtitle || '',
          image: '',
          slug: cleanS,
          isPermanent: isPerm,
          ...data
        });
        existingCatSlugs.add(cleanS);
      }
    });

    return allCats.sort((a, b) => {
      if (a.isPermanent && !b.isPermanent) return -1;
      if (!a.isPermanent && b.isPermanent) return 1;
      return b.count - a.count;
    });
  }, [products, firestoreCategories]);

  const cleanCurrentSlug = slugify(catSlug);
  const isSlugDuplicate = Boolean(
    cleanCurrentSlug && categories.some(c => {
      if (modalMode === 'edit' && (c.id === editingCatId || c.slug === editingOldSlug || c.name === editingOldName)) {
        return false;
      }
      return c.slug === cleanCurrentSlug;
    })
  );

  const handleOpenCreateModal = () => {
    setModalMode('create');
    setEditingCatId(null);
    setEditingOldName('');
    setEditingOldSlug('');
    setCatName('');
    setCatArabicName('');
    setCatIcon('watch');
    setCatSubtitle('');
    setCatImage('');
    setCatSlug('');
    setIsSlugManuallyEdited(false);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (cat) => {
    setModalMode('edit');
    setEditingCatId(cat.id);
    setEditingOldName(cat.name);
    setEditingOldSlug(cat.slug);
    setCatName(cat.name);
    setCatArabicName(cat.arabicName || '');
    setCatIcon(cat.icon || 'watch');
    setCatSubtitle(cat.subtitle || '');
    setCatImage(cat.image || '');
    setCatSlug(cat.slug);
    setIsSlugManuallyEdited(true);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (isSaving) return;
    setIsModalOpen(false);
  };

  const handleOpenDeleteModal = (cat) => {
    if (isPermanentCollection(cat)) {
      toast.error(`The "${cat.name}" collection is permanent and protected. It cannot be deleted.`);
      return;
    }
    setCatToDelete(cat);
    setIsDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    if (isDeleting) return;
    setIsDeleteModalOpen(false);
    setCatToDelete(null);
  };

  const handleSubmitCategory = async (e) => {
    e.preventDefault();
    const cleanName = catName.trim();
    const cleanSlug = slugify(catSlug || catName);

    if (!cleanName) {
      toast.error("Collection title is required");
      return;
    }

    if (!cleanSlug) {
      toast.error("Valid collection slug is required");
      return;
    }

    if (isSlugDuplicate) {
      toast.error(`Collection slug "${cleanSlug}" is already in use.`);
      return;
    }

    setIsSaving(true);
    try {
      if (modalMode === 'create') {
        await addCategory({
          name: cleanName,
          arabicName: catArabicName.trim() || cleanName,
          icon: catIcon || 'watch',
          subtitle: catSubtitle.trim() || '',
          slug: cleanSlug,
          image: catImage.trim() || ''
        });
        toast.success(`Collection "${cleanName}" created successfully`);
      } else {
        await updateCategory(editingCatId, {
          name: cleanName,
          oldName: editingOldName,
          oldSlug: editingOldSlug,
          arabicName: catArabicName.trim() || cleanName,
          icon: catIcon || 'watch',
          subtitle: catSubtitle.trim() || '',
          slug: cleanSlug,
          image: catImage.trim() || ''
        });
        toast.success(`Collection "${cleanName}" updated successfully`);
      }
      handleCloseModal();
    } catch (err) {
      toast.error(err?.message || "Failed to save collection");
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!catToDelete) return;
    if (isPermanentCollection(catToDelete)) {
      toast.error(`The "${catToDelete.name}" collection is permanent and protected. It cannot be deleted.`);
      handleCloseDeleteModal();
      return;
    }
    setIsDeleting(true);
    try {
      await deleteCategory(catToDelete.id, catToDelete.name);
      toast.success(`Collection "${catToDelete.name}" deleted successfully`);
      handleCloseDeleteModal();
    } catch (err) {
      toast.error(err?.message || "Failed to delete collection");
    } finally {
      setIsDeleting(false);
    }
  };

  const loading = productsLoading || catsLoading;

  return (
    <div className="w-full py-4 space-y-6 font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#EAEAEA]">
        <div className="flex items-center gap-3">
          <h1 className="font-caslon text-3xl sm:text-4xl text-[#111111] font-normal leading-none tracking-tight">
            Collections & Categories
          </h1>
          <span className="px-2.5 py-0.5 rounded-full bg-[#006039]/10 text-[#006039] border border-[#006039]/20 font-blanka text-[10px] uppercase tracking-widest font-semibold">
            1916 LUXURY CATALOG
          </span>
        </div>
        <button 
          onClick={handleOpenCreateModal}
          className="flex items-center gap-1.5 px-5 py-2.5 bg-[#006039] hover:bg-[#00482B] text-white rounded-[4px] font-blanka text-xs font-semibold uppercase tracking-wider transition-all active:scale-95 shadow-sm cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Create Collection
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-16">
          <div className="w-8 h-8 rounded-full border-2 border-[#006039] border-t-transparent animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
          {categories.map(cat => (
            <div 
              key={cat.slug} 
              className="bg-white border border-[#EAEAEA] hover:border-[#111111] rounded-[6px] p-5 shadow-xs hover:shadow-md flex flex-col justify-between transition-all group relative overflow-hidden"
            >
              {/* Card Top Row: Icon + Permanent Badge + Count */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-12 h-12 rounded-[6px] bg-[#F8F8F7] border border-[#EAEAEA] flex items-center justify-center text-[#006039] shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-[24px]">{cat.icon || 'watch'}</span>
                  </div>
                  {isPermanentCollection(cat) && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] bg-[#111111] text-white font-blanka text-[9px] uppercase tracking-wider font-semibold shadow-2xs">
                      <span className="material-symbols-outlined text-[12px] text-emerald-400">lock</span>
                      PERMANENT
                    </span>
                  )}
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-semibold text-[#777777] uppercase tracking-wider font-blanka">Timepieces</span>
                  <span className="font-caslon text-2xl font-normal text-[#111111] leading-none mt-0.5">{cat.count}</span>
                </div>
              </div>

              {/* Card Middle: Titles & Provenance */}
              <div className="mt-4 pt-3 border-t border-[#EAEAEA]">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-caslon text-lg sm:text-xl text-[#111111] font-normal truncate" title={cat.name}>
                    {cat.name}
                  </h3>
                  {cat.arabicName && (
                    <span className="text-xs font-sans text-[#777777] truncate shrink-0" dir="rtl">
                      {cat.arabicName}
                    </span>
                  )}
                </div>
                {cat.subtitle ? (
                  <p className="font-blanka text-[11px] text-[#555555] mt-1 leading-relaxed line-clamp-2">{cat.subtitle}</p>
                ) : (
                  <p className="font-blanka text-[11px] text-gray-400 mt-1 font-mono">slug: /{cat.slug}</p>
                )}
                <div className="font-blanka text-[11px] text-[#777777] mt-2">
                  Total Inventory: <strong className="text-[#111111] font-semibold">{cat.stock}</strong> units
                </div>
              </div>

              {/* Card Bottom: Action Buttons */}
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#EAEAEA]">
                <Link 
                  to={`/admin/products?category=${encodeURIComponent(cat.name)}`} 
                  className="font-blanka text-[11px] font-semibold text-[#006039] hover:text-[#00482B] uppercase tracking-wider transition-colors flex items-center gap-1"
                >
                  <span>View Products</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </Link>

                <div className="flex items-center gap-1.5">
                  {/* EDIT BUTTON */}
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(cat)}
                    className="w-8 h-8 rounded-[4px] bg-[#F8F8F7] hover:bg-[#EAEAEA] text-[#111111] flex items-center justify-center transition-colors active:scale-90 cursor-pointer"
                    title={`Edit ${cat.name}`}
                    aria-label={`Edit ${cat.name}`}
                  >
                    <span className="material-symbols-outlined text-[17px]">edit</span>
                  </button>

                  {/* DELETE OR LOCKED BUTTON */}
                  {isPermanentCollection(cat) ? (
                    <button
                      type="button"
                      disabled
                      className="w-8 h-8 rounded-[4px] bg-[#F1F1F0] text-[#888888] border border-[#E5E5E5] flex items-center justify-center cursor-not-allowed opacity-60"
                      title="Permanent Collection: Protected from Deletion"
                      aria-label="Permanent collection cannot be deleted"
                    >
                      <span className="material-symbols-outlined text-[17px] text-[#777777]">lock</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenDeleteModal(cat)}
                      className="w-8 h-8 rounded-[4px] bg-red-50 hover:bg-red-100 text-red-700 flex items-center justify-center transition-colors active:scale-90 cursor-pointer"
                      title={`Delete ${cat.name}`}
                      aria-label={`Delete ${cat.name}`}
                    >
                      <span className="material-symbols-outlined text-[17px]">delete</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT COLLECTION MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs font-sans">
          <div className="bg-white rounded-[6px] shadow-2xl w-full max-w-md max-h-[85dvh] sm:max-h-[90dvh] flex flex-col my-auto overflow-hidden animate-in fade-in zoom-in-95 duration-150 border border-[#EAEAEA]">
            <div className="flex justify-between items-center p-4 border-b border-[#EAEAEA] bg-[#F8F8F7] shrink-0">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#006039]">
                  {modalMode === 'edit' ? 'edit_note' : 'add_circle'}
                </span>
                <h3 className="font-caslon text-xl text-[#111111] font-normal">
                  {modalMode === 'edit' ? `Edit Collection: ${editingOldName}` : 'Create New Collection'}
                </h3>
              </div>
              <button 
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-black transition-colors cursor-pointer"
                disabled={isSaving}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <form onSubmit={handleSubmitCategory} className="p-5 flex flex-col gap-4 flex-1 min-h-0 overflow-y-auto">
              {modalMode === 'edit' && isPermanentCollection({ slug: editingOldSlug, name: editingOldName }) && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-[4px] flex items-center gap-2.5 text-emerald-900 text-xs font-blanka">
                  <span className="material-symbols-outlined text-[18px] text-emerald-700">lock</span>
                  <span><strong>Permanent Collection:</strong> Core identifier is protected and deletion is permanently disabled.</span>
                </div>
              )}
              <div className="flex flex-col gap-1">
                <label className="font-blanka text-[11px] font-semibold text-[#111111] uppercase tracking-wider">
                  Collection Name (English) *
                </label>
                <input 
                  type="text" 
                  required
                  value={catName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCatName(val);
                    if (!isSlugManuallyEdited) {
                      setCatSlug(
                        val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+/g, '')
                      );
                    }
                  }}
                  disabled={isSaving}
                  className="px-3 py-2.5 text-xs font-blanka border border-[#D4D4D4] rounded-[4px] focus:outline-none focus:border-black"
                  placeholder="e.g. Rolex Certified Pre-Owned"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-blanka text-[11px] font-semibold text-[#111111] uppercase tracking-wider">
                  Arabic Title (Optional)
                </label>
                <input 
                  type="text" 
                  dir="rtl"
                  value={catArabicName}
                  onChange={(e) => setCatArabicName(e.target.value)}
                  disabled={isSaving}
                  className="px-3 py-2.5 text-xs font-sans border border-[#D4D4D4] rounded-[4px] focus:outline-none focus:border-black"
                  placeholder="رولكس المستعملة المعتمدة"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="font-blanka text-[11px] font-semibold text-[#111111] uppercase tracking-wider">
                    Icon Symbol
                  </label>
                  <select
                    value={catIcon}
                    onChange={(e) => setCatIcon(e.target.value)}
                    disabled={isSaving}
                    className="px-2.5 py-2.5 text-xs font-blanka border border-[#D4D4D4] rounded-[4px] focus:outline-none focus:border-black cursor-pointer bg-white"
                  >
                    {HOROLOGY_ICONS.map(i => (
                      <option key={i.value} value={i.value}>{i.label}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-blanka text-[11px] font-semibold text-[#111111] uppercase tracking-wider">
                    Subtitle / Tagline
                  </label>
                  <input 
                    type="text" 
                    value={catSubtitle}
                    onChange={(e) => setCatSubtitle(e.target.value)}
                    disabled={isSaving}
                    className="px-3 py-2.5 text-xs font-blanka border border-[#D4D4D4] rounded-[4px] focus:outline-none focus:border-black"
                    placeholder="High Horology & Provenance"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-blanka text-[11px] font-semibold text-[#111111] uppercase tracking-wider">
                  Header Cover / Banner Image URL
                </label>
                <input 
                  type="url" 
                  value={catImage}
                  onChange={(e) => setCatImage(e.target.value)}
                  disabled={isSaving}
                  className="px-3 py-2.5 text-xs font-mono border border-[#D4D4D4] rounded-[4px] focus:outline-none focus:border-black"
                  placeholder="https://images.unsplash.com/... or https://res.cloudinary.com/..."
                />
              </div>
              
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <label className="font-blanka text-[11px] font-semibold text-[#111111] uppercase tracking-wider">
                      URL Slug *
                    </label>
                    {catName && (
                      <button
                        type="button"
                        onClick={() => {
                          setCatSlug(slugify(catName));
                          setIsSlugManuallyEdited(false);
                        }}
                        className="text-[10px] font-blanka text-[#006039] hover:underline font-semibold flex items-center gap-0.5 cursor-pointer"
                        title="Sync slug with current collection title"
                      >
                        <span className="material-symbols-outlined text-[11px]">sync</span>
                        Auto-generate
                      </button>
                    )}
                  </div>
                  {isSlugDuplicate && (
                    <span className="text-[10px] font-blanka text-red-600 font-semibold flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-[13px]">error</span>
                      Slug already in use
                    </span>
                  )}
                </div>
                <input 
                  type="text" 
                  required
                  value={catSlug}
                  onChange={(e) => {
                    setIsSlugManuallyEdited(true);
                    setCatSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                  }}
                  disabled={isSaving}
                  className={`px-3 py-2.5 border rounded-[4px] focus:outline-none font-mono text-xs transition-colors ${
                    isSlugDuplicate 
                      ? 'border-red-400 bg-red-50/30' 
                      : 'border-[#D4D4D4] focus:border-black'
                  }`}
                  placeholder="e.g. rolex-cpo"
                />
              </div>

              {modalMode === 'edit' && catName !== editingOldName && (
                <div className="p-3 bg-amber-50 rounded-[4px] border border-amber-200 text-[11px] font-blanka text-amber-900 flex items-start gap-1.5">
                  <span className="material-symbols-outlined text-sm mt-0.5 shrink-0">info</span>
                  <span>Renaming this collection will automatically update all existing products that reference &ldquo;{editingOldName}&rdquo;.</span>
                </div>
              )}
              
              <div className="flex justify-end gap-2 mt-2 pt-3 border-t border-[#EAEAEA]">
                <button 
                  type="button" 
                  onClick={handleCloseModal}
                  disabled={isSaving}
                  className="px-4 py-2 font-blanka text-xs font-semibold text-gray-600 hover:bg-[#F4F2EE] rounded-[4px] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSaving || isSlugDuplicate}
                  className="px-6 py-2.5 bg-[#006039] text-white rounded-[4px] font-blanka text-xs font-semibold uppercase tracking-wider hover:bg-[#00482B] transition-colors flex items-center gap-2 disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  {isSaving && <span className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>}
                  <span>{isSaving ? 'Saving...' : (modalMode === 'edit' ? 'Update Collection' : 'Create Collection')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {isDeleteModalOpen && catToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans">
          <div className="bg-white rounded-[6px] shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-150 border border-[#EAEAEA]">
            <div className="p-5 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-red-100 text-red-700 flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-2xl">delete_forever</span>
              </div>
              <h3 className="font-caslon text-xl font-normal text-[#111111]">
                Delete Collection?
              </h3>
              <p className="font-blanka text-xs text-[#555555] mt-1 leading-relaxed">
                Are you sure you want to delete <strong className="text-black">&ldquo;{catToDelete.name}&rdquo;</strong>?
              </p>

              {catToDelete.count > 0 && (
                <div className="w-full mt-3 p-3 bg-red-50 border border-red-200 rounded-[4px] text-left text-xs text-red-800 font-blanka">
                  <div className="flex items-center gap-1 font-semibold">
                    <span className="material-symbols-outlined text-sm">warning</span>
                    <span>Active Inventory Warning</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-tight">
                    There are currently <strong>{catToDelete.count} product(s)</strong> assigned to this collection.
                  </p>
                </div>
              )}

              <div className="flex items-center gap-3 w-full mt-5 font-blanka">
                <button
                  type="button"
                  onClick={handleCloseDeleteModal}
                  disabled={isDeleting}
                  className="flex-1 py-2.5 text-xs font-semibold text-gray-700 hover:bg-[#F4F2EE] rounded-[4px] transition-colors cursor-pointer border border-[#D4D4D4]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="flex-1 py-2.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-[4px] transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isDeleting && <span className="w-3 h-3 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>}
                  <span>{isDeleting ? 'Deleting...' : 'Confirm Delete'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
