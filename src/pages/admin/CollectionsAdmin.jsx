import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { useCollections, defaultCollectionsList, defaultCollectionMeta } from '../../hooks/useCollections';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useLocalization } from '../../context/LocalizationContext';
import { get1916Asset } from '../../data/cloudinaryAssets';
import toast from 'react-hot-toast';

const slugify = (text) => {
  return (text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
};

const AUTHENTIC_COLLECTION_PRESETS = [
  { label: 'Chronographs (Motorsport Precision Timing Heritage)', url: get1916Asset('202606_Desktop_Homepage_Hero_RCP_Ov2_b3fe1c84b9.png') },
  { label: 'Collector Vault (Historical Gold References & Grails)', url: get1916Asset('Featured_Collection_Images_Gold_9131d48492.jpg') },
  { label: 'Grand Complications (Perpetual Calendars & Complications)', url: get1916Asset('Calatrava-Blog-Header-Image.jpg') },
  { label: 'Limited Editions (Rare Pieces & Atelier Salon Interior)', url: get1916Asset('202506_Walnut_5_3d4ebfef5a.png') },
  { label: 'Rolex CPO (Certified Pre-Owned 2-Year Warranty)', url: get1916Asset('202610_Desktop_Rolex_Homepage_Hero_WOM_3abd39542d.png') },
  { label: 'Available Now (Permanent Vault Festive Banner)', url: get1916Asset('TOCC_FESTIVE_banner_5000x2500px_01_5000x2500_1_0fbb7abfd6.jpg') },
  { label: 'Tourbillons (Exposed Escapements & Haute Horlogerie)', url: get1916Asset('hero_B02_B09_Breitling-scaled.jpg') },
  { label: 'High Jewelry & Accessories (Winders & Pouches)', url: get1916Asset('Category_Tiles_Jewelry_d8297b961c.jpg') }
];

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
  const { content } = useSiteContent();
  const { currency } = useLocalization();
  const currencyCode = content?.identity?.baseCurrency || content?.integrations?.defaultCurrency || content?.identity?.defaultCurrency || currency || 'INR';
  const { 
    collections: firestoreCollections, 
    loading: colsLoading, 
    addCollection, 
    updateCollection, 
    deleteCollection,
    assignProductsToCollection,
    toggleShowOnHome,
    updateCollectionImage
  } = useCollections();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [editingId, setEditingId] = useState(null);
  const [colName, setColName] = useState('');
  const [colIcon, setColIcon] = useState('watch');
  const [colSubtitle, setColSubtitle] = useState('');
  const [colImage, setColImage] = useState('');
  const [colSlug, setColSlug] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [colShowOnHome, setColShowOnHome] = useState(false);
  const [showHomeLimitModal, setShowHomeLimitModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [colToDelete, setColToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Cloudinary image uploading for collections
  const handleUploadImageFile = async (file) => {
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      toast.error("Maximum image size is 20 MB.");
      return;
    }
    setImageUploading(true);
    try {
      const uploadPreset = content?.integrations?.cloudinaryUploadPreset || 'store_preset';
      const cloudName = content?.integrations?.cloudinaryCloudName || 'dwbrabkha';
      const uploadFormData = new FormData();
      uploadFormData.append('file', file);
      uploadFormData.append('upload_preset', uploadPreset);

      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: uploadFormData,
      });

      if (!response.ok) throw new Error('Cloudinary upload failed');
      const data = await response.json();
      setColImage(data.secure_url);
      toast.success("Collection cover image uploaded successfully");
    } catch (err) {
      toast.error("Image upload failed: " + err.message);
    } finally {
      setImageUploading(false);
    }
  };

  const handleQuickCardImageUpload = async (col, file) => {
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      toast.error("Maximum image size is 20 MB.");
      return;
    }
    try {
      toast.loading("Uploading collection cover image...", { id: 'col-img-upload' });
      const uploadPreset = content?.integrations?.cloudinaryUploadPreset || 'store_preset';
      const cloudName = content?.integrations?.cloudinaryCloudName || 'dwbrabkha';
      const uploadFormData = new FormData();
      uploadFormData.append('file', file);
      uploadFormData.append('upload_preset', uploadPreset);

      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: uploadFormData,
      });

      if (!response.ok) throw new Error('Cloudinary upload failed');
      const data = await response.json();
      await updateCollectionImage(col.id, data.secure_url);
      toast.success(`Updated cover image for '${col.name}'`, { id: 'col-img-upload' });
    } catch (err) {
      toast.error("Image upload failed: " + err.message, { id: 'col-img-upload' });
    }
  };

  const handleQuickRemoveImage = async (col) => {
    if (!window.confirm(`Remove cover image from '${col.name}'?`)) return;
    try {
      await updateCollectionImage(col.id, '');
      toast.success(`Removed cover image from '${col.name}'`);
    } catch (err) {
      toast.error("Failed to remove image: " + err.message);
    }
  };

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
        const meta = defaultCollectionMeta[c.name] || defaultCollectionMeta[c.slug] || {};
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
          icon: c.icon || meta.icon || (isPerm ? 'bolt' : 'watch'),
          subtitle: c.subtitle || meta.subtitle || '',
          image: c.image || meta.image || '',
          slug: slugify(c.slug || c.name),
          isPermanent: isPerm,
          hasExplicitAssignments: hasExplicitProductIds,
          productIds: allProductIds,
          showOnHome: Boolean(c.showOnHome),
          count,
          stock,
          totalValue
        };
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
    setColIcon('watch');
    setColSubtitle('');
    setColImage('');
    setColSlug('');
    setSlugManuallyEdited(false);
    setColShowOnHome(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (col) => {
    setModalMode('edit');
    setEditingId(col.id);
    setColName(col.name);
    setColIcon(col.icon || 'watch');
    setColSubtitle(col.subtitle || '');
    setColImage(col.image || '');
    setColSlug(col.slug || slugify(col.name));
    setSlugManuallyEdited(false);
    setColShowOnHome(Boolean(col.showOnHome));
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
        icon: colIcon,
        subtitle: colSubtitle.trim(),
        image: colImage.trim(),
        slug: slugify(colSlug || colName),
        showOnHome: Boolean(colShowOnHome),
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
            className="bg-white rounded-xl border border-[#E5E5E2] hover:border-[#8B5A2B]/40 transition-all shadow-xs flex flex-col justify-between overflow-hidden group"
          >
            {/* Collection Cover Image Preview Banner */}
            <div className="relative w-full h-36 bg-[#161616] overflow-hidden border-b border-[#E5E5E2] flex items-center justify-center">
              {col.image ? (
                <img
                  src={col.image}
                  alt={col.name}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-[#64748B] gap-1 p-4 text-center">
                  <span className="material-symbols-outlined text-2xl text-gray-500">image_not_supported</span>
                  <span className="text-[10px] font-blanka uppercase tracking-wider text-gray-400">No Cover Image Set</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10 pointer-events-none"></div>

              {/* Cover Top Badges */}
              <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between z-10 pointer-events-none">
                <span className="px-2 py-0.5 rounded-[2px] bg-black/60 backdrop-blur-md text-[#EFE8DC] border border-white/20 text-[9px] font-bold uppercase tracking-wider font-blanka flex items-center gap-1">
                  <span className="material-symbols-outlined text-[12px]">{col.icon}</span>
                  <span>{col.name}</span>
                </span>
                
                {col.showOnHome && (
                  <span className="px-2 py-0.5 rounded-[2px] bg-[#D4AF37] text-black text-[9px] font-bold uppercase tracking-wider font-blanka flex items-center gap-1 shadow-xs">
                    <span className="material-symbols-outlined text-[11px]">star</span>
                    <span>On Home Page</span>
                  </span>
                )}
              </div>

              {/* Image Quick Controls on Card Overlay */}
              <div className="absolute bottom-2 right-2 flex items-center gap-1.5 z-20">
                <label
                  className="px-2 py-1 bg-white/95 hover:bg-white text-black text-[9px] font-blanka font-semibold uppercase tracking-wider rounded-[2px] cursor-pointer shadow-sm flex items-center gap-1 transition-all active:scale-95"
                  title="Upload / Change Cover Image for this Collection"
                >
                  <span className="material-symbols-outlined text-[12px] text-[#8B5A2B]">upload</span>
                  <span>Change Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleQuickCardImageUpload(col, e.target.files[0]);
                      }
                    }}
                  />
                </label>
                {col.image && (
                  <button
                    type="button"
                    onClick={() => handleQuickRemoveImage(col)}
                    className="px-2 py-1 bg-red-600/90 hover:bg-red-600 text-white text-[9px] font-blanka font-semibold uppercase tracking-wider rounded-[2px] cursor-pointer shadow-sm flex items-center gap-1 transition-all active:scale-95"
                    title="Remove Cover Image"
                  >
                    <span className="material-symbols-outlined text-[12px]">delete</span>
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>

            <div className="p-5 flex flex-col justify-between flex-1">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#DFDDD1] border border-[#D5D1C3] flex items-center justify-center text-[#8B5A2B]">
                    <span className="material-symbols-outlined text-[20px]">{col.icon}</span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    {col.isPermanent && (
                      <span className="px-2 py-0.5 rounded-full bg-[#DFDDD1] text-[#8B5A2B] border border-[#D5D1C3] text-[9px] font-bold uppercase tracking-wider font-blanka">
                        Permanent
                      </span>
                    )}
                    {/* Home Page Featured Selection Toggle */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!col.showOnHome && collections.filter(c => c.showOnHome).length >= 4) {
                          setShowHomeLimitModal(true);
                          return;
                        }
                        toggleShowOnHome(col.id, col.showOnHome);
                      }}
                      className={`px-2.5 py-0.5 rounded-full text-[9px] font-blanka font-semibold uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer border shadow-2xs active:scale-95 ${
                        col.showOnHome
                          ? 'bg-[#111111] text-[#D4AF37] border-black'
                          : 'bg-white text-[#777777] border-[#D5D1C3] hover:border-black hover:text-[#111111]'
                      }`}
                      title="Toggle whether this collection is displayed in the Home Page 'Explore Curated Selections'"
                    >
                      <span className="material-symbols-outlined text-[12px]">
                        {col.showOnHome ? 'star' : 'star_border'}
                      </span>
                      <span>{col.showOnHome ? 'On Home' : 'Show on Home'}</span>
                    </button>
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
          </div>
        ))}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[88dvh] sm:max-h-[90vh] flex flex-col shadow-2xl border border-[#E5E5E2] overflow-hidden my-auto">
            <div className="p-5 border-b border-[#E5E5E2] bg-[#FAF9F8] flex items-center justify-between shrink-0">
              <h2 className="font-caslon text-xl font-bold text-[#111827]">
                {modalMode === 'create' ? 'Create New Watch Collection' : `Edit Collection: ${colName}`}
              </h2>
              <button 
                type="button"
                onClick={() => setIsModalOpen(false)} 
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#94A3B8] hover:text-black hover:bg-gray-200 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="flex flex-col flex-1 overflow-hidden">
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs scrollbar-thin">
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
                    if (!slugManuallyEdited) setColSlug(slugify(e.target.value));
                  }}
                  placeholder="e.g. Holy Trinity Grails"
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
                    onChange={(e) => {
                      setSlugManuallyEdited(true);
                      setColSlug(slugify(e.target.value));
                    }}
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

              {/* Collection Cover Image Management */}
              <div className="p-3.5 bg-[#FAF8F5] border border-[#E5E5E2] rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-blanka uppercase text-[10px] font-bold text-[#475569] flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm text-[#8B5A2B]">photo_library</span>
                    <span>Home Page Collection Cover Image</span>
                  </label>
                  {colImage && (
                    <button
                      type="button"
                      onClick={() => setColImage('')}
                      className="text-[10px] font-blanka uppercase text-red-600 hover:text-red-700 font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[12px]">delete</span>
                      <span>Remove Image</span>
                    </button>
                  )}
                </div>

                {/* Live Card Preview */}
                {colImage ? (
                  <div className="relative aspect-[16/9] w-full rounded-md overflow-hidden border border-[#D5D1C3] bg-black group shadow-2xs">
                    <img
                      src={colImage}
                      alt="Cover Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3 pointer-events-none">
                      <div className="text-white">
                        <span className="text-[9px] font-blanka uppercase tracking-wider text-[#D4AF37] block">
                          Storefront Home Preview
                        </span>
                        <h4 className="font-caslon text-base text-white font-normal">
                          {colName || 'Collection Title'}
                        </h4>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="border border-dashed border-[#D5D1C3] rounded-md p-4 text-center bg-white">
                    <span className="material-symbols-outlined text-2xl text-gray-400 block mb-1">add_photo_alternate</span>
                    <span className="text-[11px] text-gray-500 font-medium">No cover image set. Upload a file, choose a preset, or paste a URL below.</span>
                  </div>
                )}

                {/* Upload & Preset Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <div>
                    <label className="text-[10px] font-blanka uppercase text-gray-600 font-semibold block mb-1">
                      Upload from Computer:
                    </label>
                    <label className={`w-full py-2 px-3 border border-[#D5D1C3] bg-white rounded-md text-xs font-blanka font-semibold text-center flex items-center justify-center gap-1.5 cursor-pointer hover:bg-gray-50 transition-all ${imageUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                      <span className="material-symbols-outlined text-sm text-[#8B5A2B]">upload</span>
                      <span>{imageUploading ? 'Uploading to Cloud...' : 'Choose Image File'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleUploadImageFile(e.target.files[0]);
                          }
                        }}
                      />
                    </label>
                  </div>

                  <div>
                    <label className="text-[10px] font-blanka uppercase text-gray-600 font-semibold block mb-1">
                      Or Choose Authentic Preset:
                    </label>
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) setColImage(e.target.value);
                      }}
                      className="w-full bg-white border border-[#D5D1C3] rounded-md px-2 py-2 text-[11px] text-[#111827] focus:outline-none focus:border-[#111827]"
                    >
                      <option value="">-- Choose Authentic Preset --</option>
                      {AUTHENTIC_COLLECTION_PRESETS.map((p, idx) => (
                        <option key={idx} value={p.url}>{p.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-blanka uppercase text-gray-600 font-semibold block mb-1">
                    Or Direct Image URL:
                  </label>
                  <input
                    type="url"
                    value={colImage}
                    onChange={(e) => setColImage(e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-white border border-[#D5D1C3] rounded-md px-3 py-1.5 text-xs font-mono text-[#111827] focus:outline-none focus:border-[#111827]"
                  />
                </div>
              </div>

              {/* Show on Home Page Selection */}
              <label className="flex items-center gap-3 p-3 bg-[#FAF8F5] border border-[#E5E5E2] rounded-lg cursor-pointer hover:bg-[#F4F1EA] transition-colors">
                <input
                  type="checkbox"
                  checked={colShowOnHome}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    if (checked) {
                      const otherHomeCount = collections.filter(c => c.showOnHome && c.id !== editingColId).length;
                      if (otherHomeCount >= 4) {
                        setShowHomeLimitModal(true);
                        return;
                      }
                    }
                    setColShowOnHome(checked);
                  }}
                  className="w-4 h-4 text-[#8B5A2B] rounded border-[#D5D1C3] focus:ring-[#8B5A2B] cursor-pointer"
                />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#111827]">Feature on Home Page</span>
                  <span className="text-[10px] text-[#64748B]">Display this collection in the "Explore Curated Selections" section on the storefront homepage</span>
                </div>
              </label>

              </div>

              {/* Pinned Modal Footer */}
              <div className="p-4 bg-[#FAF9F8] border-t border-[#E5E5E2] flex justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-[#E5E5E2] text-xs font-semibold rounded-lg hover:bg-white text-[#111111] cursor-pointer transition-colors"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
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
                              {currencyCode} {Number(p.price || 0).toLocaleString()}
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

      {showHomeLimitModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-[#E5E5E2] shadow-xl p-6 sm:p-7 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-[#8B5A2B] shrink-0">
                <span className="material-symbols-outlined text-[22px]">warning</span>
              </div>
              <div className="space-y-1">
                <h3 className="font-caslon text-xl font-semibold text-[#111827]">
                  Home Page Limit Reached
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Only <strong className="text-[#111827]">4 collections</strong> can be featured on the storefront home page at one time. Please uncheck &ldquo;On Home&rdquo; on an existing featured collection before adding another.
                </p>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowHomeLimitModal(false)}
                className="px-5 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider text-white bg-[#8B5A2B] hover:bg-[#6F441F] transition-colors font-blanka cursor-pointer"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CollectionsAdmin;
