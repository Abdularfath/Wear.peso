import React, { useState, useEffect, useRef } from 'react';
import { useStorefrontSettings } from '../../hooks/useStorefrontSettings';
import { useCoupons } from '../../hooks/useCoupons';
import { useProducts } from '../../hooks/useProducts';
import { useCategories } from '../../hooks/useCategories';
const useConciergeInquiries = () => ({ inquiries: [], updateInquiryStatus: () => {}, deleteInquiry: () => {} });
import { uploadImageToCloudinary } from '../../services/cloudinary';
import toast from 'react-hot-toast';

const STANDARD_DESTINATIONS = [
  { label: '🛍️ Complete Catalog (All Collections)', value: '/collections' },
  { label: '🍯 Honey & Nectars', value: '/collections?category=Honey' },
  { label: '🌴 Dates, Sweets & Confections', value: '/collections?category=Dates & Sweets' },
  { label: '🎁 Gift Coffrets & Hampers', value: '/collections?category=Gift Coffrets' },
  { label: '🌿 Exotic Spices & Saffron', value: '/collections?category=Spices' },
  { label: '👑 Bespoke Gift Box Atelier', value: '/gift-box' },
  { label: '🍷 VIP Sommelier & Tasting Concierge', value: '/concierge' },
];

const StorefrontSettings = () => {
  const { settings, loading, saving, updateSettings } = useStorefrontSettings();
  const { coupons, loading: couponsLoading, addCoupon, updateCoupon, deleteCoupon } = useCoupons();
  const { products } = useProducts();
  const { categories } = useCategories();
  const { inquiries, updateInquiryStatus, deleteInquiry } = useConciergeInquiries();
  
  const [formData, setFormData] = useState(settings);
  const [inquiryFilter, setInquiryFilter] = useState('all');

  const avatarInputRef = useRef(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [packageUploadingIdx, setPackageUploadingIdx] = useState(null);
  const [coffretUploadingIdx, setCoffretUploadingIdx] = useState(null);
  const [confectionUploadingIdx, setConfectionUploadingIdx] = useState(null);
  const [categoryTileUploadingIdx, setCategoryTileUploadingIdx] = useState(null);
  const [navItemUploadingIdx, setNavItemUploadingIdx] = useState(null);
  const [delicacyCollectionFilter, setDelicacyCollectionFilter] = useState('all');
  const [selectedDelicacyProductId, setSelectedDelicacyProductId] = useState('');
  const [selectedPackageProductId, setSelectedPackageProductId] = useState('');
  const [selectedTileCategoryId, setSelectedTileCategoryId] = useState('');
  const [wishlistPairingSearch, setWishlistPairingSearch] = useState('');
  const [wishlistPairingCategory, setWishlistPairingCategory] = useState('all');

  const handleSommelierAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, WEBP)');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error('File size exceeds 3 MB limit! Please upload an image under 3 MB (1 MB recommended).');
      if (e.target) e.target.value = '';
      return;
    }

    setAvatarUploading(true);
    try {
      const secureUrl = await uploadImageToCloudinary(file);
      setFormData(prev => ({ ...prev, sommelierAvatarUrl: secureUrl }));
      toast.success('Sommelier avatar photo uploaded successfully!');
    } catch (err) {
      console.error('Avatar upload error:', err);
      toast.error('Failed to upload image: ' + err.message);
    } finally {
      setAvatarUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  // Coupon modal & form state
  const [couponModalMode, setCouponModalMode] = useState(null); // 'add' | 'edit' | null
  const [activeCouponId, setActiveCouponId] = useState(null);
  const [couponForm, setCouponForm] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: '',
    minSpend: '',
    maxDiscount: '',
    description: '',
    expiryDate: '2026-12-31',
    isActive: true
  });
  const [isCouponSubmitting, setIsCouponSubmitting] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const handleOpenAddCoupon = () => {
    setCouponForm({
      code: '',
      discountType: 'percentage',
      discountValue: '',
      minSpend: '',
      maxDiscount: '',
      description: '',
      expiryDate: '2026-12-31',
      isActive: true
    });
    setActiveCouponId(null);
    setCouponModalMode('add');
  };

  const handleOpenEditCoupon = (coupon) => {
    setCouponForm({
      code: coupon.code || '',
      discountType: coupon.discountType || 'percentage',
      discountValue: coupon.discountValue || '',
      minSpend: coupon.minSpend || '',
      maxDiscount: coupon.maxDiscount || '',
      description: coupon.description || '',
      expiryDate: coupon.expiryDate || '2026-12-31',
      isActive: coupon.isActive !== false
    });
    setActiveCouponId(coupon.id);
    setCouponModalMode('edit');
  };

  const handleCloseCouponModal = () => {
    setCouponModalMode(null);
    setActiveCouponId(null);
  };

  const handleSaveCoupon = async (e) => {
    e.preventDefault();
    if (!couponForm.code.trim()) {
      toast.error('Coupon code is required');
      return;
    }
    setIsCouponSubmitting(true);
    try {
      if (couponModalMode === 'add') {
        await addCoupon(couponForm);
      } else if (couponModalMode === 'edit') {
        await updateCoupon(activeCouponId, couponForm);
      }
      handleCloseCouponModal();
    } catch (err) {
      console.error(err);
    } finally {
      setIsCouponSubmitting(false);
    }
  };

  const handleDeleteCoupon = async (id, code) => {
    if (window.confirm(`Are you sure you want to permanently delete coupon '${code}'?`)) {
      await deleteCoupon(id);
    }
  };

  const handleToggleCouponActive = async (coupon) => {
    await updateCoupon(coupon.id, { isActive: !coupon.isActive });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Boutique Salons Handlers
  const handleSalonChange = (index, field, value) => {
    setFormData(prev => {
      const updatedSalons = [...(prev.boutiqueSalons || [])];
      updatedSalons[index] = {
        ...updatedSalons[index],
        [field]: value
      };
      return {
        ...prev,
        boutiqueSalons: updatedSalons
      };
    });
  };

  const handleAddSalon = () => {
    const newSalon = {
      id: `salon-${Date.now()}`,
      nameEn: '',
      nameAr: '',
      locationEn: '',
      locationAr: '',
      hoursEn: 'Daily: 10:00 AM – 11:00 PM',
      hoursAr: 'يومياً: 10:00 صباحاً – 11:00 مساءً',
      phone: '+971 4 000 0000',
      isActive: true
    };
    setFormData(prev => ({
      ...prev,
      boutiqueSalons: [...(prev.boutiqueSalons || []), newSalon]
    }));
    toast.success('New boutique salon draft added. Click "Publish Changes" to save.');
  };

  const handleRemoveSalon = (index) => {
    setFormData(prev => ({
      ...prev,
      boutiqueSalons: (prev.boutiqueSalons || []).filter((_, i) => i !== index)
    }));
    toast.success('Boutique salon removed from list.');
  };

  const handleToggleSalonActive = (index) => {
    setFormData(prev => {
      const updatedSalons = [...(prev.boutiqueSalons || [])];
      updatedSalons[index] = {
        ...updatedSalons[index],
        isActive: !updatedSalons[index].isActive
      };
      return {
        ...prev,
        boutiqueSalons: updatedSalons
      };
    });
  };

  // 1. Concierge Packages Handlers
  const handleConciergePackageChange = (index, field, value) => {
    setFormData(prev => {
      const updated = [...(prev.conciergePackages || [])];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, conciergePackages: updated };
    });
  };

  const handleToggleConciergePackageActive = (index) => {
    setFormData(prev => {
      const updated = [...(prev.conciergePackages || [])];
      updated[index] = { ...updated[index], isActive: !updated[index].isActive };
      return { ...prev, conciergePackages: updated };
    });
  };

  const handlePackageImageUpload = async (index, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, WEBP)');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error('File size exceeds 3 MB limit! Please upload an image under 3 MB (1 MB recommended).');
      if (e.target) e.target.value = '';
      return;
    }

    setPackageUploadingIdx(index);
    try {
      const secureUrl = await uploadImageToCloudinary(file);
      handleConciergePackageChange(index, 'imageUrl', secureUrl);
      toast.success(`Photo uploaded for package #${index + 1}!`);
    } catch (err) {
      console.error('Package image upload error:', err);
      toast.error('Failed to upload image: ' + err.message);
    } finally {
      setPackageUploadingIdx(null);
      if (e.target) e.target.value = '';
    }
  };

  const handleAddConciergePackage = () => {
    const newPkg = {
      id: `concierge_custom_${Date.now()}`,
      name: 'New Bespoke Experience',
      nameAr: 'تجربة ملكية جديدة',
      price: 500,
      shippingCharge: 0,
      category: 'Concierge',
      badge: 'EXCLUSIVE ATELIER',
      locationEn: 'Private Villa / Majlis',
      descriptionEn: 'Custom luxury concierge tasting session and VIP presentation.',
      descriptionAr: 'جلسة تذوق حصرية خاصة وتقديم هدايا ملكي.',
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB3KBRbT2oUkXELwSwY9YjJZ-fIUizNBnTSIRaK3k6DB7K-BXZwwSKdyTkfrsfQ52g4NsAUun33HP9bEwRV21LdL1zwPbk69NoftCiPRyehhH4I-5aZQLFOI3DO2wQzLbBysK581ZDcWDbQMu5FVLp3l_SDsBsgotKQkXGUxROL0GIMUagCvfnWTl1qsP2nKdv4uMkVNrl0yd3eehEux9H-OvWNMWvTXzJ9OTnC1RQ6FOslS_0UHsP1Ww',
      isActive: true
    };
    setFormData(prev => ({
      ...prev,
      conciergePackages: [...(prev.conciergePackages || []), newPkg]
    }));
    toast.success('New concierge package draft added. Remember to click "Publish Changes".');
  };

  const handleImportProductToConciergePackage = () => {
    if (!selectedPackageProductId) {
      toast.error('Please select a product from the catalog to import');
      return;
    }
    const prod = (products || []).find(p => p.id === selectedPackageProductId);
    if (!prod) return;
    const newPkg = {
      id: `concierge_pkg_${Date.now()}`,
      name: prod.name || 'Royal Protocol Package',
      nameAr: prod.arabicName || prod.nameAr || '',
      price: Number(prod.price) || 500,
      shippingCharge: Number(prod.shippingCharge) || 0,
      category: 'Concierge',
      badge: 'EXCLUSIVE ATELIER',
      locationEn: 'Private Villa / Majlis',
      locationAr: 'القصور الخاصة والمجالس',
      descriptionEn: prod.description || 'Custom luxury concierge tasting session and VIP presentation.',
      descriptionAr: prod.arabicDescription || 'جلسة تذوق حصرية خاصة وتقديم هدايا ملكي.',
      imageUrl: prod.imageUrl || prod.images?.[0] || 'https://lh3.googleusercontent.com/aida-public/AB6AXuB3KBRbT2oUkXELwSwY9YjJZ-fIUizNBnTSIRaK3k6DB7K-BXZwwSKdyTkfrsfQ52g4NsAUun33HP9bEwRV21LdL1zwPbk69NoftCiPRyehhH4I-5aZQLFOI3DO2wQzLbBysK581ZDcWDbQMu5FVLp3l_SDsBsgotKQkXGUxROL0GIMUagCvfnWTl1qsP2nKdv4uMkVNrl0yd3eehEux9H-OvWNMWvTXzJ9OTnC1RQ6FOslS_0UHsP1Ww',
      isActive: true
    };
    setFormData(prev => ({
      ...prev,
      conciergePackages: [...(prev.conciergePackages || []), newPkg]
    }));
    toast.success(`Imported "${prod.name}" as Concierge Experience Package!`);
    setSelectedPackageProductId('');
  };

  const handleRemoveConciergePackage = (index) => {
    setFormData(prev => ({
      ...prev,
      conciergePackages: (prev.conciergePackages || []).filter((_, i) => i !== index)
    }));
    toast.success('Concierge package removed.');
  };

  // 2. Gift Box Coffret Handlers
  const handleGiftBoxCoffretChange = (index, field, value) => {
    setFormData(prev => {
      const updated = [...(prev.giftBoxCoffrets || [])];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, giftBoxCoffrets: updated };
    });
  };

  const handleToggleGiftBoxCoffretActive = (index) => {
    setFormData(prev => {
      const updated = [...(prev.giftBoxCoffrets || [])];
      updated[index] = { ...updated[index], isActive: !updated[index].isActive };
      return { ...prev, giftBoxCoffrets: updated };
    });
  };

  const handleAddGiftBoxCoffret = () => {
    const newCoffret = {
      id: `box_${Date.now()}`,
      name: 'New Imperial Coffret',
      nameAr: 'صندوق ملكي جديد',
      price: 250,
      capacity: 3,
      shippingCharge: 0,
      img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuASNfegKIbMI80YIWPses4xVaUD16A5nCXGoHgEqYIHX0jirxFQd1ap0v0OPosEXprgQ-XcaB-82vv_0Gs_sTEDYfimGvNoTYyXQdaZ5cqrDsOE9m9GlmyhH6SdviOrDDnTpkaAjXiuP4kwCGFhZvESlMjaPqHHs4zGGSX0BQjXpFibIB5L2Z3Iy2wfDduI7VewpYb9oHE3l0rxKo1Jzkg5OwziIly46dUUoWEzNkN3UI4q3-R2LnDS7A',
      isActive: true
    };
    setFormData(prev => ({
      ...prev,
      giftBoxCoffrets: [...(prev.giftBoxCoffrets || []), newCoffret]
    }));
    toast.success('New coffret style draft added. Click "Publish Changes" to save.');
  };

  const handleRemoveGiftBoxCoffret = (index) => {
    setFormData(prev => ({
      ...prev,
      giftBoxCoffrets: (prev.giftBoxCoffrets || []).filter((_, i) => i !== index)
    }));
    toast.success('Coffret style removed.');
  };

  const handleCoffretImageUpload = async (index, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, WEBP)');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error('File size exceeds 3 MB limit! Please upload an image under 3 MB (1 MB recommended).');
      if (e.target) e.target.value = '';
      return;
    }
    setCoffretUploadingIdx(index);
    try {
      const secureUrl = await uploadImageToCloudinary(file);
      handleGiftBoxCoffretChange(index, 'img', secureUrl);
      toast.success(`Photo uploaded for coffret #${index + 1}!`);
    } catch (err) {
      console.error('Coffret upload error:', err);
      toast.error('Failed to upload image: ' + err.message);
    } finally {
      setCoffretUploadingIdx(null);
      if (e.target) e.target.value = '';
    }
  };

  // 3. Gift Box Confections Handlers
  const handleGiftBoxConfectionChange = (index, field, value) => {
    setFormData(prev => {
      const updated = [...(prev.giftBoxConfections || [])];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, giftBoxConfections: updated };
    });
  };

  const handleToggleGiftBoxConfectionActive = (index) => {
    setFormData(prev => {
      const updated = [...(prev.giftBoxConfections || [])];
      updated[index] = { ...updated[index], isActive: !updated[index].isActive };
      return { ...prev, giftBoxConfections: updated };
    });
  };

  const handleAddGiftBoxConfection = () => {
    const newConfection = {
      id: `c_${Date.now()}`,
      name: 'Artisanal Confection',
      nameAr: 'حلوى ملكية فاخرة',
      price: 120,
      type: 'Berth • Delicacy',
      portionSize: '250g Standard',
      img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC7PovihDlpz4unSJiRBuMC9F3dk_H7zgjZcnvSfARzHEFucCt72ATIOXMovaN75Bre9y5rqqurUwj_yul3SpYyovZ7uHUwQXrDEPJ6ZRIaIo49Arx1C_YX_3hBvILJJcx281mvhzgRZvQnDxI8ssy2p4Wvdz4ve9L2UxwuPVKKBXTOKoiZx7EYsY1c2OXzSkr0B0Mdvx4hssZcjXtrNczSEYatApAjgm4alo-SdOQI0tTlGgpVALzZww',
      isActive: true
    };
    setFormData(prev => ({
      ...prev,
      giftBoxConfections: [...(prev.giftBoxConfections || []), newConfection]
    }));
    toast.success('New compartment delicacy added.');
  };

  const filteredCatalogProducts = (products || []).filter(p => {
    if (delicacyCollectionFilter === 'all') return true;
    return (p.category || '').toLowerCase() === delicacyCollectionFilter.toLowerCase();
  });

  const filteredWishlistPairingProducts = (products || []).filter(p => {
    const query = wishlistPairingSearch.toLowerCase().trim();
    const matchesSearch = !query ||
      (p.name && p.name.toLowerCase().includes(query)) ||
      (p.arabicName && p.arabicName.includes(query)) ||
      (p.sku && p.sku.toLowerCase().includes(query));
    const matchesCat = wishlistPairingCategory === 'all' || p.category === wishlistPairingCategory;
    return matchesSearch && matchesCat;
  });

  const handleImportProductToOfferings = () => {
    if (!selectedDelicacyProductId) {
      toast.error('Please choose a product from the collection first');
      return;
    }
    const prod = (products || []).find(p => p.id === selectedDelicacyProductId);
    if (!prod) return;

    let smartType = 'Berth • Royal Offering';
    let defaultPortion = '250g Standard';
    const catLower = (prod.category || '').toLowerCase();
    if (catLower.includes('honey')) {
      smartType = 'Berth • Pure Nectar';
      defaultPortion = '250g Glass Flacon';
    } else if (catLower.includes('date')) {
      smartType = 'Berth • Stuffed Medjool';
      defaultPortion = '12-pc Medjool Tray';
    } else if (catLower.includes('sweet') || catLower.includes('pastry') || catLower.includes('choc')) {
      smartType = 'Berth • Royal Confection';
      defaultPortion = 'Artisanal Box';
    } else if (catLower.includes('spice')) {
      smartType = 'Berth • Exotic Spice';
      defaultPortion = 'Cellar Flacon';
    }

    const newOffering = {
      id: `c_${Date.now()}`,
      name: prod.name || 'Artisanal Delicacy',
      nameAr: prod.arabicName || prod.nameAr || '',
      price: Number(prod.price) || 120,
      type: smartType,
      portionSize: defaultPortion,
      img: prod.imageUrl || prod.images?.[0] || 'https://lh3.googleusercontent.com/aida-public/AB6AXuCe5BXbIZDT08mtxh_Rco5Wjd_m_RpIzdqlY_IxVdd0G2FH2IzlGPkB_6P9l2fiUFvYHAhDdN2ah6Uqj8F-KbFajiPP6oWumggL-Mfsg9gKDLkod1Ar2o3VDEDfze-IfqW71AOAKv8KwSvmuK-nxYuBAcTB-WBxOCsrHIOVKWTanu8gS5nToaow4f7R5XKNnftjNJoG_8FdvBfFq94qmKBxUsl0gpsA0E8FCTZ4zlZE5r5gjSPbvZ3Saw',
      isActive: true
    };

    setFormData(prev => ({
      ...prev,
      giftBoxConfections: [...(prev.giftBoxConfections || []), newOffering]
    }));
    toast.success(`Imported "${prod.name}" into Gift Box Offerings!`);
    setSelectedDelicacyProductId('');
  };

  const handleRemoveGiftBoxConfection = (index) => {
    setFormData(prev => ({
      ...prev,
      giftBoxConfections: (prev.giftBoxConfections || []).filter((_, i) => i !== index)
    }));
    toast.success('Confection item removed.');
  };

  const handleConfectionImageUpload = async (index, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, WEBP)');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error('File size exceeds 3 MB limit! Please upload an image under 3 MB (1 MB recommended).');
      if (e.target) e.target.value = '';
      return;
    }
    setConfectionUploadingIdx(index);
    try {
      const secureUrl = await uploadImageToCloudinary(file);
      handleGiftBoxConfectionChange(index, 'img', secureUrl);
      toast.success(`Photo uploaded for delicacy #${index + 1}!`);
    } catch (err) {
      console.error('Confection upload error:', err);
      toast.error('Failed to upload image: ' + err.message);
    } finally {
      setConfectionUploadingIdx(null);
      if (e.target) e.target.value = '';
    }
  };

  // 4. Category Tiles Handlers
  const handleCategoryTileChange = (index, field, value) => {
    setFormData(prev => {
      const updated = [...(prev.homepageCategoryTiles || [])];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, homepageCategoryTiles: updated };
    });
  };

  const handleToggleCategoryTileActive = (index) => {
    setFormData(prev => {
      const updated = [...(prev.homepageCategoryTiles || [])];
      updated[index] = { ...updated[index], isActive: !updated[index].isActive };
      return { ...prev, homepageCategoryTiles: updated };
    });
  };

  const handleCategoryTileImageUpload = async (index, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, WEBP)');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error('File size exceeds 3 MB limit! Please upload an image under 3 MB (1 MB recommended).');
      if (e.target) e.target.value = '';
      return;
    }
    setCategoryTileUploadingIdx(index);
    try {
      const secureUrl = await uploadImageToCloudinary(file);
      handleCategoryTileChange(index, 'image', secureUrl);
      toast.success(`Photo uploaded for category tile #${index + 1}!`);
    } catch (err) {
      console.error('Category tile upload error:', err);
      toast.error('Failed to upload image: ' + err.message);
    } finally {
      setCategoryTileUploadingIdx(null);
      if (e.target) e.target.value = '';
    }
  };

  const handleAddCategoryTile = () => {
    const newTile = {
      id: `tile-${Date.now()}`,
      titleEn: 'New Category Showcase',
      titleAr: 'فئة جديدة مميزة',
      subtitleEn: 'Curated Artisan Collection',
      subtitleAr: 'مجموعة منتقاة يدوياً',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg',
      link: '/collections',
      badgeEn: 'Exclusive Batch',
      badgeAr: 'دفعة حصرية',
      isActive: true
    };
    setFormData(prev => ({
      ...prev,
      homepageCategoryTiles: [...(prev.homepageCategoryTiles || []), newTile]
    }));
    toast.success('New category showcase card added. Remember to click "Publish Changes".');
  };

  const handleRemoveCategoryTile = (index) => {
    setFormData(prev => ({
      ...prev,
      homepageCategoryTiles: (prev.homepageCategoryTiles || []).filter((_, i) => i !== index)
    }));
    toast.success('Category showcase tile removed.');
  };

  const handleImportCategoryToTile = () => {
    if (!selectedTileCategoryId) {
      toast.error('Please select a store category first');
      return;
    }
    const cat = (categories || []).find(c => c.id === selectedTileCategoryId || c.name === selectedTileCategoryId);
    const catName = cat?.name || selectedTileCategoryId;
    const newTile = {
      id: `tile-${Date.now()}`,
      titleEn: `${catName} Reserve`,
      titleAr: cat?.nameAr || `مجموعة ${catName}`,
      subtitleEn: 'Handpicked Royal Selection',
      subtitleAr: 'تشكيلة ملكية مختارة بعناية',
      image: cat?.image || cat?.imageUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg',
      link: `/collections?category=${encodeURIComponent(catName)}`,
      badgeEn: 'Featured Harvest',
      badgeAr: 'محصول مميز',
      isActive: true
    };
    setFormData(prev => ({
      ...prev,
      homepageCategoryTiles: [...(prev.homepageCategoryTiles || []), newTile]
    }));
    toast.success(`Created showcase tile for "${catName}"!`);
    setSelectedTileCategoryId('');
  };

  // 4B. Top Navigation Bar Handlers
  const handleNavItemChange = (index, field, value) => {
    setFormData(prev => {
      const updated = [...(prev.navigationBarItems || [])];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, navigationBarItems: updated };
    });
  };

  const handleToggleNavItemActive = (index) => {
    setFormData(prev => {
      const updated = [...(prev.navigationBarItems || [])];
      updated[index] = { ...updated[index], isActive: !updated[index].isActive };
      return { ...prev, navigationBarItems: updated };
    });
  };

  const handleNavItemImageUpload = async (index, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, WEBP)');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error('File size exceeds 3 MB limit! Please upload an image under 3 MB (1 MB recommended).');
      if (e.target) e.target.value = '';
      return;
    }

    // Strict 3 MB limit check (1 MB recommended)
    const MAX_SIZE = 3 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      toast.error('File size exceeds 3 MB limit! Please upload an image under 3 MB (1 MB recommended).');
      if (e.target) e.target.value = '';
      return;
    }

    setNavItemUploadingIdx(index);
    try {
      const secureUrl = await uploadImageToCloudinary(file);
      handleNavItemChange(index, 'image', secureUrl);
      toast.success(`Icon photo uploaded for navigation item #${index + 1}!`);
    } catch (err) {
      console.error('Nav item upload error:', err);
      toast.error('Failed to upload image: ' + err.message);
    } finally {
      setNavItemUploadingIdx(null);
      if (e.target) e.target.value = '';
    }
  };

  const handleAddNavItem = () => {
    const newItem = {
      id: `nav-${Date.now()}`,
      titleEn: 'New Collection',
      titleAr: 'مجموعة جديدة',
      subtitleEn: 'Artisanal Reserve',
      subtitleAr: 'مختارات ملكية',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg',
      link: '/collections',
      badge: '',
      isActive: true
    };
    setFormData(prev => ({
      ...prev,
      navigationBarItems: [...(prev.navigationBarItems || []), newItem]
    }));
    toast.success('New navigation bar item added. Click "Publish Changes" to save.');
  };

  const handleRemoveNavItem = (index) => {
    setFormData(prev => ({
      ...prev,
      navigationBarItems: (prev.navigationBarItems || []).filter((_, i) => i !== index)
    }));
    toast.success('Navigation bar item removed.');
  };

  const handleMoveNavItem = (index, direction) => {
    setFormData(prev => {
      const items = [...(prev.navigationBarItems || [])];
      const targetIdx = direction === 'up' ? index - 1 : index + 1;
      if (targetIdx < 0 || targetIdx >= items.length) return prev;
      const temp = items[index];
      items[index] = items[targetIdx];
      items[targetIdx] = temp;
      return { ...prev, navigationBarItems: items };
    });
  };

  const selectedDealProduct = products?.find(p => p.id === formData.dealProductId);

  const handleSyncFromProduct = () => {
    if (!selectedDealProduct) return;
    setFormData(prev => ({
      ...prev,
      bannerTitle: selectedDealProduct.name || prev.bannerTitle,
      bannerTitleArabic: selectedDealProduct.arabicName || prev.bannerTitleArabic,
      bannerDescription: selectedDealProduct.description || prev.bannerDescription,
      bannerDescriptionArabic: selectedDealProduct.arabicDescription || prev.bannerDescriptionArabic,
      originalPrice: selectedDealProduct.price !== undefined ? selectedDealProduct.price : prev.originalPrice,
      remainingCount: selectedDealProduct.stock !== undefined ? selectedDealProduct.stock : prev.remainingCount
    }));
    toast.success(`Synced details from "${selectedDealProduct.name}"!`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateSettings(formData);
    } catch (err) {
      // error handled in hook
    }
  };

  const filteredInquiries = inquiries.filter(inq => {
    if (inquiryFilter === 'all') return true;
    return (inq.status || 'new') === inquiryFilter;
  });

  const jumpTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      const headerOffset = 145; // 80px admin header + 50px sticky bar + padding
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center">
        <div className="w-8 h-8 rounded-full bg-[#D4AF37] animate-pulse"></div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col w-full py-4 space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F8F8F7] p-4 rounded-xl border border-[#D4AF37]/30 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#111827] text-2xl">campaign</span>
            <h1 className="font-serif text-2xl text-[#111827] font-bold">Storefront &amp; Concierge Command Center</h1>
          </div>
          <p className="text-xs text-[#6B5E5E] mt-0.5">
            Manage urgency countdowns, cold-chain perks, Sommelier concierge packages, reservations inbox, gift box atelier, and physical salons.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-white bg-[#8B5A2B] hover:bg-[#6F441F] shadow-sm font-semibold active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">save</span>
            <span>{saving ? 'Saving...' : 'Publish Changes'}</span>
          </button>
        </div>
      </div>

      {/* Sticky Quick-Navigation Bar */}
      <div className="sticky top-[84px] z-30 bg-[#F8F8F7]/95 backdrop-blur-md p-2 rounded-xl border border-[#D4AF37]/40 shadow-sm flex items-center gap-1.5 overflow-x-auto text-xs whitespace-nowrap">
        <button type="button" onClick={() => jumpTo('sec-ticker')} className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#111827] hover:text-white text-[#111827] font-bold uppercase transition-colors shrink-0 shadow-2xs border border-[#D4AF37]/20 flex items-center gap-1">
          <span className="material-symbols-outlined text-xs">campaign</span>
          <span>Announcement Ticker</span>
        </button>
        <button type="button" onClick={() => jumpTo('sec-urgency')} className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#111827] hover:text-white text-[#111827] font-bold uppercase transition-colors shrink-0 shadow-2xs border border-[#D4AF37]/20">
          Urgency Deal
        </button>
        <button type="button" onClick={() => jumpTo('sec-perks')} className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#111827] hover:text-white text-[#111827] font-bold uppercase transition-colors shrink-0 shadow-2xs border border-[#D4AF37]/20">
          Chilled Transit &amp; Perks
        </button>
        <button type="button" onClick={() => jumpTo('sec-wishlist-pairings')} className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#111827] hover:text-white text-[#111827] font-bold uppercase transition-colors shrink-0 flex items-center gap-1 shadow-2xs border border-[#D4AF37]/20">
          <span className="material-symbols-outlined text-xs">local_bar</span>
          <span>Wishlist Sommelier Pairings</span>
        </button>
        <button type="button" onClick={() => jumpTo('sec-concierge')} className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#111827] hover:text-white text-[#111827] font-bold uppercase transition-colors shrink-0 flex items-center gap-1 shadow-2xs border border-[#D4AF37]/20">
          <span>Concierge Atelier</span>
          {inquiries.filter(i => (i.status || 'new') === 'new').length > 0 && (
            <span className="px-1.5 py-0.2 bg-rose-600 text-white rounded-full text-[10px]">
              {inquiries.filter(i => (i.status || 'new') === 'new').length}
            </span>
          )}
        </button>
        <button type="button" onClick={() => jumpTo('sec-giftbox')} className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#111827] hover:text-white text-[#111827] font-bold uppercase transition-colors shrink-0 shadow-2xs border border-[#D4AF37]/20">
          Gift Box Atelier
        </button>
        <button type="button" onClick={() => jumpTo('sec-navigation')} className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#111827] hover:text-white text-[#111827] font-bold uppercase transition-colors shrink-0 shadow-2xs border border-[#D4AF37]/20 flex items-center gap-1">
          <span className="material-symbols-outlined text-xs">view_carousel</span>
          <span>Top Navigation Bar</span>
        </button>
        <button type="button" onClick={() => jumpTo('sec-categories')} className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#111827] hover:text-white text-[#111827] font-bold uppercase transition-colors shrink-0 shadow-2xs border border-[#D4AF37]/20">
          Homepage Category Tiles
        </button>
        <button type="button" onClick={() => jumpTo('sec-contacts')} className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#111827] hover:text-white text-[#111827] font-bold uppercase transition-colors shrink-0 shadow-2xs border border-[#D4AF37]/20 flex items-center gap-1">
          <span className="material-symbols-outlined text-xs">contact_support</span>
          <span>Contacts &amp; Socials</span>
        </button>
        <button type="button" onClick={() => jumpTo('sec-coupons')} className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#111827] hover:text-white text-[#111827] font-bold uppercase transition-colors shrink-0 shadow-2xs border border-[#D4AF37]/20">
          Coupons
        </button>
        <button type="button" onClick={() => jumpTo('sec-salons')} className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#111827] hover:text-white text-[#111827] font-bold uppercase transition-colors shrink-0 shadow-2xs border border-[#D4AF37]/20">
          Boutique Salons
        </button>
      </div>

      {/* SECTION: TOP HEADER ANNOUNCEMENT TICKER */}
      <div className="bg-white p-6 rounded-xl border border-[#e8e2d8] shadow-xs space-y-4 scroll-mt-36" id="sec-ticker">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F4EFEB] pb-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#D4AF37] text-2xl">campaign</span>
            <div>
              <span className="font-bold text-sm uppercase tracking-wider text-[#111827]">Top Header Announcement Ticker</span>
              <p className="text-xs text-gray-500">Live marquee announcement text displayed in the topmost header bar across desktop and mobile storefront.</p>
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer bg-[#F8F8F7] px-3 py-1.5 rounded-lg border border-[#D4AF37]/30 self-start sm:self-auto">
            <input
              type="checkbox"
              name="isTickerActive"
              checked={formData.isTickerActive ?? true}
              onChange={handleChange}
              className="w-4 h-4 text-[#111827] rounded focus:ring-[#111827]"
            />
            <span className="text-xs font-bold text-[#111827]">Display Announcement in Top Bar</span>
          </label>
        </div>

        {/* Live Preview Bar */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase text-gray-500">Live Top Bar Preview:</span>
          <div className="bg-[#2D0B10] text-[#F8F8F7] px-4 py-2.5 rounded-[14px] border border-[#D4AF37]/40 text-xs flex items-center justify-center gap-2 shadow-inner">
            <span className="material-symbols-outlined text-xs text-[#E5C158] animate-pulse">auto_awesome</span>
            <span className="font-semibold tracking-wide truncate">
              {formData.tickerAnnouncement || 'FREE REFRIGERATED COLD-CHAIN DELIVERY ACROSS DUBAI & ABU DHABI ON ORDERS ABOVE AED 500'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-700 uppercase">Announcement Text (English)</label>
            <input
              type="text"
              name="tickerAnnouncement"
              value={formData.tickerAnnouncement || ''}
              onChange={handleChange}
              placeholder="e.g. FREE REFRIGERATED COLD-CHAIN DELIVERY ACROSS DUBAI & ABU DHABI ON ORDERS ABOVE AED 500"
              className="w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:border-[#111827] bg-white font-medium"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-700 uppercase">Announcement Text (Arabic • النص العربي)</label>
            <input
              type="text"
              name="tickerAnnouncementArabic"
              value={formData.tickerAnnouncementArabic || ''}
              onChange={handleChange}
              placeholder="مثال: توصيل مبرد مجاني في مركبات مخصصة لجميع مناطق دبي وأبوظبي للطلبات فوق 500 درهم"
              className="w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:border-[#111827] bg-white font-medium text-right"
              dir="rtl"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 scroll-mt-36" id="sec-urgency">
        {/* Left Column: Urgency Countdown Banner Details */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          <div className="bg-white p-6 rounded-xl border border-[#e8e2d8] shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#F4EFEB] pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#D4AF37]">timer</span>
                <span className="font-bold text-xs uppercase tracking-wider text-[#111827]">Urgency Countdown Banner</span>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="isBannerActive"
                  checked={formData.isBannerActive}
                  onChange={handleChange}
                  className="w-4 h-4 text-[#111827] rounded focus:ring-[#111827]"
                />
                <span className="text-xs font-semibold text-gray-700">Display on Home</span>
              </label>
            </div>

            {/* Linked Catalog Product Selector */}
            <div className="bg-[#F8F8F7] p-4 rounded-xl border border-[#D4AF37]/40 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#111827] text-base">shopping_bag</span>
                  <label className="text-xs font-bold text-[#111827] uppercase tracking-wider">
                    Linked Deal Product (for 1-Click Reserve) *
                  </label>
                </div>
                {selectedDealProduct && (
                  <button
                    type="button"
                    onClick={handleSyncFromProduct}
                    className="flex items-center gap-1 text-[11px] font-bold text-[#111827] bg-white border border-[#D4AF37]/40 px-2.5 py-1 rounded hover:bg-[#F8F8F7] transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm">sync</span>
                    <span>Sync Product Info</span>
                  </button>
                )}
              </div>

              <select
                name="dealProductId"
                value={formData.dealProductId || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs font-semibold bg-white border border-[#dfd7ca] rounded-lg focus:outline-none focus:border-[#111827]"
              >
                <option value="">-- Choose a Product from Vault --</option>
                {products?.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} — AED {p.price} ({p.category || 'General'})
                  </option>
                ))}
              </select>
            </div>

            {/* Deal Titles En / Ar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 uppercase">Banner Title (English) *</label>
                <input
                  type="text"
                  name="bannerTitle"
                  value={formData.bannerTitle || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#111827]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 uppercase">Banner Title (Arabic) *</label>
                <input
                  type="text"
                  dir="rtl"
                  name="bannerTitleArabic"
                  value={formData.bannerTitleArabic || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#111827]"
                />
              </div>
            </div>



            {/* Descriptions En / Ar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 uppercase">Description (English)</label>
                <textarea
                  rows="2"
                  name="bannerDescription"
                  value={formData.bannerDescription || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#111827]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 uppercase">Description (Arabic)</label>
                <textarea
                  rows="2"
                  dir="rtl"
                  name="bannerDescriptionArabic"
                  value={formData.bannerDescriptionArabic || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#111827]"
                />
              </div>
            </div>


          </div>
        </div>

        {/* Right Column: Deal Pricing, Stock & Delivery */}
        <div className="lg:col-span-5 flex flex-col space-y-6 scroll-mt-36" id="sec-perks">
          <div className="bg-white p-6 rounded-xl border border-[#e8e2d8] shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-[#F4EFEB] pb-3">
              <span className="material-symbols-outlined text-[#D4AF37]">payments</span>
              <span className="font-bold text-xs uppercase tracking-wider text-[#111827]">Deal Valuation &amp; Stock</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 uppercase">Exclusive Price (AED)</label>
                <input
                  type="number"
                  name="dealPrice"
                  value={formData.dealPrice || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs font-mono font-bold border border-gray-300 rounded-lg focus:outline-none focus:border-[#111827]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 uppercase">Original Price (AED)</label>
                <input
                  type="number"
                  name="originalPrice"
                  value={formData.originalPrice || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-xs font-mono border border-gray-300 rounded-lg focus:outline-none focus:border-[#111827]"
                />
              </div>
            </div>



            {/* Chilled Transit Protocol */}
            <div className="bg-[#F8F8F7] p-4 rounded-xl border border-[#D4AF37]/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm text-[#D4AF37]">ac_unit</span>
                  <span className="text-xs font-bold uppercase text-[#111827]">Chilled Transit Protocol</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, isChilledTransitActive: !(prev.isChilledTransitActive ?? true) }))}
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase transition-all ${
                    (formData.isChilledTransitActive ?? true)
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-gray-100 text-gray-600 border border-gray-300'
                  }`}
                >
                  {(formData.isChilledTransitActive ?? true) ? 'Active' : 'Disabled'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase">Transit Fee (AED)</label>
                  <input
                    type="number"
                    name="chilledTransitFee"
                    value={formData.chilledTransitFee !== undefined ? formData.chilledTransitFee : 35}
                    onChange={handleChange}
                    className="w-full px-2 py-1.5 font-mono border rounded"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase">Free Threshold (AED)</label>
                  <input
                    type="number"
                    name="freeShippingThreshold"
                    value={formData.freeShippingThreshold !== undefined ? formData.freeShippingThreshold : 500}
                    onChange={handleChange}
                    className="w-full px-2 py-1.5 font-mono border rounded"
                  />
                </div>
              </div>
            </div>

            {/* Product Detail Flexible Delivery Notice */}
            <div className="bg-[#F8F8F7] p-4 rounded-xl border border-[#D4AF37]/30 space-y-2">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#111827] text-base">local_shipping</span>
                <span className="text-xs font-bold uppercase text-[#111827]">Product Detail Delivery Promise Notice</span>
              </div>
              <p className="text-[11px] text-gray-500">Custom message displayed directly beneath the 'Buy Now Direct' button on product pages.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase">Notice (English)</label>
                  <input
                    type="text"
                    name="productShippingNotice"
                    value={formData.productShippingNotice || ''}
                    onChange={handleChange}
                    placeholder="e.g. Dubai: Same-day chilled courier | UAE: Next morning delivery."
                    className="w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:border-[#111827] bg-white font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase">Notice (Arabic • بالعربية)</label>
                  <input
                    type="text"
                    name="productShippingNoticeArabic"
                    value={formData.productShippingNoticeArabic || ''}
                    onChange={handleChange}
                    placeholder="مثال: دبي: توصيل مبرد في نفس اليوم | الإمارات: توصيل خلال 24 ساعة."
                    className="w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:border-[#111827] bg-white font-medium text-right"
                    dir="rtl"
                  />
                </div>
              </div>
            </div>

            {/* Curated Royal Pairings ("You May Also Like") Picker */}
            <div className="bg-[#F8F8F7] p-4 rounded-xl border border-[#D4AF37]/30 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#111827] text-base">stars</span>
                  <span className="text-xs font-bold uppercase text-[#111827]">Default Fallback Pairings ("You May Also Like")</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-[#111827] border border-[#D4AF37]/30">
                  {(formData.curatedPairingProductIds || []).length} / 4 Selected
                </span>
              </div>
              <p className="text-[11px] text-gray-500">
                <strong>Storewide Fallback:</strong> Used when an individual product does not have its own custom pairings configured in its <em>Product Edit page</em>. Each product can now have completely customized pairings selected individually in its edit screen.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 max-h-48 overflow-y-auto p-2 bg-white rounded-lg border border-gray-200">
                {(products || []).map(p => {
                  const isSelected = (formData.curatedPairingProductIds || []).includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        const current = formData.curatedPairingProductIds || [];
                        const next = isSelected 
                          ? current.filter(id => id !== p.id)
                          : current.length < 4 ? [...current, p.id] : current;
                        setFormData(prev => ({ ...prev, curatedPairingProductIds: next }));
                      }}
                      className={`p-2 rounded-lg text-left text-xs border transition-all flex items-center gap-2 cursor-pointer ${
                        isSelected
                          ? 'bg-[#111827] text-white border-[#111827] shadow-xs font-semibold'
                          : 'bg-white text-gray-700 border-gray-200 hover:border-[#D4AF37]'
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm shrink-0">{isSelected ? 'check_box' : 'check_box_outline_blank'}</span>
                      <span className="truncate">{p.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Wishlist Sommelier Curations ("Curated by Sommelier" Quick Add Carousel) */}
            <div className="bg-[#F8F8F7] p-4 rounded-xl border border-[#D4AF37]/30 space-y-3" id="sec-wishlist-pairings">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#111827] text-lg">local_bar</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase text-[#111827]">Wishlist Pairing Suggestions ("Curated by Sommelier")</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                        Wishlist Page Quick Add
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Select which products appear in the horizontal "Curated by Sommelier" pairing carousel on the customer <strong>Wishlist</strong> page with "+ Quick Add" buttons.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white text-[#111827] border border-[#D4AF37]/30 shadow-2xs">
                    {(formData.wishlistPairingProductIds || []).length} Selected (3–6 Recommended)
                  </span>
                  {(formData.wishlistPairingProductIds || []).length > 0 && (
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, wishlistPairingProductIds: [] }))}
                      className="text-[11px] text-rose-700 hover:text-rose-900 font-bold underline cursor-pointer"
                    >
                      Clear All
                    </button>
                  )}
                </div>
              </div>

              {/* Selected Products Preview Row (if any selected) */}
              {(formData.wishlistPairingProductIds || []).length > 0 && (
                <div className="p-2.5 bg-white rounded-lg border border-[#D4AF37]/30 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                    Curations Display Order in Wishlist:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {(formData.wishlistPairingProductIds || []).map((id, index) => {
                      const prod = (products || []).find(p => p.id === id);
                      if (!prod) return null;
                      return (
                        <div
                          key={id}
                          className="flex items-center gap-1.5 bg-[#F8F8F7] border border-[#D4AF37]/40 rounded-lg px-2 py-1 text-xs text-[#111827] shadow-2xs"
                        >
                          <span className="w-4 h-4 rounded-full bg-[#111827] text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                            {index + 1}
                          </span>
                          {prod.imageUrl ? (
                            <img src={prod.imageUrl} alt={prod.name} className="w-5 h-5 rounded object-contain bg-white" />
                          ) : (
                            <span className="material-symbols-outlined text-xs text-gray-400">inventory_2</span>
                          )}
                          <span className="font-semibold truncate max-w-[140px]">{prod.name}</span>
                          <span className="text-[10px] text-gray-500 font-mono">AED {prod.price}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({
                                ...prev,
                                wishlistPairingProductIds: (prev.wishlistPairingProductIds || []).filter(pId => pId !== id)
                              }));
                            }}
                            className="ml-1 text-gray-400 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Remove from Curations"
                          >
                            <span className="material-symbols-outlined text-sm">close</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Search & Filter Bar */}
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">search</span>
                  <input
                    type="text"
                    value={wishlistPairingSearch}
                    onChange={(e) => setWishlistPairingSearch(e.target.value)}
                    placeholder="Search products by title, category, or SKU..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white text-xs border border-gray-300 focus:outline-none focus:border-[#111827]"
                  />
                  {wishlistPairingSearch && (
                    <button
                      type="button"
                      onClick={() => setWishlistPairingSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-xs">close</span>
                    </button>
                  )}
                </div>
                <select
                  value={wishlistPairingCategory}
                  onChange={(e) => setWishlistPairingCategory(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-white text-xs border border-gray-300 focus:outline-none focus:border-[#111827] cursor-pointer"
                >
                  <option value="all">All Categories ({products?.length || 0})</option>
                  {(categories || []).map(cat => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Product Selection Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 max-h-56 overflow-y-auto p-2 bg-white rounded-lg border border-gray-200">
                {filteredWishlistPairingProducts.length === 0 ? (
                  <div className="col-span-full py-6 text-center text-xs text-gray-400">
                    No matching products found. Try adjusting your search query or category filter.
                  </div>
                ) : (
                  filteredWishlistPairingProducts.map(p => {
                    const isSelected = (formData.wishlistPairingProductIds || []).includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          const current = formData.wishlistPairingProductIds || [];
                          const next = isSelected
                            ? current.filter(id => id !== p.id)
                            : [...current, p.id];
                          setFormData(prev => ({ ...prev, wishlistPairingProductIds: next }));
                        }}
                        className={`p-2 rounded-lg text-left text-xs border transition-all flex items-center gap-2 cursor-pointer ${
                          isSelected
                            ? 'bg-[#111827] text-white border-[#111827] shadow-xs font-semibold'
                            : 'bg-white text-gray-700 border-gray-200 hover:border-[#D4AF37]'
                        }`}
                      >
                        <span className="material-symbols-outlined text-sm shrink-0">
                          {isSelected ? 'check_box' : 'check_box_outline_blank'}
                        </span>
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt={p.name} className="w-7 h-7 rounded object-contain bg-cream-alabaster shrink-0" />
                        ) : (
                          <div className="w-7 h-7 rounded bg-gray-100 flex items-center justify-center shrink-0">
                            <span className="material-symbols-outlined text-xs text-gray-400">inventory_2</span>
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{p.name}</p>
                          <p className={`text-[10px] ${isSelected ? 'text-amber-200' : 'text-gray-500'}`}>
                            AED {p.price} • {p.category || 'General'}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>


          </div>
        </div>
      </div>

      {/* SECTION 2: VIP CONCIERGE & SOMMELIER ATELIER */}
      <div className="bg-white p-6 rounded-xl border border-[#e8e2d8] shadow-xs space-y-6 scroll-mt-36" id="sec-concierge">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F4EFEB] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#111827] text-[#E5C158] flex items-center justify-center shadow-xs">
              <span className="material-symbols-outlined text-2xl">support_agent</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif text-xl font-bold text-[#111827]">VIP Concierge, Sommelier &amp; Experiences</h2>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Full Customer Loop
                </span>
              </div>
              <p className="text-xs text-[#6B5E5E]">
                Configure the Sommelier officer credentials, live package prices, photos, and review private tasting booking inquiries.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAddConciergePackage}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#F8F8F7] hover:bg-[#F4EFEB] text-[#111827] border border-[#D4AF37]/40 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-2xs self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-base">add</span>
            <span>+ Add Concierge Package</span>
          </button>
        </div>

        {/* Sommelier & Direct Channels Grid */}
        <div className="bg-[#F8F8F7] p-4 rounded-xl border border-[#D4AF37]/30 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#D4AF37]/20 pb-4">
            <div className="flex items-center gap-3.5">
              <div className="relative w-16 h-16 rounded-full overflow-hidden shrink-0 border-2 border-[#111827] bg-white shadow-sm flex items-center justify-center">
                <img
                  className="w-full h-full object-cover"
                  src={formData.sommelierAvatarUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAfaHQI-1Yz5VYL6KvdHASYYnprHQJwiStZ_u1dLQehV_UqJAGIhw9NZr-h5CA3s5Y7zMpL0Zo_jxPJ7tUWDHi4C2sifNDPJyOx-z279lUT60LJZOATC10yEjULmNR_4RmsiBj3V-MXVrtiR6tGfi7tSEj4ETtboeWn5ezAKJNZrZiSpebyZwsxXmkNIFl_CqqU9eb9WsRnCEKHduz7JHutpaGbAhCmhQ6wDhg4VZqT1aYiFuJ7oI3z2A'}
                  alt={formData.sommelierName || 'Sommelier'}
                />
                {avatarUploading && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  </div>
                )}
              </div>
              <div>
                <span className="text-xs font-bold uppercase text-[#111827] block">
                  Sommelier Officer Avatar Photo
                </span>
                <p className="text-[11px] text-[#6B5E5E] mt-0.5">
                  Upload an authentic portrait of your Grand Master Sommelier directly from your computer.
                </p>
              </div>
            </div>



            <div className="flex items-center gap-2">
              <input
                type="file"
                ref={avatarInputRef}
                accept="image/*"
                onChange={handleSommelierAvatarUpload}
                disabled={avatarUploading}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                disabled={avatarUploading}
                className="px-4 py-2 bg-[#8B5A2B] hover:bg-[#6F441F] text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-xs flex items-center gap-2 active:scale-95 cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-base">cloud_upload</span>
                <span>{avatarUploading ? 'Uploading...' : 'Upload Photo from PC'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 uppercase">Sommelier Name</label>
              <input
                type="text"
                name="sommelierName"
                value={formData.sommelierName || ''}
                onChange={handleChange}
                placeholder="H.E. Tareq Al-Husseini"
                className="w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:border-[#111827] bg-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 uppercase">Sommelier Title</label>
              <input
                type="text"
                name="sommelierTitle"
                value={formData.sommelierTitle || ''}
                onChange={handleChange}
                placeholder="Grand Master Sommelier • Dubai Flagship"
                className="w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:border-[#111827] bg-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 uppercase">WhatsApp Desk Number</label>
              <input
                type="text"
                name="whatsappNumber"
                value={formData.whatsappNumber || ''}
                onChange={handleChange}
                placeholder="+971 50 123 4567"
                className="w-full px-3 py-2 text-xs font-mono border rounded-lg focus:outline-none focus:border-[#111827] bg-white"
              />
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold text-gray-600 uppercase">
                Active Photo Web URL (Populated automatically on PC upload or editable manually)
              </label>
            </div>
            <input
              type="url"
              name="sommelierAvatarUrl"
              value={formData.sommelierAvatarUrl || ''}
              onChange={handleChange}
              placeholder="https://..."
              className="w-full px-3 py-1.5 text-xs font-mono border rounded-lg focus:outline-none focus:border-[#111827] bg-white text-gray-600"
            />
          </div>
        </div>

        {/* Concierge Packages Live Editor */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#D4AF37]/20 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs uppercase tracking-wider text-[#111827]">
                  Live Experience Packages (Shown on /concierge)
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#F8F8F7] text-[#111827] text-[10px] font-bold border border-[#D4AF37]/30">
                  {(formData.conciergePackages || []).length} Configured
                </span>
              </div>
              <p className="text-[11px] text-[#6B5E5E] mt-0.5">
                Add, customize, or remove VIP tasting flights, sommelier sessions, and royal gift hampers.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAddConciergePackage}
                className="px-3.5 py-1.5 bg-[#111827] hover:bg-[#430c13] text-[#F8F8F7] rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">add_circle</span>
                <span>+ Add Experience Package</span>
              </button>
            </div>
          </div>

          {/* 1-Click Catalog Import Bar */}
          <div className="bg-[#F8F8F7] p-2.5 rounded-lg border border-[#D4AF37]/30 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="flex items-center gap-1.5 text-[#111827] text-xs font-bold shrink-0">
              <span className="material-symbols-outlined text-base">auto_awesome</span>
              <span>1-Click Catalog Import:</span>
            </div>
            <div className="flex-1">
              <select
                value={selectedPackageProductId}
                onChange={(e) => setSelectedPackageProductId(e.target.value)}
                className="w-full px-2 py-1 text-xs border rounded bg-white text-gray-800"
              >
                <option value="">-- Select Store Product to Import as Experience Package --</option>
                {(products || []).map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} — AED {p.price} ({p.category || 'General'})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleImportProductToConciergePackage}
              disabled={!selectedPackageProductId}
              className="px-3 py-1 bg-[#111827] text-white hover:bg-[#430c13] disabled:opacity-50 text-xs font-bold rounded flex items-center justify-center gap-1 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-xs">download</span>
              <span>Import Package</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(formData.conciergePackages || []).map((pkg, idx) => (
              <div
                key={pkg.id || idx}
                className={`p-4 rounded-xl border flex flex-col justify-between gap-3 transition-all ${
                  pkg.isActive ? 'bg-[#F8F8F7]/50 border-[#D4AF37]/40 shadow-xs' : 'bg-gray-50 border-gray-200 opacity-60'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#111827] font-mono">
                      #{idx + 1} {pkg.id}
                    </span>
                    <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-bold">
                      <input
                        type="checkbox"
                        checked={pkg.isActive}
                        onChange={() => handleToggleConciergePackageActive(idx)}
                        className="w-3.5 h-3.5 text-[#111827] rounded"
                      />
                      <span className={pkg.isActive ? 'text-emerald-700' : 'text-gray-400'}>
                        {pkg.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <div className="relative group w-16 h-16 rounded-lg bg-gray-100 overflow-hidden shrink-0 border border-gold-border/30 flex items-center justify-center p-0.5">
                      <img className="w-full h-full object-cover rounded" src={pkg.imageUrl} alt={pkg.name} />
                      <label
                        htmlFor={`pkg-file-${idx}`}
                        className="absolute inset-0 bg-black/55 text-white opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center cursor-pointer transition-opacity text-[9px] font-bold"
                        title="Upload photo from PC"
                      >
                        <svg className="w-4 h-4 mb-0.5 text-[#D4AF37]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        </svg>
                        Upload
                      </label>
                    </div>
                    <div className="flex-1 space-y-1">
                      <input
                        type="text"
                        value={pkg.name || ''}
                        onChange={(e) => handleConciergePackageChange(idx, 'name', e.target.value)}
                        placeholder="Package Name (English)"
                        className="w-full px-2 py-1 text-xs font-bold border rounded bg-white"
                      />
                      <input
                        type="text"
                        dir="rtl"
                        value={pkg.nameAr || ''}
                        onChange={(e) => handleConciergePackageChange(idx, 'nameAr', e.target.value)}
                        placeholder="الاسم بالعربية"
                        className="w-full px-2 py-1 text-xs border rounded bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-600 uppercase">Price (AED)</label>
                      <input
                        type="number"
                        min="0"
                        value={pkg.price || 0}
                        onChange={(e) => handleConciergePackageChange(idx, 'price', Number(e.target.value))}
                        className="w-full px-2 py-1 font-mono font-bold border rounded bg-white text-[#111827]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-600 uppercase" title="Shipping charge added to cart. 0 = Complimentary">Shipping (AED)</label>
                      <input
                        type="number"
                        min="0"
                        value={pkg.shippingCharge !== undefined ? pkg.shippingCharge : 0}
                        onChange={(e) => handleConciergePackageChange(idx, 'shippingCharge', Number(e.target.value))}
                        placeholder="0"
                        className="w-full px-2 py-1 font-mono font-bold border rounded bg-white text-emerald-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-600 uppercase">Badge Text</label>
                      <input
                        type="text"
                        value={pkg.badge || ''}
                        onChange={(e) => handleConciergePackageChange(idx, 'badge', e.target.value)}
                        placeholder="e.g. FLAGSHIP"
                        className="w-full px-2 py-1 text-[11px] border rounded bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[10px] font-bold text-gray-600 uppercase">Package Photo</label>
                      <label
                        htmlFor={`pkg-file-${idx}`}
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-[#111827] bg-[#F8F8F7] border border-[#D4AF37]/50 hover:bg-[#F3EFE6] px-2 py-0.5 rounded cursor-pointer transition-colors shadow-2xs"
                      >
                        <input
                          id={`pkg-file-${idx}`}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handlePackageImageUpload(idx, e)}
                          disabled={packageUploadingIdx === idx}
                        />
                        {packageUploadingIdx === idx ? (
                          <>
                            <svg className="animate-spin h-3 w-3 text-[#111827]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span>Uploading...</span>
                          </>
                        ) : (
                          <>
                            <svg className="w-3 h-3 text-[#D4AF37]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span>Upload from PC</span>
                          </>
                        )}
                      </label>
                    </div>
                    <input
                      type="url"
                      value={pkg.imageUrl || ''}
                      onChange={(e) => handleConciergePackageChange(idx, 'imageUrl', e.target.value)}
                      placeholder="https://... or upload photo directly from PC"
                      className="w-full px-2 py-1 text-[10px] font-mono border rounded bg-white text-gray-700"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-600 uppercase">Description (English)</label>
                    <textarea
                      rows="2"
                      value={pkg.descriptionEn || ''}
                      onChange={(e) => handleConciergePackageChange(idx, 'descriptionEn', e.target.value)}
                      className="w-full px-2 py-1 text-[11px] border rounded bg-white mb-1"
                    />
                    <label className="block text-[10px] font-bold text-gray-600 uppercase">Description (Arabic)</label>
                    <textarea
                      rows="2"
                      dir="rtl"
                      value={pkg.descriptionAr || ''}
                      onChange={(e) => handleConciergePackageChange(idx, 'descriptionAr', e.target.value)}
                      placeholder="الوصف بالعربية..."
                      className="w-full px-2 py-1 text-[11px] border rounded bg-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2 border-t border-[#D4AF37]/20">
                  <button
                    type="button"
                    onClick={() => handleRemoveConciergePackage(idx)}
                    className="text-xs text-rose-700 hover:text-rose-900 flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm">delete</span>
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Real-Time VIP Concierge Reservations Inbox */}
        <div className="pt-4 border-t border-[#F4EFEB] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#C5A059] text-xl">event_available</span>
              <h3 className="font-serif text-lg font-bold text-[#111827]">VIP Tasting &amp; Consultation Inquiries</h3>
              <span className="px-2 py-0.5 rounded-full bg-[#F8F8F7] text-[#111827] text-xs font-bold border border-[#D4AF37]/30">
                {inquiries.length} Total Submissions
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-gray-500 font-semibold">Filter:</span>
              {['all', 'new', 'contacted', 'confirmed', 'completed'].map(f => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setInquiryFilter(f)}
                  className={`px-2.5 py-1 rounded-lg uppercase font-bold text-[10px] transition-all cursor-pointer ${
                    inquiryFilter === f ? 'bg-[#111827] text-white shadow-2xs' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {filteredInquiries.length === 0 ? (
            <div className="p-8 text-center bg-[#F8F8F7] rounded-xl border border-dashed border-[#D4AF37]/40">
              <span className="material-symbols-outlined text-3xl text-[#C5A059] mb-1">mark_email_read</span>
              <p className="text-xs text-gray-600">No {inquiryFilter !== 'all' ? inquiryFilter : ''} concierge reservation requests found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredInquiries.map((inq) => (
                <div key={inq.id} className="p-4 rounded-xl bg-white border border-[#D4AF37]/30 shadow-xs flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-[#111827]">{inq.fullName}</span>
                      <select
                        value={inq.status || 'new'}
                        onChange={(e) => updateInquiryStatus(inq.id, e.target.value)}
                        className={`text-[10px] font-bold uppercase rounded px-2 py-0.5 border cursor-pointer ${
                          inq.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
                          inq.status === 'contacted' ? 'bg-blue-100 text-blue-800 border-blue-300' :
                          inq.status === 'completed' ? 'bg-purple-100 text-purple-800 border-purple-300' :
                          'bg-amber-100 text-amber-800 border-amber-300'
                        }`}
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>

                    <div className="text-[11px] text-gray-700 space-y-0.5">
                      <p><span className="font-semibold text-gray-500">Service:</span> {inq.serviceType}</p>
                      <p><span className="font-semibold text-gray-500">Date:</span> {inq.preferredDate || 'TBD'} • <span className="font-semibold text-gray-500">Guests:</span> {inq.guestCount}</p>
                      {inq.addressDetails && <p><span className="font-semibold text-gray-500">Location:</span> {inq.addressDetails}</p>}
                      {inq.specialRequests && <p className="italic text-gray-500">"{inq.specialRequests}"</p>}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F4EFEB]">
                    <span className="text-[10px] font-mono text-gray-400">
                      {inq.createdAt ? new Date(inq.createdAt).toLocaleDateString() : ''}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={`https://wa.me/${(inq.phone || '').replace(/[^0-9]/g, '')}?text=Assalam%20Alaikum%20${encodeURIComponent(inq.fullName)},%20this%20is%20Al%20Sultan%20Private%20Concierge%20regarding%20your%20tasting%20reservation.`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold uppercase flex items-center gap-1 hover:bg-emerald-700"
                        title="Chat on WhatsApp"
                      >
                        <span className="material-symbols-outlined text-[13px]">chat</span>
                        <span>WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => deleteInquiry(inq.id)}
                        className="w-6 h-6 rounded text-rose-700 hover:bg-rose-50 flex items-center justify-center"
                        title="Delete inquiry"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* SECTION 3: BESPOKE GIFT BOX ATELIER CONFIGURATION */}
      <div className="bg-white p-6 rounded-xl border border-[#e8e2d8] shadow-xs space-y-6 scroll-mt-36" id="sec-giftbox">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F4EFEB] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#111827] text-[#E5C158] flex items-center justify-center shadow-xs">
              <span className="material-symbols-outlined text-2xl">featured_seasonal_and_gifts</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif text-xl font-bold text-[#111827]">Bespoke Gift Box Atelier Configuration</h2>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Full Customer Loop
                </span>
              </div>
              <p className="text-xs text-[#6B5E5E]">
                Configure luxury coffret styles, compartment delicacies, and personalized hot wax seal upgrade fees.
              </p>
            </div>
          </div>
        </div>

        {/* Wax Seal Fee */}
        <div className="bg-[#F8F8F7] p-4 rounded-xl border border-[#D4AF37]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase text-[#111827]">Personalized Hand Wax-Seal Fee (AED)</span>
            <p className="text-[11px] text-[#6B5E5E]">Surcharge applied when client upgrades to hand-sealed Diwani stationery.</p>
          </div>
          <input
            type="number"
            min="0"
            name="giftBoxWaxSealPrice"
            value={formData.giftBoxWaxSealPrice !== undefined ? formData.giftBoxWaxSealPrice : 40}
            onChange={handleChange}
            className="w-24 px-3 py-1.5 text-xs font-mono font-bold bg-white border border-[#dfd7ca] rounded-lg focus:outline-none focus:border-[#111827] text-[#111827]"
          />
        </div>

        {/* Coffrets Grid */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F4EFEB] pb-2">
            <div>
              <span className="font-bold text-xs uppercase tracking-wider text-[#111827]">
                Coffret Box Options (Stage 01 on /gift-box)
              </span>
              <p className="text-[11px] text-[#6B5E5E]">Client chooses 1 luxury keepsake coffret base style ({formData.giftBoxCoffrets?.length || 0} styles).</p>
            </div>
            <button
              type="button"
              onClick={handleAddGiftBoxCoffret}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F8F8F7] hover:bg-[#111827] hover:text-white text-[#111827] border border-[#D4AF37]/40 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-2xs self-start sm:self-auto"
            >
              <span className="material-symbols-outlined text-sm">add_box</span>
              <span>+ Add Coffret Box Style</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(formData.giftBoxCoffrets || []).map((coffret, idx) => (
              <div
                key={coffret.id || idx}
                className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                  coffret.isActive ? 'bg-[#F8F8F7]/50 border-[#D4AF37]/40 shadow-xs' : 'bg-gray-50 border-gray-200 opacity-60'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#111827] font-mono">{coffret.id}</span>
                    <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-bold">
                      <input
                        type="checkbox"
                        checked={coffret.isActive}
                        onChange={() => handleToggleGiftBoxCoffretActive(idx)}
                        className="w-3.5 h-3.5 text-[#111827] rounded"
                      />
                      <span className={coffret.isActive ? 'text-emerald-700' : 'text-gray-400'}>
                        {coffret.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </label>
                  </div>

                  {/* Thumbnail with Direct PC Upload Hover Overlay */}
                  <div className="w-full aspect-[4/3] rounded-lg bg-white overflow-hidden border border-[#D4AF37]/20 relative flex items-center justify-center p-2 group">
                    <img className="w-full h-full object-contain" src={coffret.img} alt={coffret.name} />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center backdrop-blur-xs">
                      <label className="cursor-pointer bg-[#F8F8F7] hover:bg-white text-[#111827] px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all active:scale-95">
                        <span className="material-symbols-outlined text-sm">upload</span>
                        <span>{coffretUploadingIdx === idx ? 'Uploading...' : 'Upload PC Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleCoffretImageUpload(idx, e)}
                          disabled={coffretUploadingIdx === idx}
                        />
                      </label>
                      <span className="text-[10px] text-white/80 mt-1 font-sans">Direct from PC</span>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={coffret.name || ''}
                    onChange={(e) => handleGiftBoxCoffretChange(idx, 'name', e.target.value)}
                    placeholder="Box Name (English)"
                    className="w-full px-2 py-1 text-xs font-bold border rounded bg-white"
                  />
                  <input
                    type="text"
                    dir="rtl"
                    value={coffret.nameAr || ''}
                    onChange={(e) => handleGiftBoxCoffretChange(idx, 'nameAr', e.target.value)}
                    placeholder="الاسم بالعربية"
                    className="w-full px-2 py-1 text-xs border rounded bg-white"
                  />

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-600 uppercase">Price (AED)</label>
                      <input
                        type="number"
                        value={coffret.price || 0}
                        onChange={(e) => handleGiftBoxCoffretChange(idx, 'price', Number(e.target.value))}
                        className="w-full px-2 py-1 font-mono font-bold border rounded bg-white text-[#111827]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-600 uppercase">Shipping (AED)</label>
                      <input
                        type="number"
                        min="0"
                        value={coffret.shippingCharge !== undefined ? coffret.shippingCharge : 0}
                        onChange={(e) => handleGiftBoxCoffretChange(idx, 'shippingCharge', Number(e.target.value))}
                        placeholder="0 = Complimentary"
                        className="w-full px-2 py-1 font-mono font-bold border rounded bg-white text-[#111827]"
                      />
                    </div>
                  </div>

                  {/* Configurable Capacity (Supports any odd or even count: 3, 4, 5, 6, 9) */}
                  <div className="space-y-1 bg-white p-2 rounded-lg border border-[#dfd7ca]/80">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold text-gray-700 uppercase">Compartment Capacity</label>
                      <span className="text-[10px] font-mono text-[#111827] font-bold">
                        {coffret.capacity !== undefined ? coffret.capacity : 4} Berths
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min="1"
                        max="16"
                        value={coffret.capacity !== undefined ? coffret.capacity : 4}
                        onChange={(e) => handleGiftBoxCoffretChange(idx, 'capacity', Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-14 px-1.5 py-0.5 font-mono font-bold border rounded bg-white text-[#111827] text-xs text-center"
                      />
                      <div className="flex flex-wrap gap-1 text-[9px]">
                        {[3, 4, 5, 6, 9].map((slots) => (
                          <button
                            key={slots}
                            type="button"
                            onClick={() => handleGiftBoxCoffretChange(idx, 'capacity', slots)}
                            className={`px-1.5 py-0.5 rounded border font-bold transition-all cursor-pointer ${
                              (coffret.capacity !== undefined ? coffret.capacity : 4) === slots
                                ? 'bg-[#111827] text-white border-[#111827]'
                                : 'bg-[#F8F8F7] hover:bg-[#111827]/10 text-[#111827] border-[#D4AF37]/30'
                            }`}
                          >
                            {slots} Slots
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-0.5">
                      <label className="text-[9px] font-bold text-gray-500 uppercase">Image URL or PC Upload</label>
                      <label className="cursor-pointer text-[10px] font-bold text-[#111827] hover:underline flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-xs">file_upload</span>
                        <span>{coffretUploadingIdx === idx ? 'Uploading...' : 'Browse PC'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleCoffretImageUpload(idx, e)}
                          disabled={coffretUploadingIdx === idx}
                        />
                      </label>
                    </div>
                    <input
                      type="url"
                      value={coffret.img || ''}
                      onChange={(e) => handleGiftBoxCoffretChange(idx, 'img', e.target.value)}
                      className="w-full px-2 py-1 text-[9px] font-mono border rounded bg-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => handleRemoveGiftBoxCoffret(idx)}
                    className="text-[11px] text-rose-700 hover:text-rose-900 flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-xs">delete</span>
                    <span>Remove Coffret</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Confections Grid */}
        <div className="space-y-4 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F4EFEB] pb-2">
            <div>
              <span className="font-bold text-xs uppercase tracking-wider text-[#111827]">
                Compartment Delicacies &amp; Nectars (Stage 02 Offerings)
              </span>
              <p className="text-[11px] text-[#6B5E5E]">Shown in user gift box Compartment Allocation tray ({formData.giftBoxConfections?.length || 0} offerings).</p>
            </div>
            <button
              type="button"
              onClick={handleAddGiftBoxConfection}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F8F8F7] hover:bg-[#111827] hover:text-white text-[#111827] border border-[#D4AF37]/40 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-2xs self-start sm:self-auto"
            >
              <span className="material-symbols-outlined text-sm">add_circle</span>
              <span>+ Add Custom Item</span>
            </button>
          </div>

          {/* Smart Collection Import Panel (Gifts, Nectars, Dates, etc.) */}
          <div className="bg-[#F8F8F7] p-4 rounded-xl border border-[#D4AF37]/40 space-y-3 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-[#D4AF37]/20 pb-2">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#111827] text-base">storefront</span>
                <span className="text-xs font-bold uppercase tracking-wider text-[#111827]">
                  1-Click Import from Store Catalog Collections
                </span>
              </div>
              <span className="text-[11px] text-[#6B5E5E]">
                Select any collection to auto-populate photos, pricing, and titles without typing.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
              {/* Collection Filter */}
              <div className="sm:col-span-4">
                <label className="block text-[10px] font-bold text-gray-700 uppercase mb-0.5">Filter Collection</label>
                <select
                  value={delicacyCollectionFilter}
                  onChange={(e) => {
                    setDelicacyCollectionFilter(e.target.value);
                    setSelectedDelicacyProductId('');
                  }}
                  className="w-full px-2.5 py-1.5 font-semibold bg-white border border-[#dfd7ca] rounded-lg focus:outline-none focus:border-[#111827] text-xs"
                >
                  <option value="all">🌟 All Store Products ({products?.length || 0})</option>
                  <option value="Honey">🍯 Rare Nectars &amp; Honeys Only</option>
                  <option value="Dates & Sweets">🌴 Dates &amp; Royal Sweets Only</option>
                  <option value="Gift Coffrets">🎁 Gift Coffrets &amp; Hampers Only</option>
                  <option value="Spices">🌿 Artisanal Spices &amp; Flora Only</option>
                </select>
              </div>

              {/* Product Selector */}
              <div className="sm:col-span-5">
                <label className="block text-[10px] font-bold text-gray-700 uppercase mb-0.5">Select Store Product</label>
                <select
                  value={selectedDelicacyProductId}
                  onChange={(e) => setSelectedDelicacyProductId(e.target.value)}
                  className="w-full px-2.5 py-1.5 font-semibold bg-white border border-[#dfd7ca] rounded-lg focus:outline-none focus:border-[#111827] text-xs truncate"
                >
                  <option value="">-- Choose Product ({filteredCatalogProducts.length} in Collection) --</option>
                  {filteredCatalogProducts.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} — AED {p.price} ({p.category || 'Vault'})
                    </option>
                  ))}
                </select>
              </div>

              {/* Import Action Button */}
              <div className="sm:col-span-3 flex items-end">
                <button
                  type="button"
                  disabled={!selectedDelicacyProductId}
                  onClick={handleImportProductToOfferings}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#8B5A2B] hover:bg-[#6F441F] disabled:opacity-40 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-xs active:scale-95"
                >
                  <span className="material-symbols-outlined text-sm">download</span>
                  <span>+ Import to Offerings</span>
                </button>
              </div>
            </div>


          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(formData.giftBoxConfections || []).map((conf, idx) => (
              <div
                key={conf.id || idx}
                className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 ${
                  conf.isActive ? 'bg-[#F8F8F7]/40 border-[#D4AF37]/30 shadow-xs' : 'bg-gray-50 border-gray-200 opacity-60'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[11px] text-[#111827] font-mono">{conf.id}</span>
                    <label className="flex items-center gap-1 cursor-pointer text-[10px] font-bold">
                      <input
                        type="checkbox"
                        checked={conf.isActive}
                        onChange={() => handleToggleGiftBoxConfectionActive(idx)}
                        className="w-3 h-3 text-[#111827] rounded"
                      />
                      <span>{conf.isActive ? 'Active' : 'Hidden'}</span>
                    </label>
                  </div>

                  {/* Thumbnail with Direct PC Upload Hover Overlay */}
                  <div className="w-full aspect-square rounded-lg bg-white overflow-hidden border border-[#D4AF37]/20 relative flex items-center justify-center p-1.5 group">
                    <img className="w-full h-full object-contain" src={conf.img} alt={conf.name} />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center backdrop-blur-xs">
                      <label className="cursor-pointer bg-[#F8F8F7] hover:bg-white text-[#111827] px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 shadow-sm transition-all active:scale-95">
                        <span className="material-symbols-outlined text-xs">upload</span>
                        <span>{confectionUploadingIdx === idx ? 'Uploading...' : 'Upload PC Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleConfectionImageUpload(idx, e)}
                          disabled={confectionUploadingIdx === idx}
                        />
                      </label>
                      <span className="text-[9px] text-white/80 mt-1 font-sans">Direct from PC</span>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={conf.name || ''}
                    onChange={(e) => handleGiftBoxConfectionChange(idx, 'name', e.target.value)}
                    placeholder="Confection Name"
                    className="w-full px-2 py-1 text-xs font-semibold border rounded bg-white"
                  />

                  <div className="grid grid-cols-2 gap-1.5 text-xs">
                    <div>
                      <label className="block text-[9px] font-bold text-gray-500 uppercase">AED Price</label>
                      <input
                        type="number"
                        value={conf.price || 0}
                        onChange={(e) => handleGiftBoxConfectionChange(idx, 'price', Number(e.target.value))}
                        className="w-full px-2 py-1 font-mono font-bold border rounded bg-white text-[#111827]"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-gray-500 uppercase">Portion / Fit</label>
                      <input
                        type="text"
                        value={conf.portionSize || ''}
                        onChange={(e) => handleGiftBoxConfectionChange(idx, 'portionSize', e.target.value)}
                        placeholder="250g Jar / 12 pcs"
                        className="w-full px-2 py-1 text-[10px] border rounded bg-white text-[#111827] font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-gray-500 uppercase">Berth Type</label>
                    <input
                      type="text"
                      value={conf.type || ''}
                      onChange={(e) => handleGiftBoxConfectionChange(idx, 'type', e.target.value)}
                      placeholder="Berth • Pure Nectar"
                      className="w-full px-2 py-1 text-[10px] border rounded bg-white"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-0.5">
                      <label className="text-[9px] font-bold text-gray-500 uppercase">Image URL or PC Upload</label>
                      <label className="cursor-pointer text-[9px] font-bold text-[#111827] hover:underline flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-xs">file_upload</span>
                        <span>{confectionUploadingIdx === idx ? 'Uploading...' : 'Browse PC'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleConfectionImageUpload(idx, e)}
                          disabled={confectionUploadingIdx === idx}
                        />
                      </label>
                    </div>
                    <input
                      type="url"
                      value={conf.img || ''}
                      onChange={(e) => handleGiftBoxConfectionChange(idx, 'img', e.target.value)}
                      className="w-full px-2 py-1 text-[9px] font-mono border rounded bg-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => handleRemoveGiftBoxConfection(idx)}
                    className="text-[11px] text-rose-700 hover:text-rose-900 flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-xs">delete</span>
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION: TOP NAVIGATION BAR MANAGEMENT */}
      <div className="bg-white p-6 rounded-xl border border-[#e8e2d8] shadow-xs space-y-6 scroll-mt-36" id="sec-navigation">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F4EFEB] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#111827] text-[#E5C158] flex items-center justify-center shadow-xs">
              <span className="material-symbols-outlined text-2xl">view_carousel</span>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-serif text-xl font-bold text-[#111827]">Top Navigation Bar Architecture</h2>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#111827] text-[#F8F8F7] border border-[#D4AF37]/40">
                  Option A: Royal Burgundy
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                  Max 3 MB • 1 MB Rec.
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#F8F8F7] text-[#111827] text-[10px] font-bold border border-[#D4AF37]/30">
                  {(formData.navigationBarItems || []).length} Items Configured
                </span>
              </div>
              <p className="text-xs text-[#6B5E5E] mt-0.5">
                Customize the top navigation bar items with square rounded image icons, serif headlines, subtitles, links, and badges.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddNavItem}
              className="px-3.5 py-1.5 bg-[#111827] hover:bg-[#430c13] text-[#F8F8F7] rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">add_circle</span>
              <span>+ Add Nav Item</span>
            </button>
          </div>
        </div>

        {/* Live Storefront Preview (Option B: Warm Cream Alabaster + Burgundy Crown) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#111827] uppercase tracking-wider flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm text-[#D4AF37]">visibility</span>
              <span>Live Navigation Bar Preview (Option B: Cream Bar &amp; Half-Radius)</span>
            </span>
            <span className="text-[11px] text-gray-500 italic">Square Icons • Unified Radius (14px) • Burgundy Serif Titles</span>
          </div>
          <div className="bg-[#F8F8F7] p-3 rounded-[14px] border border-[#D4AF37]/40 shadow-sm overflow-x-auto flex items-center min-h-[95px]">
            <div className="flex items-center gap-4 sm:gap-6 mx-auto min-w-max px-3">
              {(formData.navigationBarItems || [])
                .filter(item => item.isActive !== false)
                .map((item, idx) => (
                  <div key={item.id || idx} className="flex flex-col items-center shrink-0 w-[92px] sm:w-[105px] text-center">
                    <div className="relative w-12 h-12 rounded-[14px] overflow-hidden border border-[#D4AF37]/40 shadow-2xs bg-white">
                      <img
                        src={item.image}
                        alt={item.titleEn}
                        className="w-full h-full object-cover"
                      />
                      {item.badge && (
                        <span className={`absolute top-0.5 right-0.5 px-1.5 py-0.2 text-[8px] font-bold rounded-full shadow-xs uppercase tracking-wider ${
                          item.badge.toLowerCase().includes('sale')
                            ? 'bg-emerald-700 text-white'
                            : 'bg-[#E5C158] text-[#1A1414]'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-center flex flex-col items-center w-full min-h-[32px]">
                      <span className="font-serif text-xs font-semibold text-[#111827] w-full text-center leading-tight line-clamp-2 px-0.5">
                        {item.titleEn || 'Title'}
                      </span>
                      <span className="text-[10px] text-[#6B5E5E] w-full text-center mt-0.5 leading-none line-clamp-1 px-0.5">
                        {item.subtitleEn || 'Subtitle'}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Navigation Items Configuration Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(formData.navigationBarItems || []).map((item, idx) => (
            <div
              key={item.id || idx}
              className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                item.isActive !== false
                  ? 'border-[#D4AF37]/40 bg-[#F8F8F7] shadow-xs'
                  : 'border-gray-200 bg-gray-50 opacity-70'
              }`}
            >
              {/* Card Header: Reorder, Active Toggle, and Delete */}
              <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-[#111827] text-white text-[11px] font-bold">
                    #{idx + 1}
                  </span>
                  <div className="flex items-center">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveNavItem(idx, 'up')}
                      title="Move Left / Earlier"
                      className="p-1 text-gray-500 hover:text-[#111827] disabled:opacity-30 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-sm">arrow_back</span>
                    </button>
                    <button
                      type="button"
                      disabled={idx === (formData.navigationBarItems || []).length - 1}
                      onClick={() => handleMoveNavItem(idx, 'down')}
                      title="Move Right / Later"
                      className="p-1 text-gray-500 hover:text-[#111827] disabled:opacity-30 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1 text-[11px] font-bold text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.isActive !== false}
                      onChange={() => handleToggleNavItemActive(idx)}
                      className="w-3.5 h-3.5 text-[#111827] rounded focus:ring-[#111827]"
                    />
                    <span>{item.isActive !== false ? 'Active' : 'Hidden'}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => handleRemoveNavItem(idx)}
                    className="p-1 text-rose-600 hover:text-rose-800 rounded transition-colors cursor-pointer"
                    title="Delete item"
                  >
                    <span className="material-symbols-outlined text-base">delete</span>
                  </button>
                </div>
              </div>

              {/* Square Image Icon & Upload */}
              <div className="flex items-center gap-3 bg-white p-2.5 rounded-lg border border-[#D4AF37]/20">
                <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-[#D4AF37]/50 shadow-xs bg-black/20 shrink-0 group">
                  <img
                    src={item.image}
                    alt={item.titleEn}
                    className="w-full h-full object-cover"
                  />
                  <label
                    htmlFor={`nav-icon-file-${idx}`}
                    className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-1 text-center cursor-pointer text-white text-[10px] font-bold"
                  >
                    <span className="material-symbols-outlined text-base">upload</span>
                    <span>{navItemUploadingIdx === idx ? 'Uploading...' : 'Change Icon'}</span>
                  </label>
                  <input
                    id={`nav-icon-file-${idx}`}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleNavItemImageUpload(idx, e)}
                    disabled={navItemUploadingIdx === idx}
                  />
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-gray-700 uppercase">Square Image Icon</span>
                    <label
                      htmlFor={`nav-icon-file-${idx}`}
                      className="text-[10px] font-bold text-[#111827] hover:underline cursor-pointer flex items-center gap-0.5"
                    >
                      <span className="material-symbols-outlined text-xs">file_upload</span>
                      <span>Browse PC</span>
                    </label>
                  </div>
                  <input
                    type="text"
                    value={item.image || ''}
                    onChange={(e) => handleNavItemChange(idx, 'image', e.target.value)}
                    placeholder="https://... or upload"
                    className="w-full px-2 py-1 text-xs border border-gray-300 rounded bg-white font-mono"
                  />
                  <div className="flex items-center gap-1 text-[10px] text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                    <span className="material-symbols-outlined text-xs">info</span>
                    <span>Max 3 MB • 1 MB recommended</span>
                  </div>
                </div>
              </div>

              {/* Exact Font Format Live Preview Box */}
              <div className="bg-[#111827] p-2.5 rounded-lg text-center border border-[#D4AF37]/30 shadow-2xs">
                <span className="text-[9px] uppercase tracking-wider text-[#E5C158] font-bold block mb-0.5">
                  Live Font Format Appearance
                </span>
                <div className="font-serif text-sm font-semibold text-[#F8F8F7] truncate">
                  {item.titleEn || 'Collection Title'}
                </div>
                <div className="text-[10px] text-[#F8F8F7]/75 truncate">
                  {item.subtitleEn || 'Collection Subtitle'}
                </div>
              </div>

              {/* Titles & Subtitles Fields */}
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-gray-600 block mb-0.5">Title (EN - Serif)</label>
                    <input
                      type="text"
                      value={item.titleEn || ''}
                      onChange={(e) => handleNavItemChange(idx, 'titleEn', e.target.value)}
                      placeholder="e.g. Royal Sidr"
                      className="w-full px-2 py-1 text-xs border border-gray-300 rounded bg-white font-serif font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-600 block mb-0.5">Subtitle (EN)</label>
                    <input
                      type="text"
                      value={item.subtitleEn || ''}
                      onChange={(e) => handleNavItemChange(idx, 'subtitleEn', e.target.value)}
                      placeholder="e.g. Do'ani"
                      className="w-full px-2 py-1 text-xs border border-gray-300 rounded bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2" dir="rtl">
                  <div>
                    <label className="text-[10px] font-bold text-gray-600 block mb-0.5">العنوان (بالعربية)</label>
                    <input
                      type="text"
                      value={item.titleAr || ''}
                      onChange={(e) => handleNavItemChange(idx, 'titleAr', e.target.value)}
                      placeholder="عسل سدر ملكي"
                      className="w-full px-2 py-1 text-xs border border-gray-300 rounded bg-white font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-600 block mb-0.5">الوصف الفرعي (عربي)</label>
                    <input
                      type="text"
                      value={item.subtitleAr || ''}
                      onChange={(e) => handleNavItemChange(idx, 'subtitleAr', e.target.value)}
                      placeholder="دوعني فاخر"
                      className="w-full px-2 py-1 text-xs border border-gray-300 rounded bg-white text-gray-700"
                    />
                  </div>
                </div>
              </div>

              {/* Destination Link & Promotional Badge */}
              <div className="space-y-1.5 pt-1 border-t border-[#D4AF37]/20">
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="text-[10px] font-bold text-gray-600 block mb-0.5">Link Destination</label>
                    <div className="space-y-1">
                      <select
                        value={item.link || ''}
                        onChange={(e) => handleNavItemChange(idx, 'link', e.target.value)}
                        className="w-full px-2 py-1 text-[11px] border border-gray-300 rounded bg-white"
                      >
                        <option value="">-- Preset Destinations --</option>
                        {STANDARD_DESTINATIONS.map(d => (
                          <option key={d.value} value={d.value}>{d.label}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={item.link || ''}
                        onChange={(e) => handleNavItemChange(idx, 'link', e.target.value)}
                        placeholder="/collections?category=..."
                        className="w-full px-2 py-1 text-[11px] border border-gray-300 rounded bg-white font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-600 block mb-0.5">Badge (Optional)</label>
                    <input
                      type="text"
                      value={item.badge || ''}
                      onChange={(e) => handleNavItemChange(idx, 'badge', e.target.value)}
                      placeholder="HOT / SALE"
                      className="w-full px-2 py-1 text-xs border border-gray-300 rounded bg-white font-bold"
                    />
                  </div>
                </div>
              </div>
            </div>


          ))}
        </div>
      </div>

      {/* SECTION 4: HOMEPAGE EDITORIAL CATEGORY SHOWCASE */}
      <div className="bg-white p-6 rounded-xl border border-[#e8e2d8] shadow-xs space-y-6 scroll-mt-36" id="sec-categories">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F4EFEB] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#111827] text-[#E5C158] flex items-center justify-center shadow-xs">
              <span className="material-symbols-outlined text-2xl">category</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif text-xl font-bold text-[#111827]">Homepage Editorial Category Showcase</h2>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Full Customer Loop
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#F8F8F7] text-[#111827] text-[10px] font-bold border border-[#D4AF37]/30">
                  {(formData.homepageCategoryTiles || []).length} Configured
                </span>
              </div>
              <p className="text-xs text-[#6B5E5E]">
                Dynamically add, remove, and customize the spotlight category cards displayed prominently on the customer homepage.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddCategoryTile}
              className="px-3.5 py-1.5 bg-[#111827] hover:bg-[#430c13] text-[#F8F8F7] rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">add_circle</span>
              <span>+ Add Showcase Tile</span>
            </button>
          </div>
        </div>

        {/* 1-Click Create from Store Category bar */}
        <div className="bg-[#F8F8F7] p-2.5 rounded-lg border border-[#D4AF37]/30 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="flex items-center gap-1.5 text-[#111827] text-xs font-bold shrink-0">
            <span className="material-symbols-outlined text-base">auto_awesome</span>
            <span>1-Click Create from Store Category:</span>
          </div>
          <div className="flex-1">
            <select
              value={selectedTileCategoryId}
              onChange={(e) => setSelectedTileCategoryId(e.target.value)}
              className="w-full px-2 py-1 text-xs border rounded bg-white text-gray-800"
            >
              <option value="">-- Choose Category (e.g. Exotic Spices, Gift Coffrets, etc.) --</option>
              {(categories || []).map(c => (
                <option key={c.id || c.name} value={c.name}>
                  🏷️ {c.name} {c.nameAr ? `(${c.nameAr})` : ''}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={handleImportCategoryToTile}
            disabled={!selectedTileCategoryId}
            className="px-3 py-1 bg-[#111827] text-white hover:bg-[#430c13] disabled:opacity-50 text-xs font-bold rounded flex items-center justify-center gap-1 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-xs">add_photo_alternate</span>
            <span>Create Showcase Tile</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {(formData.homepageCategoryTiles || []).map((tile, idx) => (
            <div
              key={tile.id || idx}
              className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                tile.isActive ? 'bg-[#F8F8F7]/50 border-[#D4AF37]/40 shadow-xs' : 'bg-gray-50 border-gray-200 opacity-60'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-[#111827]">Tile #{idx + 1}</span>
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-bold">
                      <input
                        type="checkbox"
                        checked={tile.isActive}
                        onChange={() => handleToggleCategoryTileActive(idx)}
                        className="w-3.5 h-3.5 text-[#111827] rounded"
                      />
                      <span className={tile.isActive ? 'text-emerald-700' : 'text-gray-400'}>
                        {tile.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => handleRemoveCategoryTile(idx)}
                      className="text-rose-600 hover:text-rose-800 p-0.5 rounded hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Delete this showcase card"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                </div>

                {/* Thumbnail with Direct PC Upload Hover Overlay */}
                <div className="w-full aspect-[4/3] rounded-lg bg-gray-100 overflow-hidden border border-[#D4AF37]/20 relative flex items-center justify-center group">
                  <img className="w-full h-full object-cover" src={tile.image} alt={tile.titleEn} />
                  <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-black/70 text-[#E5C158] text-[9px] font-bold">
                    {tile.badgeEn}
                  </span>
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center backdrop-blur-xs">
                    <label className="cursor-pointer bg-[#F8F8F7] hover:bg-white text-[#111827] px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm transition-all active:scale-95">
                      <span className="material-symbols-outlined text-sm">upload</span>
                      <span>{categoryTileUploadingIdx === idx ? 'Uploading...' : 'Upload PC Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleCategoryTileImageUpload(idx, e)}
                        disabled={categoryTileUploadingIdx === idx}
                      />
                    </label>
                    <span className="text-[10px] text-white/80 mt-1 font-sans">Direct from PC</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase">Title (En / Ar)</label>
                  <input
                    type="text"
                    value={tile.titleEn || ''}
                    onChange={(e) => handleCategoryTileChange(idx, 'titleEn', e.target.value)}
                    placeholder="Title (English)"
                    className="w-full px-2 py-1 text-xs font-bold border rounded bg-white mb-1"
                  />
                  <input
                    type="text"
                    dir="rtl"
                    value={tile.titleAr || ''}
                    onChange={(e) => handleCategoryTileChange(idx, 'titleAr', e.target.value)}
                    placeholder="العنوان بالعربية"
                    className="w-full px-2 py-1 text-xs border rounded bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase">Subtitle (En / Ar)</label>
                  <input
                    type="text"
                    value={tile.subtitleEn || ''}
                    onChange={(e) => handleCategoryTileChange(idx, 'subtitleEn', e.target.value)}
                    placeholder="Subtitle (English)"
                    className="w-full px-2 py-1 text-xs border rounded bg-white mb-1"
                  />
                  <input
                    type="text"
                    dir="rtl"
                    value={tile.subtitleAr || ''}
                    onChange={(e) => handleCategoryTileChange(idx, 'subtitleAr', e.target.value)}
                    placeholder="الوصف الفرعي بالعربية"
                    className="w-full px-2 py-1 text-xs border rounded bg-white"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] font-bold text-gray-600 uppercase">Target Destination Link</label>
                    <button
                      type="button"
                      onClick={() => {
                        if (!tile.link) {
                          toast.error('Please select or enter a link first');
                          return;
                        }
                        const fullUrl = tile.link.startsWith('http') ? tile.link : `${window.location.origin}${tile.link}`;
                        window.open(fullUrl, '_blank');
                      }}
                      className="text-[9px] font-bold text-[#111827] hover:underline flex items-center gap-0.5 cursor-pointer"
                      title="Test destination link in a new browser tab"
                    >
                      <span className="material-symbols-outlined text-xs">open_in_new</span>
                      <span>Test Link ↗</span>
                    </button>
                  </div>

                  {/* Destination Shortcut Dropdown */}
                  <div className="mb-1.5">
                    <select
                      value={
                        STANDARD_DESTINATIONS.some(d => d.value === tile.link) ||
                        (products || []).some(p => `/products/${p.id}` === tile.link)
                          ? tile.link
                          : (tile.link ? '__custom__' : '')
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val && val !== '__custom__') {
                          handleCategoryTileChange(idx, 'link', val);
                          toast.success('Destination link updated!');
                        }
                      }}
                      className="w-full px-2 py-1 text-[11px] font-medium border border-[#D4AF37]/40 rounded bg-white text-[#111827]"
                    >
                      <option value="">⚡ Select Store Destination...</option>
                      
                      <optgroup label="Core Store Collections">
                        <option value="/collections">🛍️ Complete Catalog (All Collections)</option>
                        <option value="/collections?category=Honey">🍯 Honey &amp; Nectars</option>
                        <option value="/collections?category=Dates & Sweets">🌴 Dates, Sweets &amp; Confections</option>
                        <option value="/collections?category=Gift Coffrets">🎁 Gift Coffrets &amp; Hampers</option>
                        <option value="/collections?category=Spices">🌿 Exotic Spices &amp; Saffron</option>
                        {(categories || [])
                          .filter(c => !['Honey', 'Dates & Sweets', 'Gift Coffrets', 'Spices'].includes(c.name))
                          .map(c => (
                            <option key={c.id} value={`/collections?category=${encodeURIComponent(c.name)}`}>
                              🏷️ {c.name} Collection
                            </option>
                          ))}
                      </optgroup>

                      <optgroup label="Royal Atelier &amp; Concierge">
                        <option value="/gift-box">👑 Bespoke Gift Box Atelier (/gift-box)</option>
                        <option value="/concierge">🍷 VIP Sommelier &amp; Tasting Concierge (/concierge)</option>
                      </optgroup>

                      {products && products.length > 0 && (
                        <optgroup label="Direct to Specific Product">
                          {products.slice(0, 15).map(prod => (
                            <option key={prod.id} value={`/products/${prod.id}`}>
                              📦 {prod.name} (AED {prod.price})
                            </option>
                          ))}
                        </optgroup>
                      )}

                      <option value="__custom__">✏️ Custom Path / Manual URL...</option>
                    </select>
                  </div>

                  {/* Quick Shortcut Preset Chips */}
                  <div className="flex flex-wrap gap-1 mb-1.5">
                    {[
                      { label: '🍯 Honey', link: '/collections?category=Honey' },
                      { label: '🌴 Dates', link: '/collections?category=Dates & Sweets' },
                      { label: '🎁 Gifts', link: '/collections?category=Gift Coffrets' },
                      { label: '👑 Gift Box', link: '/gift-box' },
                      { label: '🍷 Concierge', link: '/concierge' }
                    ].map(chip => (
                      <button
                        key={chip.link}
                        type="button"
                        onClick={() => {
                          handleCategoryTileChange(idx, 'link', chip.link);
                          toast.success(`Set destination to ${chip.label}`);
                        }}
                        className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border transition-all cursor-pointer ${
                          tile.link === chip.link
                            ? 'bg-[#111827] text-white border-[#111827]'
                            : 'bg-white text-gray-700 border-gray-200 hover:border-[#D4AF37]'
                        }`}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>

                  {/* Live Target Link Input with manual override */}
                  <div className="relative mb-1">
                    <input
                      type="text"
                      value={tile.link || ''}
                      onChange={(e) => handleCategoryTileChange(idx, 'link', e.target.value)}
                      placeholder="/collections?category=... or /gift-box"
                      className="w-full px-2 py-1 text-[11px] font-mono border rounded bg-white text-gray-800"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-1 mb-1">
                    <input
                      type="text"
                      value={tile.badgeEn || ''}
                      onChange={(e) => handleCategoryTileChange(idx, 'badgeEn', e.target.value)}
                      placeholder="Badge (En)"
                      className="w-full px-2 py-1 text-[11px] border rounded bg-white"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={tile.badgeAr || ''}
                      onChange={(e) => handleCategoryTileChange(idx, 'badgeAr', e.target.value)}
                      placeholder="الشارة (Ar)"
                      className="w-full px-2 py-1 text-[11px] border rounded bg-white"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <label className="text-[10px] font-bold text-gray-600 uppercase">Image URL or PC Upload</label>
                    <label className="cursor-pointer text-[10px] font-bold text-[#111827] hover:underline flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-xs">file_upload</span>
                      <span>{categoryTileUploadingIdx === idx ? 'Uploading...' : 'Browse PC'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleCategoryTileImageUpload(idx, e)}
                        disabled={categoryTileUploadingIdx === idx}
                      />
                    </label>
                  </div>
                  <input
                    type="url"
                    value={tile.image || ''}
                    onChange={(e) => handleCategoryTileChange(idx, 'image', e.target.value)}
                    className="w-full px-2 py-1 text-[10px] font-mono border rounded bg-white mb-2"
                  />

                  <div className="flex justify-end pt-1 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => handleRemoveCategoryTile(idx)}
                      className="text-[11px] text-rose-700 hover:text-rose-900 flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-xs">delete</span>
                      <span>Remove Tile</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>


          ))}
        </div>
      </div>

      {/* SECTION 5: WOOCOMMERCE PROMOTIONAL COUPONS MASTER */}
      <div className="bg-white p-6 rounded-xl border border-[#e8e2d8] shadow-xs space-y-6 scroll-mt-36" id="sec-coupons">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F4EFEB] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#111827] text-[#E5C158] flex items-center justify-center shadow-xs">
              <span className="material-symbols-outlined text-2xl">loyalty</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif text-xl font-bold text-[#111827]">Promotional Coupons &amp; Privileges</h2>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F8F8F7] text-[#C5A059] border border-[#D4AF37]/30">
                  {coupons.length} Active Vouchers
                </span>
              </div>
              <p className="text-xs text-[#6B5E5E]">
                Create, update, toggle, and delete promo discount codes applicable across Customer Bag &amp; Sovereign Checkout.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleOpenAddCoupon}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#F8F8F7] hover:bg-[#F4EFEB] text-[#111827] border border-[#D4AF37]/40 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-2xs active:scale-95 self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-base">add</span>
            <span>+ Create Promo Coupon</span>
          </button>
        </div>

        {/* Coupons List Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {coupons.map((coupon) => (
            <div
              key={coupon.id}
              className={`p-4 rounded-xl border transition-all flex flex-col justify-between gap-3 relative ${
                coupon.isActive
                  ? 'bg-[#F8F8F7]/60 border-[#D4AF37]/40 shadow-xs'
                  : 'bg-gray-50 border-gray-200 opacity-60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2.5 py-1 rounded bg-[#111827] text-[#E5C158] font-mono text-xs font-bold tracking-wider">
                    {coupon.code}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleCouponActive(coupon)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        coupon.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      {coupon.isActive ? 'Active' : 'Disabled'}
                    </button>
                  </div>
                </div>

                <div className="text-sm font-bold text-[#1A1414]">
                  {coupon.discountType === 'percentage'
                    ? `${coupon.discountValue}% OFF`
                    : `AED ${coupon.discountValue?.toFixed?.(2) || coupon.discountValue} FLAT OFF`}
                </div>
                <p className="text-xs text-[#6B5E5E] mt-0.5">{coupon.description || 'Promotional reserve discount'}</p>

                <div className="mt-3 pt-2 border-t border-[#D4AF37]/20 flex flex-col gap-1 text-[11px] text-[#8c7355] font-sans">
                  <div className="flex justify-between">
                    <span>Min Spend:</span>
                    <span className="font-mono font-semibold text-[#1A1414]">
                      {coupon.minSpend ? `AED ${coupon.minSpend}` : 'None'}
                    </span>
                  </div>
                  {coupon.maxDiscount > 0 && (
                    <div className="flex justify-between">
                      <span>Max Discount Cap:</span>
                      <span className="font-mono font-semibold text-[#1A1414]">AED {coupon.maxDiscount}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Expires:</span>
                    <span className="font-mono">{coupon.expiryDate || 'No expiry'}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F4EFEB]">
                <button
                  type="button"
                  onClick={() => handleOpenEditCoupon(coupon)}
                  className="px-2.5 py-1 text-xs font-semibold text-[#111827] hover:bg-[#F8F8F7] border border-[#D4AF37]/30 rounded-lg flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px]">edit</span>
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCoupon(coupon.id, coupon.code)}
                  className="w-7 h-7 rounded-lg text-rose-700 hover:bg-rose-100 flex items-center justify-center transition-colors cursor-pointer"
                  title="Delete Coupon"
                >
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                </button>
              </div>
            </div>


          ))}
        </div>
      </div>

      {/* SECTION: BRAND DIRECTORY & GLOBAL CONTACT CHANNELS */}
      <div className="bg-white p-6 rounded-xl border border-[#e8e2d8] shadow-xs space-y-4 scroll-mt-36" id="sec-contacts">
        <div className="flex items-center justify-between border-b border-[#F4EFEB] pb-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#D4AF37] text-2xl">contact_support</span>
            <div>
              <span className="font-bold text-sm uppercase tracking-wider text-[#111827]">Brand Directory &amp; Global Contact Channels</span>
              <p className="text-xs text-gray-500">Universal contact numbers, emails, addresses, and social links displayed across the Header, Footer, and Concierge vitrine.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-700 uppercase">
              VIP Hotline Number <span className="text-[#C5A059]">(Header, Mobile Drawer &amp; Footer)</span>
            </label>
            <input
              type="text"
              name="vipHotline"
              value={formData.vipHotline || ''}
              onChange={handleChange}
              placeholder="+971 4 800 SULTAN"
              className="w-full px-3 py-2 text-xs font-mono font-bold border rounded-lg focus:outline-none focus:border-[#111827] bg-white"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-700 uppercase">
              Concierge Email Address <span className="text-[#C5A059]">(Footer &amp; Inquiries)</span>
            </label>
            <input
              type="email"
              name="conciergeEmail"
              value={formData.conciergeEmail || ''}
              onChange={handleChange}
              placeholder="concierge@alsultan.ae"
              className="w-full px-3 py-2 text-xs font-mono border rounded-lg focus:outline-none focus:border-[#111827] bg-white"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-700 uppercase">
              WhatsApp Desk Hotline <span className="text-[#C5A059]">(Direct Chat Link)</span>
            </label>
            <input
              type="text"
              name="whatsappNumber"
              value={formData.whatsappNumber || ''}
              onChange={handleChange}
              placeholder="+971 50 123 4567"
              className="w-full px-3 py-2 text-xs font-mono border rounded-lg focus:outline-none focus:border-[#111827] bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#F4EFEB]">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-700 uppercase">Flagship / Sovereign Address (English)</label>
            <input
              type="text"
              name="flagshipAddress"
              value={formData.flagshipAddress || ''}
              onChange={handleChange}
              placeholder="Boulevard Plaza Tower 1, Downtown Dubai"
              className="w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:border-[#111827] bg-white"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-700 uppercase">Flagship Address (Arabic • العنوان الرسمي)</label>
            <input
              type="text"
              name="flagshipAddressArabic"
              value={formData.flagshipAddressArabic || ''}
              onChange={handleChange}
              placeholder="برج بوليفارد بلازا 1، وسط مدينة دبي"
              className="w-full px-3 py-2 text-xs border rounded-lg focus:outline-none focus:border-[#111827] bg-white text-right"
              dir="rtl"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-[#F4EFEB]">
          <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Social Media Channels</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-gray-500 uppercase">Instagram URL</span>
              <input
                type="url"
                name="instagramUrl"
                value={formData.instagramUrl || ''}
                onChange={handleChange}
                placeholder="https://instagram.com/alsultan_luxury"
                className="w-full px-3 py-1.5 text-xs font-mono border rounded-lg focus:outline-none focus:border-[#111827] bg-white"
              />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-gray-500 uppercase">Facebook URL</span>
              <input
                type="url"
                name="facebookUrl"
                value={formData.facebookUrl || ''}
                onChange={handleChange}
                placeholder="https://facebook.com/alsultan.webstore"
                className="w-full px-3 py-1.5 text-xs font-mono border rounded-lg focus:outline-none focus:border-[#111827] bg-white"
              />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-gray-500 uppercase">X / Twitter URL</span>
              <input
                type="url"
                name="twitterUrl"
                value={formData.twitterUrl || ''}
                onChange={handleChange}
                placeholder="https://x.com/alsultan_ae"
                className="w-full px-3 py-1.5 text-xs font-mono border rounded-lg focus:outline-none focus:border-[#111827] bg-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 6: BOUTIQUE SALONS & PHYSICAL FLAGSHIPS */}
      <div className="bg-white p-6 rounded-xl border border-[#e8e2d8] shadow-xs space-y-6 scroll-mt-36" id="sec-salons">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F4EFEB] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#111827] text-[#E5C158] flex items-center justify-center shadow-xs">
              <span className="material-symbols-outlined text-2xl">storefront</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif text-xl font-bold text-[#111827]">Boutique Salons &amp; Flagships</h2>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F8F8F7] text-[#C5A059] border border-[#D4AF37]/30">
                  الفروع الملكية ({(formData.boutiqueSalons || []).length})
                </span>
              </div>
              <p className="text-xs text-[#6B5E5E]">
                Configure physical salons, addresses, opening hours, and direct concierge phone lines displayed in the WoodMart storefront footer.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAddSalon}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#F8F8F7] hover:bg-[#F4EFEB] text-[#111827] border border-[#D4AF37]/40 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-2xs active:scale-95 self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-base">add_location_alt</span>
            <span>Add New Salon</span>
          </button>
        </div>

        {/* Salons List */}
        <div className="space-y-4">
          {(!formData.boutiqueSalons || formData.boutiqueSalons.length === 0) ? (
            <div className="p-8 text-center bg-[#F8F8F7] rounded-xl border border-dashed border-[#D4AF37]/40">
              <span className="material-symbols-outlined text-4xl text-[#C5A059] mb-2">storefront</span>
              <p className="text-xs text-[#6B5E5E] font-medium">No boutique salons configured yet.</p>
            </div>
          ) : (
            formData.boutiqueSalons.map((salon, index) => (
              <div
                key={salon.id || index}
                className={`p-4 md:p-5 rounded-xl border transition-all ${
                  salon.isActive
                    ? 'bg-[#F8F8F7]/60 border-[#D4AF37]/40 shadow-xs'
                    : 'bg-gray-50 border-gray-200 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-3 border-b border-[#D4AF37]/20 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#111827] text-white text-xs font-bold flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span className="font-bold text-sm text-[#111827]">
                      {salon.nameEn || `Boutique Salon #${index + 1}`}
                    </span>
                    {salon.nameAr && (
                      <span className="text-xs text-[#C5A059] font-serif">({salon.nameAr})</span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={salon.isActive}
                        onChange={() => handleToggleSalonActive(index)}
                        className="w-4 h-4 text-[#111827] rounded focus:ring-[#111827]"
                      />
                      <span className={salon.isActive ? 'text-emerald-700' : 'text-gray-500'}>
                        {salon.isActive ? 'Active on Storefront' : 'Hidden'}
                      </span>
                    </label>

                    <button
                      type="button"
                      onClick={() => handleRemoveSalon(index)}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
                      title="Delete Salon"
                    >
                      <span className="material-symbols-outlined text-lg">delete</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                      Salon Name (English) *
                    </label>
                    <input
                      type="text"
                      required
                      value={salon.nameEn || ''}
                      onChange={(e) => handleSalonChange(index, 'nameEn', e.target.value)}
                      placeholder="e.g. The Dubai Mall Flagship"
                      className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#111827] bg-white font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                      Salon Name (Arabic)
                    </label>
                    <input
                      type="text"
                      dir="rtl"
                      value={salon.nameAr || ''}
                      onChange={(e) => handleSalonChange(index, 'nameAr', e.target.value)}
                      placeholder="متجر دبي مول الرئيسي"
                      className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#111827] bg-white font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                      Location &amp; Floor (English)
                    </label>
                    <input
                      type="text"
                      value={salon.locationEn || ''}
                      onChange={(e) => handleSalonChange(index, 'locationEn', e.target.value)}
                      placeholder="Fashion Avenue, Ground Level"
                      className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#111827] bg-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                      Location &amp; Floor (Arabic)
                    </label>
                    <input
                      type="text"
                      dir="rtl"
                      value={salon.locationAr || ''}
                      onChange={(e) => handleSalonChange(index, 'locationAr', e.target.value)}
                      placeholder="جناح الأزياء (فاشن أفينيو)، الطابق الأرضي"
                      className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#111827] bg-white"
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                      Concierge Direct Phone Line
                    </label>
                    <input
                      type="text"
                      value={salon.phone || ''}
                      onChange={(e) => handleSalonChange(index, 'phone', e.target.value)}
                      placeholder="+971 4 362 7500"
                      className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#111827] bg-white font-mono"
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Coupon Add & Edit Modal */}
      {couponModalMode && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white border border-[#D4AF37]/40 rounded-2xl max-w-lg w-full p-4 sm:p-6 shadow-2xl flex flex-col max-h-[85dvh] sm:max-h-[90dvh] my-auto overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#F8F8F7] pb-3 shrink-0">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#C5A059] text-[22px]">loyalty</span>
                <h3 className="font-serif text-lg font-bold text-[#111827]">
                  {couponModalMode === 'add' ? 'Create Promotional Voucher' : 'Edit Promo Voucher'}
                </h3>
              </div>
              <button type="button" onClick={handleCloseCouponModal} className="text-[#6B5E5E] hover:text-[#1A1414] p-1 cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <div className="flex-1 overflow-y-auto py-3 space-y-3.5 pr-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-sans font-semibold text-[#111827] uppercase tracking-wider block mb-1">
                      Coupon Code *
                    </label>
                    <input
                      type="text"
                      value={couponForm.code}
                      onChange={(e) => setCouponForm(prev => ({ ...prev, code: e.target.value.toUpperCase().replace(/\s/g, '') }))}
                      placeholder="e.g. SULTAN25"
                      className="w-full bg-[#F8F8F7] border border-[#e8e2d8] rounded-lg px-3 py-2 text-xs font-mono font-bold text-[#111827] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-sans font-semibold text-[#111827] uppercase tracking-wider block mb-1">
                      Discount Type
                    </label>
                    <select
                      value={couponForm.discountType}
                      onChange={(e) => setCouponForm(prev => ({ ...prev, discountType: e.target.value }))}
                      className="w-full bg-[#F8F8F7] border border-[#e8e2d8] rounded-lg px-3 py-2 text-xs text-[#1A1414] focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="percentage">Percentage (%) OFF</option>
                      <option value="fixed">Fixed Amount (AED) OFF</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-sans font-semibold text-[#111827] uppercase tracking-wider block mb-1">
                      {couponForm.discountType === 'percentage' ? 'Percentage (e.g. 20)' : 'Amount in AED (e.g. 50)'} *
                    </label>
                    <input
                      type="number"
                      value={couponForm.discountValue}
                      onChange={(e) => setCouponForm(prev => ({ ...prev, discountValue: Number(e.target.value) }))}
                      placeholder={couponForm.discountType === 'percentage' ? '20' : '50'}
                      className="w-full bg-[#F8F8F7] border border-[#e8e2d8] rounded-lg px-3 py-2 text-xs font-mono font-bold text-[#1A1414] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-sans font-semibold text-[#111827] uppercase tracking-wider block mb-1">
                      Min Spend (AED)
                    </label>
                    <input
                      type="number"
                      value={couponForm.minSpend}
                      onChange={(e) => setCouponForm(prev => ({ ...prev, minSpend: Number(e.target.value) }))}
                      placeholder="0 (None)"
                      className="w-full bg-[#F8F8F7] border border-[#e8e2d8] rounded-lg px-3 py-2 text-xs font-mono text-[#1A1414] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-sans font-semibold text-[#111827] uppercase tracking-wider block mb-1">
                    Internal / Patron Description
                  </label>
                  <input
                    type="text"
                    value={couponForm.description}
                    onChange={(e) => setCouponForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="e.g. Ramadan Royal Welcome Perk"
                    className="w-full bg-[#F8F8F7] border border-[#e8e2d8] rounded-lg px-3 py-2 text-xs text-[#1A1414] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-sans font-semibold text-[#111827] uppercase tracking-wider block mb-1">
                      Expiry Date
                    </label>
                    <input
                      type="date"
                      value={couponForm.expiryDate}
                      onChange={(e) => setCouponForm(prev => ({ ...prev, expiryDate: e.target.value }))}
                      className="w-full bg-[#F8F8F7] border border-[#e8e2d8] rounded-lg px-3 py-2 text-xs text-[#1A1414] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-6">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-700">
                      <input
                        type="checkbox"
                        checked={couponForm.isActive}
                        onChange={(e) => setCouponForm(prev => ({ ...prev, isActive: e.target.checked }))}
                        className="w-4 h-4 text-[#111827] rounded focus:ring-[#111827]"
                      />
                      <span>Active for Checkout</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#F8F8F7] bg-white shrink-0 mt-auto">
                <button
                  type="button"
                  onClick={handleCloseCouponModal}
                  className="px-4 py-2 border border-[#e8e2d8] text-[#6B5E5E] hover:bg-[#F8F8F7] rounded-lg text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveCoupon}
                  disabled={isCouponSubmitting}
                  className="px-4 py-2 bg-[#4a0e17] text-white hover:bg-[#3d0b13] rounded-lg text-xs font-semibold uppercase tracking-wider transition-all shadow-xs flex items-center gap-1.5 active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px] text-[#E5C158]">check</span>
                  <span>{isCouponSubmitting ? 'Saving...' : (couponModalMode === 'add' ? 'Create Coupon' : 'Save Changes')}</span>
                </button>
              </div>
            </div>


          </div>
        </div>
      )}
    </form>
  );
};

export default StorefrontSettings;
