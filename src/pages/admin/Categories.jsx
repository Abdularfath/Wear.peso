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
  'Men\'s Watches': { 
    arabicName: 'ساعات رجالية فاخرة', 
    icon: 'watch', 
    subtitle: 'Classic & Sports Executive Timepieces for Men' 
  },
  'Women\'s Watches': { 
    arabicName: 'ساعات نسائية راقية', 
    icon: 'diamond', 
    subtitle: 'High Jewelry & Refined Petite Proportions for Women' 
  },
  'Chronographs': { 
    arabicName: 'كرونوغراف رياضي دقيق', 
    icon: 'timer', 
    subtitle: 'Precision Timing Stopwatches & Motorsport Heritage' 
  },
  'Grand Complications': { 
    arabicName: 'التعقيدات الكبرى الفاخرة', 
    icon: 'timelapse', 
    subtitle: 'Perpetual Calendars, Minute Repeaters & Tourbillon Escapements' 
  },
  'Automatic & Mechanical': { 
    arabicName: 'ساعات ميكانيكية ذاتية التعبئة', 
    icon: 'settings', 
    subtitle: 'High-Beat Self-Winding In-House Calibres' 
  },
  'Watch Winders & Cases': { 
    arabicName: 'خزائن وأجهزة تدوير الساعات', 
    icon: 'inventory_2', 
    subtitle: 'Precision Automated Rotor Winders & Leather Vault Trays' 
  },
  'Straps & Accessories': { 
    arabicName: 'أحزمة وملحقات الساعات', 
    icon: 'style', 
    subtitle: 'Alligator Leather, Oysterflex Rubber & Deployant Clasps' 
  }
};

