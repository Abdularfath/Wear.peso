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
  'Honey': { arabicName: 'عسل ملكي فاخر', icon: 'spa', subtitle: 'Wadi Do\'an & Hajar' },
  'Granola': { arabicName: 'جرانولا ملكية', icon: 'stars', subtitle: 'Nuts & Raw Wild Honey' },
  'Dates & Sweets': { arabicName: 'تمور وحلويات فاخرة', icon: 'bakery_dining', subtitle: 'Stuffed Medjool & Baklava' },
  'Gift Coffrets': { arabicName: 'أتيليه الهدايا الفاخرة', icon: 'featured_seasonal_and_gifts', subtitle: 'Bespoke Monogram' },
  'Spices': { arabicName: 'العود الإمبراطوري والتوابل', icon: 'local_florist', subtitle: 'Saffron & Pure Oils' }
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
  const [catIcon, setCatIcon] = useState('spa');
  const [catSubtitle, setCatSubtitle] = useState('');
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
        return {
          id: c.id,
          name: c.name,
          arabicName: c.arabicName || meta.arabicName || '',
          icon: c.icon || meta.icon || 'category',
          subtitle: c.subtitle || meta.subtitle || '',
          slug: slugify(c.slug || c.name),
          count: productStats[c.name]?.count || 0,
          stock: productStats[c.name]?.stock || 0,
        };
      });
    
    const existingCatSlugs = new Set(allCats.map(c => c.slug));
    
    // Default system categories to show if not deleted
    const defaultCats = ['Honey', 'Granola', 'Dates & Sweets', 'Gift Coffrets', 'Spices'];
    defaultCats.forEach(cName => {
      const cleanS = slugify(cName);
      if (!existingCatSlugs.has(cleanS) && !deletedSlugs.has(cleanS)) {
        const meta = defaultCategoryMeta[cName] || {};
        allCats.push({
          id: `default-${cleanS}`,
          name: cName,
          arabicName: meta.arabicName || '',
          icon: meta.icon || 'category',
          subtitle: meta.subtitle || '',
          slug: cleanS,
          count: productStats[cName]?.count || 0,
          stock: productStats[cName]?.stock || 0
        });
        existingCatSlugs.add(cleanS);
      }
    });

    // Also include any categories present on products that aren't listed
    Object.entries(productStats).forEach(([name, data]) => {
      const cleanS = slugify(name);
      if (!existingCatSlugs.has(cleanS) && !deletedSlugs.has(cleanS) && name !== 'Uncategorized') {
        const meta = defaultCategoryMeta[name] || {};
        allCats.push({
          id: `product-${cleanS}`,
          name,
          arabicName: meta.arabicName || '',
          icon: meta.icon || 'category',
          subtitle: meta.subtitle || '',
          slug: cleanS,
          ...data
        });
        existingCatSlugs.add(cleanS);
      }
    });

    return allCats.sort((a, b) => b.count - a.count);
  }, [products, firestoreCategories]);

  const cleanCurrentSlug = slugify(catSlug);
  const isSlugDuplicate = Boolean(
    cleanCurrentSlug && categories.some(c => {
      // If editing, allow matching the category's own existing slug, name, or ID
      if (modalMode === 'edit') {
        if (c.id === editingCatId || c.name === editingOldName || c.slug === editingOldSlug) return false;
      }
      return slugify(c.slug || c.name) === cleanCurrentSlug;
    })
  );

  const handleOpenCreateModal = () => {
    setModalMode('create');
    setEditingCatId(null);
    setEditingOldName('');
    setEditingOldSlug('');
    setCatName('');
    setCatArabicName('');
    setCatIcon('spa');
    setCatSubtitle('');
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
    setCatIcon(cat.icon || 'category');
    setCatSubtitle(cat.subtitle || '');
    setCatSlug(cat.slug);
    setIsSlugManuallyEdited(false); // allows auto-slug on name changes unless user edits the slug field
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (isSaving) return;
    setIsModalOpen(false);
  };

  const handleOpenDeleteModal = (cat) => {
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
    const cleanSlug = slugify(catSlug);

    if (!cleanName || !cleanSlug) {
      toast.error("Please fill required fields (Name and Slug).");
      return;
    }

    if (isSlugDuplicate) {
      toast.error("A category with this URL slug already exists.");
      return;
    }

    setIsSaving(true);
    try {
      if (modalMode === 'create') {
        await addCategory({
          name: cleanName,
          arabicName: catArabicName.trim() || cleanName,
          icon: catIcon || 'category',
          subtitle: catSubtitle.trim() || '',
          slug: cleanSlug,
          image: ''
        });
        toast.success(`Category "${cleanName}" created successfully`);
      } else {
        await updateCategory(editingCatId, {
          name: cleanName,
          oldName: editingOldName,
          oldSlug: editingOldSlug,
          arabicName: catArabicName.trim() || cleanName,
          icon: catIcon || 'category',
          subtitle: catSubtitle.trim() || '',
          slug: cleanSlug
        });
        toast.success(`Category "${cleanName}" updated successfully`);
      }
      handleCloseModal();
    } catch (err) {
      toast.error(err?.message || "Failed to save category");
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!catToDelete) return;
    setIsDeleting(true);
    try {
      await deleteCategory(catToDelete.id, catToDelete.name);
      toast.success(`Category "${catToDelete.name}" deleted successfully`);
      handleCloseDeleteModal();
    } catch (err) {
      toast.error(err?.message || "Failed to delete category");
    } finally {
      setIsDeleting(false);
    }
  };

  const loading = productsLoading || catsLoading;

  return (
    <div className="w-full py-4 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#D4AF37]/20">
        <div className="flex items-center gap-3">
          <h1 className="font-serif text-2xl text-[#58111A] font-semibold leading-none tracking-tight">Categories & Taxonomies</h1>
          <span className="px-2 py-0.5 rounded-full bg-[#F4EFEB] text-[#58111A] border border-[#D4AF37]/40 font-sans text-[9px] uppercase tracking-widest font-bold">WOODMART SYNC</span>
        </div>
        <button 
          onClick={handleOpenCreateModal}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#58111A] hover:bg-[#4a0e16] text-white rounded-lg text-sm font-semibold transition-all active:scale-95 shadow-sm cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Add Category
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="w-8 h-8 rounded-full bg-[#D4AF37] animate-pulse"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
          {categories.map(cat => (
            <div 
              key={cat.slug} 
              className="bg-white border border-[#e8e2d8] hover:border-[#D4AF37]/60 rounded-xl p-5 shadow-xs hover:shadow-md flex flex-col justify-between transition-all group relative overflow-hidden"
            >
              {/* Card Top Row: Icon + Count */}
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-[#FAF7F2] border border-[#D4AF37]/30 flex items-center justify-center text-[#58111A] shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                  <span className="material-symbols-outlined text-[24px]">{cat.icon || 'category'}</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-bold text-[#6B5E5E] uppercase tracking-wider font-label">Products</span>
                  <span className="font-headline text-2xl font-bold text-[#1A1414] leading-none">{cat.count}</span>
                </div>
              </div>

              {/* Card Middle: Titles & Provenance */}
              <div className="mt-4 pt-3 border-t border-[#F4EFEB]">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-serif text-lg text-[#58111A] font-semibold truncate" title={cat.name}>
                    {cat.name}
                  </h3>
                  {cat.arabicName && (
                    <span className="text-xs font-headline text-[#C5A059] font-semibold truncate shrink-0" dir="rtl">
                      {cat.arabicName}
                    </span>
                  )}
                </div>
                {cat.subtitle ? (
                  <p className="text-[11px] text-[#6B5E5E] mt-0.5 italic truncate">{cat.subtitle}</p>
                ) : (
                  <p className="text-[11px] text-gray-400 mt-0.5 font-mono">slug: /{cat.slug}</p>
                )}
                <div className="text-[11px] text-[#6B5E5E] mt-2">
                  Total Inventory: <strong className="text-[#1A1414]">{cat.stock}</strong> units
                </div>
              </div>

              {/* Card Bottom: Action Buttons (View, Edit, Delete) */}
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#F4EFEB]/80">
                <Link 
                  to={`/admin/products?category=${encodeURIComponent(cat.name)}`} 
                  className="text-[11px] font-bold text-[#58111A] hover:text-[#C5A059] uppercase tracking-wider transition-colors flex items-center gap-1"
                >
                  <span>View Products</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </Link>

                <div className="flex items-center gap-1.5">
                  {/* EDIT BUTTON */}
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(cat)}
                    className="w-8 h-8 rounded-lg bg-surface-container-low hover:bg-[#D4AF37]/20 text-[#58111A] flex items-center justify-center transition-colors active:scale-90 cursor-pointer"
                    title={`Edit ${cat.name}`}
                    aria-label={`Edit ${cat.name}`}
                  >
                    <span className="material-symbols-outlined text-[17px]">edit</span>
                  </button>

                  {/* DELETE BUTTON */}
                  <button
                    type="button"
                    onClick={() => handleOpenDeleteModal(cat)}
                    className="w-8 h-8 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center transition-colors active:scale-90 cursor-pointer"
                    title={`Delete ${cat.name}`}
                    aria-label={`Delete ${cat.name}`}
                  >
                    <span className="material-symbols-outlined text-[17px]">delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT CATEGORY MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[85dvh] sm:max-h-[90dvh] flex flex-col my-auto overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-[#FAF7F2] shrink-0">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#58111A]">
                  {modalMode === 'edit' ? 'edit_note' : 'add_circle'}
                </span>
                <h3 className="font-serif text-lg text-[#58111A] font-semibold">
                  {modalMode === 'edit' ? `Edit Category: ${editingOldName}` : 'Add WoodMart Category'}
                </h3>
              </div>
              <button 
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                disabled={isSaving}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <form onSubmit={handleSubmitCategory} className="p-4 flex flex-col gap-3.5 flex-1 min-h-0 overflow-y-auto">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-700 uppercase">Category Title (English) *</label>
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
                  className="px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#D4AF37] focus:border-[#D4AF37]"
                  placeholder="e.g. Saffron & Royal Spices"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-700 uppercase">Arabic Category Title</label>
                <input 
                  type="text" 
                  dir="rtl"
                  value={catArabicName}
                  onChange={(e) => setCatArabicName(e.target.value)}
                  disabled={isSaving}
                  className="px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#D4AF37] focus:border-[#D4AF37]"
                  placeholder="الزعفران والتوابل الملكية"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-700 uppercase">WoodMart Icon</label>
                  <select
                    value={catIcon}
                    onChange={(e) => setCatIcon(e.target.value)}
                    disabled={isSaving}
                    className="px-2.5 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#D4AF37] focus:border-[#D4AF37] cursor-pointer"
                  >
                    <option value="spa">🌿 Honey / Spa (spa)</option>
                    <option value="bakery_dining">🍯 Dates / Baklava (bakery_dining)</option>
                    <option value="featured_seasonal_and_gifts">🎁 Coffrets / Gifts (featured_seasonal_and_gifts)</option>
                    <option value="local_florist">🌸 Perfumes / Attar (local_florist)</option>
                    <option value="stars">✨ Signature / Reserve (stars)</option>
                    <option value="category">📦 General / Box (category)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-700 uppercase">Subtitle / Provenance</label>
                  <input 
                    type="text" 
                    value={catSubtitle}
                    onChange={(e) => setCatSubtitle(e.target.value)}
                    disabled={isSaving}
                    className="px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#58111A]"
                    placeholder="Wadi Do'an & Hajar"
                  />
                </div>
              </div>
              
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-gray-700 uppercase">Category URL Slug *</label>
                    {catName && (
                      <button
                        type="button"
                        onClick={() => {
                          setCatSlug(slugify(catName));
                          setIsSlugManuallyEdited(false);
                        }}
                        className="text-[10px] text-[#58111A] hover:underline font-medium flex items-center gap-0.5 cursor-pointer"
                        title="Sync slug with current category title"
                      >
                        <span className="material-symbols-outlined text-[11px]">sync</span>
                        Auto-generate
                      </button>
                    )}
                  </div>
                  {isSlugDuplicate && (
                    <span className="text-[10px] text-rose-600 font-semibold flex items-center gap-0.5">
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
                  className={`px-3 py-2 border rounded-lg focus:outline-none font-mono text-xs transition-colors ${
                    isSlugDuplicate 
                      ? 'border-rose-400 focus:ring-1 focus:ring-rose-500 focus:border-rose-500 bg-rose-50/30' 
                      : 'border-gray-300 focus:ring-1 focus:ring-[#D4AF37] focus:border-[#D4AF37]'
                  }`}
                  placeholder="e.g. saffron-spices"
                />
              </div>

              {modalMode === 'edit' && catName !== editingOldName && (
                <div className="p-2.5 bg-amber-50 rounded-lg border border-amber-200 text-[11px] text-amber-800 flex items-start gap-1.5">
                  <span className="material-symbols-outlined text-sm mt-0.5 shrink-0">info</span>
                  <span>Renaming this category will automatically update all existing products that reference &ldquo;{editingOldName}&rdquo;.</span>
                </div>
              )}
              
              <div className="flex justify-end gap-2 mt-2 pt-2 border-t border-gray-100">
                <button 
                  type="button" 
                  onClick={handleCloseModal}
                  disabled={isSaving}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSaving || isSlugDuplicate}
                  className="px-5 py-2 bg-[#58111A] text-white rounded-lg text-xs font-semibold hover:bg-[#4a0e16] transition-colors flex items-center gap-2 disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  {isSaving && <span className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>}
                  <span>{isSaving ? 'Saving...' : (modalMode === 'edit' ? 'Update Category' : 'Save Category')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {isDeleteModalOpen && catToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-2xl">delete_forever</span>
              </div>
              <h3 className="font-serif text-lg font-bold text-gray-900">
                Delete Category?
              </h3>
              <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                Are you sure you want to delete <strong className="text-gray-900">&ldquo;{catToDelete.name}&rdquo;</strong>?
              </p>

              {catToDelete.count > 0 && (
                <div className="w-full mt-3 p-3 bg-rose-50 border border-rose-200 rounded-lg text-left text-xs text-rose-800">
                  <div className="flex items-center gap-1 font-bold">
                    <span className="material-symbols-outlined text-sm">warning</span>
                    <span>Active Inventory Warning</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-tight">
                    There are currently <strong>{catToDelete.count} product(s)</strong> assigned to this category. Deleting it will remove the category taxonomy.
                  </p>
                </div>
              )}

              <div className="flex items-center gap-3 w-full mt-5">
                <button
                  type="button"
                  onClick={handleCloseDeleteModal}
                  disabled={isDeleting}
                  className="flex-1 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer border border-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="flex-1 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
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
