import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams, useLocation, Link } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { useCategories, defaultCategoriesList } from '../../hooks/useCategories';
import { useCollections, defaultCollectionsList } from '../../hooks/useCollections';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useLocalization } from '../../context/LocalizationContext';
import { getOptimizedImageUrl } from '../../services/cloudinary';
import toast from 'react-hot-toast';

const DEFAULT_FALLBACK_BRANDS = [
  'Rolex',
  'Patek Philippe',
  'Audemars Piguet',
  'A. Lange & Söhne',
  'Vacheron Constantin',
  'Cartier',
  'Omega',
  'Breitling',
  'IWC Schaffhausen',
  'Jaeger-LeCoultre',
  'Tudor',
  'Panerai',
  'Richard Mille',
  'F.P. Journe',
  'Grand Seiko',
  'Hublot',
  'Zenith',
  'Chopard',
  'Breguet',
  'Blancpain',
  'Roberto Coin',
  'Chanel',
  'Other Luxury Watchmaker'
];

export const LUXURY_BRANDS = DEFAULT_FALLBACK_BRANDS;

const WATCH_CONDITIONS = [
  'Mint Certified Pre-Owned (9.8/10)',
  'Unworn / New in Box',
  'Excellent Condition (9.5/10)',
  'Very Good Condition (9.0/10)',
  'Vintage Collector Grade'
];

const BOX_AND_PAPERS_OPTIONS = [
  'Original Presentation Box & Guarantee Card',
  'Atelier Presentation Box & Certification Dossier',
  'Original Papers Only',
  'Original Presentation Box Only',
  'Watch Only (Certified Authentic)'
];

const WARRANTY_OPTIONS = [
  '2-Year Global Mechanical Warranty',
  'Manufacturer 5-Year International Warranty Active',
  'Manufacturer Balance of Warranty + Atelier Extension',
  '1-Year Vintage Mechanical Guarantee'
];

const WATCH_BADGES = [
  { value: 'none', label: 'None (Standard Display)' },
  { value: 'CERTIFIED PRE-OWNED', label: '🛡️ Certified Pre-Owned' },
  { value: 'UNWORN VAULT SELECTION', label: '✨ Unworn Vault Selection' },
  { value: 'VINTAGE RARITY', label: '👑 Vintage Horology Rarity' },
  { value: 'GRAND COMPLICATION', label: '⚙️ Grand Complication' },
  { value: 'LIMITED EDITION', label: '⭐ Limited Edition / Numbered' },
  { value: 'BESTSELLER', label: '🔥 Bestselling Timepiece' },
  { value: 'SALE', label: '🏷️ Private Sale Privilege' }
];

export const DEFAULT_GUARANTEE_BADGES = [
  { icon: 'security', title: '2-Year Warranty', subtitle: 'Store Guarantee' },
  { icon: 'verified_user', title: '100% Authentic', subtitle: 'Swiss Certified Watchmakers' },
  { icon: 'local_shipping', title: 'Armored Transit', subtitle: 'Fully Insured Express Courier' }
];

export const GUARANTEE_ICON_OPTIONS = [
  { value: 'security', label: 'Shield / Security (Warranty)' },
  { value: 'verified_user', label: 'Verified Shield (Authenticity)' },
  { value: 'local_shipping', label: 'Armored Van (Transit / Shipping)' },
  { value: 'shield', label: 'Shield Outline (Protection)' },
  { value: 'workspace_premium', label: 'Medal of Excellence' },
  { value: 'lock', label: 'Vault Lock (Security)' },
  { value: 'flight_takeoff', label: 'Air Express Courier' },
  { value: 'military_tech', label: 'Certification Ribbon' },
  { value: 'diamond', label: 'Gem / Haute Horlogerie' },
  { value: 'published_with_changes', label: 'Full Atelier Service' }
];

export const DEFAULT_INSPECTION_CHECKLIST = [
  {
    category: '1. Authenticity & Diagnostics',
    items: [
      'Serial & Reference Verification',
      'Lost & Stolen Registry Clearance',
      'Dial & Hand Originality Check',
      'Case & Bezel Geometry Analysis'
    ]
  },
  {
    category: '2. Mechanical Performance',
    items: [
      '5-Position Chronometer Timing',
      'Amplitude & Beat Error Benchmarking',
      'Full Power Reserve Verification',
      'Demagnetization Treatment'
    ]
  },
  {
    category: '3. Water Resistance & Seal',
    items: [
      'Vacuum & Pressure Testing',
      'Crown Gasket & Tube Inspection',
      'Case Back Seal Replacement',
      'Bracelet Tension & Clasp Locking Test'
    ]
  }
];

const ProductEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { products, fetchProducts, getProductById, addProduct, updateProduct, deleteProduct } = useProducts();
  const { categories, fetchCategories } = useCategories();
  const { collections, fetchCollections } = useCollections();
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [videoUploading, setVideoUploading] = useState(false);
  const [storyVideoUploading, setStoryVideoUploading] = useState(false);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [imagePreview, setImagePreview] = useState('');
  const [pairingSearch, setPairingSearch] = useState('');
  const [pairingCategory, setPairingCategory] = useState('all');

  // Dynamic Site Content Brands & Currency Integration
  const { content, updateSiteContent } = useSiteContent();
  const { currency } = useLocalization();
  const currencyCode = content?.integrations?.defaultCurrency || content?.identity?.defaultCurrency || currency || 'USD';
  const [showQuickAddBrand, setShowQuickAddBrand] = useState(false);
  const [quickBrandName, setQuickBrandName] = useState('');
  const [quickBrandOrigin, setQuickBrandOrigin] = useState('Switzerland');

  const [formData, setFormData] = useState({
    name: '',
    brand: 'Rolex',
    model: '',
    referenceNumber: '',
    sku: '',
    category: "Men's Watches",
    collection: 'Available Now',
    collections: ['Available Now'],
    description: '',

    // Horology Technical Specifications
    caseSize: '40mm',
    caseMaterial: 'Oystersteel',
    dialColor: 'Black Factory Dial',
    bezel: 'Ceramic Cerachrom',
    movement: 'In-House Automatic Calibre',
    powerReserve: '70 Hours',
    waterResistance: '100m / 330ft',
    bracelet: 'Oystersteel with Oysterclasp & Easylink',

    // Provenance & Condition
    condition: 'Mint Certified Pre-Owned (9.8/10)',
    boxAndPapers: 'Original Presentation Box & Guarantee Card',
    warranty: '2-Year Global Mechanical Warranty',
    productionYear: '2023',
    complications: 'Date, Luminescent Indices',

    // Pricing & Inventory
    price: '',
    costPrice: '',
    discountPrice: '',
    discountStartDate: '',
    discountEndDate: '',
    shippingCharge: '',
    taxClass: 'standard',
    stock: '',
    minimumStockAlert: '1',
    stockStatus: 'instock',
    status: 'active',
    isVip: false,
    badge: 'CERTIFIED PRE-OWNED',
    isFeatured: false,
    imageUrl: '',
    videoUrl: '',
    storyVideoUrl: '',
    galleryImages: [],
    variants: [],
    curatedPairingProductIds: [],
    customSpecifications: [],
    customProvenance: [],

    // Horology Guarantee Highlights Strip (Image 1)
    guaranteeBadges: DEFAULT_GUARANTEE_BADGES,

    // 30-Point Inspection Protocol & Stamp
    showInspectionStamp: true,
    inspectionStampText: '30-Point Certified',
    inspectionProtocolTitle: 'Master Watchmaker 30-Point Certification',
    inspectionProtocolSubtitle: 'CERTIFIED PRE-OWNED PROTOCOL',
    inspectionProtocolDescription: '',
    inspectionChecklist: DEFAULT_INSPECTION_CHECKLIST,

    // Storefront Availability & Concierge (Image 2)
    availabilityBadgeText: 'Ready to Ship',
    conciergePhone: '',
    conciergeLabel: 'Need advice on this reference?'
  });

  useEffect(() => {
    fetchCategories();
    fetchCollections();
    fetchProducts();
  }, []);

  // Compute available categories (Feature taxonomy)
  const availableCategories = useMemo(() => {
    const defaults = defaultCategoriesList;
    const activeFromDb = (categories || []).filter(c => !c.isDeleted && c.name);
    const seen = new Set();
    const result = [];

    activeFromDb.forEach(c => {
      const k = c.name.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        result.push({ id: c.id, name: c.name });
      }
    });

    defaults.forEach(name => {
      const k = name.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        result.push({ id: `default-${k}`, name });
      }
    });

    if (formData.category && !seen.has(formData.category.toLowerCase())) {
      result.push({ id: `custom-${formData.category}`, name: formData.category, isLegacy: true });
    }

    return result;
  }, [categories, formData.category]);

  // Compute available collections (Product groupings)
  const availableCollections = useMemo(() => {
    const defaults = defaultCollectionsList;
    const activeFromDb = (collections || []).filter(c => !c.isDeleted && c.name);
    const seen = new Set();
    const result = [];

    activeFromDb.forEach(c => {
      const k = c.name.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        result.push({ id: c.id, name: c.name });
      }
    });

    defaults.forEach(name => {
      const k = name.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        result.push({ id: `col-default-${k}`, name });
      }
    });

    if (formData.collection && !seen.has(formData.collection.toLowerCase())) {
      result.push({ id: `col-custom-${formData.collection}`, name: formData.collection, isLegacy: true });
    }

    return result;
  }, [collections, formData.collection]);

  // Compute dynamic brands from Site Content & Brand Studio
  const availableBrands = useMemo(() => {
    const configured = (content?.brands || [])
      .filter(b => b && b.isActive !== false && b.name)
      .map(b => b.name);
    const base = configured.length > 0 ? configured : DEFAULT_FALLBACK_BRANDS;
    const all = Array.from(new Set([...base, formData.brand])).filter(Boolean);
    return all.sort((a, b) => a.localeCompare(b));
  }, [content?.brands, formData.brand]);

  const handleQuickAddBrand = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!quickBrandName.trim()) {
      toast.error('Brand name is required.');
      return;
    }
    const cleanName = quickBrandName.trim();
    const cleanOrigin = quickBrandOrigin.trim() || 'Switzerland';
    const brandId = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    const newBrandObj = {
      id: `brand-${brandId}-${Date.now()}`,
      name: cleanName,
      origin: cleanOrigin,
      website: '',
      initial: cleanName.charAt(0).toUpperCase(),
      link: `/collections?brand=${encodeURIComponent(cleanName)}`,
      isActive: true
    };

    const existingBrands = content?.brands || [];
    const updatedBrands = [...existingBrands, newBrandObj];
    setFormData(prev => ({ ...prev, brand: cleanName }));
    setQuickBrandName('');
    setShowQuickAddBrand(false);

    try {
      if (updateSiteContent) {
        await updateSiteContent({ ...content, brands: updatedBrands });
      }
      toast.success(`Brand "${cleanName}" added and selected!`);
    } catch (err) {
      console.warn('Network sync for new brand pending:', err);
      toast.success(`Brand "${cleanName}" selected.`);
    }
  };

  useEffect(() => {
    if (isEditMode) {
      const loadProduct = async () => {
        try {
          const prod = await getProductById(id);
          if (prod) {
            setFormData({
              ...prod,
              brand: prod.brand || (prod.name ? prod.name.split(' ')[0] : 'Rolex'),
              model: prod.model || '',
              referenceNumber: prod.referenceNumber || '',
              category: prod.category || "Men's Watches",
              collection: prod.collection || 'Available Now',
              collections: Array.isArray(prod.collections) && prod.collections.length > 0 
                ? prod.collections 
                : [prod.collection || 'Available Now'],
              caseSize: prod.caseSize || '40mm',
              caseMaterial: prod.caseMaterial || 'Oystersteel',
              dialColor: prod.dialColor || 'Black Factory Dial',
              bezel: prod.bezel || 'Ceramic Cerachrom',
              movement: prod.movement || 'In-House Automatic Calibre',
              powerReserve: prod.powerReserve || '70 Hours',
              waterResistance: prod.waterResistance || '100m / 330ft',
              bracelet: prod.bracelet || 'Oystersteel with Oysterclasp & Easylink',
              condition: prod.condition || 'Mint Certified Pre-Owned (9.8/10)',
              boxAndPapers: prod.boxAndPapers || 'Original Presentation Box & Guarantee Card',
              warranty: prod.warranty || '2-Year Global Mechanical Warranty',
              productionYear: prod.productionYear || prod.year || '2023',
              complications: prod.complications || 'Date, Luminescent Indices',
              price: prod.price || '',
              costPrice: prod.costPrice || '',
              discountPrice: prod.discountPrice || '',
              shippingCharge: prod.shippingCharge !== undefined ? prod.shippingCharge : '',
              discountStartDate: prod.discountStartDate || '',
              discountEndDate: prod.discountEndDate || '',
              stock: prod.stock || '',
              minimumStockAlert: prod.minimumStockAlert !== undefined ? prod.minimumStockAlert : '1',
              badge: prod.badge || 'CERTIFIED PRE-OWNED',
              isFeatured: Boolean(prod.isFeatured),
              isVip: Boolean(prod.isVip || prod.vip),
              variants: Array.isArray(prod.variants) ? prod.variants : [],
              galleryImages: Array.isArray(prod.galleryImages) ? prod.galleryImages : [],
              videoUrl: prod.videoUrl || prod.video || '',
              storyVideoUrl: prod.storyVideoUrl || prod.storyVideo || prod.wristReelUrl || '',
              curatedPairingProductIds: Array.isArray(prod.curatedPairingProductIds) ? prod.curatedPairingProductIds : [],
              customSpecifications: Array.isArray(prod.customSpecifications) 
                ? prod.customSpecifications 
                : (Array.isArray(prod.customSpecs) ? prod.customSpecs : []),
              customProvenance: Array.isArray(prod.customProvenance) 
                ? prod.customProvenance 
                : [],
              guaranteeBadges: Array.isArray(prod.guaranteeBadges) && prod.guaranteeBadges.length > 0
                ? prod.guaranteeBadges
                : DEFAULT_GUARANTEE_BADGES,
              showInspectionStamp: prod.showInspectionStamp !== undefined ? Boolean(prod.showInspectionStamp) : true,
              inspectionStampText: prod.inspectionStampText || '30-Point Certified',
              inspectionProtocolTitle: prod.inspectionProtocolTitle || 'Master Watchmaker 30-Point Certification',
              inspectionProtocolSubtitle: prod.inspectionProtocolSubtitle || 'CERTIFIED PRE-OWNED PROTOCOL',
              inspectionProtocolDescription: prod.inspectionProtocolDescription || '',
              inspectionChecklist: Array.isArray(prod.inspectionChecklist) && prod.inspectionChecklist.length > 0
                ? prod.inspectionChecklist
                : DEFAULT_INSPECTION_CHECKLIST,
              availabilityBadgeText: prod.availabilityBadgeText || 'Ready to Ship',
              conciergePhone: prod.conciergePhone || '',
              conciergeLabel: prod.conciergeLabel || 'Need advice on this reference?'
            });
            if (prod.imageUrl) setImagePreview(prod.imageUrl);
          } else {
            setNotFound(true);
            setError('Timepiece not found in vault registry.');
          }
        } catch (err) {
          toast.error(err?.message || 'Error loading product');
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      loadProduct();
    } else if (location.state?.duplicatedProduct) {
      const { id: _ignoredDupId, ...dup } = location.state.duplicatedProduct;
      setFormData(prev => ({
        ...prev,
        ...dup,
        id: undefined,
        sku: dup.sku ? (dup.sku.endsWith('-COPY') ? dup.sku : `${dup.sku}-COPY`) : '',
        name: (dup.name || 'Watch').endsWith('(Copy)') ? (dup.name || 'Watch') : `${dup.name || 'Watch'} (Copy)`,
        variants: Array.isArray(dup.variants) ? [...dup.variants] : [],
        galleryImages: Array.isArray(dup.galleryImages) ? [...dup.galleryImages] : [],
        videoUrl: dup.videoUrl || dup.video || '',
        storyVideoUrl: dup.storyVideoUrl || dup.storyVideo || dup.wristReelUrl || '',
        curatedPairingProductIds: Array.isArray(dup.curatedPairingProductIds) ? [...dup.curatedPairingProductIds] : [],
        customSpecifications: Array.isArray(dup.customSpecifications) ? [...dup.customSpecifications] : [],
        customProvenance: Array.isArray(dup.customProvenance) ? [...dup.customProvenance] : [],
        guaranteeBadges: Array.isArray(dup.guaranteeBadges) ? JSON.parse(JSON.stringify(dup.guaranteeBadges)) : DEFAULT_GUARANTEE_BADGES,
        showInspectionStamp: dup.showInspectionStamp !== undefined ? Boolean(dup.showInspectionStamp) : true,
        inspectionStampText: dup.inspectionStampText || '30-Point Certified',
        inspectionProtocolTitle: dup.inspectionProtocolTitle || 'Master Watchmaker 30-Point Certification',
        inspectionProtocolSubtitle: dup.inspectionProtocolSubtitle || 'CERTIFIED PRE-OWNED PROTOCOL',
        inspectionProtocolDescription: dup.inspectionProtocolDescription || '',
        inspectionChecklist: Array.isArray(dup.inspectionChecklist) ? JSON.parse(JSON.stringify(dup.inspectionChecklist)) : DEFAULT_INSPECTION_CHECKLIST,
        availabilityBadgeText: dup.availabilityBadgeText || 'Ready to Ship',
        conciergePhone: dup.conciergePhone || '',
        conciergeLabel: dup.conciergeLabel || 'Need advice on this reference?'
      }));
      if (dup.imageUrl) setImagePreview(dup.imageUrl);
      setLoading(false);
    }
  }, [id, location.state]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => {
      const next = {
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      };
      // Automated Stock Status sync
      if (name === 'stock') {
        const valNum = parseInt(value, 10);
        if (!isNaN(valNum)) {
          next.stockStatus = valNum <= 0 ? 'outofstock' : 'instock';
        }
      }
      return next;
    });
  };

  const handleDuplicateProduct = () => {
    navigate('/admin/products/edit', {
      state: {
        duplicatedProduct: {
          ...formData,
          id: undefined,
          sku: formData.sku || 'REF',
          createdAt: undefined,
          updatedAt: undefined
        }
      }
    });
    toast.success("Watch draft duplicated. Review and click 'Create Product' to save.");
  };

  const handleDeleteProduct = async () => {
    if (!id) return;
    if (window.confirm(`Are you sure you want to permanently remove '${formData.name}' from the inventory archive?`)) {
      try {
        await deleteProduct(id, formData.imageUrl);
        toast.success("Timepiece removed from inventory");
        navigate('/admin/products');
      } catch (err) {
        toast.error("Failed to delete timepiece: " + err.message);
      }
    }
  };

  // Image Upload Handlers
  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 20 * 1024 * 1024) {
        toast.error("Maximum image size is 20 MB. Please compress your photography.");
        return;
      }

      setImagePreview(URL.createObjectURL(file));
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

        if (!response.ok) throw new Error('Failed to upload image to Cloudinary');
        const data = await response.json();
        const optimizedUrl = getOptimizedImageUrl(data.secure_url);
        setFormData(prev => ({ ...prev, imageUrl: optimizedUrl }));
        toast.success("Primary watch photography uploaded successfully");
      } catch (err) {
        toast.error("Image upload failed: " + err.message);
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
        toast.error("Maximum 4 gallery angles allowed per timepiece.");
        return;
      }

      setGalleryUploading(true);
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

        if (!response.ok) throw new Error('Failed to upload gallery angle');
        const data = await response.json();
        const optimizedUrl = getOptimizedImageUrl(data.secure_url);
        setFormData(prev => ({
          ...prev,
          galleryImages: [...(prev.galleryImages || []), optimizedUrl]
        }));
        toast.success("Horological angle added to gallery");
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

  // Video Upload Handlers (Cloudinary / Direct URL)
  const handleVideoUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 100 * 1024 * 1024) {
        toast.error("Maximum video size is 100 MB. Please compress your video asset.");
        return;
      }

      setVideoUploading(true);

      try {
        const uploadPreset = content?.integrations?.cloudinaryUploadPreset || 'store_preset';
        const cloudName = content?.integrations?.cloudinaryCloudName || 'dwbrabkha';
        const uploadFormData = new FormData();
        uploadFormData.append('file', file);
        uploadFormData.append('upload_preset', uploadPreset);

        const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/video/upload`, {
          method: 'POST',
          body: uploadFormData,
        });

        if (!response.ok) throw new Error('Failed to upload video to Cloudinary');
        const data = await response.json();
        setFormData(prev => ({ 
          ...prev, 
          videoUrl: data.secure_url,
          video: data.secure_url
        }));
        toast.success("Watch video / 360° showcase uploaded successfully");
      } catch (err) {
        toast.error("Video upload failed: " + err.message);
      } finally {
        setVideoUploading(false);
      }
    }
  };

  const handleRemoveVideo = () => {
    setFormData(prev => ({
      ...prev,
      videoUrl: '',
      video: ''
    }));
    toast.success("Watch video removed");
  };

  const handleStoryVideoUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 100 * 1024 * 1024) {
        toast.error("Maximum video size is 100 MB. Please compress your vertical reel asset.");
        return;
      }

      setStoryVideoUploading(true);

      try {
        const uploadPreset = content?.integrations?.cloudinaryUploadPreset || 'store_preset';
        const cloudName = content?.integrations?.cloudinaryCloudName || 'dwbrabkha';
        const uploadFormData = new FormData();
        uploadFormData.append('file', file);
        uploadFormData.append('upload_preset', uploadPreset);

        const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/video/upload`, {
          method: 'POST',
          body: uploadFormData,
        });

        if (!response.ok) throw new Error('Failed to upload vertical reel to Cloudinary');
        const data = await response.json();
        setFormData(prev => ({ 
          ...prev, 
          storyVideoUrl: data.secure_url
        }));
        toast.success("Vertical Wrist Reel / Story uploaded successfully");
      } catch (err) {
        toast.error("Reel upload failed: " + err.message);
      } finally {
        setStoryVideoUploading(false);
      }
    }
  };

  const handleRemoveStoryVideo = () => {
    setFormData(prev => ({
      ...prev,
      storyVideoUrl: ''
    }));
    toast.success("Vertical story video removed");
  };

  // Case Size Configuration Handlers
  const handleGenerateDefaultVariants = () => {
    const baseP = parseFloat(formData.price) || 0;
    const tiers = [
      {
        id: `var-36mm-${Date.now()}`,
        weight: '36mm',
        nameEn: '36mm Classic Midsize',
        price: baseP > 0 ? Math.round(baseP * 0.95) : 0
      },
      {
        id: `var-40mm-${Date.now()}`,
        weight: '40mm',
        nameEn: '40mm Contemporary Standard',
        price: baseP > 0 ? Math.round(baseP) : 0
      },
      {
        id: `var-42mm-${Date.now()}`,
        weight: '42mm',
        nameEn: '42mm Grand Presence',
        price: baseP > 0 ? Math.round(baseP * 1.08) : 0
      }
    ];

    setFormData(prev => ({
      ...prev,
      variants: tiers
    }));
    toast.success('Configured 3 Case Diameter variations (36mm / 40mm / 42mm).');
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
          price: ''
        }
      ]
    }));
  };

  const handleVariantChange = (index, field, value) => {
    setFormData(prev => {
      const updated = [...(prev.variants || [])];
      if (updated[index]) {
        updated[index] = { ...updated[index], [field]: value };
      }
      return { ...prev, variants: updated };
    });
  };

  const handleRemoveVariant = (index) => {
    setFormData(prev => {
      const updated = [...(prev.variants || [])];
      updated.splice(index, 1);
      return { ...prev, variants: updated };
    });
  };

  const handleClearVariants = () => {
    if (window.confirm('Revert to single standard reference?')) {
      setFormData(prev => ({ ...prev, variants: [] }));
      toast.success('Reset to single timepiece reference.');
    }
  };

  // Custom Specifications Handlers
  const handleAddCustomSpec = () => {
    setFormData(prev => ({
      ...prev,
      customSpecifications: [
        ...(prev.customSpecifications || []),
        { id: `spec-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`, label: '', value: '' }
      ]
    }));
  };

  const handleCustomSpecChange = (id, field, value) => {
    setFormData(prev => ({
      ...prev,
      customSpecifications: (prev.customSpecifications || []).map(item =>
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleRemoveCustomSpec = (id) => {
    setFormData(prev => ({
      ...prev,
      customSpecifications: (prev.customSpecifications || []).filter(item => item.id !== id)
    }));
  };

  // Custom Provenance Handlers
  const handleAddCustomProvenance = () => {
    setFormData(prev => ({
      ...prev,
      customProvenance: [
        ...(prev.customProvenance || []),
        { id: `prov-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`, label: '', value: '' }
      ]
    }));
  };

  const handleCustomProvenanceChange = (id, field, value) => {
    setFormData(prev => ({
      ...prev,
      customProvenance: (prev.customProvenance || []).map(item =>
        item.id === id ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleRemoveCustomProvenance = (id) => {
    setFormData(prev => ({
      ...prev,
      customProvenance: (prev.customProvenance || []).filter(item => item.id !== id)
    }));
  };

  // Guarantee Badges Handlers
  const handleGuaranteeBadgeChange = (index, field, value) => {
    setFormData(prev => {
      const list = Array.isArray(prev.guaranteeBadges) && prev.guaranteeBadges.length > 0
        ? [...prev.guaranteeBadges]
        : JSON.parse(JSON.stringify(DEFAULT_GUARANTEE_BADGES));
      while (list.length <= index) {
        list.push({ icon: 'verified_user', title: '', subtitle: '' });
      }
      list[index] = { ...list[index], [field]: value };
      return { ...prev, guaranteeBadges: list };
    });
  };

  const handleResetGuaranteeBadges = () => {
    setFormData(prev => ({
      ...prev,
      guaranteeBadges: JSON.parse(JSON.stringify(DEFAULT_GUARANTEE_BADGES))
    }));
    toast.success('Reset trust badges to atelier defaults.');
  };

  // Inspection Checklist Handlers
  const handleInspectionCategoryNameChange = (catIndex, value) => {
    setFormData(prev => {
      const list = Array.isArray(prev.inspectionChecklist) && prev.inspectionChecklist.length > 0
        ? [...prev.inspectionChecklist]
        : JSON.parse(JSON.stringify(DEFAULT_INSPECTION_CHECKLIST));
      if (list[catIndex]) {
        list[catIndex] = { ...list[catIndex], category: value };
      }
      return { ...prev, inspectionChecklist: list };
    });
  };

  const handleInspectionItemChange = (catIndex, itemIndex, value) => {
    setFormData(prev => {
      const list = Array.isArray(prev.inspectionChecklist) && prev.inspectionChecklist.length > 0
        ? [...prev.inspectionChecklist]
        : JSON.parse(JSON.stringify(DEFAULT_INSPECTION_CHECKLIST));
      if (list[catIndex] && Array.isArray(list[catIndex].items)) {
        const updatedItems = [...list[catIndex].items];
        updatedItems[itemIndex] = value;
        list[catIndex] = { ...list[catIndex], items: updatedItems };
      }
      return { ...prev, inspectionChecklist: list };
    });
  };

  const handleAddInspectionItem = (catIndex) => {
    setFormData(prev => {
      const list = Array.isArray(prev.inspectionChecklist) && prev.inspectionChecklist.length > 0
        ? [...prev.inspectionChecklist]
        : JSON.parse(JSON.stringify(DEFAULT_INSPECTION_CHECKLIST));
      if (list[catIndex]) {
        const currentItems = Array.isArray(list[catIndex].items) ? list[catIndex].items : [];
        list[catIndex] = { ...list[catIndex], items: [...currentItems, ''] };
      }
      return { ...prev, inspectionChecklist: list };
    });
  };

  const handleRemoveInspectionItem = (catIndex, itemIndex) => {
    setFormData(prev => {
      const list = Array.isArray(prev.inspectionChecklist) && prev.inspectionChecklist.length > 0
        ? [...prev.inspectionChecklist]
        : JSON.parse(JSON.stringify(DEFAULT_INSPECTION_CHECKLIST));
      if (list[catIndex] && Array.isArray(list[catIndex].items)) {
        const updatedItems = list[catIndex].items.filter((_, idx) => idx !== itemIndex);
        list[catIndex] = { ...list[catIndex], items: updatedItems };
      }
      return { ...prev, inspectionChecklist: list };
    });
  };

  const handleAddInspectionCategory = () => {
    setFormData(prev => {
      const list = Array.isArray(prev.inspectionChecklist) && prev.inspectionChecklist.length > 0
        ? [...prev.inspectionChecklist]
        : JSON.parse(JSON.stringify(DEFAULT_INSPECTION_CHECKLIST));
      const nextNum = list.length + 1;
      return {
        ...prev,
        inspectionChecklist: [
          ...list,
          {
            category: `${nextNum}. Horological Benchmark`,
            items: ['Initial Benchmark Verification']
          }
        ]
      };
    });
    toast.success('Added new inspection category column.');
  };

  const handleRemoveInspectionCategory = (catIndex) => {
    setFormData(prev => {
      const list = Array.isArray(prev.inspectionChecklist) ? prev.inspectionChecklist : [];
      if (list.length <= 1) {
        toast.error('Minimum 1 inspection category is required.');
        return prev;
      }
      const updated = list.filter((_, idx) => idx !== catIndex);
      return { ...prev, inspectionChecklist: updated };
    });
    toast.success('Inspection category removed.');
  };

  const handleResetInspectionChecklist = () => {
    setFormData(prev => ({
      ...prev,
      inspectionChecklist: JSON.parse(JSON.stringify(DEFAULT_INSPECTION_CHECKLIST)),
      inspectionProtocolTitle: 'Master Watchmaker 30-Point Certification',
      inspectionProtocolSubtitle: 'CERTIFIED PRE-OWNED PROTOCOL',
      inspectionProtocolDescription: ''
    }));
    toast.success('Reset inspection protocol to 30-point standards.');
  };

  // Curated Companion Pairings
  const candidatePairingProducts = useMemo(() => {
    return (products || []).filter(p => {
      if (id && p.id === id) return false;
      if (formData.sku && p.sku && p.sku.toUpperCase() === formData.sku.toUpperCase()) return false;
      if (pairingCategory !== 'all' && p.category !== pairingCategory && p.collection !== pairingCategory) return false;
      if (pairingSearch.trim()) {
        const q = pairingSearch.toLowerCase();
        const matchName = (p.name || '').toLowerCase().includes(q);
        const matchSku = (p.sku || '').toLowerCase().includes(q);
        const matchBrand = (p.brand || '').toLowerCase().includes(q);
        return matchName || matchSku || matchBrand;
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
          toast('4 companion accessories selected (recommended for luxury layout)', { icon: 'ℹ️' });
        }
        updated = [...current, pId];
      }
      return { ...prev, curatedPairingProductIds: updated };
    });
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      if (!formData.name || !formData.price || !formData.sku) {
        throw new Error('Please fill in all required fields (Product Title, Price, Reference/SKU)');
      }

      const p = parseFloat(formData.price) || 0;
      const dp = parseFloat(formData.discountPrice) || 0;

      if (dp > 0 && dp >= p) {
        throw new Error('Promotional Price must be less than Selling Price');
      }

      if (formData.discountStartDate && formData.discountEndDate) {
        if (new Date(formData.discountStartDate) > new Date(formData.discountEndDate)) {
          throw new Error('Discount Start Date must precede End Date');
        }
      }

      const normalizedSku = formData.sku ? formData.sku.trim().toUpperCase() : '';

      const allAssignedCollections = Array.from(new Set([
        formData.collection,
        ...(Array.isArray(formData.collections) ? formData.collections : [])
      ])).filter(Boolean);

      const cleanedVariants = Array.isArray(formData.variants)
        ? formData.variants
            .filter(v => (v.weight && String(v.weight).trim()) || (v.nameEn && String(v.nameEn).trim()))
            .map((v, i) => ({
              id: v.id || `var-${Date.now()}-${i}`,
              weight: String(v.weight || '').trim(),
              nameEn: String(v.nameEn || v.weight || '').trim(),
              price: parseFloat(v.price) || 0
            }))
        : [];

      const cleanedCustomSpecifications = Array.isArray(formData.customSpecifications)
        ? formData.customSpecifications
            .filter(item => item && (item.label?.trim() || item.value?.trim()))
            .map(item => ({
              id: item.id || `spec-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              label: item.label?.trim() || '',
              value: item.value?.trim() || ''
            }))
        : [];

      const cleanedCustomProvenance = Array.isArray(formData.customProvenance)
        ? formData.customProvenance
            .filter(item => item && (item.label?.trim() || item.value?.trim()))
            .map(item => ({
              id: item.id || `prov-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              label: item.label?.trim() || '',
              value: item.value?.trim() || ''
            }))
        : [];

      const cleanedGuaranteeBadges = Array.isArray(formData.guaranteeBadges)
        ? formData.guaranteeBadges.map(b => ({
            icon: (b.icon || 'verified').trim(),
            title: (b.title || '').trim(),
            subtitle: (b.subtitle || '').trim()
          }))
        : DEFAULT_GUARANTEE_BADGES;

      const cleanedInspectionChecklist = Array.isArray(formData.inspectionChecklist)
        ? formData.inspectionChecklist.map(cat => ({
            category: (cat.category || '').trim(),
            items: Array.isArray(cat.items)
              ? cat.items.map(i => (typeof i === 'string' ? i.trim() : (i.text || '').trim())).filter(Boolean)
              : []
          }))
        : DEFAULT_INSPECTION_CHECKLIST;

      const formattedData = {
        ...formData,
        sku: normalizedSku,
        price: p,
        collection: formData.collection || '',
        collections: allAssignedCollections,
        variants: cleanedVariants,
        customSpecifications: cleanedCustomSpecifications,
        customProvenance: cleanedCustomProvenance,
        guaranteeBadges: cleanedGuaranteeBadges,
        showInspectionStamp: formData.showInspectionStamp !== false,
        inspectionStampText: (formData.inspectionStampText || '30-Point Certified').trim(),
        inspectionProtocolTitle: (formData.inspectionProtocolTitle || 'Master Watchmaker 30-Point Certification').trim(),
        inspectionProtocolSubtitle: (formData.inspectionProtocolSubtitle || 'CERTIFIED PRE-OWNED PROTOCOL').trim(),
        inspectionProtocolDescription: (formData.inspectionProtocolDescription || '').trim(),
        inspectionChecklist: cleanedInspectionChecklist,
        availabilityBadgeText: (formData.availabilityBadgeText || 'Ready to Ship').trim(),
        conciergePhone: (formData.conciergePhone || '').trim(),
        conciergeLabel: (formData.conciergeLabel || 'Need advice on this reference?').trim(),
        costPrice: parseFloat(formData.costPrice) || 0,
        discountPrice: dp || null,
        shippingCharge: Math.max(0, parseFloat(formData.shippingCharge) || 0),
        stock: parseInt(formData.stock) || 0,
        stockStatus: (parseInt(formData.stock) <= 0) ? 'outofstock' : (formData.stockStatus || 'instock'),
        minimumStockAlert: parseInt(formData.minimumStockAlert) || 1,
        badge: formData.badge || 'CERTIFIED PRE-OWNED',
        isFeatured: Boolean(formData.isFeatured),
        isVip: Boolean(formData.isVip),
        galleryImages: Array.isArray(formData.galleryImages) ? formData.galleryImages : [],
        videoUrl: (formData.videoUrl || formData.video || '').trim(),
        video: (formData.videoUrl || formData.video || '').trim(),
        storyVideoUrl: (formData.storyVideoUrl || '').trim(),
        curatedPairingProductIds: Array.isArray(formData.curatedPairingProductIds) ? formData.curatedPairingProductIds : [],
        updatedAt: new Date().toISOString()
      };

      if (!isEditMode) {
        formattedData.createdAt = new Date().toISOString();
        await addProduct(formattedData);
      } else {
        await updateProduct(id, formattedData);
      }

      toast.success(isEditMode ? "Product updated in master vault" : "Product successfully cataloged");
      navigate('/admin/products');
    } catch (err) {
      if (err?.message?.includes('No document to update') || err?.code === 'not-found') {
        toast.error('This product was deleted and no longer exists in the database.');
        navigate('/admin/products');
        return;
      }
      toast.error(err?.message || 'Failed to save product');
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#111827] border-t-[#C5A880] animate-spin"></div>
        <span className="font-blanka text-xs text-[#8B5A2B] uppercase tracking-widest">Accessing Horological Archive...</span>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="flex flex-col w-full py-8 items-center justify-center">
        <div className="w-full max-w-lg bg-white rounded-2xl border border-[#E5E5E2] shadow-xs p-8 sm:p-10 text-center space-y-5">
          <div className="mx-auto w-14 h-14 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700">
            <span className="material-symbols-outlined text-[28px]">watch_off</span>
          </div>
          <div className="space-y-2">
            <span className="font-blanka text-[10px] tracking-widest text-[#8B5A2B] bg-[#C5A880]/15 px-2.5 py-1 rounded border border-[#C5A880]/30 font-semibold uppercase">
              404 • Vault Registry
            </span>
            <h1 className="font-caslon text-2xl sm:text-3xl font-semibold text-[#111827]">
              Timepiece Not Found
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
              No timepiece matching ID <span className="font-mono text-[#111827] bg-[#F4F4F3] px-1.5 py-0.5 rounded border border-[#E5E5E2]">{id}</span> exists in the vault registry. It may have been removed or the URL is incorrect.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/admin/products')}
              className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider text-white bg-[#8B5A2B] hover:bg-[#6F441F] shadow-xs transition-all font-blanka cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              <span>Back to Vault Inventory</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setNotFound(false);
                setError('');
                navigate('/admin/products/edit');
              }}
              className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider text-[#111827] bg-white border border-[#E5E5E2] hover:bg-[#F9F9F8] transition-colors font-blanka cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Add New Timepiece</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isFormDisabled = saving || imageUploading || galleryUploading || videoUploading || storyVideoUploading;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col w-full py-4 space-y-6">
      {/* Top Navigation Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-[#E5E5E2] shadow-xs">
        <div className="flex items-center gap-2">
          <button 
            disabled={isFormDisabled} 
            onClick={() => navigate('/admin/products')} 
            type="button" 
            className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#111827] hover:text-[#8B5A2B] transition-colors font-blanka cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Vault Inventory</span>
          </button>
          <span className="text-[#94A3B8]">•</span>
          {isEditMode && (
            <span className="font-mono text-xs bg-[#F4F4F3] text-[#111827] px-2.5 py-1 rounded border border-[#E5E5E2] font-semibold">
              {formData.sku}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="font-blanka text-xs text-[#8B5A2B] font-semibold uppercase tracking-wider">
            {isEditMode ? 'Curating Reference' : 'Cataloging New Product'}
          </span>
        </div>
      </div>

      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-caslon text-2xl sm:text-3xl font-semibold text-[#111827]">
              {isEditMode ? 'Edit Product' : 'Add Product'}
            </h1>
            <span className="font-blanka text-[10px] tracking-widest text-[#8B5A2B] bg-[#C5A880]/15 px-2.5 py-1 rounded border border-[#C5A880]/30 font-semibold uppercase">
              STORE ARCHIVE
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            Specify certified horological telemetry, movements, dials, case alloys, provenance documentation, and vault allocations.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button 
            disabled={isFormDisabled} 
            onClick={() => navigate('/admin/products')} 
            className="px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider text-[#64748B] bg-white border border-[#E5E5E2] hover:bg-[#F9F9F8] transition-colors disabled:opacity-50 font-blanka cursor-pointer" 
            type="button"
          >
            Discard
          </button>
          <button 
            disabled={isFormDisabled} 
            type="submit" 
            className="flex items-center gap-1.5 px-6 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider text-white bg-[#8B5A2B] hover:bg-[#6F441F] shadow-xs transition-all disabled:opacity-50 font-blanka cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] text-[#DFDDD1]">verified</span>
            <span>{saving ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Create Product')}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 text-rose-800 p-4 rounded-xl border border-rose-200 text-xs font-medium flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px]">error</span>
          <span>{error}</span>
        </div>
      )}

      {/* Main Form Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Master Identification, Specifications, Photos, Companions */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          
          {/* Card 1: Master Timepiece Identification */}
          <div className="bg-white p-6 rounded-xl border border-[#E5E5E2] shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E2]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#111827] text-[20px]">watch</span>
                <span className="font-blanka text-xs text-[#111827] tracking-wider uppercase font-semibold">
                  Master Timepiece Identification
                </span>
              </div>
              <span className="text-[11px] text-[#8B5A2B] font-medium font-blanka">Haute Horlogerie</span>
            </div>

            {/* Brand & Model Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                    Manufacture / Brand *
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowQuickAddBrand(!showQuickAddBrand)}
                      className="text-[10px] text-[#8B5A2B] font-blanka font-semibold uppercase hover:underline cursor-pointer"
                    >
                      {showQuickAddBrand ? 'Close' : '+ Add Brand'}
                    </button>
                    <span className="text-[#CCCCCC]">|</span>
                    <Link
                      to="/admin/site-content?tab=brands"
                      target="_blank"
                      className="text-[10px] text-[#64748B] font-blanka hover:text-[#111111] hover:underline"
                    >
                      Manage
                    </Link>
                  </div>
                </div>

                {showQuickAddBrand && (
                  <div className="p-3 bg-[#FBF9F5] border border-[#8B5A2B]/30 rounded-lg space-y-2 mb-2 animate-fadeIn">
                    <div className="text-[10px] font-blanka uppercase text-[#8B5A2B] font-bold">Register New Brand</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Brand Name (e.g. Tudor)"
                        value={quickBrandName}
                        onChange={(e) => setQuickBrandName(e.target.value)}
                        className="px-2.5 py-1.5 bg-white border border-[#D5D0C6] rounded text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Country (e.g. Switzerland)"
                        value={quickBrandOrigin}
                        onChange={(e) => setQuickBrandOrigin(e.target.value)}
                        className="px-2.5 py-1.5 bg-white border border-[#D5D0C6] rounded text-xs"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowQuickAddBrand(false)}
                        className="px-2.5 py-1 text-[10px] font-blanka text-[#666666] hover:bg-gray-200 rounded cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleQuickAddBrand}
                        className="px-3 py-1 text-[10px] font-blanka font-semibold uppercase bg-[#111111] text-white rounded hover:bg-[#333333] cursor-pointer"
                      >
                        Save &amp; Select
                      </button>
                    </div>
                  </div>
                )}

                <select
                  disabled={isFormDisabled}
                  required
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-semibold focus:border-[#111827] focus:outline-none transition-colors cursor-pointer"
                >
                  {availableBrands.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Model Family *
                </label>
                <input
                  disabled={isFormDisabled}
                  required
                  name="model"
                  value={formData.model}
                  onChange={handleChange}
                  type="text"
                  placeholder="e.g. Submariner Date / Nautilus / Daytona"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] focus:border-[#111827] focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Full Product Title (English) */}
            <div className="space-y-1">
              <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                Official Listing Title (English) *
              </label>
              <input 
                disabled={isFormDisabled} 
                required 
                name="name" 
                value={formData.name} 
                onChange={handleChange} 
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs font-semibold text-[#111827] focus:border-[#111827] focus:outline-none transition-colors font-caslon text-base" 
                placeholder="e.g. Rolex Submariner Date 126610LN Oystersteel 41mm" 
                type="text" 
              />
            </div>

            {/* Reference Number & SKU */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Reference Number *
                </label>
                <input 
                  disabled={isFormDisabled} 
                  required 
                  name="referenceNumber" 
                  value={formData.referenceNumber} 
                  onChange={handleChange} 
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-mono font-bold tracking-wider uppercase focus:border-[#111827] focus:outline-none transition-colors" 
                  type="text" 
                  placeholder="e.g. 126610LN" 
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Vault SKU / Inventory Code *
                </label>
                <input 
                  disabled={isFormDisabled} 
                  required 
                  name="sku" 
                  value={formData.sku} 
                  onChange={handleChange} 
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-mono uppercase tracking-wider focus:border-[#111827] focus:outline-none transition-colors" 
                  type="text" 
                  placeholder="e.g. RLX-SUB-001" 
                />
              </div>
            </div>

            {/* Category (Feature) and Collection (Grouping) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                    Category (Feature) *
                  </label>
                  <Link to="/admin/categories" className="text-[10px] text-[#8B5A2B] hover:underline font-blanka font-semibold">
                    + Manage
                  </Link>
                </div>
                <select 
                  disabled={isFormDisabled} 
                  required 
                  name="category" 
                  value={formData.category} 
                  onChange={handleChange} 
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-medium focus:border-[#111827] focus:outline-none transition-colors cursor-pointer"
                >
                  <option value="">Select Category Taxonomy</option>
                  {availableCategories.map(cat => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-[#64748B]">Classification taxonomy (e.g. Men's Watches, Chronographs)</p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                    Collection (Group) *
                  </label>
                  <Link to="/admin/collections" className="text-[10px] text-[#8B5A2B] hover:underline font-blanka font-semibold">
                    + Manage
                  </Link>
                </div>
                <select 
                  disabled={isFormDisabled} 
                  required 
                  name="collection" 
                  value={formData.collection} 
                  onChange={handleChange} 
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-medium focus:border-[#111827] focus:outline-none transition-colors cursor-pointer"
                >
                  <option value="">Select Curated Collection</option>
                  {availableCollections.map(col => (
                    <option key={col.id} value={col.name}>
                      {col.name}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-[#64748B]">Primary curated group (e.g. Rolex CPO, Available Now)</p>

                {/* Additional Multi-Collection Selector */}
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                      Also Feature in Collections (Multi-Select)
                    </label>
                    <span className="text-[10px] text-[#8B5A2B] font-mono">
                      {(formData.collections || []).length} Selected
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 p-2 bg-[#F8F8F7] rounded-lg border border-[#E5E5E2]">
                    {availableCollections.map(col => {
                      const isSelected = (formData.collections || []).includes(col.name) || formData.collection === col.name;
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => {
                            const current = new Set(formData.collections || []);
                            if (formData.collection) current.add(formData.collection);
                            if (current.has(col.name)) {
                              if (formData.collection !== col.name) {
                                current.delete(col.name);
                              }
                            } else {
                              current.add(col.name);
                            }
                            setFormData(prev => ({ ...prev, collections: Array.from(current) }));
                          }}
                          className={`px-2.5 py-1 rounded text-[11px] font-blanka font-semibold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer ${
                            isSelected
                              ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] shadow-xs'
                              : 'bg-white text-[#64748B] border border-[#E5E5E2] hover:border-[#8B5A2B]'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[13px] text-[#8B5A2B]">
                            {isSelected ? 'check_box' : 'check_box_outline_blank'}
                          </span>
                          <span>{col.name}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-[#64748B] mt-1">Check one or more collections to showcase this timepiece in multiple client-facing themes simultaneously.</p>
                </div>
              </div>
            </div>

            {/* Editorial Description (English) */}
            <div className="space-y-1 pt-2">
              <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                Editorial Review & Condition Summary (English)
              </label>
              <textarea 
                disabled={isFormDisabled} 
                name="description" 
                value={formData.description} 
                onChange={handleChange} 
                rows="3" 
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] focus:border-[#111827] focus:outline-none transition-colors resize-none leading-relaxed" 
                placeholder="The Rolex Submariner Date reference 126610LN features an updated 41mm Oystersteel case, unidirectional black Cerachrom bezel, and Rolex's state-of-the-art automatic calibre 3235 with a 70-hour power reserve."
              ></textarea>
            </div>
          </div>

          {/* Card 2: Horological Physical Specifications */}
          <div className="bg-white p-6 rounded-xl border border-[#E5E5E2] shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E2]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#111827] text-[20px]">tune</span>
                <span className="font-blanka text-xs text-[#111827] tracking-wider uppercase font-semibold">
                  Horological Specifications
                </span>
              </div>
              <span className="text-[11px] text-[#8B5A2B] font-blanka">Precision Engineering</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Case Diameter / Size
                </label>
                <input
                  disabled={isFormDisabled}
                  name="caseSize"
                  value={formData.caseSize}
                  onChange={handleChange}
                  type="text"
                  placeholder="e.g. 40mm / 41mm / 36mm"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-semibold focus:border-[#111827] focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Case Alloy / Material
                </label>
                <input
                  disabled={isFormDisabled}
                  name="caseMaterial"
                  value={formData.caseMaterial}
                  onChange={handleChange}
                  type="text"
                  placeholder="e.g. Oystersteel / 18k Rose Gold / Platinum"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-semibold focus:border-[#111827] focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Dial Color & Finish
                </label>
                <input
                  disabled={isFormDisabled}
                  name="dialColor"
                  value={formData.dialColor}
                  onChange={handleChange}
                  type="text"
                  placeholder="e.g. Black Lacquer / Sunburst Blue / Olive"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-semibold focus:border-[#111827] focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Bezel Structure
                </label>
                <input
                  disabled={isFormDisabled}
                  name="bezel"
                  value={formData.bezel}
                  onChange={handleChange}
                  type="text"
                  placeholder="e.g. Unidirectional Cerachrom / Fluted 18k"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-semibold focus:border-[#111827] focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Calibre / Movement
                </label>
                <input
                  disabled={isFormDisabled}
                  name="movement"
                  value={formData.movement}
                  onChange={handleChange}
                  type="text"
                  placeholder="e.g. Calibre 3235 Automatic / Manual-wind"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-semibold focus:border-[#111827] focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Power Reserve
                </label>
                <input
                  disabled={isFormDisabled}
                  name="powerReserve"
                  value={formData.powerReserve}
                  onChange={handleChange}
                  type="text"
                  placeholder="e.g. 70 Hours / 48 Hours"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-semibold focus:border-[#111827] focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Water Resistance Rating
                </label>
                <input
                  disabled={isFormDisabled}
                  name="waterResistance"
                  value={formData.waterResistance}
                  onChange={handleChange}
                  type="text"
                  placeholder="e.g. 300m / 1000ft / 100m"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-semibold focus:border-[#111827] focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Bracelet & Clasp
                </label>
                <input
                  disabled={isFormDisabled}
                  name="bracelet"
                  value={formData.bracelet}
                  onChange={handleChange}
                  type="text"
                  placeholder="e.g. Oyster Bracelet with Glidelock Clasp"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-semibold focus:border-[#111827] focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Custom Horological Specification Fields */}
            <div className="pt-4 border-t border-[#E5E5E2] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-blanka text-[11px] uppercase tracking-wider text-[#111827] font-semibold">
                    Custom Horological Fields
                  </h4>
                  <p className="text-[11px] text-[#64748B]">
                    Add bespoke horological specifications (e.g. Crystal, Lug Width, Frequency, Luminescence).
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isFormDisabled}
                  onClick={handleAddCustomSpec}
                  className="px-2.5 py-1.5 rounded-lg bg-[#F4F4F3] hover:bg-[#EAEAEA] text-[#111827] border border-[#E5E5E2] text-xs font-blanka font-semibold uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                  <span>Add Field</span>
                </button>
              </div>

              {(formData.customSpecifications || []).length > 0 ? (
                <div className="space-y-2">
                  {(formData.customSpecifications || []).map((spec, index) => (
                    <div key={spec.id || index} className="flex items-center gap-2 bg-[#FBF9F5] p-2.5 rounded-lg border border-[#E5E5E2]">
                      <div className="flex-1">
                        <input
                          type="text"
                          disabled={isFormDisabled}
                          placeholder="Field Name (e.g. Crystal)"
                          value={spec.label || ''}
                          onChange={(e) => handleCustomSpecChange(spec.id, 'label', e.target.value)}
                          className="w-full px-3 py-1.5 rounded bg-white border border-[#E5E5E2] text-xs text-[#111827] font-semibold focus:border-[#111827] focus:outline-none"
                        />
                      </div>
                      <div className="flex-[2]">
                        <input
                          type="text"
                          disabled={isFormDisabled}
                          placeholder="Value (e.g. Scratch-resistant Sapphire with AR coating)"
                          value={spec.value || ''}
                          onChange={(e) => handleCustomSpecChange(spec.id, 'value', e.target.value)}
                          className="w-full px-3 py-1.5 rounded bg-white border border-[#E5E5E2] text-xs text-[#111827] font-medium focus:border-[#111827] focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={isFormDisabled}
                        onClick={() => handleRemoveCustomSpec(spec.id)}
                        className="w-8 h-8 flex items-center justify-center text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                        title="Remove Field"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-3 border border-dashed border-[#E5E5E2] rounded-lg text-xs text-[#94A3B8]">
                  No custom specifications added. Click "+ Add Field" to create one.
                </div>
              )}
            </div>
          </div>

          {/* Card 3: Provenance & Certified Horology Verification */}
          <div className="bg-white p-6 rounded-xl border border-[#E5E5E2] shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E2]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#111827] text-[20px]">verified</span>
                <span className="font-blanka text-xs text-[#111827] tracking-wider uppercase font-semibold">
                  Provenance & Certified Verification
                </span>
              </div>
              <span className="text-[11px] text-[#8B5A2B] font-blanka">Authentication Standards</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Condition Grade
                </label>
                <input
                  disabled={isFormDisabled}
                  type="text"
                  name="condition"
                  value={formData.condition}
                  onChange={handleChange}
                  list="condition-options"
                  placeholder="e.g. Mint Certified Pre-Owned (9.8/10)"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-medium focus:border-[#111827] focus:outline-none transition-colors"
                />
                <datalist id="condition-options">
                  {WATCH_CONDITIONS.map(c => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Box & Original Papers
                </label>
                <input
                  disabled={isFormDisabled}
                  type="text"
                  name="boxAndPapers"
                  value={formData.boxAndPapers}
                  onChange={handleChange}
                  list="box-papers-options"
                  placeholder="e.g. Original Presentation Box & Guarantee Card"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-medium focus:border-[#111827] focus:outline-none transition-colors"
                />
                <datalist id="box-papers-options">
                  {BOX_AND_PAPERS_OPTIONS.map(opt => (
                    <option key={opt} value={opt} />
                  ))}
                </datalist>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Warranty Coverage
                </label>
                <input
                  disabled={isFormDisabled}
                  type="text"
                  name="warranty"
                  value={formData.warranty}
                  onChange={handleChange}
                  list="warranty-options"
                  placeholder="e.g. 2-Year Global Warranty"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-medium focus:border-[#111827] focus:outline-none transition-colors"
                />
                <datalist id="warranty-options">
                  {WARRANTY_OPTIONS.map(w => (
                    <option key={w} value={w} />
                  ))}
                </datalist>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Production Year / Period
                </label>
                <input
                  disabled={isFormDisabled}
                  name="productionYear"
                  value={formData.productionYear}
                  onChange={handleChange}
                  type="text"
                  placeholder="e.g. 2024 / 2023 / Circa 1999"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-semibold focus:border-[#111827] focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Horological Complications
                </label>
                <input
                  disabled={isFormDisabled}
                  name="complications"
                  value={formData.complications}
                  onChange={handleChange}
                  type="text"
                  placeholder="e.g. Chronograph, Date, Perpetual Calendar, Moonphase, Flyback"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-medium focus:border-[#111827] focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Custom Provenance & Verification Fields */}
            <div className="pt-4 border-t border-[#E5E5E2] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-blanka text-[11px] uppercase tracking-wider text-[#111827] font-semibold">
                    Custom Provenance & Verification Fields
                  </h4>
                  <p className="text-[11px] text-[#64748B]">
                    Add custom provenance records (e.g. Service Records, Previous Ownership, Archive Extract, Certificate ID).
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isFormDisabled}
                  onClick={handleAddCustomProvenance}
                  className="px-2.5 py-1.5 rounded-lg bg-[#F4F4F3] hover:bg-[#EAEAEA] text-[#111827] border border-[#E5E5E2] text-xs font-blanka font-semibold uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                  <span>Add Field</span>
                </button>
              </div>

              {(formData.customProvenance || []).length > 0 ? (
                <div className="space-y-2">
                  {(formData.customProvenance || []).map((item, index) => (
                    <div key={item.id || index} className="flex items-center gap-2 bg-[#FBF9F5] p-2.5 rounded-lg border border-[#E5E5E2]">
                      <div className="flex-1">
                        <input
                          type="text"
                          disabled={isFormDisabled}
                          placeholder="Field Name (e.g. Service Overhaul)"
                          value={item.label || ''}
                          onChange={(e) => handleCustomProvenanceChange(item.id, 'label', e.target.value)}
                          className="w-full px-3 py-1.5 rounded bg-white border border-[#E5E5E2] text-xs text-[#111827] font-semibold focus:border-[#111827] focus:outline-none"
                        />
                      </div>
                      <div className="flex-[2]">
                        <input
                          type="text"
                          disabled={isFormDisabled}
                          placeholder="Details (e.g. Complete manufacture service performed Oct 2024)"
                          value={item.value || ''}
                          onChange={(e) => handleCustomProvenanceChange(item.id, 'value', e.target.value)}
                          className="w-full px-3 py-1.5 rounded bg-white border border-[#E5E5E2] text-xs text-[#111827] font-medium focus:border-[#111827] focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={isFormDisabled}
                        onClick={() => handleRemoveCustomProvenance(item.id)}
                        className="w-8 h-8 flex items-center justify-center text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                        title="Remove Field"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-3 border border-dashed border-[#E5E5E2] rounded-lg text-xs text-[#94A3B8]">
                  No custom provenance fields added. Click "+ Add Field" to create one.
                </div>
              )}
            </div>
          </div>

          {/* Card: Horological Trust & Guarantee Badges (Image 1 Highlight Strip) */}
          <div className="bg-white p-6 rounded-xl border border-[#E5E5E2] shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E2]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#111827] text-[20px]">shield</span>
                <div>
                  <span className="font-blanka text-xs text-[#111827] tracking-wider uppercase font-semibold block">
                    Trust &amp; Guarantee Strip (3 Highlight Cards)
                  </span>
                  <span className="text-[11px] text-[#64748B]">
                    Customizable store guarantee &amp; delivery badges displayed directly beneath the watch media gallery
                  </span>
                </div>
              </div>
              <button
                type="button"
                disabled={isFormDisabled}
                onClick={handleResetGuaranteeBadges}
                className="text-[10px] text-[#8B5A2B] font-blanka font-semibold uppercase hover:underline cursor-pointer disabled:opacity-50"
              >
                Reset to Defaults
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[0, 1, 2].map((idx) => {
                const badge = (formData.guaranteeBadges && formData.guaranteeBadges[idx]) || {
                  icon: idx === 0 ? 'security' : idx === 1 ? 'verified_user' : 'local_shipping',
                  title: '',
                  subtitle: ''
                };
                return (
                  <div key={idx} className="p-3.5 bg-[#FBF9F5] border border-[#E5E5E2] rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-blanka text-[10px] uppercase font-bold text-[#8B5A2B]">
                        Badge #{idx + 1}
                      </span>
                      <span className="material-symbols-outlined text-[#111827] text-base">
                        {badge.icon || 'verified'}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] uppercase font-bold text-[#64748B]">Icon</label>
                      <select
                        disabled={isFormDisabled}
                        value={badge.icon || 'verified'}
                        onChange={(e) => handleGuaranteeBadgeChange(idx, 'icon', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded bg-white border border-[#E5E5E2] text-xs text-[#111827] font-medium focus:border-[#111827] focus:outline-none"
                      >
                        {GUARANTEE_ICON_OPTIONS.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] uppercase font-bold text-[#64748B]">Title</label>
                      <input
                        type="text"
                        disabled={isFormDisabled}
                        placeholder={idx === 0 ? '2-Year Warranty' : idx === 1 ? '100% Authentic' : 'Armored Transit'}
                        value={badge.title || ''}
                        onChange={(e) => handleGuaranteeBadgeChange(idx, 'title', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded bg-white border border-[#E5E5E2] text-xs text-[#111827] font-semibold focus:border-[#111827] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] uppercase font-bold text-[#64748B]">Subtitle / Guarantee</label>
                      <input
                        type="text"
                        disabled={isFormDisabled}
                        placeholder={idx === 0 ? 'Your Store Guarantee' : idx === 1 ? 'Swiss Certified Watchmakers' : 'Fully Insured Express Courier'}
                        value={badge.subtitle || ''}
                        onChange={(e) => handleGuaranteeBadgeChange(idx, 'subtitle', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded bg-white border border-[#E5E5E2] text-xs text-[#111827] font-normal focus:border-[#111827] focus:outline-none"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Card: 30-Point Inspection Protocol & Certification Stamp */}
          <div className="bg-white p-6 rounded-xl border border-[#E5E5E2] shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E5E5E2]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#111827] text-[20px]">fact_check</span>
                <div>
                  <span className="font-blanka text-xs text-[#111827] tracking-wider uppercase font-semibold block">
                    30-Point Inspection Protocol &amp; Image Stamp
                  </span>
                  <span className="text-[11px] text-[#64748B]">
                    Horological testing criteria, certification dossier descriptions, and image overlay badge
                  </span>
                </div>
              </div>
              <button
                type="button"
                disabled={isFormDisabled}
                onClick={handleResetInspectionChecklist}
                className="text-[10px] text-[#8B5A2B] font-blanka font-semibold uppercase hover:underline cursor-pointer disabled:opacity-50"
              >
                Reset to 30-Point Standards
              </button>
            </div>

            {/* Gallery Stamp Settings */}
            <div className="p-3.5 bg-[#FBF9F5] border border-[#E5E5E2] rounded-lg grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="flex items-center gap-2 cursor-pointer font-blanka text-xs text-[#111827] font-semibold">
                  <input
                    type="checkbox"
                    disabled={isFormDisabled}
                    name="showInspectionStamp"
                    checked={formData.showInspectionStamp !== false}
                    onChange={handleChange}
                    className="w-4 h-4 text-[#111827] accent-[#111827] rounded"
                  />
                  <span>Display "30-Point Certified" Stamp on Gallery Image</span>
                </label>
                <p className="text-[10px] text-[#64748B] mt-0.5 ml-6">
                  Presents an authentic pulsating quality assurance watermark on the primary photo
                </p>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] uppercase font-bold text-[#64748B]">Stamp Badge Text</label>
                <input
                  type="text"
                  disabled={isFormDisabled || formData.showInspectionStamp === false}
                  name="inspectionStampText"
                  value={formData.inspectionStampText || ''}
                  onChange={handleChange}
                  placeholder="30-Point Certified"
                  className="w-full px-2.5 py-1.5 rounded bg-white border border-[#E5E5E2] text-xs text-[#111827] font-semibold focus:border-[#111827] focus:outline-none disabled:opacity-50"
                />
              </div>
            </div>

            {/* Protocol Headers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Protocol Eyebrow / Tag
                </label>
                <input
                  type="text"
                  disabled={isFormDisabled}
                  name="inspectionProtocolSubtitle"
                  value={formData.inspectionProtocolSubtitle || ''}
                  onChange={handleChange}
                  placeholder="CERTIFIED PRE-OWNED PROTOCOL"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-semibold focus:border-[#111827] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Certification Protocol Heading
                </label>
                <input
                  type="text"
                  disabled={isFormDisabled}
                  name="inspectionProtocolTitle"
                  value={formData.inspectionProtocolTitle || ''}
                  onChange={handleChange}
                  placeholder="Master Watchmaker 30-Point Certification"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-semibold focus:border-[#111827] focus:outline-none"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Protocol Atelier Overview (Leave blank for default atelier statement)
                </label>
                <textarea
                  rows={2}
                  disabled={isFormDisabled}
                  name="inspectionProtocolDescription"
                  value={formData.inspectionProtocolDescription || ''}
                  onChange={handleChange}
                  placeholder="Every timepiece acquired by our atelier is subjected to a comprehensive diagnostic and physical inspection conducted by certified master watchmakers..."
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] focus:border-[#111827] focus:outline-none resize-none"
                />
              </div>
            </div>

            {/* Inspection Protocol Categories */}
            <div className="pt-3 border-t border-[#E5E5E2] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#111827] font-semibold">
                    Inspection Protocol Checklist &amp; Categories
                  </label>
                  <p className="text-[11px] text-[#64748B]">
                    Manage category columns and add individual verification checkpoints for this timepiece.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isFormDisabled}
                    onClick={handleAddInspectionCategory}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F4F4F3] hover:bg-[#EAEAEA] text-[#111827] border border-[#E5E5E2] text-xs font-blanka font-semibold uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[15px]">add</span>
                    <span>Add Column</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(Array.isArray(formData.inspectionChecklist) && formData.inspectionChecklist.length > 0
                  ? formData.inspectionChecklist
                  : DEFAULT_INSPECTION_CHECKLIST
                ).map((cat, catIdx) => (
                  <div key={catIdx} className="p-3.5 bg-[#FBF9F5] border border-[#E5E5E2] rounded-lg flex flex-col justify-between space-y-3">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-[#E5E5E2]">
                        <span className="font-blanka text-[10px] uppercase font-bold text-[#8B5A2B]">
                          Column #{catIdx + 1}
                        </span>
                        {formData.inspectionChecklist?.length > 1 && (
                          <button
                            type="button"
                            disabled={isFormDisabled}
                            onClick={() => handleRemoveInspectionCategory(catIdx)}
                            className="text-rose-600 hover:text-rose-800 text-[10px] font-blanka font-semibold uppercase flex items-center gap-0.5 cursor-pointer disabled:opacity-50"
                            title="Remove this category column"
                          >
                            <span className="material-symbols-outlined text-[14px]">delete</span>
                            <span>Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] uppercase font-bold text-[#64748B]">Category Title</label>
                        <input
                          type="text"
                          disabled={isFormDisabled}
                          value={cat.category || ''}
                          onChange={(e) => handleInspectionCategoryNameChange(catIdx, e.target.value)}
                          placeholder="e.g. 1. Authenticity & Diagnostics"
                          className="w-full px-2.5 py-1.5 rounded bg-white border border-[#E5E5E2] text-xs text-[#111827] font-bold focus:border-[#111827] focus:outline-none"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-[10px] uppercase font-bold text-[#64748B]">Verification Checkpoints</label>
                        <div className="space-y-1.5">
                          {(Array.isArray(cat.items) ? cat.items : []).map((item, itemIdx) => {
                            const itemStr = typeof item === 'string' ? item : (item.text || item.label || '');
                            return (
                              <div key={itemIdx} className="flex items-center gap-1.5">
                                <span className="text-emerald-700 font-bold text-xs shrink-0">✓</span>
                                <input
                                  type="text"
                                  disabled={isFormDisabled}
                                  value={itemStr}
                                  onChange={(e) => handleInspectionItemChange(catIdx, itemIdx, e.target.value)}
                                  placeholder="Verification criterion..."
                                  className="flex-1 px-2 py-1 rounded bg-white border border-[#E5E5E2] text-xs text-[#111827] font-medium focus:border-[#111827] focus:outline-none"
                                />
                                <button
                                  type="button"
                                  disabled={isFormDisabled}
                                  onClick={() => handleRemoveInspectionItem(catIdx, itemIdx)}
                                  className="w-6 h-6 flex items-center justify-center text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded cursor-pointer shrink-0 disabled:opacity-50"
                                  title="Delete checkpoint"
                                >
                                  <span className="material-symbols-outlined text-[15px]">close</span>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#EAEAEA]">
                      <button
                        type="button"
                        disabled={isFormDisabled}
                        onClick={() => handleAddInspectionItem(catIdx)}
                        className="w-full py-1.5 rounded bg-white hover:bg-[#F2EFE9] text-[#8B5A2B] border border-[#D5D0C6] text-[11px] font-blanka font-semibold uppercase tracking-wider flex items-center justify-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined text-[14px]">add</span>
                        <span>Add Checkpoint</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 4: Case Diameter & Size Options */}
          <div className="bg-white p-6 rounded-xl border border-[#E5E5E2] shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E5E5E2]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#111827] text-[20px]">straighten</span>
                <div>
                  <h3 className="font-blanka text-xs text-[#111827] font-semibold uppercase tracking-wider">
                    Case Diameter & Size Variants
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    Optional: Configure distinct pricing for multiple case sizes or strap lengths.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#DFDDD1] text-[#8B5A2B] border border-[#D5D1C3] shrink-0">
                  {(formData.variants || []).length} Tiers Configured
                </span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isFormDisabled}
                onClick={handleGenerateDefaultVariants}
                className="px-3 py-1.5 rounded-lg bg-[#8B5A2B] text-white hover:bg-[#6F441F] text-xs font-blanka font-medium tracking-wide flex items-center gap-1.5 transition-all shadow-xs cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[15px] text-[#DFDDD1]">bolt</span>
                <span>Generate Diameters (36mm / 40mm / 42mm)</span>
              </button>

              <button
                type="button"
                disabled={isFormDisabled}
                onClick={handleAddVariant}
                className="px-3 py-1.5 rounded-lg bg-[#F9F9F8] text-[#111827] border border-[#E5E5E2] hover:bg-[#EEEEEE] text-xs font-blanka font-medium tracking-wide flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[15px]">add_circle</span>
                <span>+ Custom Size</span>
              </button>

              {(formData.variants || []).length > 0 && (
                <button
                  type="button"
                  disabled={isFormDisabled}
                  onClick={handleClearVariants}
                  className="px-2.5 py-1.5 rounded-lg text-rose-700 hover:bg-rose-50 border border-rose-200 text-xs font-blanka font-medium flex items-center gap-1 transition-all ml-auto cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px]">restart_alt</span>
                  <span>Reset to Standard</span>
                </button>
              )}
            </div>

            {(!formData.variants || formData.variants.length === 0) ? (
              <div className="p-4 rounded-xl bg-[#F9F9F8] border border-[#E5E5E2] flex items-start gap-3 text-[#111827]">
                <span className="material-symbols-outlined text-[#8B5A2B] text-[20px] shrink-0 mt-0.5">info</span>
                <div className="text-xs space-y-1">
                  <p className="font-semibold font-blanka">
                    Single Standard Reference Active ({formData.caseSize || 'Standard 40mm'})
                  </p>
                  <p className="text-[#64748B] leading-relaxed">
                    This timepiece sells at base rate {currencyCode} {formData.price || '0'}. If you wish to offer distinct diameter options (e.g. 36mm, 40mm, 42mm), click the generator button above.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2 pt-1">
                {formData.variants.map((v, idx) => (
                  <div key={v.id || idx} className="p-3 rounded-lg bg-[#F9F9F8] border border-[#E5E5E2] grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <div className="sm:col-span-3">
                      <input
                        disabled={isFormDisabled}
                        type="text"
                        required
                        value={v.weight}
                        onChange={(e) => handleVariantChange(idx, 'weight', e.target.value)}
                        placeholder="Diameter (e.g. 40mm)"
                        className="w-full px-2.5 py-1.5 text-xs rounded bg-white border border-[#E5E5E2] focus:border-[#111827] focus:outline-none font-semibold text-[#111827]"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <input
                        disabled={isFormDisabled}
                        type="text"
                        value={v.nameEn}
                        onChange={(e) => handleVariantChange(idx, 'nameEn', e.target.value)}
                        placeholder="English Label (e.g. 40mm Contemporary)"
                        className="w-full px-2.5 py-1.5 text-xs rounded bg-white border border-[#E5E5E2] focus:border-[#111827] focus:outline-none text-[#111827]"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono font-bold text-[#64748B]">{currencyCode}</span>
                        <input
                          disabled={isFormDisabled}
                          type="number"
                          min="0"
                          step="0.01"
                          required
                          value={v.price}
                          onChange={(e) => handleVariantChange(idx, 'price', e.target.value)}
                          placeholder="Rate"
                          className="w-full pl-10 pr-2 py-1.5 text-xs rounded bg-white border border-[#E5E5E2] focus:border-[#111827] focus:outline-none font-mono font-bold text-[#111827]"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-1 flex items-center justify-end">
                      <button
                        type="button"
                        disabled={isFormDisabled}
                        onClick={() => handleRemoveVariant(idx)}
                        className="p-1 rounded text-rose-600 hover:bg-rose-50"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Card 5: Photography & Angles */}
          <div className="bg-white p-6 rounded-xl border border-[#E5E5E2] shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E2]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#111827] text-[20px]">photo_camera</span>
                <span className="font-blanka text-xs text-[#111827] tracking-wider uppercase font-semibold">
                  High-Definition Photography
                </span>
              </div>
              <span className="text-[11px] text-[#8B5A2B] font-blanka">Studio Standards</span>
            </div>

            {/* Primary Watch Image */}
            <div className="p-6 rounded-xl bg-[#F9F9F8] flex flex-col items-center justify-center text-center relative border-2 border-dashed border-[#E5E5E2] hover:border-[#111827] transition-colors overflow-hidden">
              <input 
                disabled={isFormDisabled} 
                type="file" 
                onChange={handleImageChange} 
                accept="image/*" 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10" 
              />
              {imagePreview ? (
                <div className="relative w-48 h-48 bg-white rounded-lg p-2 border border-[#E5E5E2] flex items-center justify-center shadow-xs">
                  <img src={imagePreview} alt="Watch Preview" className="w-full h-full object-contain rounded" />
                  {imageUploading && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-lg">
                      <span className="w-8 h-8 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-full bg-[#DFDDD1] border border-[#D5D1C3] flex items-center justify-center text-[#8B5A2B] mb-2">
                    <span className="material-symbols-outlined text-[24px]">cloud_upload</span>
                  </div>
                  <span className="font-blanka text-xs text-[#111111] font-semibold uppercase tracking-wider">Upload Main Watch Photography</span>
                  <p className="text-[11px] text-[#64748B] max-w-xs mt-1">High-resolution horological studio asset, PNG, JPG, or WEBP (Max 20MB).</p>
                </>
              )}
            </div>

            {/* Secondary Gallery Angles */}
            <div className="pt-3 border-t border-[#E5E5E2]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Secondary Angles (Caseback, Crown, Clasp, Profile)
                </span>
                <span className="text-[10px] text-[#111827] font-mono font-bold">
                  {(formData.galleryImages || []).length} / 4 uploaded
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {(formData.galleryImages || []).map((imgUrl, idx) => (
                  <div key={idx} className="relative aspect-square rounded-lg border border-[#E5E5E2] overflow-hidden group bg-white p-1 flex items-center justify-center">
                    <img src={imgUrl} alt={`Angle ${idx + 1}`} className="w-full h-full object-contain" />
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(idx)}
                      className="absolute top-1 right-1 w-5 h-5 bg-rose-600 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ))}

                {(formData.galleryImages || []).length < 4 && (
                  <label className="aspect-square rounded-lg border-2 border-dashed border-[#E5E5E2] hover:border-[#111827] flex flex-col items-center justify-center cursor-pointer transition-colors text-center p-1 bg-[#F9F9F8]">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleGalleryUpload}
                      disabled={isFormDisabled || galleryUploading}
                      className="hidden"
                    />
                    <span className="material-symbols-outlined text-[#111827] text-lg">
                      {galleryUploading ? 'sync' : 'add_photo_alternate'}
                    </span>
                    <span className="text-[9px] text-[#64748B] font-semibold mt-0.5">
                      {galleryUploading ? 'Uploading...' : 'Add Angle'}
                    </span>
                  </label>
                )}
              </div>
            </div>

            {/* Product Video & 360° Spin Showcase (Industrial Luxury Standard) */}
            <div className="pt-4 border-t border-[#E5E5E2] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#8B5A2B] text-base">videocam</span>
                  <span className="text-[11px] font-blanka uppercase tracking-wider text-[#111111] font-semibold">
                    Product Video / 360° Spin Showcase
                  </span>
                </div>
                <span className="text-[10px] text-[#8B5A2B] font-mono font-bold px-2 py-0.5 rounded bg-[#FAF7F2] border border-[#EBE3D7]">
                  MP4, WEBM, MOV (Max 100MB)
                </span>
              </div>

              {formData.videoUrl ? (
                <div className="space-y-2">
                  <div className="relative rounded-lg overflow-hidden border border-[#E5E5E2] bg-black max-w-md mx-auto aspect-video flex items-center justify-center">
                    <video
                      src={formData.videoUrl}
                      controls
                      playsInline
                      className="w-full h-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveVideo}
                      className="absolute top-2 right-2 px-2 py-1 bg-rose-600/90 hover:bg-rose-700 text-white text-[10px] font-blanka uppercase tracking-wider rounded flex items-center gap-1 cursor-pointer transition-colors shadow-xs"
                    >
                      <span className="material-symbols-outlined text-xs">delete</span>
                      <span>Remove Video</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      name="videoUrl"
                      value={formData.videoUrl}
                      onChange={handleChange}
                      placeholder="Video URL (Cloudinary, CDN, Vimeo, MP4 direct link)"
                      className="flex-1 px-3 py-1.5 rounded border border-[#E5E5E2] text-xs font-mono bg-white text-gray-700"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-5 rounded-xl bg-[#F9F9F8] flex flex-col items-center justify-center text-center relative border-2 border-dashed border-[#E5E5E2] hover:border-[#111827] transition-colors overflow-hidden">
                    <input
                      disabled={isFormDisabled}
                      type="file"
                      onChange={handleVideoUpload}
                      accept="video/mp4,video/webm,video/quicktime,video/*"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10"
                    />
                    {videoUploading ? (
                      <div className="py-4 flex flex-col items-center gap-2">
                        <span className="w-8 h-8 rounded-full border-2 border-[#111827]/30 border-t-[#111827] animate-spin"></span>
                        <span className="text-xs font-blanka text-[#111111] uppercase tracking-wider font-semibold">
                          Uploading Video to Cloud CDN...
                        </span>
                        <span className="text-[10px] text-gray-500">Transcoding high-bitrate horological footage</span>
                      </div>
                    ) : (
                      <>
                        <div className="w-10 h-10 rounded-full bg-[#DFDDD1] border border-[#D5D1C3] flex items-center justify-center text-[#8B5A2B] mb-2">
                          <span className="material-symbols-outlined text-[20px]">video_file</span>
                        </div>
                        <span className="font-blanka text-xs text-[#111111] font-semibold uppercase tracking-wider">
                          Upload 360° Spin or Horology Video
                        </span>
                        <p className="text-[10px] text-[#64748B] max-w-sm mt-0.5">
                          Drag and drop high-definition timepiece movement or 360° spin capture. Cloudinary auto-optimizes playback.
                        </p>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-blanka uppercase text-gray-400 shrink-0">Or Direct Video URL:</span>
                    <input
                      type="text"
                      name="videoUrl"
                      value={formData.videoUrl || ''}
                      onChange={handleChange}
                      placeholder="https://.../video.mp4"
                      className="flex-1 px-3 py-1.5 rounded border border-[#E5E5E2] text-xs font-mono bg-white text-gray-700 outline-none focus:border-[#111827]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Option B: Vertical Wrist Reel / Story Video (9:16 Social Format) */}
            <div className="pt-4 border-t border-[#E5E5E2] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#8B5A2B] text-base">auto_stories</span>
                  <span className="text-[11px] font-blanka uppercase tracking-wider text-[#111111] font-semibold">
                    Vertical Story / Wrist Reel (9:16 Format)
                  </span>
                </div>
                <span className="text-[10px] text-[#8B5A2B] font-mono font-bold px-2 py-0.5 rounded bg-[#FAF7F2] border border-[#EBE3D7]">
                  9:16 Vertical Reel (Max 100MB)
                </span>
              </div>

              {formData.storyVideoUrl ? (
                <div className="space-y-2">
                  <div className="relative rounded-xl overflow-hidden border border-[#E5E5E2] bg-black max-w-[200px] mx-auto aspect-[9/16] flex items-center justify-center shadow-md">
                    <video
                      src={formData.storyVideoUrl}
                      controls
                      playsInline
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveStoryVideo}
                      className="absolute top-2 right-2 px-2 py-1 bg-rose-600/90 hover:bg-rose-700 text-white text-[10px] font-blanka uppercase tracking-wider rounded flex items-center gap-1 cursor-pointer transition-colors shadow-xs"
                    >
                      <span className="material-symbols-outlined text-xs">delete</span>
                      <span>Remove</span>
                    </button>
                    <div className="absolute bottom-2 left-2 right-2 bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded text-center">
                      <span className="text-[8px] font-blanka uppercase tracking-wider text-amber-300 font-semibold block">
                        9:16 Story Preview
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 max-w-md mx-auto">
                    <input
                      type="text"
                      name="storyVideoUrl"
                      value={formData.storyVideoUrl}
                      onChange={handleChange}
                      placeholder="Direct Reel URL (Cloudinary, MP4 link, or vertical stream)"
                      className="flex-1 px-3 py-1.5 rounded border border-[#E5E5E2] text-xs font-mono bg-white text-gray-700 outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-5 rounded-xl bg-[#F9F9F8] flex flex-col items-center justify-center text-center relative border-2 border-dashed border-[#E5E5E2] hover:border-[#111827] transition-colors overflow-hidden">
                    <input
                      disabled={isFormDisabled}
                      type="file"
                      onChange={handleStoryVideoUpload}
                      accept="video/mp4,video/webm,video/quicktime,video/*"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10"
                    />
                    {storyVideoUploading ? (
                      <div className="py-4 flex flex-col items-center gap-2">
                        <span className="w-8 h-8 rounded-full border-2 border-[#111827]/30 border-t-[#111827] animate-spin"></span>
                        <span className="text-xs font-blanka text-[#111111] uppercase tracking-wider font-semibold">
                          Uploading Vertical Reel to Cloud CDN...
                        </span>
                        <span className="text-[10px] text-gray-500">Optimizing 9:16 mobile story footage</span>
                      </div>
                    ) : (
                      <>
                        <div className="w-10 h-10 rounded-full bg-[#DFDDD1] border border-[#D5D1C3] flex items-center justify-center text-[#8B5A2B] mb-2">
                          <span className="material-symbols-outlined text-[20px]">smartphone</span>
                        </div>
                        <span className="font-blanka text-xs text-[#111111] font-semibold uppercase tracking-wider">
                          Upload Smartphone Wrist Roll (9:16)
                        </span>
                        <p className="text-[10px] text-[#64748B] max-w-sm mt-0.5">
                          Upload vertical footage of the watch being worn on the wrist in natural lighting. Opens as an interactive full-screen Story reel for clients.
                        </p>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-blanka uppercase text-gray-400 shrink-0">Or Direct Reel URL:</span>
                    <input
                      type="text"
                      name="storyVideoUrl"
                      value={formData.storyVideoUrl || ''}
                      onChange={handleChange}
                      placeholder="https://.../wrist-roll.mp4"
                      className="flex-1 px-3 py-1.5 rounded border border-[#E5E5E2] text-xs font-mono bg-white text-gray-700 outline-none focus:border-[#111827]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Card 6: Curated Companion Pairings & Accessories */}
          <div className="bg-white p-6 rounded-xl border border-[#E5E5E2] shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E5E5E2]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#111827] text-[20px]">auto_awesome</span>
                <span className="font-blanka text-xs text-[#111827] tracking-wider uppercase font-semibold">
                  Curated Companions ('You May Also Like')
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#DFDDD1] text-[#8B5A2B] border border-[#D5D1C3]">
                  {(formData.curatedPairingProductIds || []).length} Selected
                </span>
                {(formData.curatedPairingProductIds || []).length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, curatedPairingProductIds: [] }))}
                    className="text-[10px] text-rose-700 hover:underline cursor-pointer font-semibold font-blanka"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>

            <p className="text-xs text-[#64748B] leading-relaxed">
              Handpick specific companion timepieces, automated rotor winders, leather vault trays, or replacement straps to feature alongside this reference.
            </p>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <div className="relative flex-1">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">search</span>
                <input
                  type="text"
                  value={pairingSearch}
                  onChange={(e) => setPairingSearch(e.target.value)}
                  placeholder="Filter companions by title, brand, or SKU..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#F9F9F8] text-xs text-[#111827] focus:outline-none border border-[#E5E5E2] focus:border-[#111827] transition-colors"
                />
              </div>
              <select
                value={pairingCategory}
                onChange={(e) => setPairingCategory(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#F9F9F8] text-xs text-[#111827] focus:outline-none border border-[#E5E5E2] focus:border-[#111827] transition-colors cursor-pointer"
              >
                <option value="all">All Categories</option>
                {availableCategories.map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>

            {/* Companion Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto p-2 bg-[#F9F9F8] rounded-lg border border-[#E5E5E2]">
              {candidatePairingProducts.length === 0 ? (
                <div className="col-span-full py-8 text-center text-xs text-[#64748B]">
                  No matching companions found in vault.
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
                          ? 'bg-[#DFDDD1] text-[#111111] border-[#D5D1C3] font-semibold shadow-xs'
                          : 'bg-white text-[#111111] border-[#E5E5E2] hover:border-[#8B5A2B]'
                      }`}
                    >
                      <div className="w-10 h-10 rounded bg-gray-50 flex items-center justify-center overflow-hidden shrink-0 border border-gray-100">
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt={p.name} className="w-full h-full object-contain" />
                        ) : (
                          <span className="material-symbols-outlined text-gray-400 text-sm">watch</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold text-[11px]">{p.name}</div>
                        <div className={`text-[10px] ${isSelected ? 'text-[#C5A880]' : 'text-gray-500'}`}>
                          {currencyCode} {p.price || 0} • {p.category || 'Watches'}
                        </div>
                      </div>
                      <span className={`material-symbols-outlined text-[18px] shrink-0 ${isSelected ? 'text-[#C5A880]' : 'text-gray-300'}`}>
                        {isSelected ? 'check_circle' : 'add_circle'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Pricing, Inventory, Visibility, and Merchandising */}
        <div className="lg:col-span-5 flex flex-col space-y-6">
          
          {/* Card: Pricing & Value */}
          <div className="bg-white p-6 rounded-xl border border-[#E5E5E2] shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[#E5E5E2]">
              <span className="material-symbols-outlined text-[#111827] text-[20px]">payments</span>
              <span className="font-blanka text-xs text-[#111827] tracking-wider uppercase font-semibold">
                Valuation & Pricing ({currencyCode})
              </span>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Selling Price *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] font-mono text-xs font-bold">{currencyCode}</span>
                  <input 
                    disabled={isFormDisabled} 
                    required 
                    name="price" 
                    value={formData.price} 
                    onChange={handleChange} 
                    type="number" 
                    min="0" 
                    step="0.01" 
                    className="w-full pl-14 pr-4 py-2 rounded-lg bg-white border border-[#E5E5E2] text-[#111827] font-mono font-bold focus:border-[#111827] focus:outline-none transition-colors" 
                    placeholder="0.00" 
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Cost Acquisition Price
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] font-mono text-xs font-bold">{currencyCode}</span>
                  <input 
                    disabled={isFormDisabled} 
                    name="costPrice" 
                    value={formData.costPrice} 
                    onChange={handleChange} 
                    type="number" 
                    min="0" 
                    step="0.01" 
                    className="w-full pl-14 pr-4 py-2 rounded-lg bg-white border border-[#E5E5E2] text-[#111827] font-mono focus:border-[#111827] focus:outline-none transition-colors" 
                    placeholder="0.00" 
                  />
                </div>
                <p className="text-[10px] text-[#64748B]">Internal vault acquisition ledger. Never visible to clients.</p>
              </div>

              <div className="space-y-1 pt-2 border-t border-[#E5E5E2]">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                    Insured Express Shipping Fee
                  </label>
                  <span className="text-[10px] font-bold text-[#8B5A2B] font-mono">
                    {Number(formData.shippingCharge) > 0 ? `${currencyCode} ${formData.shippingCharge}` : 'Complimentary / Free'}
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] font-mono text-xs font-bold">{currencyCode}</span>
                  <input
                    disabled={isFormDisabled}
                    name="shippingCharge"
                    value={formData.shippingCharge}
                    onChange={handleChange}
                    type="number"
                    min="0"
                    step="1"
                    className="w-full pl-14 pr-4 py-2 rounded-lg bg-white border border-[#E5E5E2] text-[#111827] font-mono focus:border-[#111827] focus:outline-none transition-colors"
                    placeholder="0.00 (Complimentary)"
                  />
                </div>
              </div>

              {/* Promotional Price */}
              <div className="pt-2 border-t border-[#E5E5E2] space-y-3">
                <span className="block text-[11px] font-blanka uppercase tracking-wider text-[#111827] font-semibold">
                  Promotional Valuation
                </span>

                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-bold text-[#64748B]">Promotional / Sale Price</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] font-mono text-xs font-bold">{currencyCode}</span>
                    <input 
                      disabled={isFormDisabled} 
                      name="discountPrice" 
                      value={formData.discountPrice} 
                      onChange={handleChange} 
                      type="number" 
                      min="0" 
                      step="0.01" 
                      className="w-full pl-14 pr-4 py-2 rounded-lg bg-white border border-[#E5E5E2] text-[#111827] font-mono focus:border-[#111827] focus:outline-none transition-colors" 
                      placeholder="0.00" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-[10px] uppercase font-bold text-[#64748B]">Start Date</label>
                    <input 
                      disabled={isFormDisabled} 
                      type="date" 
                      name="discountStartDate" 
                      value={formData.discountStartDate} 
                      onChange={handleChange} 
                      className="w-full px-2 py-1.5 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] focus:border-[#111827] focus:outline-none" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] uppercase font-bold text-[#64748B]">End Date</label>
                    <input 
                      disabled={isFormDisabled} 
                      type="date" 
                      name="discountEndDate" 
                      value={formData.discountEndDate} 
                      onChange={handleChange} 
                      className="w-full px-2 py-1.5 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] focus:border-[#111827] focus:outline-none" 
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card: Vault Logistics & Stock Status */}
          <div className="bg-white p-6 rounded-xl border border-[#E5E5E2] shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[#E5E5E2]">
              <span className="material-symbols-outlined text-[#111827] text-[20px]">inventory_2</span>
              <span className="font-blanka text-xs text-[#111827] tracking-wider uppercase font-semibold">
                Vault Inventory Logistics
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Available Units *
                </label>
                <input 
                  disabled={isFormDisabled} 
                  required 
                  name="stock" 
                  value={formData.stock} 
                  onChange={handleChange} 
                  type="number" 
                  min="0" 
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-[#111827] font-mono font-bold focus:border-[#111827] focus:outline-none transition-colors" 
                  placeholder="1" 
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold flex items-center gap-1">
                  Low Stock Threshold
                  <span className="material-symbols-outlined text-[13px] text-amber-500" title="Alerts when units reach this level">warning</span>
                </label>
                <input 
                  disabled={isFormDisabled} 
                  name="minimumStockAlert" 
                  value={formData.minimumStockAlert} 
                  onChange={handleChange} 
                  type="number" 
                  min="0" 
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-[#111827] font-mono focus:border-[#111827] focus:outline-none transition-colors" 
                  placeholder="1" 
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5E5E2] space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Fulfillment Status
                </label>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider font-blanka ${
                  (formData.stockStatus === 'outofstock' || (formData.stock !== '' && Number(formData.stock) <= 0))
                    ? 'bg-rose-100 text-rose-800 border border-rose-200'
                    : 'bg-[#DFDDD1] text-[#8B5A2B] border border-[#D5D1C3]'
                }`}>
                  {(formData.stockStatus === 'outofstock' || (formData.stock !== '' && Number(formData.stock) <= 0)) ? 'Out of Stock' : 'In Vault (Ready)'}
                </span>
              </div>
              <select
                disabled={isFormDisabled}
                name="stockStatus"
                value={formData.stockStatus || ((formData.stock !== '' && Number(formData.stock) <= 0) ? 'outofstock' : 'instock')}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-medium focus:border-[#111827] focus:outline-none transition-colors cursor-pointer"
              >
                <option value="instock">In Stock (Accept Immediate Orders)</option>
                <option value="outofstock">Out of Stock (Halt Purchases)</option>
                <option value="onbackorder">On Sourcing Waitlist (Inquire Only)</option>
              </select>
            </div>

            <div className="space-y-1 pt-3 border-t border-[#E5E5E2]">
              <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                Storefront Availability Badge (Image 2)
              </label>
              <input
                type="text"
                disabled={isFormDisabled}
                name="availabilityBadgeText"
                value={formData.availabilityBadgeText || ''}
                onChange={handleChange}
                placeholder="Ready to Ship / Vault Backorder / Reserved"
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-semibold focus:border-[#111827] focus:outline-none transition-colors"
              />
              <span className="text-[10px] text-[#64748B]">Displays the prominent badge above Affirm pricing (default: "Ready to Ship").</span>
            </div>
          </div>

          {/* Card: Merchandising & Visibility */}
          <div className="bg-white p-6 rounded-xl border border-[#E5E5E2] shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[#E5E5E2]">
              <span className="material-symbols-outlined text-[#111827] text-[20px]">visibility</span>
              <span className="font-blanka text-xs text-[#111827] tracking-wider uppercase font-semibold">
                Visibility & Merchandising
              </span>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Publishing Status
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer font-blanka text-xs text-[#111827]">
                    <input 
                      disabled={isFormDisabled} 
                      type="radio" 
                      name="status" 
                      value="active" 
                      checked={formData.status === 'active'} 
                      onChange={handleChange} 
                      className="w-4 h-4 text-[#111827] accent-[#111827]" 
                    />
                    <span>Published (Visible)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-blanka text-xs text-[#64748B]">
                    <input 
                      disabled={isFormDisabled} 
                      type="radio" 
                      name="status" 
                      value="inactive" 
                      checked={formData.status === 'inactive'} 
                      onChange={handleChange} 
                      className="w-4 h-4 text-[#111827] accent-[#111827]" 
                    />
                    <span>Draft (Private)</span>
                  </label>
                </div>
              </div>

              {/* Storefront Badge Ribbon */}
              <div className="space-y-1 pt-3 border-t border-[#E5E5E2]">
                <label className="block text-[11px] font-blanka uppercase tracking-wider text-[#64748B] font-semibold">
                  Store Ribbon Badge
                </label>
                <select
                  disabled={isFormDisabled}
                  name="badge"
                  value={formData.badge || 'CERTIFIED PRE-OWNED'}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E5E2] text-xs text-[#111827] font-medium focus:border-[#111827] focus:outline-none transition-colors cursor-pointer"
                >
                  {WATCH_BADGES.map(b => (
                    <option key={b.value} value={b.value}>{b.label}</option>
                  ))}
                </select>
              </div>

              {/* Concierge & Advisory Contact (Image 2) */}
              <div className="pt-3 border-t border-[#E5E5E2] space-y-2">
                <span className="block text-[11px] font-blanka uppercase tracking-wider text-[#111827] font-semibold">
                  Concierge &amp; Advisory Hotline (Image 2)
                </span>
                <div className="space-y-2">
                  <div className="space-y-1">
                    <label className="block text-[10px] uppercase font-bold text-[#64748B]">Advisory Prompt Text</label>
                    <input
                      type="text"
                      disabled={isFormDisabled}
                      name="conciergeLabel"
                      value={formData.conciergeLabel || ''}
                      onChange={handleChange}
                      placeholder="Need advice on this reference?"
                      className="w-full px-2.5 py-1.5 rounded bg-white border border-[#E5E5E2] text-xs text-[#111827] focus:border-[#111827] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] uppercase font-bold text-[#64748B]">Hotline Telephone</label>
                    <input
                      type="text"
                      disabled={isFormDisabled}
                      name="conciergePhone"
                      value={formData.conciergePhone || ''}
                      onChange={handleChange}
                      placeholder="+1 (844) 485-2929"
                      className="w-full px-2.5 py-1.5 rounded bg-white border border-[#E5E5E2] text-xs text-[#111827] font-mono font-bold focus:border-[#111827] focus:outline-none"
                    />
                  </div>
                </div>
                <span className="text-[10px] text-[#64748B] block">Leave telephone empty to use general store contact phone.</span>
              </div>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#E5E5E2]">
            {isEditMode ? (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  disabled={isFormDisabled}
                  onClick={handleDeleteProduct}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-semibold uppercase tracking-wider transition-all disabled:opacity-50 w-full sm:w-auto font-blanka cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                  <span>Delete</span>
                </button>
                <button
                  type="button"
                  disabled={isFormDisabled}
                  onClick={handleDuplicateProduct}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[#111827] bg-[#F9F9F8] hover:bg-[#EEEEEE] border border-[#E5E5E2] text-xs font-semibold uppercase tracking-wider transition-all disabled:opacity-50 w-full sm:w-auto font-blanka cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">content_copy</span>
                  <span>Duplicate</span>
                </button>
              </div>
            ) : <div />}

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => navigate('/admin/products')}
                className="px-4 py-2 border border-[#E5E5E2] text-[#64748B] hover:bg-[#F9F9F8] rounded-lg text-xs font-semibold uppercase tracking-wider w-full sm:w-auto font-blanka cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={isFormDisabled}
                type="submit"
                className="flex items-center gap-1.5 px-6 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider text-white bg-[#8B5A2B] hover:bg-[#6F441F] shadow-xs transition-all disabled:opacity-50 w-full justify-center sm:w-auto font-blanka cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] text-[#DFDDD1]">verified</span>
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
