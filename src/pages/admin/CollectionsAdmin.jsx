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
  const { products, loading: productsLoading } = useProducts();
  const { 
    collections: firestoreCollections, 
    loading: colsLoading, 
    addCollection, 
    updateCollection, 
    deleteCollection 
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

  const collections = useMemo(() => {
    const stats = {};
    products.forEach(p => {
      const c = p.collection || p.category || 'General';
      if (!stats[c]) stats[c] = { count: 0, stock: 0, totalValue: 0 };
      stats[c].count += 1;
      stats[c].stock += (p.stock || 0);
      stats[c].totalValue += ((p.price || 0) * (p.stock || 1));
    });

    const safeFirestoreCols = Array.isArray(firestoreCollections) ? firestoreCollections : [];
    const safeProducts = Array.isArray(products) ? products : [];

    const deleted = new Set(
      safeFirestoreCols.filter(c => c.isDeleted).map(c => slugify(c.slug || c.name))
    );

    const fromDb = safeFirestoreCols
      .filter(c => !c.isDeleted)
      .map(c => {
        const meta = defaultCollectionMeta[c.name] || {};
        const isPerm = c.name === 'Available Now' || c.slug === 'available-now' || Boolean(c.isPermanent);
        let count = stats[c.name]?.count || 0;
        let stock = stats[c.name]?.stock || 0;
        let totalValue = stats[c.name]?.totalValue || 0;

        if (isPerm && count === 0) {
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
        let count = stats[name]?.count || 0;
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
          count,
          stock,
          totalValue
        });
      }
    });

    return fromDb;
  }, [firestoreCollections, products]);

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
                  <span className="px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#475569] text-[10px] font-semibold font-mono">
                    {col.count} {col.count === 1 ? 'Watch' : 'Watches'}
                  </span>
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
            </div>

            <div className="mt-6 pt-4 border-t border-[#F1F5F9] flex items-center justify-between">
              <span className="text-[11px] font-mono text-[#475569]">
                Slug: <strong className="text-[#111827]">/{col.slug}</strong>
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEdit(col)}
                  className="px-2.5 py-1 text-xs font-semibold text-[#111827] hover:bg-[#F8F8F7] rounded border border-[#E5E5E2] transition-colors cursor-pointer"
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
    </div>
  );
};

export default CollectionsAdmin;