const CATEGORY_ICONS = [
  { value: 'watch', label: '⌚ Men\'s / General Watch (watch)' },
  { value: 'diamond', label: '💎 Women\'s / High Jewelry (diamond)' },
  { value: 'timer', label: '⏱️ Chronograph & Sport (timer)' },
  { value: 'timelapse', label: '⚙️ Grand Complications (timelapse)' },
  { value: 'settings', label: '🔩 Mechanical & Automatic (settings)' },
  { value: 'inventory_2', label: '📦 Winders & Safes (inventory_2)' },
  { value: 'style', label: '🧵 Straps & Clasps (style)' },
  { value: 'verified', label: '🛡️ Certified Grade (verified)' }
];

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

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [editingCatId, setEditingCatId] = useState(null);
  const [catName, setCatName] = useState('');
  const [catArabicName, setCatArabicName] = useState('');
  const [catIcon, setCatIcon] = useState('watch');
  const [catSubtitle, setCatSubtitle] = useState('');
  const [catImage, setCatImage] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [catToDelete, setCatToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const categories = useMemo(() => {
    const productStats = {};
    products.forEach(p => {
      const cName = p.category || 'Uncategorized';
      if (!productStats[cName]) productStats[cName] = { count: 0, stock: 0 };
      productStats[cName].count += 1;
      productStats[cName].stock += (p.stock || 0);
    });

    const safeFirestoreCats = Array.isArray(firestoreCategories) ? firestoreCategories : [];

    const deletedSlugs = new Set(
      safeFirestoreCats.filter(c => c.isDeleted).map(c => slugify(c.slug || c.name))
    );
    
    const allCats = safeFirestoreCats
      .filter(c => !c.isDeleted)
      .map(c => {
        const meta = defaultCategoryMeta[c.name] || {};
        let count = productStats[c.name]?.count || 0;
        let stock = productStats[c.name]?.stock || 0;

        return {
          id: c.id,
          name: c.name,
          arabicName: c.arabicName || meta.arabicName || '',
          icon: c.icon || meta.icon || 'watch',
          subtitle: c.subtitle || meta.subtitle || '',
          image: c.image || '',
          slug: slugify(c.slug || c.name),
          count,
          stock,
        };
      });
    
    const existingCatSlugs = new Set(allCats.map(c => c.slug));
    const defaultCats = Object.keys(defaultCategoryMeta);
    defaultCats.forEach(cName => {
      const cleanS = slugify(cName);
      if (!existingCatSlugs.has(cleanS) && !deletedSlugs.has(cleanS)) {
        const meta = defaultCategoryMeta[cName] || {};
        let count = productStats[cName]?.count || 0;
        let stock = productStats[cName]?.stock || 0;

        allCats.push({
          id: `default-${cleanS}`,
          name: cName,
          arabicName: meta.arabicName || '',
          icon: meta.icon || 'watch',
          subtitle: meta.subtitle || '',
          image: '',
          slug: cleanS,
          isVirtual: true,
          count,
          stock,
        });
      }
    });

    return allCats;
  }, [firestoreCategories, products]);

  const handleOpenCreateModal = () => {
    setModalMode('create');
    setEditingCatId(null);
    setCatName('');
    setCatArabicName('');
    setCatIcon('watch');
    setCatSubtitle('');
    setCatImage('');
    setCatSlug('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (cat) => {
    setModalMode('edit');
    setEditingCatId(cat.id);
    setCatName(cat.name);
    setCatArabicName(cat.arabicName || '');
    setCatIcon(cat.icon || 'watch');
    setCatSubtitle(cat.subtitle || '');
    setCatImage(cat.image || '');
    setCatSlug(cat.slug);
    setIsModalOpen(true);
  };

  const handleSubmitCategory = async (e) => {
    e.preventDefault();
    const cleanName = catName.trim();
    const cleanSlug = slugify(catSlug || catName);

    if (!cleanName) {
      toast.error('Category title is required.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: cleanName,
        arabicName: catArabicName.trim(),
        icon: catIcon,
        subtitle: catSubtitle.trim(),
        image: catImage.trim(),
        slug: cleanSlug,
        updatedAt: new Date().toISOString()
      };

      if (modalMode === 'create') {
        payload.createdAt = new Date().toISOString();
        await addCategory(payload);
        toast.success(`Category '${cleanName}' created successfully.`);
      } else {
        await updateCategory(editingCatId, payload);
        toast.success(`Category '${cleanName}' updated successfully.`);
      }

      setIsModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Failed to save category');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCategory = async () => {
    if (!catToDelete) return;
    setIsDeleting(true);
    try {
      await deleteCategory(catToDelete.id, catToDelete.name);
      toast.success(`Category '${catToDelete.name}' deleted.`);
      setIsDeleteModalOpen(false);
      setCatToDelete(null);
    } catch (err) {
      toast.error(err.message || 'Failed to delete category');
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
            <span className="material-symbols-outlined text-[16px]">category</span>
            <span>Product Taxonomy & Feature Classification</span>
          </div>
          <h1 className="font-caslon text-2xl sm:text-3xl font-semibold text-[#111827] mt-1">
            Product Categories
          </h1>
          <p className="text-xs text-[#64748B] mt-1 max-w-xl">
            Define intrinsic product features and classifications (e.g. Men's Watches, Women's Watches, Chronographs, Winders). To manage themed customer groups, visit <Link to="/admin/collections" className="text-[#111827] font-semibold underline">Collections</Link>.
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="px-4 py-2.5 bg-[#8B5A2B] hover:bg-[#6F441F] text-white text-xs font-semibold uppercase tracking-wider rounded-lg transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer font-blanka shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Add Category</span>
        </button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {categories.map((cat) => (
          <div 
            key={cat.id}
            className="bg-white rounded-xl border border-[#E5E5E2] hover:border-[#8B5A2B]/40 transition-all p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#DFDDD1] border border-[#D5D1C3] flex items-center justify-center text-[#8B5A2B]">
                  <span className="material-symbols-outlined text-[20px]">{cat.icon}</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#475569] text-[10px] font-semibold font-mono">
                  {cat.count} {cat.count === 1 ? 'Product' : 'Products'}
                </span>
              </div>

              <div className="mt-4">
                <h3 className="font-caslon text-lg font-semibold text-[#111827]">
                  {cat.name}
                </h3>
                {cat.arabicName && (
                  <p className="font-caslon text-xs text-[#8B5A2B] mt-0.5" dir="rtl">
                    {cat.arabicName}
                  </p>
                )}
                <p className="text-xs text-[#64748B] mt-2 line-clamp-2 leading-relaxed">
                  {cat.subtitle || 'Product category feature.'}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#F1F5F9] flex items-center justify-between">
              <span className="text-[11px] font-mono text-[#475569]">
                Key: <strong className="text-[#111827]">{cat.slug}</strong>
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEditModal(cat)}
                  className="px-2.5 py-1 text-xs font-semibold text-[#111827] hover:bg-[#F8F8F7] rounded border border-[#E5E5E2] transition-colors cursor-pointer"
                >
                  Edit
                </button>
                <button
                  onClick={() => { setCatToDelete(cat); setIsDeleteModalOpen(true); }}
                  className="px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded border border-rose-200 transition-colors cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#E5E5E2] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E5E2] pb-3">
              <h2 className="font-caslon text-xl font-bold text-[#111827]">
                {modalMode === 'create' ? 'Add Product Category' : `Edit Category: ${catName}`}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-[#94A3B8] hover:text-black">✕</button>
            </div>

            <form onSubmit={handleSubmitCategory} className="space-y-4 text-xs">
              <div>
                <label className="font-blanka uppercase text-[10px] font-bold text-[#475569] block mb-1">
                  Category Name (English) *
                </label>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => {
                    setCatName(e.target.value);
                    if (modalMode === 'create') setCatSlug(slugify(e.target.value));
                  }}
                  placeholder="e.g. Men's Luxury Watches"
                  className="w-full bg-[#F8F8F7] border border-[#E5E5E2] rounded-lg px-3 py-2 text-xs text-[#111827] focus:outline-none focus:border-[#111827]"
                />
              </div>

              <div>
                <label className="font-blanka uppercase text-[10px] font-bold text-[#475569] block mb-1">
                  Arabic Name (عربي)
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={catArabicName}
                  onChange={(e) => setCatArabicName(e.target.value)}
                  placeholder="مثال: ساعات رجالية فاخرة"
                  className="w-full bg-[#F8F8F7] border border-[#E5E5E2] rounded-lg px-3 py-2 text-xs text-[#111827] focus:outline-none focus:border-[#111827]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-blanka uppercase text-[10px] font-bold text-[#475569] block mb-1">
                    Taxonomy Icon
                  </label>
                  <select
                    value={catIcon}
                    onChange={(e) => setCatIcon(e.target.value)}
                    className="w-full bg-[#F8F8F7] border border-[#E5E5E2] rounded-lg px-3 py-2 text-xs text-[#111827] focus:outline-none focus:border-[#111827]"
                  >
                    {CATEGORY_ICONS.map(i => (
                      <option key={i.value} value={i.value}>{i.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-blanka uppercase text-[10px] font-bold text-[#475569] block mb-1">
                    Classification Key
                  </label>
                  <input
                    type="text"
                    value={catSlug}
                    onChange={(e) => setCatSlug(slugify(e.target.value))}
                    placeholder="mens-watches"
                    className="w-full bg-[#F8F8F7] border border-[#E5E5E2] rounded-lg px-3 py-2 text-xs font-mono text-[#111827] focus:outline-none focus:border-[#111827]"
                  />
                </div>
              </div>

              <div>
                <label className="font-blanka uppercase text-[10px] font-bold text-[#475569] block mb-1">
                  Feature Description
                </label>
                <textarea
                  rows="2"
                  value={catSubtitle}
                  onChange={(e) => setCatSubtitle(e.target.value)}
                  placeholder="Standard horological classification tag."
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
                  {isSaving ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && catToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-rose-200 space-y-4">
            <h3 className="font-caslon text-lg font-bold text-[#111827]">
              Delete Category '{catToDelete.name}'?
            </h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              This will remove the category tag. Products using this category will remain in the database.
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
                onClick={handleDeleteCategory}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
