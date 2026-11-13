import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { useCategories } from '../../hooks/useCategories';
import toast from 'react-hot-toast';

const ProductEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { products, fetchProducts, getProductById, addProduct, updateProduct, deleteProduct } = useProducts();
  const { categories, fetchCategories } = useCategories();
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [error, setError] = useState('');
  const [pairingSearch, setPairingSearch] = useState('');
  const [pairingCategory, setPairingCategory] = useState('all');

  const [formData, setFormData] = useState({
    name: '',
    arabicName: '',
    sku: '',
    category: '',
    description: '',
    arabicDescription: '',
    weight: '',
    variants: [],
    botanicLabel: '', // mapped to/from origin
    ingredients: '',
    arabicIngredients: '',
    storage: '',
    harvestSeason: '',
    moisture: '',
    price: '',
    costPrice: '',
    discountPrice: '',
    discountStartDate: '',
    discountEndDate: '',
    shippingCharge: '',
    taxClass: 'standard',
    stock: '',
    minimumStockAlert: '',
    skuUnit: '',
    stockStatus: 'instock',
    status: 'active',
    isVip: false,
    badge: 'none',
    isFeatured: false,
    imageUrl: '',
    galleryImages: [],
    curatedPairingProductIds: []
  });

  const [imagePreview, setImagePreview] = useState('');
  const [galleryUploading, setGalleryUploading] = useState(false);

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  const availableCategories = useMemo(() => {
    const defaultCats = [
      'Available Now',
      'Rolex CPO',
      'Grand Complications',
      'Tourbillons',
      'Chronographs',
      'Automatic',
      'Limited Edition',
      'Watch Accessories'
    ];
    const deletedSlugs = new Set(
      (categories || [])
        .filter(c => c.isDeleted)
        .map(c => (c.slug || c.name || '').toLowerCase())
    );
    const activeFromDb = (categories || []).filter(c => !c.isDeleted && c.name);

    const result = [];
    const seen = new Set();

    // 1. Add active categories from Firestore
    activeFromDb.forEach(cat => {
      const key = cat.name.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        result.push({ id: cat.id, name: cat.name });
      }
    });

    // 2. Add defaults if not deleted and not in Firestore
    defaultCats.forEach(name => {
      const key = name.toLowerCase();
      if (!seen.has(key) && !deletedSlugs.has(key)) {
        seen.add(key);
        result.push({ id: `default-${key}`, name });
      }
    });

    // 3. Keep current product category if legacy or custom
    if (formData.category && !seen.has(formData.category.toLowerCase())) {
      result.push({ id: `legacy-${formData.category}`, name: formData.category, isLegacy: true });
    }

    return result;
  }, [categories, formData.category]);

  useEffect(() => {
    if (isEditMode) {
      const loadProduct = async () => {
        try {
          const prod = await getProductById(id);
          if (prod) {
            setFormData({
                ...prod,
                botanicLabel: prod.botanicLabel || prod.origin || '', // fallback to origin
                price: prod.price || '',
                costPrice: prod.costPrice || '',
                discountPrice: prod.discountPrice || '',
                shippingCharge: prod.shippingCharge !== undefined ? prod.shippingCharge : '',
                discountStartDate: prod.discountStartDate || '',
                discountEndDate: prod.discountEndDate || '',
                stock: prod.stock || '',
                minimumStockAlert: prod.minimumStockAlert || '',
                arabicDescription: prod.arabicDescription || '',
                arabicIngredients: prod.arabicIngredients || '',
                harvestSeason: prod.harvestSeason || '',
                moisture: prod.moisture || '',
                badge: prod.badge || 'none',
                isFeatured: Boolean(prod.isFeatured),
                variants: Array.isArray(prod.variants) ? prod.variants : [],
                galleryImages: Array.isArray(prod.galleryImages) ? prod.galleryImages : [],
                curatedPairingProductIds: Array.isArray(prod.curatedPairingProductIds) ? prod.curatedPairingProductIds : []
            });
            if (prod.imageUrl) setImagePreview(prod.imageUrl);
          } else {
            setError('Product not found');
          }
        } catch (err) {
            toast.error(err?.message || err || "An error occurred");
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      loadProduct();
    } else if (location.state?.duplicatedProduct) {
      const dup = location.state.duplicatedProduct;
      setFormData(prev => ({
        ...prev,
        ...dup,
        variants: Array.isArray(dup.variants) ? [...dup.variants] : [],
        shippingCharge: dup.shippingCharge !== undefined ? dup.shippingCharge : '',
        sku: dup.sku || '',
        curatedPairingProductIds: Array.isArray(dup.curatedPairingProductIds) ? dup.curatedPairingProductIds : []
      }));
      if (dup.imageUrl) setImagePreview(dup.imageUrl);
      setLoading(false);
    }
  }, [id, location.state]);

  const handleDeleteProduct = async () => {
    if (!id) return;
    if (window.confirm(`Are you sure you want to permanently delete '${formData.name}'? This cannot be undone.`)) {
      try {
        await deleteProduct(id, formData.imageUrl);
        toast.success("Product deleted successfully");
        navigate('/admin/products');
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleDuplicateProduct = () => {
    navigate('/admin/products/edit', {
      state: {
        duplicatedProduct: {
          ...formData,
          name: `${formData.name} (Copy)`,
          sku: `${formData.sku || 'SKU'}-COPY`,
          variants: Array.isArray(formData.variants) ? [...formData.variants] : [],
          curatedPairingProductIds: formData.curatedPairingProductIds || [],
          createdAt: undefined,
          updatedAt: undefined
        }
      }
    });
    toast.success("Product draft duplicated. Review and click 'Create Product' to save.");
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => {
      const next = {
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      };
      // Automated WooCommerce Stock Status sync
      if (name === 'stock') {
        const valNum = parseInt(value, 10);
        if (!isNaN(valNum)) {
          next.stockStatus = valNum <= 0 ? 'outofstock' : 'instock';
        }
      }
      return next;
    });
  };

  // Variant Management Handlers
  const handleGenerateDefaultVariants = () => {
    const baseP = parseFloat(formData.price) || 0;
    const cat = (formData.category || '').toLowerCase();
    
    let defaultTiers = [];
    if (cat.includes('dates') || cat.includes('sweet') || cat.includes('baklava')) {
      defaultTiers = [
        {
          id: `var-250g-${Date.now()}`,
          weight: '250g',
          nameEn: '250g Petite Box',
          nameAr: 'علبة صغيرة 250 جم',
          price: baseP > 0 ? Math.round(baseP * 0.6) : 0
        },
        {
          id: `var-500g-${Date.now()}`,
          weight: '500g',
          nameEn: '500g Imperial Gift Box',
          nameAr: 'علبة إمبراطورية 500 جم',
          price: baseP > 0 ? Math.round(baseP) : 0
        },
        {
          id: `var-1kg-${Date.now()}`,
          weight: '1kg',
          nameEn: '1kg Royal Presentation Box',
          nameAr: 'صندوق تقديم ملكي 1 كجم',
          price: baseP > 0 ? Math.round(baseP * 1.85) : 0
        }
      ];
    } else {
      // Default Honey & general products
      defaultTiers = [
        {
          id: `var-250g-${Date.now()}`,
          weight: '250g',
          nameEn: '250g Artisanal Jar',
          nameAr: 'مرطبان حرفي 250 جم',
          price: baseP > 0 ? Math.round(baseP) : 0
        },
        {
          id: `var-500g-${Date.now()}`,
          weight: '500g',
          nameEn: '500g Royal Decanter',
          nameAr: 'إناء ملكي 500 جم',
          price: baseP > 0 ? Math.round(baseP * 1.85) : 0
        },
        {
          id: `var-1kg-${Date.now()}`,
          weight: '1kg',
          nameEn: '1kg Grand Reserve Decanter',
          nameAr: 'احتياطي كبير 1 كجم',
          price: baseP > 0 ? Math.round(baseP * 3.4) : 0
        }
      ];
    }

    setFormData(prev => ({
      ...prev,
      variants: defaultTiers
    }));
    toast.success('Generated 3 default weight tiers. Adjust prices and labels as desired.');
  };

  const handleAddVariant = () => {
    setFormData(prev => ({
      ...prev,
      variants: [
        ...(prev.variants || []),
        {
          id: `var-${Date.now()}`,
          weight: '',
          nameEn: '',
          nameAr: '',
          price: ''
        }
      ]
    }));
  };

  const handleVariantChange = (index, field, value) => {
    setFormData(prev => {
      const updated = [...(prev.variants || [])];
      if (updated[index]) {
        updated[index] = {
          ...updated[index],
          [field]: value
        };
      }
      return {
        ...prev,
        variants: updated
      };
    });
  };

  const handleRemoveVariant = (index) => {
    setFormData(prev => {
      const updated = [...(prev.variants || [])];
      updated.splice(index, 1);
      return {
        ...prev,
        variants: updated
      };
    });
  };

  const handleClearVariants = () => {
    if (window.confirm('Clear all custom variants? Storefront will revert to standard auto-calculated weight tiers.')) {
      setFormData(prev => ({
        ...prev,
        variants: []
      }));
      toast.success('Reset to automatic weight tiers.');
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate size 20MB
      if (file.size > 20 * 1024 * 1024) {
        toast.error((t) => (
          <div className="flex flex-col gap-2">
            <span>Maximum image size is 20 MB. Please compress your image and try again.</span>
            <a href="https://compresspng.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline text-sm">compresspng.com</a>
          </div>
        ), { duration: 6000 });
        return;
      }

      setImagePreview(URL.createObjectURL(file));
      setImageUploading(true);

      // Instant Upload
      try {
        const uploadFormData = new FormData();
        uploadFormData.append('file', file);
        uploadFormData.append('upload_preset', 'alsultan_preset');

        const response = await fetch('https://api.cloudinary.com/v1_1/dwbrabkha/image/upload', {
            method: 'POST',
            body: uploadFormData,
        });
        
        if (!response.ok) {
            throw new Error('Failed to upload image to Cloudinary');
        }
        
        const data = await response.json();
        setFormData(prev => ({ ...prev, imageUrl: data.secure_url }));
        toast.success("Image uploaded successfully");
      } catch (err) {
        toast.error("Image upload failed: " + err.message);
        setImagePreview(''); // Reset on fail
      } finally {
        setImageUploading(false);
      }
    }
  };

  const handleGalleryUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 20 * 1024 * 1024) {
        toast.error("Maximum gallery image size is 20 MB.");
        return;
      }
      if ((formData.galleryImages || []).length >= 4) {
        toast.error("Maximum 4 gallery images allowed per product.");
        return;
      }

      setGalleryUploading(true);
      try {
        const uploadFormData = new FormData();
        uploadFormData.append('file', file);
        uploadFormData.append('upload_preset', 'alsultan_preset');

        const response = await fetch('https://api.cloudinary.com/v1_1/dwbrabkha/image/upload', {
          method: 'POST',
          body: uploadFormData,
        });

        if (!response.ok) throw new Error('Failed to upload gallery image');
        const data = await response.json();
        setFormData(prev => ({
          ...prev,
          galleryImages: [...(prev.galleryImages || []), data.secure_url]
        }));
        toast.success("Gallery photo added");
      } catch (err) {
        toast.error("Gallery upload failed: " + err.message);
      } finally {
        setGalleryUploading(false);
      }
    }
  };

  const removeGalleryImage = (indexToRemove) => {
    setFormData(prev => ({
      ...prev,
      galleryImages: (prev.galleryImages || []).filter((_, i) => i !== indexToRemove)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    
    try {
      // Validate
      if (!formData.name || !formData.price || !formData.sku) {
        throw new Error('Please fill in all required fields (Name, Price, SKU)');
      }

      const p = parseFloat(formData.price) || 0;
      const dp = parseFloat(formData.discountPrice) || 0;

      if (dp > 0 && dp >= p) {
        throw new Error('Discount Price must be less than Selling Price');
      }

      if (formData.discountStartDate && formData.discountEndDate) {
        if (new Date(formData.discountStartDate) > new Date(formData.discountEndDate)) {
          throw new Error('Discount Start Date must be before or equal to End Date');
        }
      }

      const normalizedSku = formData.sku ? formData.sku.trim().toUpperCase() : '';

      const cleanedVariants = Array.isArray(formData.variants)
        ? formData.variants
            .filter(v => (v.weight && String(v.weight).trim()) || (v.nameEn && String(v.nameEn).trim()))
            .map((v, i) => ({
              id: v.id || `var-${Date.now()}-${i}`,
              weight: String(v.weight || '').trim(),
              nameEn: String(v.nameEn || v.weight || '').trim(),
              nameAr: String(v.nameAr || '').trim() || String(v.nameEn || v.weight || '').trim(),
              price: parseFloat(v.price) || 0
            }))
        : [];

      const formattedData = {
        ...formData,
        sku: normalizedSku,
        price: p,
        variants: cleanedVariants,
        costPrice: parseFloat(formData.costPrice) || 0,
        discountPrice: dp || null,
        shippingCharge: Math.max(0, parseFloat(formData.shippingCharge) || 0),
        stock: parseInt(formData.stock) || 0,
        stockStatus: (parseInt(formData.stock) <= 0) ? 'outofstock' : (formData.stockStatus || 'instock'),
        minimumStockAlert: parseInt(formData.minimumStockAlert) || 0,
        // sync backward compatibility
        origin: formData.botanicLabel,
        badge: formData.badge || 'none',
        isFeatured: Boolean(formData.isFeatured),
        arabicDescription: formData.arabicDescription || '',
        arabicIngredients: formData.arabicIngredients || '',
        galleryImages: Array.isArray(formData.galleryImages) ? formData.galleryImages : [],
        curatedPairingProductIds: Array.isArray(formData.curatedPairingProductIds) ? formData.curatedPairingProductIds : []
      };

      if (isEditMode) {
        await updateProduct(id, formattedData);
      } else {
        await addProduct(formattedData);
      }
      
      toast.success(isEditMode ? "Product updated successfully" : "Product created successfully");
      navigate('/admin/products');
    } catch (err) {
      toast.error(err?.message || err || "An error occurred");
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const candidatePairingProducts = useMemo(() => {
    return (products || []).filter(p => {
      // Exclude current product if editing
      if (id && p.id === id) return false;
      if (formData.sku && p.sku && p.sku.toUpperCase() === formData.sku.toUpperCase()) return false;
      
      // Filter by category if selected
      if (pairingCategory !== 'all' && p.category !== pairingCategory) return false;

      // Filter by search query
      if (pairingSearch.trim()) {
        const q = pairingSearch.toLowerCase();
        const matchName = (p.name || '').toLowerCase().includes(q);
        const matchSku = (p.sku || '').toLowerCase().includes(q);
        const matchCat = (p.category || '').toLowerCase().includes(q);
        return matchName || matchSku || matchCat;
      }
      return true;
    });
  }, [products, id, formData.sku, pairingCategory, pairingSearch]);

  const togglePairingProduct = (pId) => {
    setFormData(prev => {
      const current = prev.curatedPairingProductIds || [];
      const isSelected = current.includes(pId);
      let updated;
      if (isSelected) {
        updated = current.filter(itemId => itemId !== pId);
      } else {
        if (current.length >= 4) {
          toast('4 companion pairings selected (recommended for best layout)', { icon: 'ℹ️' });
        }
        updated = [...current, pId];
      }
      return { ...prev, curatedPairingProductIds: updated };
    });
  };

  if (loading) {
    return <div className="p-8 flex justify-center"><div className="w-8 h-8 rounded-full bg-[#D4AF37] animate-pulse"></div></div>;
  }

  const isFormDisabled = saving || imageUploading;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col w-full py-space-md space-y-space-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm bg-surface-container-low p-space-md rounded-xl shadow-sm">
        <div className="flex items-center gap-space-sm">
          <button disabled={isFormDisabled} onClick={() => navigate('/admin/products')} type="button" className="flex items-center gap-space-2xs text-secondary hover:text-primary transition-colors disabled:opacity-50">
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Products</span>
          </button>
          <span className="text-outline text-body-sm">•</span>
          {isEditMode && <span className="font-label-caps text-label-caps bg-primary/10 text-primary px-space-sm py-space-2xs rounded-full">{formData.sku}</span>}
        </div>
        <div className="flex items-center">
          <span className="font-sans text-xs text-secondary font-semibold uppercase tracking-wider">
            {isEditMode ? `Edit Mode` : `New Product`}
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div>
          <div className="flex items-center gap-space-sm">
            <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-secondary font-display-lg">{isEditMode ? 'Edit Product' : 'Create Product'}</h2>
            <span className="font-label-caps text-label-caps tracking-widest text-primary bg-primary-fixed/30 px-space-xs py-space-2xs rounded">AL SULTAN ARCHIVE</span>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Refine bespoke inventory telemetry, botanical provenance, and warehouse distribution.</p>
        </div>
        <div className="flex items-center gap-space-sm">
          <button disabled={isFormDisabled} onClick={() => navigate('/admin/products')} className="px-space-md py-2 rounded-lg font-title-md text-title-md text-secondary bg-surface-container hover:bg-surface-container-high transition-colors disabled:opacity-50" type="button">Discard</button>
          <button disabled={isFormDisabled} type="submit" className="flex items-center gap-space-2xs px-space-lg py-2 rounded-lg font-title-md text-title-md text-on-primary bg-primary shadow-sm hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50">
            <span className="material-symbols-outlined text-[18px]">verified</span>
            <span>{saving ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Create Product')}</span>
          </button>
        </div>
      </div>

      {error && <div className="bg-rose-50 text-rose-800 p-4 rounded-xl border border-rose-200">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        <div className="lg:col-span-7 flex flex-col space-y-space-lg">
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm space-y-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[20px]">award_star</span>
                <span className="font-label-caps text-label-caps text-primary tracking-widest uppercase">Master Identification</span>
              </div>
            </div>
            
            <div className="space-y-1">
              <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Product Title *</label>
              <input disabled={isFormDisabled} required name="name" value={formData.name} onChange={handleChange} className="w-full px-space-md py-space-sm rounded-lg bg-surface-container-low text-on-surface font-title-md focus:bg-surface-container-lowest focus:outline-none transition-colors border border-transparent focus:border-primary disabled:opacity-50" placeholder="e.g. Imperial Saffron Infused Sidr Honey" type="text" />
            </div>

            <div className="space-y-1">
              <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Arabic Title</label>
              <input disabled={isFormDisabled} name="arabicName" value={formData.arabicName} onChange={handleChange} dir="rtl" className="w-full px-space-md py-space-sm rounded-lg bg-surface-container-low text-on-surface font-title-md focus:bg-surface-container-lowest focus:outline-none transition-colors border border-transparent focus:border-primary disabled:opacity-50" placeholder="عسل سدر طبيعي خالص معتمد" type="text" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md pt-space-xs">
              <div className="space-y-1">
                <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase">SKU *</label>
                <input disabled={isFormDisabled} required name="sku" value={formData.sku} onChange={handleChange} className="w-full px-space-md py-space-sm rounded-lg bg-surface-container-low text-on-surface font-data-mono uppercase tracking-wider focus:bg-surface-container-lowest focus:outline-none transition-colors border border-transparent focus:border-primary disabled:opacity-50" type="text" placeholder="HON-001" />
              </div>
              <div className="space-y-1">
                <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Category *</label>
                <select disabled={isFormDisabled} required name="category" value={formData.category} onChange={handleChange} className="w-full px-space-md py-space-sm rounded-lg bg-surface-container-low text-on-surface font-body-md focus:bg-surface-container-lowest focus:outline-none transition-colors border border-transparent focus:border-primary disabled:opacity-50">
                  <option value="">Select Category</option>
                  {availableCategories.map(cat => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name} {cat.isLegacy ? '(Legacy)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1 pt-space-xs">
              <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Narrative Description (English)</label>
              <textarea disabled={isFormDisabled} name="description" value={formData.description} onChange={handleChange} className="w-full px-space-md py-space-sm rounded-lg bg-surface-container-low text-on-surface font-body-md focus:bg-surface-container-lowest focus:outline-none transition-colors resize-none border border-transparent focus:border-primary disabled:opacity-50" rows="3"></textarea>
            </div>

            <div className="space-y-1 pt-space-xs">
              <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Narrative Story (Arabic)</label>
              <textarea disabled={isFormDisabled} name="arabicDescription" value={formData.arabicDescription || ''} onChange={handleChange} dir="rtl" placeholder="وصف المنتج الملكي باللغة العربية الفصحى..." className="w-full px-space-md py-space-sm rounded-lg bg-surface-container-low text-on-surface font-body-md focus:bg-surface-container-lowest focus:outline-none transition-colors resize-none border border-transparent focus:border-primary disabled:opacity-50" rows="3"></textarea>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm space-y-space-md">
            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-secondary text-[20px]">science</span>
              <span className="font-label-caps text-label-caps text-secondary tracking-widest uppercase">Harvest & Physical Specifications</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
              <div className="space-y-1 bg-surface-container-low p-space-sm rounded-lg">
                <span className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Net Weight / Vessel</span>
                <input disabled={isFormDisabled} name="weight" value={formData.weight} onChange={handleChange} className="w-full bg-transparent font-title-md text-on-surface focus:outline-none border-b border-transparent focus:border-primary disabled:opacity-50" type="text" placeholder="500g Glass Decanter" />
              </div>
              <div className="space-y-1 bg-surface-container-low p-space-sm rounded-lg">
                <span className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Botanic Label</span>
                <input disabled={isFormDisabled} name="botanicLabel" value={formData.botanicLabel} onChange={handleChange} className="w-full bg-transparent font-title-md text-on-surface focus:outline-none border-b border-transparent focus:border-primary disabled:opacity-50" type="text" placeholder="Hadramaut Valley & Western Ghats" />
              </div>
              <div className="space-y-1 bg-surface-container-low p-space-sm rounded-lg">
                <span className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Certified Ingredients</span>
                <input disabled={isFormDisabled} name="ingredients" value={formData.ingredients} onChange={handleChange} className="w-full bg-transparent font-title-md text-on-surface focus:outline-none border-b border-transparent focus:border-primary disabled:opacity-50" type="text" placeholder="100% Pure Raw Monofloral Sidr Honey" />
              </div>
              <div className="space-y-1 bg-surface-container-low p-space-sm rounded-lg">
                <span className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Arabic Ingredients</span>
                <input disabled={isFormDisabled} name="arabicIngredients" value={formData.arabicIngredients || ''} onChange={handleChange} dir="rtl" className="w-full bg-transparent font-title-md text-on-surface focus:outline-none border-b border-transparent focus:border-primary disabled:opacity-50" type="text" placeholder="عسل سدر طبيعي خام ١٠٠٪" />
              </div>
              <div className="space-y-1 bg-surface-container-low p-space-sm rounded-lg">
                <span className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Harvest Season</span>
                <input disabled={isFormDisabled} name="harvestSeason" value={formData.harvestSeason || ''} onChange={handleChange} className="w-full bg-transparent font-title-md text-on-surface focus:outline-none border-b border-transparent focus:border-primary disabled:opacity-50" type="text" placeholder="e.g. Winter Bloom / شتوي" />
              </div>
              <div className="space-y-1 bg-surface-container-low p-space-sm rounded-lg">
                <span className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Moisture & Purity Analysis</span>
                <input disabled={isFormDisabled} name="moisture" value={formData.moisture || ''} onChange={handleChange} className="w-full bg-transparent font-title-md text-on-surface focus:outline-none border-b border-transparent focus:border-primary disabled:opacity-50" type="text" placeholder="e.g. < 16% Certified Raw" />
              </div>
              <div className="space-y-1 bg-surface-container-low p-space-sm rounded-lg sm:col-span-2">
                <span className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Storage Mandate</span>
                <input disabled={isFormDisabled} name="storage" value={formData.storage} onChange={handleChange} className="w-full bg-transparent font-title-md text-on-surface focus:outline-none border-b border-transparent focus:border-primary disabled:opacity-50" type="text" placeholder="Store at 18°C–24°C" />
              </div>
            </div>
          </div>

          {/* Weight & Size Variant Pricing (Dynamic Customer Rates) */}
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm space-y-space-md border border-[#D4AF37]/30">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#dfd7ca]/50">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[22px]">scale</span>
                <div>
                  <h3 className="font-serif text-[17px] text-primary font-bold tracking-wide">
                    Weight & Size Variant Pricing
                  </h3>
                  <p className="font-sans text-[11px] text-on-surface-variant">
                    Define custom selling prices for individual weights (e.g. 250g, 500g, 1kg).
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 shrink-0">
                  {(formData.variants || []).length} Tiers Configured
                </span>
              </div>
            </div>

            {/* Quick Actions Toolbar */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                disabled={isFormDisabled}
                onClick={handleGenerateDefaultVariants}
                className="px-3 py-1.5 rounded-lg bg-[#006039] text-white hover:bg-[#00482B] text-xs font-blanka font-medium tracking-wide flex items-center gap-1.5 transition-all shadow-xs active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] text-white">bolt</span>
                <span>Generate Size Variants (36mm / 40mm / 42mm)</span>
              </button>

              <button
                type="button"
                disabled={isFormDisabled}
                onClick={handleAddVariant}
                className="px-3 py-1.5 rounded-lg bg-surface-container-low text-primary border border-primary/30 hover:bg-primary/10 text-xs font-serif font-semibold tracking-wide flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[16px]">add_circle</span>
                <span>+ Add Weight Tier</span>
              </button>

              {(formData.variants || []).length > 0 && (
                <button
                  type="button"
                  disabled={isFormDisabled}
                  onClick={handleClearVariants}
                  className="px-2.5 py-1.5 rounded-lg text-rose-700 hover:bg-rose-50 border border-rose-200 text-xs font-sans font-medium flex items-center gap-1 transition-all ml-auto disabled:opacity-50"
                  title="Remove all custom variants and revert to automatic pricing tiers"
                >
                  <span className="material-symbols-outlined text-[15px]">restart_alt</span>
                  <span>Reset to Auto</span>
                </button>
              )}
            </div>

            {/* Variants List or Informational Empty State */}
            {(!formData.variants || formData.variants.length === 0) ? (
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/70 flex items-start gap-3 text-amber-950">
                <span className="material-symbols-outlined text-amber-700 text-[20px] shrink-0 mt-0.5">info</span>
                <div className="text-xs space-y-1">
                  <p className="font-semibold text-amber-900">
                    Single Standard Weight Active
                  </p>
                  <p className="text-amber-800/90 leading-relaxed">
                    This product currently sells as a single standard item at your base Selling Price (AED {formData.price || '0'}) with Net Weight ({formData.weight || 'Standard'}).
                  </p>
                  <p className="text-amber-900 font-medium pt-1">
                    👉 Want customers to choose between multiple sizes (e.g. 250g, 500g, 1kg)? Click <strong className="underline cursor-pointer" onClick={handleGenerateDefaultVariants}>Generate 3 Default Tiers</strong> or <strong className="underline cursor-pointer" onClick={handleAddVariant}>+ Add Weight Tier</strong> above.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3 pt-2">
                <div className="hidden sm:grid sm:grid-cols-12 gap-2 px-2 text-[10px] font-mono uppercase font-bold text-on-surface-variant tracking-wider">
                  <span className="col-span-3">Weight / Size *</span>
                  <span className="col-span-3">English Label</span>
                  <span className="col-span-3">Arabic Label (عربي)</span>
                  <span className="col-span-2">Rate (AED) *</span>
                  <span className="col-span-1 text-center">Action</span>
                </div>

                <div className="space-y-2">
                  {formData.variants.map((variant, idx) => (
                    <div
                      key={variant.id || idx}
                      className="p-3 sm:p-2.5 rounded-lg bg-surface-container-low border border-[#dfd7ca]/80 hover:border-[#D4AF37] transition-all grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-2 items-center"
                    >
                      {/* Weight Code */}
                      <div className="sm:col-span-3">
                        <label className="sm:hidden block text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                          Weight / Size *
                        </label>
                        <input
                          disabled={isFormDisabled}
                          type="text"
                          required
                          value={variant.weight}
                          onChange={(e) => handleVariantChange(idx, 'weight', e.target.value)}
                          placeholder="e.g. 250g, 500g, 1kg"
                          className="w-full px-2.5 py-1.5 text-xs rounded-md bg-white border border-[#dfd7ca] focus:border-primary focus:outline-none font-medium text-on-surface"
                        />
                      </div>

                      {/* English Label */}
                      <div className="sm:col-span-3">
                        <label className="sm:hidden block text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                          English Label
                        </label>
                        <input
                          disabled={isFormDisabled}
                          type="text"
                          value={variant.nameEn}
                          onChange={(e) => handleVariantChange(idx, 'nameEn', e.target.value)}
                          placeholder="e.g. 250g Artisanal Jar"
                          className="w-full px-2.5 py-1.5 text-xs rounded-md bg-white border border-[#dfd7ca] focus:border-primary focus:outline-none font-serif text-on-surface"
                        />
                      </div>

                      {/* Arabic Label */}
                      <div className="sm:col-span-3">
                        <label className="sm:hidden block text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                          Arabic Label (عربي)
                        </label>
                        <input
                          disabled={isFormDisabled}
                          type="text"
                          dir="rtl"
                          value={variant.nameAr}
                          onChange={(e) => handleVariantChange(idx, 'nameAr', e.target.value)}
                          placeholder="مرطبان حرفي 250 جم"
                          className="w-full px-2.5 py-1.5 text-xs rounded-md bg-white border border-[#dfd7ca] focus:border-primary focus:outline-none font-serif text-on-surface text-right"
                        />
                      </div>

                      {/* Selling Price */}
                      <div className="sm:col-span-2">
                        <label className="sm:hidden block text-[10px] uppercase font-bold text-on-surface-variant mb-1">
                          Rate (AED) *
                        </label>
                        <div className="relative">
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-mono text-on-surface-variant font-bold">
                            AED
                          </span>
                          <input
                            disabled={isFormDisabled}
                            type="number"
                            min="0"
                            step="0.01"
                            required
                            value={variant.price}
                            onChange={(e) => handleVariantChange(idx, 'price', e.target.value)}
                            placeholder="0.00"
                            className="w-full pl-9 pr-2 py-1.5 text-xs rounded-md bg-white border border-[#dfd7ca] focus:border-primary focus:outline-none font-mono font-bold text-on-surface"
                          />
                        </div>
                      </div>

                      {/* Action */}
                      <div className="sm:col-span-1 flex items-center justify-end sm:justify-center">
                        <button
                          type="button"
                          disabled={isFormDisabled}
                          onClick={() => handleRemoveVariant(idx)}
                          className="p-1.5 rounded-md text-rose-600 hover:bg-rose-100/60 hover:text-rose-800 transition-colors"
                          title="Remove this weight tier"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete_outline</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 px-1 text-xs text-on-surface-variant">
                  <span className="text-[11px] font-sans">
                    💡 The customer's selected weight and custom rate will automatically sync through Bag, Drawer, and Checkout.
                  </span>
                  <button
                    type="button"
                    disabled={isFormDisabled}
                    onClick={handleAddVariant}
                    className="text-primary hover:underline font-semibold flex items-center gap-1 text-[11px]"
                  >
                    <span className="material-symbols-outlined text-[14px]">add</span>
                    <span>Add Another Tier</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm space-y-space-md">
            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-primary text-[20px]">photo_library</span>
              <span className="font-label-caps text-label-caps text-primary tracking-widest uppercase">Product Imagery</span>
            </div>
            
            <div className="p-space-lg rounded-xl bg-surface-container-low flex flex-col items-center justify-center text-center relative border-2 border-dashed border-[#dfd7ca] hover:border-[#D4AF37] transition-colors overflow-hidden">
              <input disabled={isFormDisabled} type="file" onChange={handleImageChange} accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10" />
              {imagePreview ? (
                <div className="relative w-40 h-40 bg-surface-container-low rounded-lg p-2 border border-[#D4AF37]/30 flex items-center justify-center">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-contain rounded-md filter drop-shadow-xs" />
                  {imageUploading && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                        <span className="w-8 h-8 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2">
                    <span className="material-symbols-outlined text-[24px]">cloud_upload</span>
                  </div>
                  <span className="font-title-md text-secondary">Upload Decanter Photography</span>
                  <p className="font-body-sm text-on-surface-variant max-w-xs mt-1">High-resolution JPG, PNG, WEBP (Max 20MB).</p>
                </>
              )}
            </div>

            {/* Additional Secondary Gallery Images */}
            <div className="pt-2 border-t border-surface-container-highest">
              <div className="flex items-center justify-between mb-2">
                <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">Gallery Photos (Quick View & Angles)</span>
                <span className="text-[10px] text-primary font-bold">{(formData.galleryImages || []).length} / 4 uploaded</span>
              </div>
              
              <div className="grid grid-cols-4 gap-2">
                {(formData.galleryImages || []).map((imgUrl, idx) => (
                  <div key={idx} className="relative aspect-square rounded-lg border border-[#D4AF37]/40 overflow-hidden group bg-surface-container-low p-1 flex items-center justify-center">
                    <img src={imgUrl} alt={`Gallery ${idx + 1}`} className="w-full h-full object-contain filter drop-shadow-xs" />
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(idx)}
                      className="absolute top-1 right-1 w-5 h-5 bg-red-600 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ×
                    </button>
                  </div>
                ))}
                
                {(formData.galleryImages || []).length < 4 && (
                  <label className="aspect-square rounded-lg border-2 border-dashed border-[#dfd7ca] hover:border-primary flex flex-col items-center justify-center cursor-pointer transition-colors text-center p-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleGalleryUpload}
                      disabled={isFormDisabled || galleryUploading}
                      className="hidden"
                    />
                    <span className="material-symbols-outlined text-primary text-lg">
                      {galleryUploading ? 'sync' : 'add_photo_alternate'}
                    </span>
                    <span className="text-[9px] text-on-surface-variant font-semibold mt-0.5">
                      {galleryUploading ? 'Uploading...' : 'Add Photo'}
                    </span>
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* Royal Cross-Sell Pairings ('You May Also Like') */}
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm space-y-space-md border border-[#D4AF37]/20">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[20px]">auto_awesome</span>
                <span className="font-label-caps text-label-caps text-primary tracking-widest uppercase">
                  Curated Royal Pairings ('You May Also Like')
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                  {(formData.curatedPairingProductIds || []).length} Selected (2–4 Recommended)
                </span>
                {(formData.curatedPairingProductIds || []).length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, curatedPairingProductIds: [] }))}
                    className="text-[11px] text-rose-700 hover:underline cursor-pointer font-semibold"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>
            
            <p className="font-body-sm text-on-surface-variant text-xs">
              Handpick specific companion delicacies and coffrets to be recommended on this product's detail page. If none are selected, relevant items from the same category are automatically displayed.
            </p>

            {/* Quick Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <div className="relative flex-1">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">search</span>
                <input
                  type="text"
                  value={pairingSearch}
                  onChange={(e) => setPairingSearch(e.target.value)}
                  placeholder="Filter companions by title, category, or SKU..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface-container-low text-xs text-on-surface focus:outline-none border border-transparent focus:border-primary transition-colors"
                />
              </div>
              <select
                value={pairingCategory}
                onChange={(e) => setPairingCategory(e.target.value)}
                className="px-3 py-2 rounded-lg bg-surface-container-low text-xs text-on-surface focus:outline-none border border-transparent focus:border-primary transition-colors cursor-pointer"
              >
                <option value="all">All Categories</option>
                {availableCategories.map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>

            {/* Product Grid / Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto p-2.5 bg-surface-container-low rounded-lg border border-surface-container-highest">
              {candidatePairingProducts.length === 0 ? (
                <div className="col-span-full py-8 text-center text-xs text-on-surface-variant">
                  No companion products found matching filter criteria.
                </div>
              ) : (
                candidatePairingProducts.map(p => {
                  const isSelected = (formData.curatedPairingProductIds || []).includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => togglePairingProduct(p.id)}
                      className={`p-2 rounded-lg text-left text-xs border transition-all flex items-center gap-2 cursor-pointer ${
                        isSelected
                          ? 'bg-[#4a0e17] text-white border-[#4a0e17] shadow-sm font-semibold'
                          : 'bg-white text-gray-800 border-gray-200 hover:border-[#D4AF37]'
                      }`}
                    >
                      <div className="w-10 h-10 rounded bg-gray-50 flex items-center justify-center overflow-hidden shrink-0 border border-gray-100">
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt={p.name} className="w-full h-full object-contain" />
                        ) : (
                          <span className="material-symbols-outlined text-gray-400 text-sm">inventory_2</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium text-[11px]">{p.name}</div>
                        <div className={`text-[10px] ${isSelected ? 'text-[#E5C158]' : 'text-gray-500'}`}>
                          AED {p.price || 0} • {p.category || 'Confectionery'}
                        </div>
                      </div>
                      <span className={`material-symbols-outlined text-[18px] shrink-0 ${isSelected ? 'text-[#E5C158]' : 'text-gray-300'}`}>
                        {isSelected ? 'check_circle' : 'add_circle'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col space-y-space-lg">
          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm space-y-space-md">
            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-secondary text-[20px]">payments</span>
              <span className="font-label-caps text-label-caps text-secondary tracking-widest uppercase">Pricing & Value (AED)</span>
            </div>
            
            <div className="space-y-4">
              {Array.isArray(formData.variants) && formData.variants.length > 0 && (
                <div className="p-2.5 rounded-lg bg-primary/5 border border-primary/20 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-primary text-[17px]">scale</span>
                    <span className="text-xs font-serif font-semibold text-primary">
                      {formData.variants.length} Custom Weight Tiers Active
                    </span>
                  </div>
                  <span className="text-[10px] text-primary/70 font-sans">
                    See details on left
                  </span>
                </div>
              )}

              <div className="space-y-1">
                <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Selling Price *</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant font-data-mono">AED</span>
                  <input disabled={isFormDisabled} required name="price" value={formData.price} onChange={handleChange} type="number" min="0" step="0.01" className="w-full pl-12 pr-4 py-space-sm rounded-lg bg-surface-container-low text-on-surface font-data-mono focus:bg-surface-container-lowest focus:outline-none transition-colors border border-transparent focus:border-primary disabled:opacity-50" placeholder="0.00" />
                </div>
              </div>
              
              <div className="space-y-1">
                <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Cost Price</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant font-data-mono">AED</span>
                  <input disabled={isFormDisabled} name="costPrice" value={formData.costPrice} onChange={handleChange} type="number" min="0" step="0.01" className="w-full pl-12 pr-4 py-space-sm rounded-lg bg-surface-container-low text-on-surface font-data-mono focus:bg-surface-container-lowest focus:outline-none transition-colors border border-transparent focus:border-primary disabled:opacity-50" placeholder="0.00" />
                </div>
                <p className="text-xs text-on-surface-variant">Internal cost. Will not be shown to customers.</p>
              </div>

              <div className="space-y-1 pt-2 border-t border-surface-container-highest">
                <div className="flex items-center justify-between">
                  <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Product Shipping Charge (AED)</label>
                  <span className="text-[10px] font-bold text-primary font-mono">
                    {Number(formData.shippingCharge) > 0 ? `AED ${formData.shippingCharge}` : 'Complimentary / Free'}
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant font-data-mono">AED</span>
                  <input
                    disabled={isFormDisabled}
                    name="shippingCharge"
                    value={formData.shippingCharge}
                    onChange={handleChange}
                    type="number"
                    min="0"
                    step="0.5"
                    className="w-full pl-12 pr-4 py-space-sm rounded-lg bg-surface-container-low text-on-surface font-data-mono focus:bg-surface-container-lowest focus:outline-none transition-colors border border-transparent focus:border-primary disabled:opacity-50"
                    placeholder="0.00 (Free)"
                  />
                </div>
                <p className="text-xs text-on-surface-variant">
                  Dedicated shipping fee for this item. Leave 0 or blank for complimentary delivery.
                </p>
              </div>

              <div className="pt-2 border-t border-surface-container-highest">
                <h4 className="font-label-caps text-label-caps text-secondary mb-2">Discount Promotion</h4>
                
                <div className="space-y-3">
                    <div className="space-y-1">
                        <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Discount Price</label>
                        <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant font-data-mono">AED</span>
                        <input disabled={isFormDisabled} name="discountPrice" value={formData.discountPrice} onChange={handleChange} type="number" min="0" step="0.01" className="w-full pl-12 pr-4 py-space-sm rounded-lg bg-surface-container-low text-on-surface font-data-mono focus:bg-surface-container-lowest focus:outline-none transition-colors border border-transparent focus:border-primary disabled:opacity-50" placeholder="0.00" />
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                            <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Start Date</label>
                            <input disabled={isFormDisabled} type="date" name="discountStartDate" value={formData.discountStartDate} onChange={handleChange} className="w-full px-2 py-space-sm rounded-lg bg-surface-container-low text-on-surface text-sm focus:bg-surface-container-lowest focus:outline-none transition-colors border border-transparent focus:border-primary disabled:opacity-50" />
                        </div>
                        <div className="space-y-1">
                            <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase">End Date</label>
                            <input disabled={isFormDisabled} type="date" name="discountEndDate" value={formData.discountEndDate} onChange={handleChange} className="w-full px-2 py-space-sm rounded-lg bg-surface-container-low text-on-surface text-sm focus:bg-surface-container-lowest focus:outline-none transition-colors border border-transparent focus:border-primary disabled:opacity-50" />
                        </div>
                    </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm space-y-space-md">
            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-secondary text-[20px]">inventory_2</span>
              <span className="font-label-caps text-label-caps text-secondary tracking-widest uppercase">Stock Logistics</span>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Current Stock *</label>
                <input disabled={isFormDisabled} required name="stock" value={formData.stock} onChange={handleChange} type="number" min="0" className="w-full px-space-md py-space-sm rounded-lg bg-surface-container-low text-on-surface font-data-mono focus:bg-surface-container-lowest focus:outline-none transition-colors border border-transparent focus:border-primary disabled:opacity-50" placeholder="0" />
              </div>
              <div className="space-y-1">
                <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase flex items-center gap-1">
                    Min Stock Alert
                    <span className="material-symbols-outlined text-[14px] text-amber-500" title="Triggers low stock alert when stock falls below this">warning</span>
                </label>
                <input disabled={isFormDisabled} name="minimumStockAlert" value={formData.minimumStockAlert} onChange={handleChange} type="number" min="0" className="w-full px-space-md py-space-sm rounded-lg bg-surface-container-low text-on-surface font-data-mono focus:bg-surface-container-lowest focus:outline-none transition-colors border border-transparent focus:border-primary disabled:opacity-50" placeholder="10" />
              </div>
            </div>

            <div className="pt-3 border-t border-surface-container-highest space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Stock Status (WooCommerce)</label>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  (formData.stockStatus === 'outofstock' || (formData.stock !== '' && Number(formData.stock) <= 0))
                    ? 'bg-rose-100 text-rose-800 border border-rose-200'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}>
                  {(formData.stockStatus === 'outofstock' || (formData.stock !== '' && Number(formData.stock) <= 0)) ? 'Out of Stock' : 'In Stock'}
                </span>
              </div>
              <select
                disabled={isFormDisabled}
                name="stockStatus"
                value={formData.stockStatus || ((formData.stock !== '' && Number(formData.stock) <= 0) ? 'outofstock' : 'instock')}
                onChange={handleChange}
                className="w-full px-space-md py-space-sm rounded-lg bg-surface-container-low text-on-surface font-body-md focus:bg-surface-container-lowest focus:outline-none transition-colors border border-transparent focus:border-primary disabled:opacity-50 cursor-pointer"
              >
                <option value="instock">In Stock (Accept Orders)</option>
                <option value="outofstock">Out of Stock (Halt Purchases)</option>
                <option value="onbackorder">On Backorder (Allow Pre-orders)</option>
              </select>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm space-y-space-md">
            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-secondary text-[20px]">visibility</span>
              <span className="font-label-caps text-label-caps text-secondary tracking-widest uppercase">Visibility, Badges & Merchandising</span>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase">Global Status</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input disabled={isFormDisabled} type="radio" name="status" value="active" checked={formData.status === 'active'} onChange={handleChange} className="w-4 h-4 text-primary bg-surface-container-low border-gray-300 focus:ring-primary disabled:opacity-50" />
                    <span className="text-sm text-on-surface font-medium">Published (Visible)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input disabled={isFormDisabled} type="radio" name="status" value="inactive" checked={formData.status === 'inactive'} onChange={handleChange} className="w-4 h-4 text-primary bg-surface-container-low border-gray-300 focus:ring-primary disabled:opacity-50" />
                    <span className="text-sm text-on-surface font-medium">Draft (Hidden)</span>
                  </label>
                </div>
              </div>

              {/* WoodMart Storefront Badge Ribbon */}
              <div className="space-y-1 pt-3 border-t border-surface-container-highest">
                <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase">WoodMart Storefront Badge Ribbon</label>
                <select
                  disabled={isFormDisabled}
                  name="badge"
                  value={formData.badge || 'none'}
                  onChange={handleChange}
                  className="w-full px-space-md py-space-sm rounded-lg bg-surface-container-low text-on-surface font-body-md focus:bg-surface-container-lowest focus:outline-none transition-colors border border-transparent focus:border-primary disabled:opacity-50 cursor-pointer"
                >
                  <option value="none">None (Standard Display)</option>
                  <option value="hot">🔥 HOT (Trending / Gift Atelier)</option>
                  <option value="sale">🏷️ SALE (Limited Reserve Promotion)</option>
                  <option value="new">✨ NEW (Fresh Harvest Batch)</option>
                  <option value="bestseller">👑 BESTSELLER (Royal Signature)</option>
                </select>
              </div>

              {/* Homepage Featured Showcase */}
              <div className="space-y-2 pt-3 border-t border-surface-container-highest">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    disabled={isFormDisabled}
                    type="checkbox"
                    name="isFeatured"
                    checked={Boolean(formData.isFeatured)}
                    onChange={handleChange}
                    className="w-4 h-4 rounded text-primary bg-surface-container-low border-gray-300 focus:ring-primary disabled:opacity-50"
                  />
                  <div className="flex flex-col">
                    <span className="text-sm text-secondary font-bold">Feature in Royal Showcase</span>
                    <span className="text-xs text-on-surface-variant">Prioritize this creation in the WoodMart homepage tabbed showcase.</span>
                  </div>
                </label>
              </div>

              <div className="space-y-2 pt-3 border-t border-surface-container-highest">
                 <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase">VIP Access</label>
                 <label className="flex items-center gap-2 cursor-pointer">
                    <input disabled={isFormDisabled} type="checkbox" name="isVip" checked={formData.isVip} onChange={handleChange} className="w-4 h-4 rounded text-primary bg-surface-container-low border-gray-300 focus:ring-primary disabled:opacity-50" />
                    <div className="flex flex-col">
                        <span className="text-sm text-primary font-bold">VIP Reserve Exclusive</span>
                        <span className="text-xs text-on-surface-variant">Only authenticated Sovereign Patrons can view and purchase.</span>
                    </div>
                  </label>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-[#F4EFEB]">
            {isEditMode ? (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  disabled={isFormDisabled}
                  onClick={handleDeleteProduct}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-semibold uppercase tracking-wider transition-all disabled:opacity-50 w-full sm:w-auto active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">delete</span>
                  <span>Delete Product</span>
                </button>
                <button
                  type="button"
                  disabled={isFormDisabled}
                  onClick={handleDuplicateProduct}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-[#111111] bg-[#F8F8F7] hover:bg-[#EEEEEE] border border-[#E0E0E0] text-xs font-semibold uppercase tracking-wider transition-all disabled:opacity-50 w-full sm:w-auto active:scale-95 cursor-pointer font-blanka"
                >
                  <span className="material-symbols-outlined text-[18px]">content_copy</span>
                  <span>Duplicate</span>
                </button>
              </div>
            ) : <div />}

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => navigate('/admin/products')}
                className="px-4 py-2.5 border border-[#e8e2d8] text-[#6B5E5E] hover:bg-[#FAF7F2] rounded-lg text-xs font-semibold uppercase tracking-wider w-full sm:w-auto cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={isFormDisabled}
                type="submit"
                className="flex items-center gap-space-2xs px-6 py-2.5 rounded-lg font-title-md text-body-md text-white bg-[#4a0e17] hover:bg-[#3d0b13] shadow-sm active:scale-[0.98] transition-all disabled:opacity-50 w-full justify-center sm:w-auto cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] text-[#E5C158]">verified</span>
                <span>{saving ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Create Product')}</span>
              </button>
            </div>
          </div>
          
        </div>
      </div>
    </form>
  );
};

export default ProductEdit;
