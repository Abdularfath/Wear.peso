import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useCollections } from '../../hooks/useCollections';
import {
  DEFAULT_PRE_OWNED_SUBMENUS,
  DEFAULT_PRE_OWNED_PROMO_CARD,
  DEFAULT_CART_TRUST_ITEMS,
  DEFAULT_HOME_CATEGORY_TILES,
  DEFAULT_SEASONAL_SHOWCASES,
  DEFAULT_FOOTER_COLUMNS,
  DEFAULT_INSPECTION_CHECKLIST,
  DEFAULT_CURRENCY_RATES
} from '../../data/storeDefaults';
import { uploadImageToCloudinary } from '../../services/cloudinary';
import { sendTestEmail } from '../../services/emailService';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'identity', label: 'Brand & SEO', icon: 'account_balance' },
  { id: 'branding', label: 'Logos & Plaques', icon: 'verified' },
  { id: 'brands', label: 'Brands & Maisons', icon: 'label' },
  { id: 'team', label: 'Team & Leadership', icon: 'groups' },
  { id: 'contact', label: 'Contact & Lounges', icon: 'storefront' },
  { id: 'navigation', label: 'Header & Search', icon: 'navigation' },
  { id: 'editorial', label: 'Hero & Editorial', icon: 'view_carousel' },
  { id: 'guarantees', label: 'Guarantees & Badges', icon: 'workspace_premium' },
  { id: 'catalog_pdp', label: 'Catalog & Product Page', icon: 'watch' },
  { id: 'commerce', label: 'Checkout, Tax & Rates', icon: 'payments' },
  { id: 'client_portal', label: 'Auth, Account & Team', icon: 'badge' },
  { id: 'footer', label: 'Footer & Legal', icon: 'gavel' },
  { id: 'integrations', label: 'Cloud & Shipping', icon: 'tune' },
];

const SiteContentAdmin = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'identity';

  const {
    content,
    loading,
    saving,
    updateSiteContent,
    resetToDefaults,
    exportConfigJson,
    importConfigJson
  } = useSiteContent();
  const { collections: firestoreCollections } = useCollections();

  const [activeTab, setActiveTabState] = useState(initialTab);
  const [isMobileTabMenuOpen, setIsMobileTabMenuOpen] = useState(false);
  const setActiveTab = (tabId) => {
    setActiveTabState(tabId);
    setSearchParams(prev => {
      const p = new URLSearchParams(prev);
      p.set('tab', tabId);
      return p;
    });
  };

  const [formData, setFormData] = useState(content);
  const [isDirty, setIsDirty] = useState(false);
  const [uploadingField, setUploadingField] = useState(null);
  const [sendingTestEmail, setSendingTestEmail] = useState(false);
  const fileInputRef = useRef(null);
  const importInputRef = useRef(null);
  const tabsRef = useRef(null);

  // Sync external changes when content loads or is reset
  useEffect(() => {
    if (content) {
      setFormData(content);
      setIsDirty(false);
    }
  }, [content]);

  // Handle generic nested field changes
  const handleFieldChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
    setIsDirty(true);
  };

  // Handle deeply nested object updates (e.g. plaques, social links)
  const handleDeepFieldChange = (section, subSection, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [subSection]: {
          ...prev[section]?.[subSection],
          [field]: value
        }
      }
    }));
    setIsDirty(true);
  };

  // Generic Cloudinary image upload handler for any target field
  const handleImageUpload = async (e, section, field, subSection = null) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (PNG, JPG, WEBP, SVG).');
      return;
    }

    const fieldKey = subSection ? `${section}.${subSection}.${field}` : `${section}.${field}`;
    setUploadingField(fieldKey);
    try {
      const url = await uploadImageToCloudinary(file);
      if (subSection) {
        handleDeepFieldChange(section, subSection, field, url);
      } else {
        handleFieldChange(section, field, url);
      }
      toast.success('Image asset uploaded successfully!');
    } catch (err) {
      console.error('Upload failed:', err);
      toast.error(err.message || 'Image upload failed');
    } finally {
      setUploadingField(null);
      e.target.value = '';
    }
  };

  // Save changes
  const handleSave = async () => {
    const success = await updateSiteContent(formData);
    if (success) {
      setIsDirty(false);
    }
  };

  // Test email dispatcher
  const handleSendTestEmail = async () => {
    const recipient = (formData.integrations?.adminNotificationEmail || 'admin@the1916company.com').trim();
    setSendingTestEmail(true);
    try {
      await sendTestEmail({
        recipient,
        storeConfig: {
          identity: formData.identity,
          integrations: formData.integrations
        }
      });
      toast.success(`Verification email queued & dispatched to ${recipient}!`);
    } catch (err) {
      toast.error('Test email failed: ' + (err?.message || err));
    } finally {
      setSendingTestEmail(false);
    }
  };

  // Import JSON handler
  const handleFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        const confirmed = window.confirm(
          `Importing this configuration will overwrite current site content with brand "${parsed.identity?.name || 'New Client'}". Proceed?`
        );
        if (confirmed) {
          await importConfigJson(parsed);
        }
      } catch (err) {
        toast.error('Failed to parse JSON file: ' + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Reset confirmation
  const handleResetConfirm = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to reset all site content and branding back to Your Store master base template defaults?'
    );
    if (confirmed) {
      await resetToDefaults();
    }
  };

  // -------------------------------------------------------------
  // Array Helpers: Lounges / Boutiques
  // -------------------------------------------------------------
  const handleAddLounge = () => {
    const newLounge = {
      id: `lounge-${Date.now()}`,
      city: 'New Boutique City',
      country: 'United States',
      tag: 'COLLECTOR LOUNGE',
      address: 'Suite 100, Luxury Promenade',
      phone: '+1 (800) 000-0000',
      hours: 'Mon-Fri: 10:00 AM – 6:00 PM',
      image: 'https://images.unsplash.com/photo-1541123437800-1bb1317badc2?q=80&w=1200&auto=format&fit=crop',
      isActive: true
    };
    setFormData(prev => ({
      ...prev,
      contact: {
        ...prev.contact,
        lounges: [...(prev.contact?.lounges || []), newLounge]
      }
    }));
    setIsDirty(true);
  };

  const handleUpdateLounge = (index, key, val) => {
    const updated = [...(formData.contact?.lounges || [])];
    updated[index] = { ...updated[index], [key]: val };
    setFormData(prev => ({
      ...prev,
      contact: { ...prev.contact, lounges: updated }
    }));
    setIsDirty(true);
  };

  const handleDeleteLounge = (index) => {
    const updated = [...(formData.contact?.lounges || [])];
    updated.splice(index, 1);
    setFormData(prev => ({
      ...prev,
      contact: { ...prev.contact, lounges: updated }
    }));
    setIsDirty(true);
  };

  // -------------------------------------------------------------
  // Array Helpers: Brands & Horological Maisons
  // -------------------------------------------------------------
  const [brandSearchQuery, setBrandSearchQuery] = useState('');
  const [newBrandForm, setNewBrandForm] = useState({
    name: '',
    origin: 'Switzerland',
    website: '',
    initial: '',
    link: '',
    isActive: true
  });
  const [showAddBrandModal, setShowAddBrandModal] = useState(false);

  const handleAddBrand = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!newBrandForm.name.trim()) {
      toast.error('Brand name is required.');
      return;
    }
    const cleanName = newBrandForm.name.trim();
    const cleanInitial = newBrandForm.initial.trim() || cleanName.charAt(0).toUpperCase();
    const cleanLink = newBrandForm.link.trim() || `/collections?brand=${encodeURIComponent(cleanName)}`;
    const brandId = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    const brandEntry = {
      id: `brand-${brandId}-${Date.now()}`,
      name: cleanName,
      origin: newBrandForm.origin.trim() || 'Switzerland',
      website: newBrandForm.website.trim(),
      initial: cleanInitial,
      link: cleanLink,
      isActive: newBrandForm.isActive !== false
    };

    setFormData(prev => ({
      ...prev,
      brands: [brandEntry, ...(prev.brands || [])]
    }));
    setIsDirty(true);
    setNewBrandForm({
      name: '',
      origin: 'Switzerland',
      website: '',
      initial: '',
      link: '',
      isActive: true
    });
    setShowAddBrandModal(false);
    toast.success(`Brand "${cleanName}" added successfully!`);
  };

  const handleUpdateBrand = (index, key, val) => {
    const updated = [...(formData.brands || [])];
    updated[index] = { ...updated[index], [key]: val };
    setFormData(prev => ({
      ...prev,
      brands: updated
    }));
    setIsDirty(true);
  };

  const handleDeleteBrand = (index) => {
    const updated = [...(formData.brands || [])];
    const removed = updated.splice(index, 1);
    setFormData(prev => ({
      ...prev,
      brands: updated
    }));
    setIsDirty(true);
    toast.success(`Removed brand "${removed[0]?.name || ''}"`);
  };

  const handleToggleBrandActive = (index) => {
    const updated = [...(formData.brands || [])];
    updated[index] = { ...updated[index], isActive: !updated[index].isActive };
    setFormData(prev => ({
      ...prev,
      brands: updated
    }));
    setIsDirty(true);
  };

  // -------------------------------------------------------------
  // Team & Leadership Management Helpers
  // -------------------------------------------------------------
  const [showAddTeamModal, setShowAddTeamModal] = useState(false);
  const [teamSearch, setTeamSearch] = useState('');
  const [newTeamMember, setNewTeamMember] = useState({
    name: '',
    role: '',
    bio: '',
    email: '',
    phone: '',
    image: '',
    displayOrder: 1,
    isActive: true
  });
  const [teamUploading, setTeamUploading] = useState(false);

  const handleAddTeamMember = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!newTeamMember.name.trim()) {
      toast.error('Team member name is required.');
      return;
    }
    const memberEntry = {
      id: `team-${Date.now()}`,
      name: newTeamMember.name.trim(),
      role: newTeamMember.role.trim() || 'Client Advisor',
      bio: newTeamMember.bio.trim(),
      email: newTeamMember.email.trim() || 'advisory@yourstore.com',
      phone: newTeamMember.phone.trim(),
      image: newTeamMember.image.trim() || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop',
      displayOrder: Number(newTeamMember.displayOrder) || (formData.team || []).length + 1,
      isActive: newTeamMember.isActive !== false
    };

    setFormData(prev => ({
      ...prev,
      team: [...(prev.team || []), memberEntry]
    }));
    setIsDirty(true);
    setNewTeamMember({
      name: '',
      role: '',
      bio: '',
      email: '',
      phone: '',
      image: '',
      displayOrder: (formData.team || []).length + 2,
      isActive: true
    });
    setShowAddTeamModal(false);
    toast.success(`Team member "${memberEntry.name}" added successfully!`);
  };

  const handleUpdateTeamMember = (index, key, val) => {
    const updated = [...(formData.team || [])];
    updated[index] = { ...updated[index], [key]: val };
    setFormData(prev => ({
      ...prev,
      team: updated
    }));
    setIsDirty(true);
  };

  const handleDeleteTeamMember = (index) => {
    const updated = [...(formData.team || [])];
    const removed = updated.splice(index, 1);
    setFormData(prev => ({
      ...prev,
      team: updated
    }));
    setIsDirty(true);
    toast.success(`Removed team member "${removed[0]?.name || ''}"`);
  };

  const handleToggleTeamActive = (index) => {
    const updated = [...(formData.team || [])];
    updated[index] = { ...updated[index], isActive: !updated[index].isActive };
    setFormData(prev => ({
      ...prev,
      team: updated
    }));
    setIsDirty(true);
  };

  const handleTeamMemberPhotoUpload = async (e, index = null) => {
    const file = e.target.files[0];
    if (!file) return;
    setTeamUploading(true);
    try {
      const url = await uploadImageToCloudinary(file);
      if (index !== null) {
        handleUpdateTeamMember(index, 'image', url);
      } else {
        setNewTeamMember(prev => ({ ...prev, image: url }));
      }
      toast.success('Portrait uploaded successfully!');
    } catch (err) {
      toast.error('Upload failed: ' + err.message);
    } finally {
      setTeamUploading(false);
    }
  };

  // -------------------------------------------------------------
  // Array Helpers: Search Pills
  // -------------------------------------------------------------
  const [newPillText, setNewPillText] = useState('');
  const handleAddSearchPill = () => {
    if (!newPillText.trim()) return;
    const current = formData.navigation?.searchPills || [];
    if (!current.includes(newPillText.trim())) {
      setFormData(prev => ({
        ...prev,
        navigation: {
          ...prev.navigation,
          searchPills: [...current, newPillText.trim()]
        }
      }));
      setIsDirty(true);
    }
    setNewPillText('');
  };

  const handleRemoveSearchPill = (pillToRemove) => {
    setFormData(prev => ({
      ...prev,
      navigation: {
        ...prev.navigation,
        searchPills: (prev.navigation?.searchPills || []).filter(p => p !== pillToRemove)
      }
    }));
    setIsDirty(true);
  };

  // -------------------------------------------------------------
  // Array Helpers: Navigation Links, Sub-Menus & Embedded Page Banners
  // -------------------------------------------------------------
  const [navBannerUploadingIndex, setNavBannerUploadingIndex] = useState(null);
  const [navPromoUploadingIndex, setNavPromoUploadingIndex] = useState(null);
  const [expandedNavIndex, setExpandedNavIndex] = useState(null);
  const [expandedSubMenuIndex, setExpandedSubMenuIndex] = useState(null);

  const getNavLinks = () => {
    return formData.navigation?.links || [];
  };

  const isDefaultPreOwnedLink = (link) => {
    if (!link) return false;
    const lbl = (link.label || '').trim().toLowerCase();
    return link.id === 'nav-pre-owned' || link.id === 'pre-owned' || lbl === 'pre-owned';
  };

  const getLinkSubMenuGroups = (link) => {
    if (!link) return [];
    if (Array.isArray(link.subMenuGroups)) return link.subMenuGroups;
    if (isDefaultPreOwnedLink(link)) return JSON.parse(JSON.stringify(DEFAULT_PRE_OWNED_SUBMENUS));
    return [];
  };

  const getLinkPromoCard = (link) => {
    if (link?.promoCard) return link.promoCard;
    if (isDefaultPreOwnedLink(link)) return { ...DEFAULT_PRE_OWNED_PROMO_CARD };
    return {
      enabled: false,
      title: '',
      italicTitle: '',
      ctaText: 'SHOP NOW',
      link: '/collections',
      imageUrl: ''
    };
  };

  const handleAddNavLink = () => {
    const current = getNavLinks();
    const newLink = {
      id: `nav-${Date.now()}`,
      label: 'New Category',
      path: '/collections',
      banner: {
        title: 'New Category Showcase',
        subtitle: "Discover curated luxury timepieces authenticated by master watchmakers.",
        imageUrl: ''
      },
      subMenuGroups: [],
      promoCard: {
        enabled: false,
        title: '',
        italicTitle: '',
        ctaText: 'SHOP NOW',
        link: '/collections',
        imageUrl: ''
      }
    };
    setFormData(prev => ({
      ...prev,
      navigation: {
        ...prev.navigation,
        links: [...current, newLink]
      }
    }));
    setIsDirty(true);
    setExpandedSubMenuIndex(null);
    setExpandedNavIndex(current.length);
    toast.success('New navigation category added. Configure its banner, sub-menus, and route below.');
  };

  const handleUpdateNavLink = (index, field, value) => {
    const current = [...getNavLinks()];
    current[index] = {
      ...current[index],
      [field]: value
    };
    setFormData(prev => ({
      ...prev,
      navigation: {
        ...prev.navigation,
        links: current
      }
    }));
    setIsDirty(true);
  };

  const handleUpdateNavBanner = (index, bannerField, value) => {
    const current = [...getNavLinks()];
    const currentBanner = current[index]?.banner || {};
    current[index] = {
      ...current[index],
      banner: {
        ...currentBanner,
        [bannerField]: value
      }
    };
    setFormData(prev => ({
      ...prev,
      navigation: {
        ...prev.navigation,
        links: current
      }
    }));
    setIsDirty(true);
  };

  const handleDeleteNavLink = (index) => {
    const current = [...getNavLinks()];
    const removed = current.splice(index, 1);
    setFormData(prev => ({
      ...prev,
      navigation: {
        ...prev.navigation,
        links: current
      }
    }));
    setIsDirty(true);
    if (expandedNavIndex === index) {
      setExpandedNavIndex(null);
    }
    if (expandedSubMenuIndex === index) {
      setExpandedSubMenuIndex(null);
    }
    toast.success(`Removed navigation item "${removed[0]?.label || ''}"`);
  };

  const updateNavSubMenusState = (navIdx, nextGroups, nextPromo = undefined) => {
    const current = [...getNavLinks()];
    const target = current[navIdx];
    if (!target) return;
    current[navIdx] = {
      ...target,
      subMenuGroups: nextGroups,
      ...(nextPromo !== undefined ? { promoCard: nextPromo } : {})
    };
    setFormData(prev => ({
      ...prev,
      navigation: {
        ...prev.navigation,
        links: current
      }
    }));
    setIsDirty(true);
  };

  const handleAddSubMenuGroup = (navIdx) => {
    const current = getNavLinks();
    const groups = [...getLinkSubMenuGroups(current[navIdx])];
    groups.push({
      id: `grp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: groups.length === 0 ? 'Featured' : `Column ${groups.length + 1}`,
      items: [
        {
          id: `sub-${Date.now()}`,
          label: 'New Sub-Menu Item',
          path: '/collections',
          isHighlighted: false
        }
      ],
      footerLabel: '',
      footerPath: '/collections'
    });
    updateNavSubMenusState(navIdx, groups);
    toast.success('Sub-menu column added.');
  };

  const handleUpdateSubMenuGroup = (navIdx, groupIdx, field, value) => {
    const current = getNavLinks();
    const groups = [...getLinkSubMenuGroups(current[navIdx])];
    if (!groups[groupIdx]) return;
    groups[groupIdx] = { ...groups[groupIdx], [field]: value };
    updateNavSubMenusState(navIdx, groups);
  };

  const handleMoveSubMenuGroup = (navIdx, groupIdx, direction) => {
    const current = getNavLinks();
    const groups = [...getLinkSubMenuGroups(current[navIdx])];
    const targetIdx = direction === 'up' ? groupIdx - 1 : groupIdx + 1;
    if (targetIdx < 0 || targetIdx >= groups.length) return;
    const temp = groups[groupIdx];
    groups[groupIdx] = groups[targetIdx];
    groups[targetIdx] = temp;
    updateNavSubMenusState(navIdx, groups);
  };

  const handleDeleteSubMenuGroup = (navIdx, groupIdx) => {
    const current = getNavLinks();
    const groups = [...getLinkSubMenuGroups(current[navIdx])];
    groups.splice(groupIdx, 1);
    updateNavSubMenusState(navIdx, groups);
    toast.success('Sub-menu column removed.');
  };

  const handleAddSubMenuItem = (navIdx, groupIdx, preset = null) => {
    const current = getNavLinks();
    const groups = [...getLinkSubMenuGroups(current[navIdx])];
    if (!groups[groupIdx]) return;
    const items = [...(groups[groupIdx].items || [])];
    items.push({
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: preset?.label || 'New Sub-Menu Link',
      path: preset?.path || '/collections',
      isHighlighted: Boolean(preset?.isHighlighted)
    });
    groups[groupIdx] = { ...groups[groupIdx], items };
    updateNavSubMenusState(navIdx, groups);
  };

  const handleUpdateSubMenuItem = (navIdx, groupIdx, itemIdx, field, value) => {
    const current = getNavLinks();
    const groups = [...getLinkSubMenuGroups(current[navIdx])];
    if (!groups[groupIdx]) return;
    const items = [...(groups[groupIdx].items || [])];
    if (!items[itemIdx]) return;
    items[itemIdx] = { ...items[itemIdx], [field]: value };
    groups[groupIdx] = { ...groups[groupIdx], items };
    updateNavSubMenusState(navIdx, groups);
  };

  const handleMoveSubMenuItem = (navIdx, groupIdx, itemIdx, direction) => {
    const current = getNavLinks();
    const groups = [...getLinkSubMenuGroups(current[navIdx])];
    if (!groups[groupIdx]) return;
    const items = [...(groups[groupIdx].items || [])];
    const targetIdx = direction === 'up' ? itemIdx - 1 : itemIdx + 1;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const temp = items[itemIdx];
    items[itemIdx] = items[targetIdx];
    items[targetIdx] = temp;
    groups[groupIdx] = { ...groups[groupIdx], items };
    updateNavSubMenusState(navIdx, groups);
  };

  const handleDeleteSubMenuItem = (navIdx, groupIdx, itemIdx) => {
    const current = getNavLinks();
    const groups = [...getLinkSubMenuGroups(current[navIdx])];
    if (!groups[groupIdx]) return;
    const items = [...(groups[groupIdx].items || [])];
    items.splice(itemIdx, 1);
    groups[groupIdx] = { ...groups[groupIdx], items };
    updateNavSubMenusState(navIdx, groups);
  };

  const handleUpdateNavPromoCard = (navIdx, field, value) => {
    const current = [...getNavLinks()];
    const target = current[navIdx];
    if (!target) return;
    const promo = { ...getLinkPromoCard(target), [field]: value };
    current[navIdx] = { ...target, promoCard: promo };
    setFormData(prev => ({
      ...prev,
      navigation: {
        ...prev.navigation,
        links: current
      }
    }));
    setIsDirty(true);
  };

  const handleNavPromoImageUpload = async (navIdx, file) => {
    if (!file) return;
    setNavPromoUploadingIndex(navIdx);
    try {
      const url = await uploadImageToCloudinary(file);
      handleUpdateNavPromoCard(navIdx, 'imageUrl', url);
      toast.success('Mega-menu promo image uploaded successfully');
    } catch (err) {
      toast.error('Failed to upload promo image: ' + err.message);
    } finally {
      setNavPromoUploadingIndex(null);
    }
  };

  const handleLoadPreOwnedPreset = (navIdx) => {
    const presetGroups = JSON.parse(JSON.stringify(DEFAULT_PRE_OWNED_SUBMENUS));
    const presetPromo = { ...DEFAULT_PRE_OWNED_PROMO_CARD };
    updateNavSubMenusState(navIdx, presetGroups, presetPromo);
    toast.success('Loaded default Pre-Owned sub-menu structure.');
  };

  const handleMoveNavLink = (index, direction) => {
    const current = [...getNavLinks()];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= current.length) return;
    const temp = current[index];
    current[index] = current[targetIndex];
    current[targetIndex] = temp;
    setFormData(prev => ({
      ...prev,
      navigation: {
        ...prev.navigation,
        links: current
      }
    }));
    setIsDirty(true);
  };

  const handleNavBannerImageUpload = async (index, file) => {
    if (!file) return;
    setNavBannerUploadingIndex(index);
    try {
      const url = await uploadImageToCloudinary(file);
      handleUpdateNavBanner(index, 'imageUrl', url);
      toast.success('Category banner image uploaded successfully');
    } catch (err) {
      toast.error('Failed to upload banner: ' + err.message);
    } finally {
      setNavBannerUploadingIndex(null);
    }
  };

  // -------------------------------------------------------------
  // Array Helpers: Hero Slides
  // -------------------------------------------------------------
  const handleAddHeroSlide = () => {
    const newSlide = {
      id: `slide-${Date.now()}`,
      title: 'New Horological Showcase',
      subtitle: 'Discover exceptional craftsmanship and rare provenance.',
      badge: 'VAULT CURATION',
      ctaText: 'Explore Collection',
      ctaLink: '/collections',
      imageUrl: 'https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto/v1794552817/zsw_watches/1916/odqskx3aggwc1vnuitz3.jpg',
      isActive: true
    };
    setFormData(prev => ({
      ...prev,
      hero: {
        ...prev.hero,
        slides: [...(prev.hero?.slides || []), newSlide]
      }
    }));
    setIsDirty(true);
  };

  const handleUpdateHeroSlide = (index, key, val) => {
    const updated = [...(formData.hero?.slides || [])];
    updated[index] = { ...updated[index], [key]: val };
    setFormData(prev => ({
      ...prev,
      hero: { ...prev.hero, slides: updated }
    }));
    setIsDirty(true);
  };

  const handleDeleteHeroSlide = (index) => {
    const updated = [...(formData.hero?.slides || [])];
    updated.splice(index, 1);
    setFormData(prev => ({
      ...prev,
      hero: { ...prev.hero, slides: updated }
    }));
    setIsDirty(true);
  };

  if (loading && !formData) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-[#111827] border-t-transparent rounded-full animate-spin"></div>
          <span className="font-blanka text-xs uppercase tracking-widest text-gray-500">Loading Site Content Control Center...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 pb-24 md:pb-8 overflow-x-hidden animate-in fade-in duration-200">
      {/* Hidden file input for JSON import */}
      <input
        type="file"
        ref={importInputRef}
        onChange={handleFileImport}
        accept=".json"
        className="hidden"
      />

      {/* TOP HEADER & ACTION BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#EAEAEA] mb-6 sm:mb-8 min-w-0">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-caslon text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight break-words">Site Content & Brand Studio</h1>
            {isDirty && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-blanka uppercase font-bold tracking-wider bg-amber-100 text-amber-800 border border-amber-300 animate-pulse">
                Unsaved Edits
              </span>
            )}
          </div>
          <p className="text-xs text-[#666666] mt-1 font-blanka tracking-wide break-words">
            White-Label Customization Engine • Manage all client-facing brand assets, copy, lounges, and marketing touchpoints in one place.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full md:w-auto shrink-0">
          <button
            type="button"
            onClick={exportConfigJson}
            className="px-3 py-2 rounded-[4px] border border-[#D4D4D4] bg-white hover:bg-[#F4F2EE] text-[#111111] text-xs font-blanka font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-2xs hover:shadow-xs cursor-pointer"
            title="Download JSON configuration for this client"
          >
            <span className="material-symbols-outlined text-[16px]">file_download</span>
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="px-3 py-2 rounded-[4px] border border-[#D4D4D4] bg-white hover:bg-[#F4F2EE] text-[#111111] text-xs font-blanka font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-2xs hover:shadow-xs cursor-pointer"
            title="Upload JSON configuration to white-label a new client"
          >
            <span className="material-symbols-outlined text-[16px]">file_upload</span>
            <span>Import JSON</span>
          </button>

          <button
            type="button"
            onClick={handleResetConfirm}
            className="px-3 py-2 rounded-[4px] border border-[#E5E5E2] bg-white hover:bg-rose-50 text-rose-700 text-xs font-blanka font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
            title="Reset all values to The 1916 Company defaults"
          >
            <span className="material-symbols-outlined text-[16px]">restart_alt</span>
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className={`col-span-2 sm:col-span-1 justify-center px-5 py-2.5 sm:py-2 rounded-[4px] text-xs font-blanka font-semibold uppercase tracking-widest flex items-center gap-2 transition-all shadow-sm cursor-pointer ${
              isDirty 
                ? 'bg-[#8B5A2B] text-white hover:bg-[#6F441F] shadow-md' 
                : 'bg-[#8B5A2B]/80 text-white/90 hover:bg-[#8B5A2B]'
            }`}
          >
            {saving ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                <span>Publishing...</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[17px]">publish</span>
                <span>Save & Publish Live</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* MOBILE SECTION SELECTOR (< md) */}
      <div className="md:hidden mb-6 relative">
        <span className="block text-[10px] font-blanka font-bold uppercase tracking-wider text-[#666666] mb-1.5">
          Active Studio Section
        </span>
        <button
          type="button"
          onClick={() => setIsMobileTabMenuOpen((prev) => !prev)}
          aria-expanded={isMobileTabMenuOpen}
          className="w-full min-h-[44px] px-3 py-2.5 rounded-lg border border-[#D4D4D4] bg-white text-xs font-blanka font-semibold uppercase tracking-wider text-[#111111] shadow-2xs flex items-center justify-between gap-2 focus:outline-none focus:border-[#8B5A2B] cursor-pointer"
        >
          <span className="truncate">{TABS.find((t) => t.id === activeTab)?.label || activeTab}</span>
          <span className="material-symbols-outlined text-[18px] text-[#666666] shrink-0">
            {isMobileTabMenuOpen ? 'expand_less' : 'expand_more'}
          </span>
        </button>
        {isMobileTabMenuOpen && (
          <div className="absolute left-0 right-0 top-full mt-1 z-40 bg-white border border-[#D4D4D4] rounded-lg shadow-lg max-h-60 overflow-y-auto py-1">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setIsMobileTabMenuOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 text-xs font-blanka uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#DFDDD1] text-[#111111] font-bold'
                      : 'text-[#444444] hover:bg-[#F4F2EE]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px] shrink-0">{tab.icon}</span>
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* TABBED NAVIGATION BAR WITH HORIZONTAL SCROLL CONTROLS (md+) */}
      <div className="hidden md:flex relative mb-8 items-center bg-[#FDFDFD] border border-[#EAEAEA] rounded-lg p-1 shadow-2xs min-w-0">
        {/* Left Scroll Chevron */}
        <button
          type="button"
          onClick={() => tabsRef.current?.scrollBy({ left: -240, behavior: 'smooth' })}
          className="shrink-0 w-8 h-9 flex items-center justify-center bg-white border border-[#E5E5E2] hover:bg-[#F4F2EE] text-[#111111] rounded cursor-pointer shadow-xs z-10 transition-colors"
          title="Scroll Tabs Left"
          aria-label="Scroll Tabs Left"
        >
          <span className="material-symbols-outlined text-lg">chevron_left</span>
        </button>

        {/* Scrollable Tabs Track */}
        <div 
          ref={tabsRef}
          className="flex-1 flex items-center gap-1.5 overflow-x-auto py-1 px-2 scroll-smooth scrollbar-thin scrollbar-thumb-[#D5D1C3] scrollbar-track-[#F4F2EE]"
          style={{ scrollbarWidth: 'thin' }}
        >
          {TABS.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={(e) => {
                  setActiveTab(tab.id);
                  e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
                }}
                className={`px-4 py-2 rounded-[4px] text-xs font-blanka font-semibold uppercase tracking-wider flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] shadow-xs'
                    : 'text-[#666666] hover:text-[#111111] hover:bg-[#F4F2EE]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Scroll Chevron */}
        <button
          type="button"
          onClick={() => tabsRef.current?.scrollBy({ left: 240, behavior: 'smooth' })}
          className="shrink-0 w-8 h-9 flex items-center justify-center bg-white border border-[#E5E5E2] hover:bg-[#F4F2EE] text-[#111111] rounded cursor-pointer shadow-xs z-10 transition-colors"
          title="Scroll Tabs Right"
          aria-label="Scroll Tabs Right"
        >
          <span className="material-symbols-outlined text-lg">chevron_right</span>
        </button>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: BRAND IDENTITY & SEO                                    */}
      {/* ============================================================== */}
      {activeTab === 'identity' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#EAEAEA] pb-4">
            <h2 className="font-caslon text-xl font-bold text-[#111111]">Corporate Brand Identity & Search Engine SEO</h2>
            <p className="text-xs text-[#666666] font-blanka tracking-wide mt-0.5">
              Defines the global name, legal entity, taglines, founding heritage, and browser search engine meta information.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Primary Brand Store Name
              </label>
              <input
                type="text"
                value={formData.identity?.name || ''}
                onChange={(e) => handleFieldChange('identity', 'name', e.target.value)}
                placeholder="e.g. Your Store"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm text-[#111111] focus:ring-1 focus:ring-[#111827] focus:border-[#111827] outline-none"
              />
              <span className="text-[11px] text-[#777777] mt-1 block">Displayed across headers, checkout, order confirmations, and emails.</span>
            </div>

            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Full Legal Entity Name
              </label>
              <input
                type="text"
                value={formData.identity?.legalName || ''}
                onChange={(e) => handleFieldChange('identity', 'legalName', e.target.value)}
                placeholder="e.g. [Your Store Legal Name LLC]"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm text-[#111111] focus:ring-1 focus:ring-[#111827] focus:border-[#111827] outline-none"
              />
              <span className="text-[11px] text-[#777777] mt-1 block">Used in invoice terms, checkout legal contracts, and terms of service.</span>
            </div>

            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Primary Brand Tagline
              </label>
              <input
                type="text"
                value={formData.identity?.tagline || ''}
                onChange={(e) => handleFieldChange('identity', 'tagline', e.target.value)}
                placeholder="e.g. The Global Destination for Luxury Watches & Fine Jewelry"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm text-[#111111] focus:ring-1 focus:ring-[#111827] focus:border-[#111827] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Anniversary / Heritage Tagline
              </label>
              <input
                type="text"
                value={formData.identity?.anniversaryTagline || ''}
                onChange={(e) => handleFieldChange('identity', 'anniversaryTagline', e.target.value)}
                placeholder="e.g. [Since 2026 • Discover Our Horological Atelier]"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm text-[#111111] focus:ring-1 focus:ring-[#111827] focus:border-[#111827] outline-none"
              />
              <span className="text-[11px] text-[#777777] mt-1 block">Displayed prominently in the top header announcement bar.</span>
            </div>

            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Year Established
              </label>
              <input
                type="text"
                value={formData.identity?.establishedYear || ''}
                onChange={(e) => handleFieldChange('identity', 'establishedYear', e.target.value)}
                placeholder="e.g. 2026"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm text-[#111111] focus:ring-1 focus:ring-[#111827] focus:border-[#111827] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Origin Cities & Operating Hubs
              </label>
              <input
                type="text"
                value={formData.identity?.originCity || ''}
                onChange={(e) => handleFieldChange('identity', 'originCity', e.target.value)}
                placeholder="e.g. New York • Geneva • Dubai"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm text-[#111111] focus:ring-1 focus:ring-[#111827] focus:border-[#111827] outline-none"
              />
              <span className="text-[11px] text-[#777777] mt-1 block">Appears on the admin header badge and footer location headers.</span>
            </div>

            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Base Storefront Currency *
              </label>
              <select
                value={formData.integrations?.defaultCurrency || formData.identity?.defaultCurrency || 'USD'}
                onChange={(e) => {
                  handleFieldChange('integrations', 'defaultCurrency', e.target.value);
                  handleFieldChange('identity', 'defaultCurrency', e.target.value);
                }}
                className="w-full px-3.5 py-2.5 rounded border border-[#111827] bg-[#FDFDFD] text-sm text-[#111111] font-bold outline-none cursor-pointer"
              >
                <option value="USD">USD — United States Dollar ($)</option>
                <option value="AED">AED — United Arab Emirates Dirham (AED)</option>
                <option value="EUR">EUR — Euro (€)</option>
                <option value="GBP">GBP — British Pound (£)</option>
                <option value="SAR">SAR — Saudi Riyal (SAR)</option>
              </select>
              <span className="text-[11px] text-[#777777] mt-1 block">Active master currency across storefront catalog, checkout, and admin valuation portals.</span>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EAEAEA]">
            <h3 className="font-caslon text-lg font-bold text-[#111111] mb-4">Search Engine Optimization (SEO)</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                  Page Title Tag (`&lt;title&gt;`)
                </label>
                <input
                  type="text"
                  value={formData.identity?.seoTitle || ''}
                  onChange={(e) => handleFieldChange('identity', 'seoTitle', e.target.value)}
                  placeholder="e.g. [Your Store] — Luxury Watches & Certified Pre-Owned Timepieces"
                  className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm text-[#111111] focus:ring-1 focus:ring-[#111827] focus:border-[#111827] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                  Search Engine Snippet Meta Description
                </label>
                <textarea
                  rows={3}
                  value={formData.identity?.seoDescription || ''}
                  onChange={(e) => handleFieldChange('identity', 'seoDescription', e.target.value)}
                  placeholder="e.g. [Shop authenticated luxury watches and fine timepieces at Your Store...]"
                  className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm text-[#111111] focus:ring-1 focus:ring-[#111827] focus:border-[#111827] outline-none resize-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: LOGOS, BRAND PLAQUES & MEDIA                            */}
      {/* ============================================================== */}
      {activeTab === 'branding' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs p-6 sm:p-8 space-y-8">
          <div className="border-b border-[#EAEAEA] pb-4">
            <h2 className="font-caslon text-xl font-bold text-[#111111]">Logos, Brand Plaques & Authorized Badges</h2>
            <p className="text-xs text-[#666666] font-blanka tracking-wide mt-0.5">
              Customize the primary storefront crest/logo, browser icons, and official authorized retailer plaques.
            </p>
          </div>

          {/* Logo Presentation Mode Switcher */}
          <div className="p-4 rounded-lg bg-[#F8F8F7] border border-[#EAEAEA] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="font-caslon text-base font-bold text-[#111111] block">Primary Header Logo Mode</span>
              <span className="text-xs text-[#666666]">Choose between the classic typographic crest or an uploaded custom brand logo image.</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleFieldChange('branding', 'logoType', 'crest')}
                className={`px-3 py-1.5 rounded text-xs font-blanka font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  formData.branding?.logoType === 'crest'
                    ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] shadow-xs'
                    : 'bg-white text-[#555555] border border-[#D4D4D4]'
                }`}
              >
                Typographic Crest
              </button>
              <button
                type="button"
                onClick={() => handleFieldChange('branding', 'logoType', 'image')}
                className={`px-3 py-1.5 rounded text-xs font-blanka font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  formData.branding?.logoType === 'image'
                    ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] shadow-xs'
                    : 'bg-white text-[#555555] border border-[#D4D4D4]'
                }`}
              >
                Custom Logo Image
              </button>
            </div>
          </div>

          {/* Mode 1: Typographic Crest Settings */}
          {formData.branding?.logoType === 'crest' && (
            <div className="p-5 rounded-lg border border-[#E5E5E2] bg-white grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
              <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase tracking-wider mb-1">Prefix Text</label>
                  <input
                    type="text"
                    value={formData.branding?.crestPrefix || ''}
                    onChange={(e) => handleFieldChange('branding', 'crestPrefix', e.target.value)}
                    placeholder="[Your]"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase tracking-wider mb-1">Center Heritage Word</label>
                  <input
                    type="text"
                    value={formData.branding?.crestYear || ''}
                    onChange={(e) => handleFieldChange('branding', 'crestYear', e.target.value)}
                    placeholder="[Store]"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase tracking-wider mb-1">Suffix Text</label>
                  <input
                    type="text"
                    value={formData.branding?.crestSuffix || ''}
                    onChange={(e) => handleFieldChange('branding', 'crestSuffix', e.target.value)}
                    placeholder="[Atelier]"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm outline-none"
                  />
                </div>
              </div>

              {/* Live Interactive Preview */}
              <div className="flex flex-col items-center justify-center p-4 bg-[#F8F8F7] rounded border border-[#EAEAEA]">
                <span className="text-[10px] font-blanka uppercase text-gray-400 mb-2 font-bold">Live Crest Preview</span>
                <div className="flex flex-col items-center justify-center px-4 py-2 bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] rounded shadow-xs">
                  <span className="font-caslon italic text-[11px] leading-none text-[#555555]">{formData.branding?.crestPrefix || '[Your]'}</span>
                  <span className="font-caslon font-bold text-[22px] tracking-tight leading-none text-[#111111] my-0.5">{formData.branding?.crestYear || '[Store]'}</span>
                  <span className="font-caslon italic text-[10px] leading-none text-[#555555]">{formData.branding?.crestSuffix || '[Atelier]'}</span>
                </div>
              </div>
            </div>
          )}

          {/* Mode 2: Custom Logo Image Upload */}
          {formData.branding?.logoType === 'image' && (
            <div className="p-5 rounded-lg border border-[#E5E5E2] bg-white grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="md:col-span-2">
                <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                  Upload Official Brand Logo (PNG, SVG, WEBP)
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 min-w-0">
                  <input
                    type="text"
                    value={formData.branding?.logoUrl || ''}
                    onChange={(e) => handleFieldChange('branding', 'logoUrl', e.target.value)}
                    placeholder="https://... or /your_store_logo.svg"
                    className="w-full sm:flex-1 min-w-0 px-3.5 py-2.5 rounded border border-[#D4D4D4] text-sm outline-none"
                  />
                  <label className="px-4 py-2.5 bg-[#8B5A2B] text-white text-xs font-blanka font-bold uppercase tracking-wider rounded cursor-pointer hover:bg-[#6F441F] transition-colors flex items-center justify-center gap-1.5 shrink-0">
                    <span className="material-symbols-outlined text-[16px]">cloud_upload</span>
                    <span>Upload</span>
                    <input
                      type="file"
                      onChange={(e) => handleImageUpload(e, 'branding', 'logoUrl')}
                      className="hidden"
                      accept="image/*"
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center p-3 bg-[#F8F8F7] rounded border border-[#EAEAEA] min-h-[90px]">
                <span className="text-[10px] font-blanka uppercase text-gray-400 mb-1 font-bold">Logo Preview</span>
                {formData.branding?.logoUrl ? (
                  <img src={formData.branding.logoUrl} alt="Logo Preview" className="max-h-12 object-contain" />
                ) : (
                  <span className="text-xs text-gray-400">No logo uploaded</span>
                )}
              </div>
            </div>
          )}

          {/* Favicon and Open Graph Social Banner */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#EAEAEA]">
            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Browser Tab Favicon (ICO, PNG 32x32)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={formData.branding?.faviconUrl || ''}
                  onChange={(e) => handleFieldChange('branding', 'faviconUrl', e.target.value)}
                  placeholder="https://.../favicon.ico"
                  className="flex-1 px-3 py-2 rounded border border-[#D4D4D4] text-sm outline-none"
                />
                <label className="px-3 py-2 bg-white border border-[#D4D4D4] text-[#111111] text-xs font-blanka font-bold uppercase rounded cursor-pointer hover:bg-[#F4F2EE] transition-colors flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px]">upload</span>
                  <input
                    type="file"
                    onChange={(e) => handleImageUpload(e, 'branding', 'faviconUrl')}
                    className="hidden"
                    accept="image/*"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Open Graph Social Share Banner (1200x630)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={formData.branding?.ogImageUrl || ''}
                  onChange={(e) => handleFieldChange('branding', 'ogImageUrl', e.target.value)}
                  placeholder="https://.../og_banner.png"
                  className="flex-1 px-3 py-2 rounded border border-[#D4D4D4] text-sm outline-none"
                />
                <label className="px-3 py-2 bg-white border border-[#D4D4D4] text-[#111111] text-xs font-blanka font-bold uppercase rounded cursor-pointer hover:bg-[#F4F2EE] transition-colors flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px]">upload</span>
                  <input
                    type="file"
                    onChange={(e) => handleImageUpload(e, 'branding', 'ogImageUrl')}
                    className="hidden"
                    accept="image/*"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Partner Plaques */}
          <div className="pt-4 border-t border-[#EAEAEA] space-y-6">
            <h3 className="font-caslon text-lg font-bold text-[#111111]">Luxury Partner Authorization Plaques</h3>

            {[
              {
                key: 'patekPlaque',
                heading: 'Partner Plaque 1 (Patek Philippe / Agency)',
                description: 'Left side of desktop header and dedicated feature section',
                titlePlaceholder: 'PATEK PHILIPPE',
                subtitlePlaceholder: 'GENEVE • AUTHORIZED RETAILER',
                linkPlaceholder: '/collections?search=Patek'
              },
              {
                key: 'rolexPlaque',
                heading: 'Partner Plaque 2 (Rolex / Official Jeweler)',
                description: 'Right side of desktop header with watch dial / partner logo graphic',
                titlePlaceholder: 'ROLEX',
                subtitlePlaceholder: 'OFFICIAL JEWELER',
                linkPlaceholder: '/collections?search=Rolex'
              }
            ].map((plaque) => {
              const plaqueData = formData.branding?.[plaque.key] || {};
              return (
                <div key={plaque.key} className="p-4 rounded-lg border border-[#EAEAEA] bg-[#FDFDFD] space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-caslon font-bold text-base text-[#111111] block">{plaque.heading}</span>
                      <span className="text-xs text-[#666666]">{plaque.description}</span>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={plaqueData.enabled ?? true}
                        onChange={(e) => handleDeepFieldChange('branding', plaque.key, 'enabled', e.target.checked)}
                        className="w-4 h-4 rounded text-[#111827] focus:ring-[#111827]"
                      />
                      <span className="text-xs font-blanka font-bold uppercase">Show in Header</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Title</label>
                      <input
                        type="text"
                        value={plaqueData.title || ''}
                        onChange={(e) => handleDeepFieldChange('branding', plaque.key, 'title', e.target.value)}
                        placeholder={plaque.titlePlaceholder}
                        className="w-full px-3 py-1.5 rounded border border-[#D4D4D4] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Subtitle</label>
                      <input
                        type="text"
                        value={plaqueData.subtitle || ''}
                        onChange={(e) => handleDeepFieldChange('branding', plaque.key, 'subtitle', e.target.value)}
                        placeholder={plaque.subtitlePlaceholder}
                        className="w-full px-3 py-1.5 rounded border border-[#D4D4D4] text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end pt-2 border-t border-[#F0F0F0]">
                    <div className="md:col-span-2 space-y-2">
                      <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase">
                        Plaque Logo / Graphic (PNG, SVG, WEBP)
                      </label>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 min-w-0">
                        <input
                          type="text"
                          value={plaqueData.image || ''}
                          onChange={(e) => handleDeepFieldChange('branding', plaque.key, 'image', e.target.value)}
                          placeholder="https://... (leave blank for default emblem)"
                          className="w-full sm:flex-1 min-w-0 px-3 py-1.5 rounded border border-[#D4D4D4] text-xs outline-none"
                        />
                        <div className="flex items-center gap-2 shrink-0">
                          <label className="flex-1 sm:flex-initial justify-center px-3 py-1.5 bg-[#8B5A2B] text-white text-[11px] font-blanka font-bold uppercase tracking-wider rounded cursor-pointer hover:bg-[#6F441F] transition-colors flex items-center gap-1 shrink-0">
                            <span className="material-symbols-outlined text-[14px]">cloud_upload</span>
                            <span>Upload</span>
                            <input
                              type="file"
                              onChange={(e) => handleImageUpload(e, 'branding', 'image', plaque.key)}
                              className="hidden"
                              accept="image/*"
                            />
                          </label>
                          {plaqueData.image && (
                            <button
                              type="button"
                              onClick={() => handleDeepFieldChange('branding', plaque.key, 'image', '')}
                              className="px-2.5 py-1.5 bg-white border border-[#D4D4D4] text-[#555555] hover:text-red-600 text-[11px] font-blanka font-bold uppercase rounded cursor-pointer shrink-0"
                              title="Clear logo"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">
                          Destination Link
                        </label>
                        <input
                          type="text"
                          value={plaqueData.link || ''}
                          onChange={(e) => handleDeepFieldChange('branding', plaque.key, 'link', e.target.value)}
                          placeholder={plaque.linkPlaceholder}
                          className="w-full px-3 py-1.5 rounded border border-[#D4D4D4] text-xs outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col items-center justify-center p-2.5 bg-[#F8F8F7] rounded border border-[#EAEAEA] min-h-[82px]">
                      <span className="text-[10px] font-blanka uppercase text-gray-500 mb-1 font-bold">Plaque Logo Preview</span>
                      {plaqueData.image ? (
                        <img src={plaqueData.image} alt={`${plaque.heading} Logo`} className="max-h-11 max-w-full object-contain" />
                      ) : (
                        <span className="text-[11px] text-gray-400">Default emblem</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB: BRANDS & HOROLOGICAL MAISONS PORTFOLIO                    */}
      {/* ============================================================== */}
      {activeTab === 'brands' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EAEAEA] pb-5">
            <div>
              <h2 className="font-caslon text-xl sm:text-2xl font-bold text-[#111111]">
                Watchmaker Brands &amp; Maisons Portfolio
              </h2>
              <p className="text-xs text-[#666666] font-blanka tracking-wide mt-1">
                Manage horological manufactures, countries of origin, and catalog availability. Brands added here are dynamically populated across product editing, facet filters, and the storefront.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddBrandModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#8B5A2B] hover:bg-[#6F441F] text-white rounded-[4px] text-xs font-blanka font-semibold uppercase tracking-wider transition-colors shadow-xs shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Add Brand</span>
            </button>
          </div>

          {/* Quick Brand Search & Metrics Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-[#F8F8F7] border border-[#EAEAEA] rounded-lg">
            <div className="relative w-full sm:w-80">
              <span className="material-symbols-outlined absolute left-3 top-2 text-[#777777] text-[18px]">search</span>
              <input
                type="text"
                placeholder="Search brands by name or country..."
                value={brandSearchQuery}
                onChange={(e) => setBrandSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-white border border-[#D5D0C6] rounded text-xs text-[#111111] focus:outline-none focus:border-[#8B5A2B]"
              />
            </div>
            <div className="flex items-center gap-2 text-xs font-blanka font-medium text-[#555555]">
              <span className="px-2.5 py-1 rounded-full bg-[#DFDDD1] text-[#111111] font-semibold">
                {(formData.brands || []).filter(b => b.isActive !== false).length} Active
              </span>
              <span>/</span>
              <span>{(formData.brands || []).length} Total Maisons</span>
            </div>
          </div>

          {/* New Brand Modal / Form Drawer */}
          {showAddBrandModal && (
            <div className="p-5 bg-[#FBF9F5] border-2 border-[#8B5A2B]/40 rounded-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#8B5A2B]">add_circle</span>
                  <h3 className="font-caslon text-lg font-bold text-[#111111]">Register New Horology Brand</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddBrandModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-sm cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">
                    Brand Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Richard Mille"
                    value={newBrandForm.name}
                    onChange={(e) => setNewBrandForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 bg-white rounded border border-[#D4D4D4] text-xs font-semibold focus:border-[#8B5A2B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">
                    Origin / Country
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Switzerland / Germany"
                    value={newBrandForm.origin}
                    onChange={(e) => setNewBrandForm(prev => ({ ...prev, origin: e.target.value }))}
                    className="w-full px-3 py-2 bg-white rounded border border-[#D4D4D4] text-xs focus:border-[#8B5A2B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">
                    Monogram / Initial
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. RM"
                    value={newBrandForm.initial}
                    onChange={(e) => setNewBrandForm(prev => ({ ...prev, initial: e.target.value }))}
                    className="w-full px-3 py-2 bg-white rounded border border-[#D4D4D4] text-xs focus:border-[#8B5A2B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">
                    Official Website
                  </label>
                  <input
                    type="url"
                    placeholder="https://www.brand.com"
                    value={newBrandForm.website}
                    onChange={(e) => setNewBrandForm(prev => ({ ...prev, website: e.target.value }))}
                    className="w-full px-3 py-2 bg-white rounded border border-[#D4D4D4] text-xs focus:border-[#8B5A2B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddBrandModal(false)}
                  className="px-4 py-2 border border-[#D5D0C6] rounded text-xs font-blanka uppercase text-[#555555] hover:bg-[#EAEAEA] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddBrand}
                  className="px-5 py-2 bg-[#111111] hover:bg-[#333333] text-white rounded text-xs font-blanka font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Confirm &amp; Add Brand
                </button>
              </div>
            </div>
          )}

          {/* Brands List Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(formData.brands || [])
              .map((brand, originalIdx) => ({ brand, originalIdx }))
              .filter(({ brand }) => {
                if (!brandSearchQuery.trim()) return true;
                const q = brandSearchQuery.toLowerCase();
                return (
                  (brand.name || '').toLowerCase().includes(q) ||
                  (brand.origin || '').toLowerCase().includes(q)
                );
              })
              .map(({ brand, originalIdx }) => (
                <div
                  key={brand.id || originalIdx}
                  className={`p-4 rounded-lg border transition-all flex flex-col justify-between gap-3 ${
                    brand.isActive !== false
                      ? 'bg-white border-[#EAEAEA] shadow-2xs hover:border-[#8B5A2B]'
                      : 'bg-[#F9F9F8] border-[#E0E0DE] opacity-70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#DFDDD1] border border-[#D5D1C3] text-[#111111] font-caslon font-bold text-base flex items-center justify-center shrink-0">
                        {brand.initial || brand.name?.charAt(0) || '★'}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-caslon text-base font-bold text-[#111111] leading-tight">
                          {brand.name}
                        </span>
                        <span className="text-[11px] font-blanka text-[#777777]">
                          {brand.origin || 'Watchmaking Atelier'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleBrandActive(originalIdx)}
                        title={brand.isActive !== false ? 'Deactivate brand' : 'Activate brand'}
                        className={`px-2 py-0.5 rounded text-[10px] font-blanka font-semibold uppercase cursor-pointer ${
                          brand.isActive !== false
                            ? 'bg-[#2E7D32]/10 text-[#2E7D32] border border-[#2E7D32]/30'
                            : 'bg-gray-200 text-gray-600 border border-gray-300'
                        }`}
                      >
                        {brand.isActive !== false ? 'ACTIVE' : 'DISABLED'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBrand(originalIdx)}
                        title="Delete brand"
                        className="w-7 h-7 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  </div>

                  {/* Inline Edit Fields */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#F0F0EE]">
                    <div>
                      <label className="block text-[9px] font-blanka uppercase text-[#777777] font-semibold">Name</label>
                      <input
                        type="text"
                        value={brand.name || ''}
                        onChange={(e) => handleUpdateBrand(originalIdx, 'name', e.target.value)}
                        className="w-full px-2 py-1 bg-[#FDFDFD] border border-[#E0E0DE] rounded text-[11px] font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-blanka uppercase text-[#777777] font-semibold">Origin</label>
                      <input
                        type="text"
                        value={brand.origin || ''}
                        onChange={(e) => handleUpdateBrand(originalIdx, 'origin', e.target.value)}
                        className="w-full px-2 py-1 bg-[#FDFDFD] border border-[#E0E0DE] rounded text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-blanka uppercase text-[#777777] font-semibold">Initial / Crest</label>
                      <input
                        type="text"
                        value={brand.initial || ''}
                        onChange={(e) => handleUpdateBrand(originalIdx, 'initial', e.target.value)}
                        className="w-full px-2 py-1 bg-[#FDFDFD] border border-[#E0E0DE] rounded text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-blanka uppercase text-[#777777] font-semibold">Website</label>
                      <input
                        type="text"
                        value={brand.website || ''}
                        onChange={(e) => handleUpdateBrand(originalIdx, 'website', e.target.value)}
                        placeholder="https://..."
                        className="w-full px-2 py-1 bg-[#FDFDFD] border border-[#E0E0DE] rounded text-[11px]"
                      />
                    </div>
                  </div>
                </div>
              ))}
          </div>

          {(formData.brands || []).length === 0 && (
            <div className="text-center py-12 border-2 border-dashed border-[#D5D0C6] rounded-xl">
              <span className="material-symbols-outlined text-4xl text-gray-400">label_off</span>
              <p className="mt-2 text-sm font-blanka font-semibold text-[#111111]">No Brands Configured</p>
              <p className="text-xs text-[#777777] mt-1">Click "Add Brand" above to register your first manufacture.</p>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB: HOROLOGICAL LEADERSHIP & ADVISORY TEAM                    */}
      {/* ============================================================== */}
      {activeTab === 'team' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EAEAEA] pb-5">
            <div>
              <h2 className="font-caslon text-xl sm:text-2xl font-bold text-[#111111]">
                Horological Leadership &amp; Advisory Team
              </h2>
              <p className="text-xs text-[#666666] font-blanka tracking-wide mt-1">
                Manage executive leadership, master watchmakers, and private client advisors. Team profiles are stored in the CMS database and displayed on the storefront.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddTeamModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#8B5A2B] hover:bg-[#6F441F] text-white rounded-[4px] text-xs font-blanka font-semibold uppercase tracking-wider transition-colors shadow-xs shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">person_add</span>
              <span>Add Team Member</span>
            </button>
          </div>

          {/* Search & Statistics Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#FAF8F5] p-3.5 rounded-lg border border-[#E8E4DC]">
            <div className="relative flex-1 max-w-md">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[18px]">
                search
              </span>
              <input
                type="text"
                value={teamSearch}
                onChange={(e) => setTeamSearch(e.target.value)}
                placeholder="Search team by name, title, or role..."
                className="w-full pl-9 pr-3 py-1.5 bg-white border border-[#D5D0C6] rounded text-xs text-[#111111] focus:outline-none focus:border-[#8B5A2B]"
              />
            </div>
            <div className="flex items-center gap-3 text-xs font-blanka text-[#666666] justify-end">
              <span className="px-2.5 py-1 bg-[#EAE6DC] rounded text-[#8B5A2B] font-semibold">
                {(formData.team || []).filter(t => t.isActive !== false).length} Active
              </span>
              <span>{(formData.team || []).length} Total Members</span>
            </div>
          </div>

          {/* New Team Member Form Drawer */}
          {showAddTeamModal && (
            <div className="p-5 bg-[#FBF9F5] border-2 border-[#8B5A2B]/40 rounded-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#8B5A2B]">person_add</span>
                  <h3 className="font-caslon text-lg font-bold text-[#111111]">Register New Team Profile</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddTeamModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-sm cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Master Watchmaker"
                    value={newTeamMember.name}
                    onChange={(e) => setNewTeamMember(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 bg-white rounded border border-[#D4D4D4] text-xs font-semibold focus:border-[#8B5A2B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">
                    Role / Title *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Head of Haute Horlogerie & Curation"
                    value={newTeamMember.role}
                    onChange={(e) => setNewTeamMember(prev => ({ ...prev, role: e.target.value }))}
                    className="w-full px-3 py-2 bg-white rounded border border-[#D4D4D4] text-xs focus:border-[#8B5A2B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">
                    Direct Email
                  </label>
                  <input
                    type="email"
                    placeholder="advisory@yourstore.com"
                    value={newTeamMember.email}
                    onChange={(e) => setNewTeamMember(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full px-3 py-2 bg-white rounded border border-[#D4D4D4] text-xs focus:border-[#8B5A2B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">
                    Direct Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    placeholder="+1 800 000 0000"
                    value={newTeamMember.phone}
                    onChange={(e) => setNewTeamMember(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full px-3 py-2 bg-white rounded border border-[#D4D4D4] text-xs focus:border-[#8B5A2B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">
                    Biography / Specialization
                  </label>
                  <input
                    type="text"
                    placeholder="Specializing in grand complications and private client provenance..."
                    value={newTeamMember.bio}
                    onChange={(e) => setNewTeamMember(prev => ({ ...prev, bio: e.target.value }))}
                    className="w-full px-3 py-2 bg-white rounded border border-[#D4D4D4] text-xs focus:border-[#8B5A2B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">
                    Portrait Photo URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="https://..."
                      value={newTeamMember.image}
                      onChange={(e) => setNewTeamMember(prev => ({ ...prev, image: e.target.value }))}
                      className="w-full px-3 py-2 bg-white rounded border border-[#D4D4D4] text-xs focus:border-[#8B5A2B] focus:outline-none"
                    />
                    <label className="px-3 py-2 bg-[#8B5A2B] text-white rounded text-xs cursor-pointer hover:bg-[#6F441F] transition-colors shrink-0 flex items-center">
                      <span className="material-symbols-outlined text-[16px]">upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleTeamMemberPhotoUpload(e)}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddTeamModal(false)}
                  className="px-4 py-2 border border-[#D4D4D4] rounded text-xs font-blanka uppercase text-[#555555] hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddTeamMember}
                  disabled={teamUploading}
                  className="px-5 py-2 bg-[#8B5A2B] hover:bg-[#6F441F] text-white rounded text-xs font-blanka font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {teamUploading ? 'Uploading...' : 'Save Member to CMS'}
                </button>
              </div>
            </div>
          )}

          {/* Team Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {(formData.team || [])
              .map((member, originalIdx) => ({ member, originalIdx }))
              .filter(({ member }) => {
                if (!teamSearch.trim()) return true;
                const q = teamSearch.toLowerCase().trim();
                return (
                  member.name?.toLowerCase().includes(q) ||
                  member.role?.toLowerCase().includes(q) ||
                  member.bio?.toLowerCase().includes(q) ||
                  member.email?.toLowerCase().includes(q)
                );
              })
              .map(({ member, originalIdx }) => (
                <div
                  key={member.id || originalIdx}
                  className={`flex flex-col bg-[#FAF9F6] border rounded-lg p-4 transition-all shadow-2xs relative ${
                    member.isActive !== false ? 'border-[#E0DCD3]' : 'border-dashed border-gray-300 opacity-60'
                  }`}
                >
                  <div className="flex items-start gap-3.5 mb-3">
                    {/* Portrait Avatar */}
                    <div className="relative w-16 h-16 rounded-full overflow-hidden bg-gray-200 border border-[#D5D0C6] shrink-0 group">
                      <img
                        src={member.image || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop'}
                        alt={member.name}
                        className="w-full h-full object-cover"
                      />
                      <label className="absolute inset-0 bg-black/50 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                        <span className="material-symbols-outlined text-[16px]">photo_camera</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleTeamMemberPhotoUpload(e, originalIdx)}
                        />
                      </label>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-blanka font-semibold text-[#8B5A2B] uppercase tracking-wider">
                          Order #{member.displayOrder || originalIdx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleToggleTeamActive(originalIdx)}
                            title={member.isActive !== false ? 'Deactivate' : 'Activate'}
                            className={`p-1 rounded cursor-pointer transition-colors ${
                              member.isActive !== false
                                ? 'text-green-700 hover:bg-green-100'
                                : 'text-gray-400 hover:bg-gray-200'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              {member.isActive !== false ? 'check_circle' : 'do_not_disturb_on'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTeamMember(originalIdx)}
                            title="Delete Team Member"
                            className="p-1 rounded text-red-500 hover:bg-red-50 cursor-pointer transition-colors"
                          >
                            <span className="material-symbols-outlined text-[16px]">delete</span>
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={member.name}
                        onChange={(e) => handleUpdateTeamMember(originalIdx, 'name', e.target.value)}
                        className="w-full font-caslon font-bold text-base text-[#111111] bg-transparent border-b border-transparent hover:border-[#CCCCCC] focus:border-[#8B5A2B] focus:bg-white px-1 py-0.5 rounded transition-colors"
                        placeholder="Member Name"
                      />
                      <input
                        type="text"
                        value={member.role}
                        onChange={(e) => handleUpdateTeamMember(originalIdx, 'role', e.target.value)}
                        className="w-full text-[11px] sm:text-xs font-blanka font-semibold text-[#8B5A2B] bg-transparent border-b border-transparent hover:border-[#CCCCCC] focus:border-[#8B5A2B] focus:bg-white px-1 py-0.5 rounded transition-colors uppercase tracking-normal sm:tracking-wider"
                        placeholder="Role / Title"
                      />
                    </div>
                  </div>

                  {/* Bio & Email */}
                  <div className="space-y-2 mt-auto text-xs">
                    <div>
                      <label className="text-[10px] font-blanka uppercase text-[#777777] font-semibold">Biography</label>
                      <textarea
                        rows={2}
                        value={member.bio || ''}
                        onChange={(e) => handleUpdateTeamMember(originalIdx, 'bio', e.target.value)}
                        placeholder="Brief bio or horological specialization..."
                        className="w-full px-2 py-1 bg-white border border-[#E0E0DE] rounded text-xs font-sans text-[#333333] focus:outline-none focus:border-[#8B5A2B]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="text-[10px] font-blanka uppercase text-[#777777] font-semibold">Email</label>
                        <input
                          type="email"
                          value={member.email || ''}
                          onChange={(e) => handleUpdateTeamMember(originalIdx, 'email', e.target.value)}
                          placeholder="advisory@yourstore.com"
                          className="w-full px-2 py-1 bg-white border border-[#E0E0DE] rounded text-[11px] font-sans"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-blanka uppercase text-[#777777] font-semibold">Phone / WhatsApp</label>
                        <input
                          type="tel"
                          value={member.phone || ''}
                          onChange={(e) => handleUpdateTeamMember(originalIdx, 'phone', e.target.value)}
                          placeholder="+1 800..."
                          className="w-full px-2 py-1 bg-white border border-[#E0E0DE] rounded text-[11px] font-sans"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-blanka uppercase text-[#777777] font-semibold">Order</label>
                        <input
                          type="number"
                          value={member.displayOrder || originalIdx + 1}
                          onChange={(e) => handleUpdateTeamMember(originalIdx, 'displayOrder', parseInt(e.target.value) || 1)}
                          className="w-full px-2 py-1 bg-white border border-[#E0E0DE] rounded text-[11px] font-sans"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
          </div>

          {(formData.team || []).length === 0 && (
            <div className="text-center py-12 border-2 border-dashed border-[#D5D0C6] rounded-xl">
              <span className="material-symbols-outlined text-4xl text-gray-400">group_off</span>
              <p className="mt-2 text-sm font-blanka font-semibold text-[#111111]">No Team Profiles Configured</p>
              <p className="text-xs text-[#777777] mt-1">Click "Add Team Member" above to register your master watchmakers and client advisors.</p>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: CONTACT CHANNELS & GLOBAL BOUTIQUES                     */}
      {/* ============================================================== */}
      {activeTab === 'contact' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs p-6 sm:p-8 space-y-8">
          <div className="border-b border-[#EAEAEA] pb-4">
            <h2 className="font-caslon text-xl font-bold text-[#111111]">Direct Contact Channels & Physical Lounges</h2>
            <p className="text-xs text-[#666666] font-blanka tracking-wide mt-0.5">
              Configure toll-free hotlines, client advisory emails, WhatsApp concierge, and international physical boutiques.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Toll-Free Client Hotline
              </label>
              <input
                type="text"
                value={formData.contact?.phone || ''}
                onChange={(e) => handleFieldChange('contact', 'phone', e.target.value)}
                placeholder="+1 (866) 853-5388"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none"
              />
              <span className="text-[11px] text-[#777777] mt-1 block">Displayed in top header bar and footer customer care.</span>
            </div>

            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Private Advisory / Concierge Phone
              </label>
              <input
                type="text"
                value={formData.contact?.conciergePhone || ''}
                onChange={(e) => handleFieldChange('contact', 'conciergePhone', e.target.value)}
                placeholder="+1 (844) 485-2929"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none"
              />
              <span className="text-[11px] text-[#777777] mt-1 block">Displayed on product detail pages for collector inquiries.</span>
            </div>

            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Client Advisor Email
              </label>
              <input
                type="email"
                value={formData.contact?.email || ''}
                onChange={(e) => handleFieldChange('contact', 'email', e.target.value)}
                placeholder="concierge@yourstore.com"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none"
              />
              <span className="text-[11px] text-[#777777] mt-1 block">
                Official Client Concierge email automatically displayed in customer order confirmation receipts and notifications.
              </span>
            </div>

            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                VIP WhatsApp Number
              </label>
              <input
                type="text"
                value={formData.contact?.whatsapp || ''}
                onChange={(e) => handleFieldChange('contact', 'whatsapp', e.target.value)}
                placeholder="+971 50 123 4567"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none"
              />
            </div>
          </div>

          {/* Interactive Boutiques / Lounges List */}
          <div className="pt-6 border-t border-[#EAEAEA] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-caslon text-lg font-bold text-[#111111]">Physical Boutiques & Collector Lounges</h3>
                <span className="text-xs text-[#666666]">Rendered in the global footer and homepage in-person experience section.</span>
              </div>
              <button
                type="button"
                onClick={handleAddLounge}
                className="px-3.5 py-1.5 bg-[#8B5A2B] text-white rounded text-xs font-blanka font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-[#6F441F] transition-all cursor-pointer shadow-xs"
              >
                <span className="material-symbols-outlined text-[16px]">add_location_alt</span>
                <span>Add Boutique</span>
              </button>
            </div>

            <div className="space-y-3">
              {(formData.contact?.lounges || []).map((lounge, idx) => (
                <div key={lounge.id || idx} className="p-4 rounded-lg border border-[#EAEAEA] bg-[#FDFDFD] space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                    <div className="md:col-span-3">
                      <label className="block text-[10px] font-blanka font-bold uppercase text-[#777777] mb-1">City / Name</label>
                      <input
                        type="text"
                        value={lounge.city || ''}
                        onChange={(e) => handleUpdateLounge(idx, 'city', e.target.value)}
                        placeholder="e.g. New York City"
                        className="w-full px-2.5 py-1.5 rounded border border-[#D4D4D4] text-xs font-semibold"
                      />
                    </div>

                    <div className="md:col-span-4">
                      <label className="block text-[10px] font-blanka font-bold uppercase text-[#777777] mb-1">Physical Address</label>
                      <input
                        type="text"
                        value={lounge.address || ''}
                        onChange={(e) => handleUpdateLounge(idx, 'address', e.target.value)}
                        placeholder="535 Madison Ave, 11th Fl"
                        className="w-full px-2.5 py-1.5 rounded border border-[#D4D4D4] text-xs"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-blanka font-bold uppercase text-[#777777] mb-1">Phone</label>
                      <input
                        type="text"
                        value={lounge.phone || ''}
                        onChange={(e) => handleUpdateLounge(idx, 'phone', e.target.value)}
                        placeholder="+1 (212) 465-2255"
                        className="w-full px-2.5 py-1.5 rounded border border-[#D4D4D4] text-xs"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-blanka font-bold uppercase text-[#777777] mb-1">Operating Hours</label>
                      <input
                        type="text"
                        value={lounge.hours || ''}
                        onChange={(e) => handleUpdateLounge(idx, 'hours', e.target.value)}
                        placeholder="Mon-Fri: 10am-6pm"
                        className="w-full px-2.5 py-1.5 rounded border border-[#D4D4D4] text-xs"
                      />
                    </div>

                    <div className="md:col-span-1 flex items-center justify-end gap-1.5 pt-4 md:pt-0">
                      <button
                        type="button"
                        onClick={() => handleDeleteLounge(idx)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                        title="Remove Boutique"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center pt-2 border-t border-[#F0F0F0]">
                    <div className="md:col-span-3">
                      <label className="block text-[10px] font-blanka font-bold uppercase text-[#777777] mb-1">Country</label>
                      <input
                        type="text"
                        value={lounge.country || ''}
                        onChange={(e) => handleUpdateLounge(idx, 'country', e.target.value)}
                        placeholder="United States"
                        className="w-full px-2.5 py-1.5 rounded border border-[#D4D4D4] text-xs"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-[10px] font-blanka font-bold uppercase text-[#777777] mb-1">Lounge Badge Tag</label>
                      <input
                        type="text"
                        value={lounge.tag || ''}
                        onChange={(e) => handleUpdateLounge(idx, 'tag', e.target.value)}
                        placeholder="COLLECTOR LOUNGE"
                        className="w-full px-2.5 py-1.5 rounded border border-[#D4D4D4] text-xs"
                      />
                    </div>
                    <div className="md:col-span-6">
                      <label className="block text-[10px] font-blanka font-bold uppercase text-[#777777] mb-1">Showroom Photography URL</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={lounge.image || ''}
                          onChange={(e) => handleUpdateLounge(idx, 'image', e.target.value)}
                          placeholder="https://..."
                          className="flex-1 px-2.5 py-1.5 rounded border border-[#D4D4D4] text-xs font-mono"
                        />
                        <label className="px-2.5 py-1.5 bg-[#DFDDD1] hover:bg-[#D5D1C3] text-[#111111] rounded text-[10px] font-blanka font-bold uppercase cursor-pointer shrink-0">
                          Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const url = await uploadImageToCloudinary(file);
                                handleUpdateLounge(idx, 'image', url);
                                toast.success('Showroom image uploaded!');
                              } catch (err) {
                                toast.error('Upload failed: ' + err.message);
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 4: HEADER ANNOUNCEMENT & SEARCH BAR                        */}
      {/* ============================================================== */}
      {activeTab === 'navigation' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs p-6 sm:p-8 space-y-8">
          <div className="border-b border-[#EAEAEA] pb-4">
            <h2 className="font-caslon text-xl font-bold text-[#111111]">Header Navigation Menu, Banners & Search Engine</h2>
            <p className="text-xs text-[#666666] font-blanka tracking-wide mt-0.5">
              Control the top navigation menu, embedded category page banners, announcement tickers, and search discovery pills.
            </p>
          </div>

          {/* Top Sticky Navigation Bar & Embedded Page Banners (Direct Parity with Image 2) */}
          <div className="p-5 rounded-lg border border-[#EAEAEA] bg-[#FDFDFD] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EAEAEA]">
              <div>
                <span className="font-caslon font-bold text-base text-[#111111] block">
                  Top Header Navigation Menu & Page Banners
                </span>
                <span className="text-xs text-[#666666]">
                  Add, edit, reorder, and remove top navigation categories. Directly configure each page's panoramic hero banner on this same page.
                </span>
              </div>
              <button
                type="button"
                onClick={handleAddNavLink}
                className="px-3.5 py-2 bg-[#111111] hover:bg-black text-white rounded text-xs font-blanka font-bold uppercase tracking-wider flex items-center gap-1.5 self-start sm:self-auto cursor-pointer transition-colors shadow-2xs"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                <span>Add Navigation Link</span>
              </button>
            </div>

            {/* List of Navigation Items */}
            <div className="space-y-4">
              {getNavLinks().length === 0 ? (
                <div className="p-8 text-center border-2 border-dashed border-[#EAEAEA] rounded-lg">
                  <p className="text-xs text-gray-500 font-blanka uppercase tracking-wider">No custom navigation links configured yet.</p>
                  <button
                    type="button"
                    onClick={handleAddNavLink}
                    className="mt-2 text-xs text-[#8B5A2B] underline uppercase font-bold cursor-pointer"
                  >
                    Click here to add your first navigation category
                  </button>
                </div>
              ) : (
                getNavLinks().map((link, idx) => {
                  const isExpanded = expandedNavIndex === idx;
                  const isSubMenuExpanded = expandedSubMenuIndex === idx;
                  const banner = link.banner || {};
                  const isUploadingThisBanner = navBannerUploadingIndex === idx;
                  const isUploadingThisPromo = navPromoUploadingIndex === idx;
                  const subGroups = getLinkSubMenuGroups(link);
                  const promoCard = getLinkPromoCard(link);
                  const totalSubItems = subGroups.reduce((acc, g) => acc + (g.items?.length || 0), 0);

                  return (
                    <div
                      key={link.id || idx}
                      className="border border-[#E5E5E2] rounded-lg bg-white overflow-hidden shadow-2xs transition-all"
                    >
                      {/* Navigation Link Header Row */}
                      <div className="p-4 bg-[#FAF9F8] border-b border-[#EAEAEA] flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex items-center gap-2 flex-1">
                          <span className="w-6 h-6 rounded-full bg-[#DFDDD1] text-[#111111] font-mono font-bold text-[11px] flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                            <div>
                              <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-0.5">
                                Menu Label
                              </label>
                              <input
                                type="text"
                                value={link.label || ''}
                                onChange={(e) => handleUpdateNavLink(idx, 'label', e.target.value)}
                                placeholder="e.g. Pre-Owned"
                                className="w-full px-2.5 py-1.5 text-xs font-semibold rounded border border-[#D4D4D4] bg-white text-[#111111] outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-0.5">
                                Target Route Path
                              </label>
                              <input
                                type="text"
                                value={link.path || ''}
                                onChange={(e) => handleUpdateNavLink(idx, 'path', e.target.value)}
                                placeholder="/collections?category=Pre-Owned"
                                className="w-full px-2.5 py-1.5 text-xs font-mono rounded border border-[#D4D4D4] bg-white text-[#333333] outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Action buttons: Move Up, Move Down, Toggle Banner Editor, Delete */}
                        <div className="flex items-center gap-1.5 shrink-0 self-end md:self-center">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveNavLink(idx, 'up')}
                            className="p-1.5 text-gray-500 hover:text-black disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            title="Move Up"
                          >
                            <span className="material-symbols-outlined text-[18px]">arrow_upward</span>
                          </button>
                          <button
                            type="button"
                            disabled={idx === getNavLinks().length - 1}
                            onClick={() => handleMoveNavLink(idx, 'down')}
                            className="p-1.5 text-gray-500 hover:text-black disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            title="Move Down"
                          >
                            <span className="material-symbols-outlined text-[18px]">arrow_downward</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setExpandedSubMenuIndex(isSubMenuExpanded ? null : idx);
                              if (!isSubMenuExpanded) setExpandedNavIndex(null);
                            }}
                            className={`px-2.5 py-1.5 text-[11px] font-blanka uppercase tracking-wider rounded border flex items-center gap-1 cursor-pointer transition-colors ${
                              isSubMenuExpanded
                                ? 'bg-[#8B5A2B] text-white border-[#8B5A2B]'
                                : 'bg-white hover:bg-[#F4F2EE] text-[#111111] border-[#D4D4D4]'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[15px]">
                              {isSubMenuExpanded ? 'expand_less' : 'account_tree'}
                            </span>
                            <span>{isSubMenuExpanded ? 'Hide Sub-Menus' : `Sub-Menus (${totalSubItems})`}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setExpandedNavIndex(isExpanded ? null : idx);
                              if (!isExpanded) setExpandedSubMenuIndex(null);
                            }}
                            className={`px-2.5 py-1.5 text-[11px] font-blanka uppercase tracking-wider rounded border flex items-center gap-1 cursor-pointer transition-colors ${
                              isExpanded
                                ? 'bg-[#111111] text-white border-[#111111]'
                                : 'bg-white hover:bg-[#F4F2EE] text-[#111111] border-[#D4D4D4]'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[15px]">
                              {isExpanded ? 'expand_less' : 'photo_library'}
                            </span>
                            <span>{isExpanded ? 'Hide Banner' : 'Edit Banner'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteNavLink(idx)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                            title="Delete Navigation Item"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        </div>
                      </div>

                      {/* Sub-Menu & Mega-Menu Builder Configuration */}
                      {isSubMenuExpanded && (
                        <div className="p-5 bg-[#FCFBFA] space-y-5 border-t border-[#EAEAEA]">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EAEAEA]">
                            <div className="flex items-center gap-2">
                              <span className="material-symbols-outlined text-[#8B5A2B] text-base">account_tree</span>
                              <div>
                                <span className="font-blanka text-xs uppercase tracking-wider font-bold text-[#111111] block">
                                  Sub-Menu Columns & Mega-Menu ({link.label})
                                </span>
                                <span className="text-[11px] text-[#666666]">
                                  Create dropdown columns, sub-menu links, and an optional featured promo card for this menu.
                                </span>
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              {subGroups.length === 0 && (
                                <button
                                  type="button"
                                  onClick={() => handleLoadPreOwnedPreset(idx)}
                                  className="px-3 py-1.5 bg-white hover:bg-[#F4F2EE] text-[#111111] border border-[#D4D4D4] rounded text-[11px] font-blanka font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                                >
                                  Load Pre-Owned Template
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleAddSubMenuGroup(idx)}
                                className="px-3 py-1.5 bg-[#111111] hover:bg-black text-white rounded text-[11px] font-blanka font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <span className="material-symbols-outlined text-[14px]">add</span>
                                <span>Add Sub-Menu Column</span>
                              </button>
                            </div>
                          </div>

                          {/* Sub-Menu Columns List */}
                          {subGroups.length === 0 ? (
                            <div className="p-6 text-center bg-white border border-dashed border-[#D4D4D4] rounded-lg">
                              <p className="text-xs text-[#666666] font-blanka uppercase tracking-wider">
                                No sub-menus configured for "{link.label}".
                              </p>
                              <button
                                type="button"
                                onClick={() => handleAddSubMenuGroup(idx)}
                                className="mt-2 text-xs text-[#8B5A2B] underline font-bold uppercase cursor-pointer"
                              >
                                + Create First Sub-Menu Column
                              </button>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              {subGroups.map((group, gIdx) => (
                                <div key={group.id || gIdx} className="bg-white border border-[#E5E5E2] rounded-lg p-4 space-y-3 shadow-2xs">
                                  {/* Column Header Controls */}
                                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[#F0F0F0]">
                                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                                      <div>
                                        <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-0.5">
                                          Column Heading (Optional)
                                        </label>
                                        <input
                                          type="text"
                                          value={group.title || ''}
                                          onChange={(e) => handleUpdateSubMenuGroup(idx, gIdx, 'title', e.target.value)}
                                          placeholder="e.g. By Collection or Popular Brands"
                                          className="w-full px-2.5 py-1.5 text-xs font-semibold rounded border border-[#D4D4D4] outline-none"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-0.5">
                                          Bottom Link Label (Optional)
                                        </label>
                                        <input
                                          type="text"
                                          value={group.footerLabel || ''}
                                          onChange={(e) => handleUpdateSubMenuGroup(idx, gIdx, 'footerLabel', e.target.value)}
                                          placeholder="e.g. Shop All Collections"
                                          className="w-full px-2.5 py-1.5 text-xs rounded border border-[#D4D4D4] outline-none"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-0.5">
                                          Bottom Link Path
                                        </label>
                                        <input
                                          type="text"
                                          value={group.footerPath || ''}
                                          onChange={(e) => handleUpdateSubMenuGroup(idx, gIdx, 'footerPath', e.target.value)}
                                          placeholder="/collections"
                                          className="w-full px-2.5 py-1.5 text-xs font-mono rounded border border-[#D4D4D4] outline-none"
                                        />
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        disabled={gIdx === 0}
                                        onClick={() => handleMoveSubMenuGroup(idx, gIdx, 'up')}
                                        className="p-1 text-gray-500 hover:text-black disabled:opacity-30 cursor-pointer"
                                        title="Move Column Up"
                                      >
                                        <span className="material-symbols-outlined text-[16px]">arrow_upward</span>
                                      </button>
                                      <button
                                        type="button"
                                        disabled={gIdx === subGroups.length - 1}
                                        onClick={() => handleMoveSubMenuGroup(idx, gIdx, 'down')}
                                        className="p-1 text-gray-500 hover:text-black disabled:opacity-30 cursor-pointer"
                                        title="Move Column Down"
                                      >
                                        <span className="material-symbols-outlined text-[16px]">arrow_downward</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteSubMenuGroup(idx, gIdx)}
                                        className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                                        title="Delete Column"
                                      >
                                        <span className="material-symbols-outlined text-[16px]">delete</span>
                                      </button>
                                    </div>
                                  </div>

                                  {/* Items Inside This Sub-Menu Column */}
                                  <div className="space-y-2">
                                    {(group.items || []).map((item, iIdx) => (
                                      <div key={item.id || iIdx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center bg-[#FAF9F8] p-2 rounded border border-[#EEEEEE]">
                                        <div className="md:col-span-4">
                                          <input
                                            type="text"
                                            value={item.label || ''}
                                            onChange={(e) => handleUpdateSubMenuItem(idx, gIdx, iIdx, 'label', e.target.value)}
                                            placeholder="Sub-Menu Label (e.g. Datejust)"
                                            className="w-full px-2.5 py-1.5 text-xs rounded border border-[#D4D4D4] bg-white outline-none"
                                          />
                                        </div>
                                        <div className="md:col-span-5">
                                          <input
                                            type="text"
                                            value={item.path || ''}
                                            onChange={(e) => handleUpdateSubMenuItem(idx, gIdx, iIdx, 'path', e.target.value)}
                                            placeholder="/collections?search=Datejust"
                                            className="w-full px-2.5 py-1.5 text-xs font-mono rounded border border-[#D4D4D4] bg-white outline-none"
                                          />
                                        </div>
                                        <div className="md:col-span-3 flex items-center justify-between gap-1">
                                          <label className="flex items-center gap-1 text-[10px] text-[#555555] cursor-pointer" title="Show live green dot indicator">
                                            <input
                                              type="checkbox"
                                              checked={Boolean(item.isHighlighted)}
                                              onChange={(e) => handleUpdateSubMenuItem(idx, gIdx, iIdx, 'isHighlighted', e.target.checked)}
                                              className="w-3.5 h-3.5 accent-[#10B981]"
                                            />
                                            <span>Dot</span>
                                          </label>
                                          <div className="flex items-center gap-0.5">
                                            <button
                                              type="button"
                                              disabled={iIdx === 0}
                                              onClick={() => handleMoveSubMenuItem(idx, gIdx, iIdx, 'up')}
                                              className="p-1 text-gray-500 hover:text-black disabled:opacity-30 cursor-pointer"
                                              title="Move Up"
                                            >
                                              <span className="material-symbols-outlined text-[15px]">arrow_upward</span>
                                            </button>
                                            <button
                                              type="button"
                                              disabled={iIdx === (group.items?.length || 0) - 1}
                                              onClick={() => handleMoveSubMenuItem(idx, gIdx, iIdx, 'down')}
                                              className="p-1 text-gray-500 hover:text-black disabled:opacity-30 cursor-pointer"
                                              title="Move Down"
                                            >
                                              <span className="material-symbols-outlined text-[15px]">arrow_downward</span>
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleDeleteSubMenuItem(idx, gIdx, iIdx)}
                                              className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                                              title="Remove Item"
                                            >
                                              <span className="material-symbols-outlined text-[15px]">close</span>
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>

                                  {/* Add Item & Quick-Insert Controls */}
                                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                                    <button
                                      type="button"
                                      onClick={() => handleAddSubMenuItem(idx, gIdx)}
                                      className="px-2.5 py-1.5 bg-[#DFDDD1] hover:bg-[#D5D1C3] text-[#111111] rounded text-[11px] font-blanka font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                                    >
                                      <span className="material-symbols-outlined text-[14px]">add</span>
                                      <span>Add Sub-Menu Link</span>
                                    </button>

                                    <div className="flex flex-wrap items-center gap-2">
                                      {(firestoreCollections || []).length > 0 && (
                                        <select
                                          value=""
                                          onChange={(e) => {
                                            const selected = (firestoreCollections || []).find(c => (c.slug || c.name) === e.target.value);
                                            if (selected) {
                                              handleAddSubMenuItem(idx, gIdx, {
                                                label: selected.name,
                                                path: `/collections?collection=${selected.slug || selected.name}`
                                              });
                                            }
                                          }}
                                          className="px-2.5 py-1 text-[11px] bg-white border border-[#D4D4D4] rounded text-[#333333] cursor-pointer outline-none"
                                        >
                                          <option value="">+ Quick Add Collection...</option>
                                          {(firestoreCollections || []).map(col => (
                                            <option key={col.id || col.slug} value={col.slug || col.name}>
                                              {col.name}
                                            </option>
                                          ))}
                                        </select>
                                      )}

                                      {(formData.brands || []).length > 0 && (
                                        <select
                                          value=""
                                          onChange={(e) => {
                                            const bName = e.target.value;
                                            if (bName) {
                                              handleAddSubMenuItem(idx, gIdx, {
                                                label: bName,
                                                path: `/collections?search=${encodeURIComponent(bName)}`
                                              });
                                            }
                                          }}
                                          className="px-2.5 py-1 text-[11px] bg-white border border-[#D4D4D4] rounded text-[#333333] cursor-pointer outline-none"
                                        >
                                          <option value="">+ Quick Add Brand...</option>
                                          {(formData.brands || []).filter(b => b.isActive !== false).map(b => (
                                            <option key={b.id || b.name} value={b.name}>
                                              {b.name}
                                            </option>
                                          ))}
                                        </select>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Optional Right-Side Mega-Menu Promo Card Configurator */}
                          <div className="bg-white border border-[#E5E5E2] rounded-lg p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="font-blanka text-xs font-bold uppercase tracking-wider text-[#111111] block">
                                  Optional Featured Promo Card (Right Side of Mega-Menu)
                                </span>
                                <span className="text-[11px] text-[#666666]">
                                  Displays a spotlight card alongside your sub-menu columns when hovered.
                                </span>
                              </div>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={Boolean(promoCard.enabled)}
                                  onChange={(e) => handleUpdateNavPromoCard(idx, 'enabled', e.target.checked)}
                                  className="w-4 h-4 accent-[#111111]"
                                />
                                <span className="text-xs font-blanka font-bold uppercase">Enable Promo Card</span>
                              </label>
                            </div>

                            {promoCard.enabled && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#F0F0F0]">
                                <div>
                                  <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-0.5">
                                    Main Title
                                  </label>
                                  <input
                                    type="text"
                                    value={promoCard.title || ''}
                                    onChange={(e) => handleUpdateNavPromoCard(idx, 'title', e.target.value)}
                                    placeholder="e.g. Gold Watches"
                                    className="w-full px-2.5 py-1.5 text-xs rounded border border-[#D4D4D4] outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-0.5">
                                    Italic Subtitle
                                  </label>
                                  <input
                                    type="text"
                                    value={promoCard.italicTitle || ''}
                                    onChange={(e) => handleUpdateNavPromoCard(idx, 'italicTitle', e.target.value)}
                                    placeholder="e.g. for the Holidays"
                                    className="w-full px-2.5 py-1.5 text-xs rounded border border-[#D4D4D4] outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-0.5">
                                    CTA Button Text
                                  </label>
                                  <input
                                    type="text"
                                    value={promoCard.ctaText || ''}
                                    onChange={(e) => handleUpdateNavPromoCard(idx, 'ctaText', e.target.value)}
                                    placeholder="SHOP NOW"
                                    className="w-full px-2.5 py-1.5 text-xs rounded border border-[#D4D4D4] outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-0.5">
                                    Target Link Path
                                  </label>
                                  <input
                                    type="text"
                                    value={promoCard.link || ''}
                                    onChange={(e) => handleUpdateNavPromoCard(idx, 'link', e.target.value)}
                                    placeholder="/collections?filter=gold"
                                    className="w-full px-2.5 py-1.5 text-xs font-mono rounded border border-[#D4D4D4] outline-none"
                                  />
                                </div>
                                <div className="md:col-span-2 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                                  <input
                                    type="text"
                                    value={promoCard.imageUrl || ''}
                                    onChange={(e) => handleUpdateNavPromoCard(idx, 'imageUrl', e.target.value)}
                                    placeholder="Promo Card Image URL (https://...)"
                                    className="flex-1 w-full px-2.5 py-1.5 text-xs font-mono rounded border border-[#D4D4D4] outline-none"
                                  />
                                  <label className="px-3 py-1.5 bg-[#DFDDD1] hover:bg-[#D5D1C3] text-[#111111] rounded text-[11px] font-blanka font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer shrink-0">
                                    <span className="material-symbols-outlined text-[14px]">
                                      {isUploadingThisPromo ? 'sync' : 'upload'}
                                    </span>
                                    <span>{isUploadingThisPromo ? 'Uploading...' : 'Upload Image'}</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      disabled={isUploadingThisPromo}
                                      onChange={(e) => handleNavPromoImageUpload(idx, e.target.files?.[0])}
                                      className="hidden"
                                    />
                                  </label>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Embedded Category Banner Configuration */}
                      {isExpanded && (
                        <div className="p-5 bg-white space-y-4 border-t border-[#EAEAEA]">
                          <div className="flex items-center gap-1.5 pb-2 border-b border-[#F0F0F0]">
                            <span className="material-symbols-outlined text-[#8B5A2B] text-base">view_headline</span>
                            <span className="font-blanka text-xs uppercase tracking-wider font-bold text-[#111111]">
                              Embedded Category Page Banner ({link.label})
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1">
                                Banner Heading (Caslon Font)
                              </label>
                              <input
                                type="text"
                                value={banner.title || ''}
                                onChange={(e) => handleUpdateNavBanner(idx, 'title', e.target.value)}
                                placeholder="e.g. Pre-Owned Watches"
                                className="w-full px-3 py-2 text-xs rounded border border-[#D4D4D4] outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1">
                                Banner Image URL
                              </label>
                              <input
                                type="text"
                                value={banner.imageUrl || ''}
                                onChange={(e) => handleUpdateNavBanner(idx, 'imageUrl', e.target.value)}
                                placeholder="https://.../banner.jpg"
                                className="w-full px-3 py-2 text-xs font-mono rounded border border-[#D4D4D4] outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1">
                              Banner Editorial Subtitle / Description
                            </label>
                            <textarea
                              rows={2}
                              value={banner.subtitle || ''}
                              onChange={(e) => handleUpdateNavBanner(idx, 'subtitle', e.target.value)}
                              placeholder="Discover our curated collection of authenticated timepieces..."
                              className="w-full px-3 py-2 text-xs rounded border border-[#D4D4D4] outline-none"
                            />
                          </div>

                          {/* Banner Image Upload & Live Panoramic Preview */}
                          <div className="pt-2">
                            <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                              Panoramic Banner Photography
                            </label>
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                              <label className="px-3.5 py-2 bg-[#DFDDD1] hover:bg-[#D5D1C3] text-[#111111] border border-[#D5D1C3] rounded text-xs font-blanka font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs">
                                <span className="material-symbols-outlined text-[16px]">
                                  {isUploadingThisBanner ? 'sync' : 'upload'}
                                </span>
                                <span>{isUploadingThisBanner ? 'Uploading...' : 'Upload Banner Image'}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  disabled={isUploadingThisBanner}
                                  onChange={(e) => handleNavBannerImageUpload(idx, e.target.files?.[0])}
                                  className="hidden"
                                />
                              </label>

                              {banner.imageUrl && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateNavBanner(idx, 'imageUrl', '')}
                                  className="text-xs text-rose-600 hover:text-rose-800 underline font-medium cursor-pointer"
                                >
                                  Remove Banner Image
                                </button>
                              )}
                            </div>

                            {/* Live Banner Preview Box matching Image 2 */}
                            {banner.imageUrl && (
                              <div className="mt-3 relative rounded-md overflow-hidden border border-[#EAEAEA] max-w-xl aspect-[21/9] bg-stone-100 shadow-2xs">
                                <img
                                  src={banner.imageUrl}
                                  alt={banner.title || link.label}
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = '/1916_files/Category_Tiles_Pre_Owned_Watches_c37227bf50.jpg';
                                  }}
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-3">
                                  <div className="text-white">
                                    <span className="font-caslon text-sm font-bold block leading-tight">
                                      {banner.title || link.label}
                                    </span>
                                    <span className="text-[10px] text-gray-200 line-clamp-1">
                                      {banner.subtitle || ''}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Top Utility Bar & Mobile Concierge Links */}
          <div className="p-5 rounded-lg border border-[#EAEAEA] bg-[#FDFDFD] space-y-4">
            <div>
              <span className="font-caslon font-bold text-base text-[#111111] block">Header Utility Links &amp; Mobile Concierge</span>
              <span className="text-xs text-[#666666]">Customize Contact Us, Sell &amp; Trade (WhatsApp), and mobile drawer appointment link.</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Contact Link Label</label>
                <input
                  type="text"
                  value={formData.navigation?.contactLabel || ''}
                  onChange={(e) => handleFieldChange('navigation', 'contactLabel', e.target.value)}
                  placeholder="Contact Us"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Contact Link Path</label>
                <input
                  type="text"
                  value={formData.navigation?.contactPath || ''}
                  onChange={(e) => handleFieldChange('navigation', 'contactPath', e.target.value)}
                  placeholder="/team"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs font-mono outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Sell &amp; Trade Label (WhatsApp)</label>
                <input
                  type="text"
                  value={formData.navigation?.sellTradeLabel || ''}
                  onChange={(e) => handleFieldChange('navigation', 'sellTradeLabel', e.target.value)}
                  placeholder="Sell & Trade"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">WhatsApp Prefilled Inquiry Message</label>
                <input
                  type="text"
                  value={formData.navigation?.sellTradeWhatsappMessage || ''}
                  onChange={(e) => handleFieldChange('navigation', 'sellTradeWhatsappMessage', e.target.value)}
                  placeholder="Hello, I would like to inquire about selling or trading a timepiece."
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Mobile Appointment Link Label</label>
                <input
                  type="text"
                  value={formData.navigation?.mobileAppointmentLabel || ''}
                  onChange={(e) => handleFieldChange('navigation', 'mobileAppointmentLabel', e.target.value)}
                  placeholder="Book Lounge Appointment"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Mobile Appointment Path</label>
                <input
                  type="text"
                  value={formData.navigation?.mobileAppointmentPath || ''}
                  onChange={(e) => handleFieldChange('navigation', 'mobileAppointmentPath', e.target.value)}
                  placeholder="/team"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs font-mono outline-none"
                />
              </div>
            </div>
          </div>

          {/* Announcement Ticker */}
          <div className="p-5 rounded-lg border border-[#EAEAEA] bg-[#FDFDFD] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-caslon font-bold text-base text-[#111111] block">Top Announcement Ticker Bar</span>
                <span className="text-xs text-[#666666]">Displays high-priority guarantees and delivery promises at the very top of every page.</span>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.navigation?.announcementActive ?? true}
                  onChange={(e) => handleFieldChange('navigation', 'announcementActive', e.target.checked)}
                  className="w-4 h-4 rounded text-[#111827] focus:ring-[#111827]"
                />
                <span className="text-xs font-blanka font-bold uppercase">Ticker Active</span>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                  Announcement Message (English)
                </label>
                <input
                  type="text"
                  value={formData.navigation?.announcementText || ''}
                  onChange={(e) => handleFieldChange('navigation', 'announcementText', e.target.value)}
                  placeholder="e.g. Complimentary Insured Overnight FedEx Delivery • 2-Year Global Mechanical Warranty"
                  className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] text-sm outline-none"
                />
              </div>
            </div>
          </div>

          {/* Search Inputs & Suggested Search Pills */}
          <div className="p-5 rounded-lg border border-[#EAEAEA] bg-[#FDFDFD] space-y-4">
            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Search Input Placeholder Text
              </label>
              <input
                type="text"
                value={formData.navigation?.searchPlaceholder || ''}
                onChange={(e) => handleFieldChange('navigation', 'searchPlaceholder', e.target.value)}
                placeholder="Search reference numbers, Rolex, Patek Philippe, Daytona..."
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Suggested Search Filter Pills (Instant Discovery Chips)
              </label>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {(formData.navigation?.searchPills || []).map((pill) => (
                  <span
                    key={pill}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] text-xs font-blanka tracking-wide"
                  >
                    <span>{pill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSearchPill(pill)}
                      className="hover:text-red-700 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">close</span>
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 max-w-md">
                <input
                  type="text"
                  value={newPillText}
                  onChange={(e) => setNewPillText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSearchPill())}
                  placeholder="Add suggestion (e.g. Royal Oak, Tourbillon)"
                  className="flex-1 px-3 py-2 rounded border border-[#D4D4D4] text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddSearchPill}
                  className="px-3.5 py-2 bg-[#8B5A2B] text-white rounded text-xs font-blanka font-bold uppercase tracking-wider hover:bg-[#6F441F] transition-all cursor-pointer"
                >
                  Add Chip
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 5: HOMEPAGE HERO & EDITORIAL STORIES                       */}
      {/* ============================================================== */}
      {activeTab === 'editorial' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs p-6 sm:p-8 space-y-8">
          <div className="border-b border-[#EAEAEA] pb-4">
            <h2 className="font-caslon text-xl font-bold text-[#111111]">Homepage Hero Slides & Editorial Stories</h2>
            <p className="text-xs text-[#666666] font-blanka tracking-wide mt-0.5">
              Manage the rotating homepage hero showcase, brand spotlight banners (Cartier, Patek Philippe), and the heritage interstitial.
            </p>
          </div>

          {/* Hero Slides Manager */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-caslon text-lg font-bold text-[#111111]">Full-Width Hero Showcase Slides</h3>
                <span className="text-xs text-[#666666]">Controls the high-impact rotating banners at the top of the homepage.</span>
              </div>
              <button
                type="button"
                onClick={handleAddHeroSlide}
                className="px-3.5 py-1.5 bg-[#8B5A2B] text-white rounded text-xs font-blanka font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-[#6F441F] transition-all cursor-pointer shadow-xs"
              >
                <span className="material-symbols-outlined text-[16px]">add_photo_alternate</span>
                <span>Add Hero Slide</span>
              </button>
            </div>

            <div className="space-y-4">
              {(formData.hero?.slides || []).map((slide, idx) => (
                <div key={slide.id || idx} className="p-5 rounded-lg border border-[#EAEAEA] bg-[#FDFDFD] grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-3 flex flex-col items-center justify-center p-2 bg-white rounded border border-[#EAEAEA] min-h-[120px]">
                    {slide.imageUrl ? (
                      <img src={slide.imageUrl} alt={slide.title} className="w-full h-24 object-cover rounded" />
                    ) : (
                      <span className="text-xs text-gray-400">No Image</span>
                    )}
                    <label className="mt-2 text-[10px] font-blanka font-bold text-[#111827] uppercase cursor-pointer hover:underline flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px]">upload</span>
                      <span>Change Image</span>
                      <input
                        type="file"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          try {
                            const url = await uploadImageToCloudinary(file);
                            handleUpdateHeroSlide(idx, 'imageUrl', url);
                            toast.success('Hero slide image updated!');
                          } catch (err) {
                            toast.error('Upload failed: ' + err.message);
                          }
                        }}
                        className="hidden"
                        accept="image/*"
                      />
                    </label>
                  </div>

                  <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-blanka font-bold uppercase text-[#777777] mb-1">Headline Title</label>
                      <input
                        type="text"
                        value={slide.title || ''}
                        onChange={(e) => handleUpdateHeroSlide(idx, 'title', e.target.value)}
                        placeholder="e.g. Rolex Certified Pre-Owned"
                        className="w-full px-3 py-1.5 rounded border border-[#D4D4D4] text-xs font-semibold"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-blanka font-bold uppercase text-[#777777] mb-1">Subtitle Description</label>
                      <input
                        type="text"
                        value={slide.subtitle || ''}
                        onChange={(e) => handleUpdateHeroSlide(idx, 'subtitle', e.target.value)}
                        placeholder="Discover certified authentic timepieces..."
                        className="w-full px-3 py-1.5 rounded border border-[#D4D4D4] text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-blanka font-bold uppercase text-[#777777] mb-1">Badge Tag</label>
                      <input
                        type="text"
                        value={slide.badge || ''}
                        onChange={(e) => handleUpdateHeroSlide(idx, 'badge', e.target.value)}
                        placeholder="e.g. [CERTIFIED AUTHENTIC]"
                        className="w-full px-3 py-1.5 rounded border border-[#D4D4D4] text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-blanka font-bold uppercase text-[#777777] mb-1">CTA Button Text & Link</label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={slide.ctaText || ''}
                          onChange={(e) => handleUpdateHeroSlide(idx, 'ctaText', e.target.value)}
                          placeholder="Explore Rolex CPO"
                          className="w-1/2 px-2.5 py-1.5 rounded border border-[#D4D4D4] text-xs"
                        />
                        <input
                          type="text"
                          value={slide.ctaLink || ''}
                          onChange={(e) => handleUpdateHeroSlide(idx, 'ctaLink', e.target.value)}
                          placeholder="/collections"
                          className="w-1/2 px-2.5 py-1.5 rounded border border-[#D4D4D4] text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-1 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => handleDeleteHeroSlide(idx)}
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                      title="Remove Slide"
                    >
                      <span className="material-symbols-outlined text-[20px]">delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* All Homepage Sections & Editorial Stories */}
          <div className="pt-6 border-t border-[#EAEAEA] space-y-6">
            <h3 className="font-caslon text-lg font-bold text-[#111111]">Homepage Sections &amp; Editorial Stories</h3>

            {/* Section: Curated Selections */}
            <div className="p-5 rounded-lg border border-[#EAEAEA] bg-[#FDFDFD] space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-caslon font-bold text-base text-[#111111]">Explore Curated Selections Grid</span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.editorial?.curatedSelectionsSection?.enabled ?? true}
                    onChange={(e) => handleDeepFieldChange('editorial', 'curatedSelectionsSection', 'enabled', e.target.checked)}
                    className="w-4 h-4 rounded text-[#111827]"
                  />
                  <span className="text-xs font-blanka font-bold uppercase">Section Active</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Section Title</label>
                  <input
                    type="text"
                    value={formData.editorial?.curatedSelectionsSection?.title || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'curatedSelectionsSection', 'title', e.target.value)}
                    placeholder="Explore Curated Selections"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Section Subtitle</label>
                  <input
                    type="text"
                    value={formData.editorial?.curatedSelectionsSection?.subtitle || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'curatedSelectionsSection', 'subtitle', e.target.value)}
                    placeholder="Timepieces, Fine Jewelry & Collectible Luxury"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Card CTA Label</label>
                  <input
                    type="text"
                    value={formData.editorial?.curatedSelectionsSection?.cardCtaText || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'curatedSelectionsSection', 'cardCtaText', e.target.value)}
                    placeholder="EXPLORE COLLECTION"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Bottom Link Text &amp; Route</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formData.editorial?.curatedSelectionsSection?.bottomCtaText || ''}
                      onChange={(e) => handleDeepFieldChange('editorial', 'curatedSelectionsSection', 'bottomCtaText', e.target.value)}
                      placeholder="DISCOVER ALL COLLECTIONS"
                      className="w-2/3 px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                    />
                    <input
                      type="text"
                      value={formData.editorial?.curatedSelectionsSection?.bottomCtaLink || ''}
                      onChange={(e) => handleDeepFieldChange('editorial', 'curatedSelectionsSection', 'bottomCtaLink', e.target.value)}
                      placeholder="/collections"
                      className="w-1/3 px-3 py-2 rounded border border-[#D4D4D4] text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section: Available Now Showcase */}
            <div className="p-5 rounded-lg border border-[#EAEAEA] bg-[#FDFDFD] space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-caslon font-bold text-base text-[#111111]">50/50 Showcase: Available Now</span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.editorial?.availableNowSection?.enabled ?? true}
                    onChange={(e) => handleDeepFieldChange('editorial', 'availableNowSection', 'enabled', e.target.checked)}
                    className="w-4 h-4 rounded text-[#111827]"
                  />
                  <span className="text-xs font-blanka font-bold uppercase">Section Active</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Left Banner Heading</label>
                  <input
                    type="text"
                    value={formData.editorial?.availableNowSection?.title || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'availableNowSection', 'title', e.target.value)}
                    placeholder="Available Now"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Left Badge Label</label>
                  <input
                    type="text"
                    value={formData.editorial?.availableNowSection?.leftBadge || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'availableNowSection', 'leftBadge', e.target.value)}
                    placeholder="PERMANENT LUXURY COLLECTION"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Right Column Eyebrow</label>
                  <input
                    type="text"
                    value={formData.editorial?.availableNowSection?.rightEyebrow || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'availableNowSection', 'rightEyebrow', e.target.value)}
                    placeholder="COLLECTION SERIES • IMMEDIATE ACQUISITION"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Right Column Heading</label>
                  <input
                    type="text"
                    value={formData.editorial?.availableNowSection?.rightTitle || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'availableNowSection', 'rightTitle', e.target.value)}
                    placeholder="Available for Immediate Acquisition"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Right Column Description</label>
                  <textarea
                    rows={2}
                    value={formData.editorial?.availableNowSection?.rightDescription || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'availableNowSection', 'rightDescription', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Left Banner CTA Text</label>
                  <input
                    type="text"
                    value={formData.editorial?.availableNowSection?.leftCtaText || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'availableNowSection', 'leftCtaText', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Right Carousel CTA Text</label>
                  <input
                    type="text"
                    value={formData.editorial?.availableNowSection?.rightCtaText || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'availableNowSection', 'rightCtaText', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Left Column Background Image URL</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={formData.editorial?.availableNowSection?.imageUrl || ''}
                      onChange={(e) => handleDeepFieldChange('editorial', 'availableNowSection', 'imageUrl', e.target.value)}
                      className="flex-1 px-3 py-2 rounded border border-[#D4D4D4] text-xs font-mono"
                    />
                    <label className="px-3 py-2 bg-[#DFDDD1] hover:bg-[#D5D1C3] text-[#111111] rounded text-[11px] font-blanka font-bold uppercase cursor-pointer">
                      Upload
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'editorial', 'imageUrl', 'availableNowSection')} />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Patek Philippe Brand Spotlight */}
            <div className="p-5 rounded-lg border border-[#EAEAEA] bg-[#FDFDFD] space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-caslon font-bold text-base text-[#111111]">Patek Philippe Brand Spotlight</span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.editorial?.patekSection?.enabled ?? true}
                    onChange={(e) => handleDeepFieldChange('editorial', 'patekSection', 'enabled', e.target.checked)}
                    className="w-4 h-4 rounded text-[#111827]"
                  />
                  <span className="text-xs font-blanka font-bold uppercase">Section Active</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Eyebrow Label</label>
                  <input
                    type="text"
                    value={formData.editorial?.patekSection?.eyebrow || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'patekSection', 'eyebrow', e.target.value)}
                    placeholder="AUTHORIZED RETAILER"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Headline</label>
                  <input
                    type="text"
                    value={formData.editorial?.patekSection?.title || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'patekSection', 'title', e.target.value)}
                    placeholder="Patek Philippe"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Italic Quote / Tagline</label>
                  <input
                    type="text"
                    value={formData.editorial?.patekSection?.quote || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'patekSection', 'quote', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={formData.editorial?.patekSection?.description || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'patekSection', 'description', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">CTA Text</label>
                  <input
                    type="text"
                    value={formData.editorial?.patekSection?.ctaText || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'patekSection', 'ctaText', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Target Link</label>
                  <input
                    type="text"
                    value={formData.editorial?.patekSection?.link || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'patekSection', 'link', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Spotlight Image URL</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={formData.editorial?.patekSection?.image || ''}
                      onChange={(e) => handleDeepFieldChange('editorial', 'patekSection', 'image', e.target.value)}
                      className="flex-1 px-3 py-2 rounded border border-[#D4D4D4] text-xs font-mono"
                    />
                    <label className="px-3 py-2 bg-[#DFDDD1] hover:bg-[#D5D1C3] text-[#111111] rounded text-[11px] font-blanka font-bold uppercase cursor-pointer">
                      Upload
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'editorial', 'image', 'patekSection')} />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Discover Something Extraordinary Section */}
            <div className="p-5 rounded-lg border border-[#EAEAEA] bg-[#FDFDFD] space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-caslon font-bold text-base text-[#111111]">Discover Something Extraordinary Section</span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.editorial?.extraordinarySection?.enabled ?? true}
                    onChange={(e) => handleDeepFieldChange('editorial', 'extraordinarySection', 'enabled', e.target.checked)}
                    className="w-4 h-4 rounded text-[#111827]"
                  />
                  <span className="text-xs font-blanka font-bold uppercase">Section Active</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Eyebrow</label>
                  <input
                    type="text"
                    value={formData.editorial?.extraordinarySection?.eyebrow || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'extraordinarySection', 'eyebrow', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Title</label>
                  <input
                    type="text"
                    value={formData.editorial?.extraordinarySection?.title || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'extraordinarySection', 'title', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">"All" Filter Tab Label</label>
                  <input
                    type="text"
                    value={formData.editorial?.extraordinarySection?.allTabLabel || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'extraordinarySection', 'allTabLabel', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Bottom CTA Text &amp; Route</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formData.editorial?.extraordinarySection?.ctaText || ''}
                      onChange={(e) => handleDeepFieldChange('editorial', 'extraordinarySection', 'ctaText', e.target.value)}
                      className="w-2/3 px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                    />
                    <input
                      type="text"
                      value={formData.editorial?.extraordinarySection?.ctaLink || ''}
                      onChange={(e) => handleDeepFieldChange('editorial', 'extraordinarySection', 'ctaLink', e.target.value)}
                      className="w-1/3 px-3 py-2 rounded border border-[#D4D4D4] text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Cartier Section */}
            <div className="p-5 rounded-lg border border-[#EAEAEA] bg-[#FDFDFD] space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-caslon font-bold text-base text-[#111111]">Cartier Online Showcase (Parallax Panel 0)</span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.editorial?.cartierSection?.enabled ?? true}
                    onChange={(e) => handleDeepFieldChange('editorial', 'cartierSection', 'enabled', e.target.checked)}
                    className="w-4 h-4 rounded text-[#111827] focus:ring-[#111827]"
                  />
                  <span className="text-xs font-blanka font-bold uppercase">Section Active</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Headline</label>
                  <input
                    type="text"
                    value={formData.editorial?.cartierSection?.title || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'cartierSection', 'title', e.target.value)}
                    placeholder="Now Available Online: Cartier"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">CTA Button Text</label>
                  <input
                    type="text"
                    value={formData.editorial?.cartierSection?.ctaText || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'cartierSection', 'ctaText', e.target.value)}
                    placeholder="SHOP THE CARTIER COLLECTION"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={formData.editorial?.cartierSection?.description || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'cartierSection', 'description', e.target.value)}
                    placeholder="From the Roadster to the Santos, Cartier watches are now available..."
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Featured Image URL</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={formData.editorial?.cartierSection?.image || ''}
                      onChange={(e) => handleDeepFieldChange('editorial', 'cartierSection', 'image', e.target.value)}
                      className="flex-1 px-3 py-2 rounded border border-[#D4D4D4] text-xs font-mono"
                    />
                    <label className="px-3 py-2 bg-[#DFDDD1] hover:bg-[#D5D1C3] text-[#111111] rounded text-[11px] font-blanka font-bold uppercase cursor-pointer">
                      Upload
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'editorial', 'image', 'cartierSection')} />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Target Route</label>
                  <input
                    type="text"
                    value={formData.editorial?.cartierSection?.link || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'cartierSection', 'link', e.target.value)}
                    placeholder="/collections?search=Cartier"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Seasonal Showcases (Panels 1-3) */}
            <div className="p-5 rounded-lg border border-[#EAEAEA] bg-[#FDFDFD] space-y-4">
              <div>
                <span className="font-caslon font-bold text-base text-[#111111] block">Parallax Showcase Panels (Panels 1–3)</span>
                <span className="text-xs text-[#666666]">Customize titles, editorial copy, banner photography, and CTAs for Wrapped in Gold, Roberto Coin, and Chanel showcases.</span>
              </div>
              {(Array.isArray(formData.editorial?.seasonalShowcases) && formData.editorial.seasonalShowcases.length > 0
                ? formData.editorial.seasonalShowcases
                : DEFAULT_SEASONAL_SHOWCASES
              ).map((panel, pIdx, pArr) => (
                <div key={panel.id || pIdx} className="p-4 bg-white rounded border border-[#EAEAEA] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-blanka text-xs font-bold uppercase text-[#8B5A2B]">
                      Panel {pIdx + 1}: {panel.title || panel.id}
                    </span>
                    <label className="flex items-center gap-2 cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        checked={panel.enabled !== false}
                        onChange={(e) => {
                          const next = [...pArr];
                          next[pIdx] = { ...next[pIdx], enabled: e.target.checked };
                          handleFieldChange('editorial', 'seasonalShowcases', next);
                        }}
                        className="w-3.5 h-3.5 accent-[#111111]"
                      />
                      <span>Active</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-1">Eyebrow Tag</label>
                      <input
                        type="text"
                        value={panel.tag || ''}
                        onChange={(e) => {
                          const next = [...pArr];
                          next[pIdx] = { ...next[pIdx], tag: e.target.value };
                          handleFieldChange('editorial', 'seasonalShowcases', next);
                        }}
                        className="w-full px-2.5 py-1.5 rounded border border-[#D4D4D4] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-1">Title</label>
                      <input
                        type="text"
                        value={panel.title || ''}
                        onChange={(e) => {
                          const next = [...pArr];
                          next[pIdx] = { ...next[pIdx], title: e.target.value };
                          handleFieldChange('editorial', 'seasonalShowcases', next);
                        }}
                        className="w-full px-2.5 py-1.5 rounded border border-[#D4D4D4] text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-1">Description</label>
                      <textarea
                        rows={2}
                        value={panel.description || ''}
                        onChange={(e) => {
                          const next = [...pArr];
                          next[pIdx] = { ...next[pIdx], description: e.target.value };
                          handleFieldChange('editorial', 'seasonalShowcases', next);
                        }}
                        className="w-full px-2.5 py-1.5 rounded border border-[#D4D4D4] text-xs resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-1">CTA Text</label>
                      <input
                        type="text"
                        value={panel.ctaText || ''}
                        onChange={(e) => {
                          const next = [...pArr];
                          next[pIdx] = { ...next[pIdx], ctaText: e.target.value };
                          handleFieldChange('editorial', 'seasonalShowcases', next);
                        }}
                        className="w-full px-2.5 py-1.5 rounded border border-[#D4D4D4] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-1">Target Link</label>
                      <input
                        type="text"
                        value={panel.link || ''}
                        onChange={(e) => {
                          const next = [...pArr];
                          next[pIdx] = { ...next[pIdx], link: e.target.value };
                          handleFieldChange('editorial', 'seasonalShowcases', next);
                        }}
                        className="w-full px-2.5 py-1.5 rounded border border-[#D4D4D4] text-xs font-mono"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-1">Editorial Image URL</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={panel.image || ''}
                          onChange={(e) => {
                            const next = [...pArr];
                            next[pIdx] = { ...next[pIdx], image: e.target.value };
                            handleFieldChange('editorial', 'seasonalShowcases', next);
                          }}
                          className="flex-1 px-2.5 py-1.5 rounded border border-[#D4D4D4] text-xs font-mono"
                        />
                        <label className="px-2.5 py-1.5 bg-[#DFDDD1] hover:bg-[#D5D1C3] text-[#111111] rounded text-[10px] font-blanka font-bold uppercase cursor-pointer">
                          Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const url = await uploadImageToCloudinary(file);
                                const next = [...pArr];
                                next[pIdx] = { ...next[pIdx], image: url };
                                handleFieldChange('editorial', 'seasonalShowcases', next);
                                toast.success('Showcase panel image uploaded!');
                              } catch (err) {
                                toast.error('Upload failed: ' + err.message);
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Heritage Section */}
            <div className="p-5 rounded-lg border border-[#EAEAEA] bg-[#FDFDFD] space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-caslon font-bold text-base text-[#111111]">Heritage Interstitial Banner</span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.editorial?.heritageSection?.enabled ?? true}
                    onChange={(e) => handleDeepFieldChange('editorial', 'heritageSection', 'enabled', e.target.checked)}
                    className="w-4 h-4 rounded text-[#111827] focus:ring-[#111827]"
                  />
                  <span className="text-xs font-blanka font-bold uppercase">Section Active</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Headline</label>
                  <input
                    type="text"
                    value={formData.editorial?.heritageSection?.title || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'heritageSection', 'title', e.target.value)}
                    placeholder="Wrapped in Heritage"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Subtitle / Eyebrow</label>
                  <input
                    type="text"
                    value={formData.editorial?.heritageSection?.subtitle || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'heritageSection', 'subtitle', e.target.value)}
                    placeholder="Celebrating Our Heritage"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={formData.editorial?.heritageSection?.description || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'heritageSection', 'description', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">CTA Text</label>
                  <input
                    type="text"
                    value={formData.editorial?.heritageSection?.ctaText || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'heritageSection', 'ctaText', e.target.value)}
                    placeholder="DISCOVER CURATED TIMEPIECES"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">CTA Link</label>
                  <input
                    type="text"
                    value={formData.editorial?.heritageSection?.ctaLink || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'heritageSection', 'ctaLink', e.target.value)}
                    placeholder="/collections"
                    className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Brands Houses & Salons Experience Headings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-lg border border-[#EAEAEA] bg-[#FDFDFD] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-caslon font-bold text-base text-[#111111]">Authorized Brands Grid Section</span>
                  <label className="flex items-center gap-2 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={formData.editorial?.brandsSection?.enabled ?? true}
                      onChange={(e) => handleDeepFieldChange('editorial', 'brandsSection', 'enabled', e.target.checked)}
                      className="w-4 h-4 rounded accent-[#111111]"
                    />
                    <span>Active</span>
                  </label>
                </div>
                <input
                  type="text"
                  value={formData.editorial?.brandsSection?.eyebrow || ''}
                  onChange={(e) => handleDeepFieldChange('editorial', 'brandsSection', 'eyebrow', e.target.value)}
                  placeholder="AUTHORIZED HOUSE PARTNERS"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                />
                <input
                  type="text"
                  value={formData.editorial?.brandsSection?.subtitle || ''}
                  onChange={(e) => handleDeepFieldChange('editorial', 'brandsSection', 'subtitle', e.target.value)}
                  placeholder="Subtitle headline"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                />
                <textarea
                  rows={2}
                  value={formData.editorial?.brandsSection?.description || ''}
                  onChange={(e) => handleDeepFieldChange('editorial', 'brandsSection', 'description', e.target.value)}
                  placeholder="Supporting paragraph"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs resize-none"
                />
                <input
                  type="text"
                  value={formData.editorial?.brandsSection?.ctaText || ''}
                  onChange={(e) => handleDeepFieldChange('editorial', 'brandsSection', 'ctaText', e.target.value)}
                  placeholder="EXPLORE ALL AUTHORIZED BRANDS →"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                />
              </div>

              <div className="p-5 rounded-lg border border-[#EAEAEA] bg-[#FDFDFD] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-caslon font-bold text-base text-[#111111]">Salons / Find a Store Section</span>
                  <label className="flex items-center gap-2 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={formData.editorial?.experienceSection?.enabled ?? true}
                      onChange={(e) => handleDeepFieldChange('editorial', 'experienceSection', 'enabled', e.target.checked)}
                      className="w-4 h-4 rounded accent-[#111111]"
                    />
                    <span>Active</span>
                  </label>
                </div>
                <input
                  type="text"
                  value={formData.editorial?.experienceSection?.title || ''}
                  onChange={(e) => handleDeepFieldChange('editorial', 'experienceSection', 'title', e.target.value)}
                  placeholder="EXPERIENCE OUR ATELIER IN PERSON"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                />
                <input
                  type="text"
                  value={formData.editorial?.salonsSection?.title || ''}
                  onChange={(e) => handleDeepFieldChange('editorial', 'salonsSection', 'title', e.target.value)}
                  placeholder="Find a Store Near You"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                />
                <textarea
                  rows={2}
                  value={formData.editorial?.salonsSection?.description || ''}
                  onChange={(e) => handleDeepFieldChange('editorial', 'salonsSection', 'description', e.target.value)}
                  placeholder="Salon finder description"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs resize-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={formData.editorial?.salonsSection?.primaryCtaText || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'salonsSection', 'primaryCtaText', e.target.value)}
                    placeholder="Primary CTA Label"
                    className="w-full px-2.5 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                  <input
                    type="text"
                    value={formData.editorial?.salonsSection?.secondaryCtaText || ''}
                    onChange={(e) => handleDeepFieldChange('editorial', 'salonsSection', 'secondaryCtaText', e.target.value)}
                    placeholder="Secondary CTA Label"
                    className="w-full px-2.5 py-2 rounded border border-[#D4D4D4] text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 6: HOROLOGY GUARANTEES & CERTIFICATIONS                   */}
      {/* ============================================================== */}
      {activeTab === 'guarantees' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#EAEAEA] pb-4">
            <h2 className="font-caslon text-xl font-bold text-[#111111]">Horology Guarantees & Certification Protocol</h2>
            <p className="text-xs text-[#666666] font-blanka tracking-wide mt-0.5">
              Standard warranties, certified ribbon badges, master watchmaker inspection standards, and complimentary care gifts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Default Ribbon Badge Label
              </label>
              <input
                type="text"
                value={formData.guarantees?.defaultBadge || ''}
                onChange={(e) => handleFieldChange('guarantees', 'defaultBadge', e.target.value)}
                placeholder="[CERTIFIED PRE-OWNED]"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none font-bold"
              />
              <span className="text-[11px] text-[#777777] mt-1 block">Displayed on product cards and product details when no custom badge is set.</span>
            </div>

            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Global Mechanical Warranty Title
              </label>
              <input
                type="text"
                value={formData.guarantees?.defaultWarranty || ''}
                onChange={(e) => handleFieldChange('guarantees', 'defaultWarranty', e.target.value)}
                placeholder="[Your Store 2-Year Global Mechanical Warranty]"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Box &amp; Papers Provenance Boilerplate
              </label>
              <textarea
                rows={2}
                value={formData.guarantees?.boxAndPapers || ''}
                onChange={(e) => handleFieldChange('guarantees', 'boxAndPapers', e.target.value)}
                placeholder="[Accompanied by presentation box, dated certificate of authenticity, user manual...]"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none resize-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Master Watchmaker 30-Point Inspection Protocol Description
              </label>
              <textarea
                rows={3}
                value={formData.guarantees?.certificationProtocol || ''}
                onChange={(e) => handleFieldChange('guarantees', 'certificationProtocol', e.target.value)}
                placeholder="[Every timepiece acquired by Your Store is subjected to a comprehensive diagnostic...]"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none resize-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={formData.guarantees?.complimentaryGiftEnabled !== false}
                  onChange={(e) => handleFieldChange('guarantees', 'complimentaryGiftEnabled', e.target.checked)}
                  className="w-4 h-4 accent-[#111111] rounded cursor-pointer"
                />
                <span className="text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider">
                  Enable Complimentary Gift on Checkout
                </span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Complimentary Horology Care Gift Name
              </label>
              <input
                type="text"
                value={formData.guarantees?.complimentaryGiftName || ''}
                onChange={(e) => handleFieldChange('guarantees', 'complimentaryGiftName', e.target.value)}
                placeholder="[Horology Care Kit & Travel Pouch]"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Complimentary Gift Order Threshold ($ USD)
              </label>
              <input
                type="number"
                value={formData.guarantees?.complimentaryGiftThreshold ?? 1000}
                onChange={(e) => handleFieldChange('guarantees', 'complimentaryGiftThreshold', e.target.value === '' ? '' : parseFloat(e.target.value))}
                placeholder="1000"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none"
              />
            </div>

            {/* Cart / Vault Bag Trust Strip Editor */}
            <div className="md:col-span-2 pt-4 border-t border-[#EAEAEA] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-caslon font-bold text-base text-[#111111] block">
                    Vault Bag / Cart Trust Highlights
                  </span>
                  <span className="text-xs text-[#666666]">
                    Customize the trust &amp; policy statements shown under "Proceed to Checkout" on the Cart page.
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleFieldChange('guarantees', 'cartTrustItems', JSON.parse(JSON.stringify(DEFAULT_CART_TRUST_ITEMS)));
                      toast.success('Reset Cart trust highlights to defaults');
                    }}
                    className="px-3 py-1.5 bg-white hover:bg-[#F4F2EE] text-[#111111] border border-[#D4D4D4] rounded text-[11px] font-blanka font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    Reset Defaults
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const current = Array.isArray(formData.guarantees?.cartTrustItems)
                        ? formData.guarantees.cartTrustItems
                        : JSON.parse(JSON.stringify(DEFAULT_CART_TRUST_ITEMS));
                      handleFieldChange('guarantees', 'cartTrustItems', [
                        ...current,
                        { id: `trust-${Date.now()}`, icon: 'verified', text: 'New Store Guarantee', isActive: true }
                      ]);
                    }}
                    className="px-3 py-1.5 bg-[#111111] hover:bg-black text-white rounded text-[11px] font-blanka font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">add</span>
                    <span>Add Item</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {(Array.isArray(formData.guarantees?.cartTrustItems) ? formData.guarantees.cartTrustItems : DEFAULT_CART_TRUST_ITEMS).map((item, idx, arr) => (
                  <div key={item.id || idx} className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center bg-[#FAF9F8] p-3 rounded-lg border border-[#EAEAEA]">
                    <div className="md:col-span-3">
                      <select
                        value={item.icon || 'verified'}
                        onChange={(e) => {
                          const updated = [...arr];
                          updated[idx] = { ...updated[idx], icon: e.target.value };
                          handleFieldChange('guarantees', 'cartTrustItems', updated);
                        }}
                        className="w-full px-2.5 py-2 text-xs rounded border border-[#D4D4D4] bg-white outline-none"
                      >
                        <option value="verified">✓ Verified / Warranty</option>
                        <option value="security">🛡️ Security / Insured</option>
                        <option value="replay">↺ Return Policy</option>
                        <option value="local_shipping">🚚 Express Delivery</option>
                        <option value="shield">🛡️ Protection Shield</option>
                        <option value="workspace_premium">🏅 Certified Quality</option>
                        <option value="lock">🔒 Escrow / Vault Lock</option>
                        <option value="support_agent">🎧 Concierge Support</option>
                      </select>
                    </div>
                    <div className="md:col-span-6">
                      <input
                        type="text"
                        value={item.text || ''}
                        onChange={(e) => {
                          const updated = [...arr];
                          updated[idx] = { ...updated[idx], text: e.target.value };
                          handleFieldChange('guarantees', 'cartTrustItems', updated);
                        }}
                        placeholder="e.g. 2-Year Global Mechanical Warranty"
                        className="w-full px-3 py-2 text-xs rounded border border-[#D4D4D4] bg-white outline-none"
                      />
                    </div>
                    <div className="md:col-span-3 flex items-center justify-between gap-2">
                      <label className="flex items-center gap-1.5 text-xs text-[#333333] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.isActive !== false}
                          onChange={(e) => {
                            const updated = [...arr];
                            updated[idx] = { ...updated[idx], isActive: e.target.checked };
                            handleFieldChange('guarantees', 'cartTrustItems', updated);
                          }}
                          className="w-3.5 h-3.5 accent-[#111111]"
                        />
                        <span>Visible</span>
                      </label>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            const updated = [...arr];
                            const tmp = updated[idx];
                            updated[idx] = updated[idx - 1];
                            updated[idx - 1] = tmp;
                            handleFieldChange('guarantees', 'cartTrustItems', updated);
                          }}
                          className="p-1 text-gray-500 hover:text-black disabled:opacity-30 cursor-pointer"
                          title="Move Up"
                        >
                          <span className="material-symbols-outlined text-[16px]">arrow_upward</span>
                        </button>
                        <button
                          type="button"
                          disabled={idx === arr.length - 1}
                          onClick={() => {
                            const updated = [...arr];
                            const tmp = updated[idx];
                            updated[idx] = updated[idx + 1];
                            updated[idx + 1] = tmp;
                            handleFieldChange('guarantees', 'cartTrustItems', updated);
                          }}
                          className="p-1 text-gray-500 hover:text-black disabled:opacity-30 cursor-pointer"
                          title="Move Down"
                        >
                          <span className="material-symbols-outlined text-[16px]">arrow_downward</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = arr.filter((_, i) => i !== idx);
                            handleFieldChange('guarantees', 'cartTrustItems', updated);
                          }}
                          className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                          title="Remove Item"
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 7: FOOTER, SOCIAL LINKS & LEGAL NOTICES                    */}
      {/* ============================================================== */}
      {activeTab === 'footer' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#EAEAEA] pb-4">
            <h2 className="font-caslon text-xl font-bold text-[#111111]">Global Footer, Social Media & Legal Disclaimers</h2>
            <p className="text-xs text-[#666666] font-blanka tracking-wide mt-0.5">
              Customize the collector circle newsletter invitation, social media profiles, copyright declaration, and trademark disclaimers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Newsletter Circle Club Title
              </label>
              <input
                type="text"
                value={formData.footer?.newsletterTitle || ''}
                onChange={(e) => handleFieldChange('footer', 'newsletterTitle', e.target.value)}
                placeholder="[THE COLLECTOR CIRCLE]"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Newsletter Subtitle Description
              </label>
              <input
                type="text"
                value={formData.footer?.newsletterSubtitle || ''}
                onChange={(e) => handleFieldChange('footer', 'newsletterSubtitle', e.target.value)}
                placeholder="[Subscribe to receive curated allocations, private vault access...]"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Official Copyright Declaration
              </label>
              <input
                type="text"
                value={formData.footer?.copyright || ''}
                onChange={(e) => handleFieldChange('footer', 'copyright', e.target.value)}
                placeholder="© 2026 [YOUR STORE]. ALL RIGHTS RESERVED."
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none font-bold"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Independent Retailer &amp; Trademark Legal Disclaimer
              </label>
              <textarea
                rows={3}
                value={formData.footer?.legalDisclaimer || ''}
                onChange={(e) => handleFieldChange('footer', 'legalDisclaimer', e.target.value)}
                placeholder="[Your Store is an independent luxury watch retailer and is not affiliated with any brand mentioned...]"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none resize-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#EAEAEA]">
            <h3 className="font-caslon text-lg font-bold text-[#111111] mb-4">Official Social Media Profiles</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Instagram URL</label>
                <input
                  type="text"
                  value={formData.footer?.socialLinks?.instagram || ''}
                  onChange={(e) => handleDeepFieldChange('footer', 'socialLinks', 'instagram', e.target.value)}
                  placeholder="https://www.instagram.com/yourstore"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">YouTube URL</label>
                <input
                  type="text"
                  value={formData.footer?.socialLinks?.youtube || ''}
                  onChange={(e) => handleDeepFieldChange('footer', 'socialLinks', 'youtube', e.target.value)}
                  placeholder="https://www.youtube.com/@yourstore"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">LinkedIn URL</label>
                <input
                  type="text"
                  value={formData.footer?.socialLinks?.linkedin || ''}
                  onChange={(e) => handleDeepFieldChange('footer', 'socialLinks', 'linkedin', e.target.value)}
                  placeholder="https://www.linkedin.com/company/yourstore"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Facebook URL</label>
                <input
                  type="text"
                  value={formData.footer?.socialLinks?.facebook || ''}
                  onChange={(e) => handleDeepFieldChange('footer', 'socialLinks', 'facebook', e.target.value)}
                  placeholder="https://www.facebook.com/yourstore"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Pinterest URL</label>
                <input
                  type="text"
                  value={formData.footer?.socialLinks?.pinterest || ''}
                  onChange={(e) => handleDeepFieldChange('footer', 'socialLinks', 'pinterest', e.target.value)}
                  placeholder="https://www.pinterest.com/yourstore"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">X / Twitter URL</label>
                <input
                  type="text"
                  value={formData.footer?.socialLinks?.twitter || ''}
                  onChange={(e) => handleDeepFieldChange('footer', 'socialLinks', 'twitter', e.target.value)}
                  placeholder="https://x.com/yourstore"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs outline-none"
                />
              </div>
            </div>
          </div>

          {/* Proclamation & Floating Help Desk */}
          <div className="pt-4 border-t border-[#EAEAEA] grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Top Footer Proclamation Statement</label>
              <input
                type="text"
                value={formData.footer?.mergerBanner || ''}
                onChange={(e) => handleFieldChange('footer', 'mergerBanner', e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-blanka font-bold text-[#555555] uppercase mb-1">Newsletter CTA Button Label</label>
              <input
                type="text"
                value={formData.footer?.newsletterButtonText || ''}
                onChange={(e) => handleFieldChange('footer', 'newsletterButtonText', e.target.value)}
                placeholder="SUBSCRIBE"
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs outline-none"
              />
            </div>
            <div className="flex items-center justify-between p-3 bg-[#FAF9F8] rounded border border-[#EAEAEA]">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={formData.footer?.showHelpDeskButton ?? true}
                  onChange={(e) => handleFieldChange('footer', 'showHelpDeskButton', e.target.checked)}
                  className="w-4 h-4 accent-[#111111]"
                />
                <span>Show Floating Help Desk Button</span>
              </label>
              <input
                type="text"
                value={formData.footer?.helpDeskLabel || 'HELP DESK'}
                onChange={(e) => handleFieldChange('footer', 'helpDeskLabel', e.target.value)}
                className="w-28 px-2 py-1 text-xs rounded border border-[#D4D4D4] bg-white"
              />
            </div>
          </div>

          {/* Dynamic Footer Link Columns */}
          <div className="pt-4 border-t border-[#EAEAEA] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-caslon text-lg font-bold text-[#111111]">Footer Navigation Columns</h3>
                <span className="text-xs text-[#666666]">Customize column headings and every destination link.</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const cols = Array.isArray(formData.footer?.columns) ? formData.footer.columns : JSON.parse(JSON.stringify(DEFAULT_FOOTER_COLUMNS));
                  handleFieldChange('footer', 'columns', [...cols, { id: `col-${Date.now()}`, title: 'NEW COLUMN', links: [{ id: `fl-${Date.now()}`, label: 'New Link', path: '/collections' }] }]);
                }}
                className="px-3 py-1.5 bg-[#111111] text-white rounded text-[11px] font-blanka font-bold uppercase cursor-pointer"
              >
                + Add Column
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(Array.isArray(formData.footer?.columns) ? formData.footer.columns : DEFAULT_FOOTER_COLUMNS).map((col, cIdx, cArr) => (
                <div key={col.id || cIdx} className="p-4 rounded-lg border border-[#EAEAEA] bg-[#FAF9F8] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={col.title || ''}
                      onChange={(e) => {
                        const updated = [...cArr];
                        updated[cIdx] = { ...updated[cIdx], title: e.target.value };
                        handleFieldChange('footer', 'columns', updated);
                      }}
                      className="flex-1 px-2.5 py-1.5 text-xs font-bold uppercase rounded border border-[#D4D4D4] bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleFieldChange('footer', 'columns', cArr.filter((_, i) => i !== cIdx))}
                      className="text-rose-600 p-1 cursor-pointer"
                      title="Delete Column"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  </div>
                  <div className="space-y-2">
                    {(col.links || []).map((lnk, lIdx) => (
                      <div key={lnk.id || lIdx} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={lnk.label || ''}
                          onChange={(e) => {
                            const updated = [...cArr];
                            const links = [...(updated[cIdx].links || [])];
                            links[lIdx] = { ...links[lIdx], label: e.target.value };
                            updated[cIdx] = { ...updated[cIdx], links };
                            handleFieldChange('footer', 'columns', updated);
                          }}
                          placeholder="Label"
                          className="w-1/2 px-2 py-1 text-xs rounded border border-[#D4D4D4] bg-white"
                        />
                        <input
                          type="text"
                          value={lnk.path || ''}
                          onChange={(e) => {
                            const updated = [...cArr];
                            const links = [...(updated[cIdx].links || [])];
                            links[lIdx] = { ...links[lIdx], path: e.target.value };
                            updated[cIdx] = { ...updated[cIdx], links };
                            handleFieldChange('footer', 'columns', updated);
                          }}
                          placeholder="/path"
                          className="w-1/2 px-2 py-1 text-xs font-mono rounded border border-[#D4D4D4] bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const updated = [...cArr];
                            updated[cIdx] = { ...updated[cIdx], links: (updated[cIdx].links || []).filter((_, i) => i !== lIdx) };
                            handleFieldChange('footer', 'columns', updated);
                          }}
                          className="text-rose-600 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[15px]">close</span>
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        const updated = [...cArr];
                        const links = [...(updated[cIdx].links || []), { id: `fl-${Date.now()}`, label: 'New Link', path: '/collections' }];
                        updated[cIdx] = { ...updated[cIdx], links };
                        handleFieldChange('footer', 'columns', updated);
                      }}
                      className="text-[11px] font-semibold text-[#8B5A2B] hover:underline cursor-pointer"
                    >
                      + Add Link
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Legal Links */}
          <div className="pt-4 border-t border-[#EAEAEA] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-caslon text-base font-bold text-[#111111]">Bottom Legal Bar Links</h3>
              <button
                type="button"
                onClick={() => {
                  const current = Array.isArray(formData.footer?.legalLinks) ? formData.footer.legalLinks : [];
                  handleFieldChange('footer', 'legalLinks', [...current, { id: `leg-${Date.now()}`, label: 'Policy Link', path: '/collections' }]);
                }}
                className="px-3 py-1 bg-[#DFDDD1] text-[#111111] rounded text-[11px] font-blanka font-bold uppercase cursor-pointer"
              >
                + Add Legal Link
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(Array.isArray(formData.footer?.legalLinks) ? formData.footer.legalLinks : []).map((leg, lIdx, lArr) => (
                <div key={leg.id || lIdx} className="flex items-center gap-2 bg-[#FAF9F8] p-2 rounded border border-[#EAEAEA]">
                  <input
                    type="text"
                    value={leg.label || ''}
                    onChange={(e) => {
                      const next = [...lArr];
                      next[lIdx] = { ...next[lIdx], label: e.target.value };
                      handleFieldChange('footer', 'legalLinks', next);
                    }}
                    placeholder="Privacy Policy"
                    className="w-1/2 px-2 py-1 text-xs rounded border border-[#D4D4D4] bg-white"
                  />
                  <input
                    type="text"
                    value={leg.path || ''}
                    onChange={(e) => {
                      const next = [...lArr];
                      next[lIdx] = { ...next[lIdx], path: e.target.value };
                      handleFieldChange('footer', 'legalLinks', next);
                    }}
                    placeholder="/collections"
                    className="w-1/2 px-2 py-1 text-xs font-mono rounded border border-[#D4D4D4] bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleFieldChange('footer', 'legalLinks', lArr.filter((_, i) => i !== lIdx))}
                    className="text-rose-600 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB: CATALOG FILTERS & PRODUCT DETAIL PAGE DEFAULTS            */}
      {/* ============================================================== */}
      {activeTab === 'catalog_pdp' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs p-6 sm:p-8 space-y-8">
          <div className="border-b border-[#EAEAEA] pb-4">
            <h2 className="font-caslon text-xl font-bold text-[#111111]">Catalog Filters &amp; Product Detail Defaults</h2>
            <p className="text-xs text-[#666666] font-blanka tracking-wide mt-0.5">
              Customize collections page banners, price filter brackets, provenance conditions, and default product page labels.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Default Collections Heading</label>
              <input
                type="text"
                value={formData.catalog?.defaultTitle || ''}
                onChange={(e) => handleFieldChange('catalog', 'defaultTitle', e.target.value)}
                placeholder="Curated Timepieces"
                className="w-full px-3.5 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Default Breadcrumb Label</label>
              <input
                type="text"
                value={formData.catalog?.defaultBreadcrumb || ''}
                onChange={(e) => handleFieldChange('catalog', 'defaultBreadcrumb', e.target.value)}
                placeholder="PRE-OWNED WATCHES"
                className="w-full px-3.5 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Default Collections Subtitle</label>
              <textarea
                rows={2}
                value={formData.catalog?.defaultSubtitle || ''}
                onChange={(e) => handleFieldChange('catalog', 'defaultSubtitle', e.target.value)}
                className="w-full px-3.5 py-2 rounded border border-[#D4D4D4] text-sm resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Default Collections Banner URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formData.catalog?.defaultBannerImage || ''}
                  onChange={(e) => handleFieldChange('catalog', 'defaultBannerImage', e.target.value)}
                  className="flex-1 px-3 py-2 rounded border border-[#D4D4D4] text-xs font-mono"
                />
                <label className="px-3 py-2 bg-[#DFDDD1] rounded text-xs font-blanka font-bold uppercase cursor-pointer">
                  Upload
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'catalog', 'defaultBannerImage')} />
                </label>
              </div>
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Brand Facet Heading</label>
              <input
                type="text"
                value={formData.catalog?.brandHeading || ''}
                onChange={(e) => handleFieldChange('catalog', 'brandHeading', e.target.value)}
                placeholder="Maison / Brand"
                className="w-full px-3.5 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Price Range Facet Heading</label>
              <input
                type="text"
                value={formData.catalog?.priceRangeHeading || ''}
                onChange={(e) => handleFieldChange('catalog', 'priceRangeHeading', e.target.value)}
                placeholder="Price Range"
                className="w-full px-3.5 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Provenance &amp; Condition Facet Heading</label>
              <input
                type="text"
                value={formData.catalog?.conditionHeading || ''}
                onChange={(e) => handleFieldChange('catalog', 'conditionHeading', e.target.value)}
                placeholder="Provenance & Condition"
                className="w-full px-3.5 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-blanka font-bold uppercase">
                  Price Filter Thresholds (USD, ascending)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const current = Array.isArray(formData.catalog?.priceBrackets) ? [...formData.catalog.priceBrackets] : [20000, 50000, 100000];
                    const last = current.length > 0 ? Number(current[current.length - 1]) : 50000;
                    handleFieldChange('catalog', 'priceBrackets', [...current, last + 25000]);
                  }}
                  className="px-2.5 py-1 bg-[#111111] text-white rounded text-[11px] font-blanka font-bold uppercase cursor-pointer"
                >
                  + Add Threshold
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {(Array.isArray(formData.catalog?.priceBrackets) && formData.catalog.priceBrackets.length > 0
                  ? formData.catalog.priceBrackets
                  : [20000, 50000, 100000]
                ).map((val, bIdx, bArr) => (
                  <div key={bIdx} className="flex items-center gap-1.5 bg-[#FAF9F8] border border-[#D4D4D4] rounded px-2.5 py-1.5">
                    <span className="text-xs text-[#666666] font-mono">$</span>
                    <input
                      type="number"
                      min="1"
                      step="500"
                      value={val}
                      onChange={(e) => {
                        const next = [...bArr];
                        next[bIdx] = e.target.value === '' ? '' : Number(e.target.value);
                        handleFieldChange('catalog', 'priceBrackets', next);
                      }}
                      onBlur={() => {
                        const cleaned = (formData.catalog?.priceBrackets || [])
                          .map(Number)
                          .filter(n => !Number.isNaN(n) && n > 0)
                          .sort((a, b) => a - b);
                        if (cleaned.length > 0) {
                          handleFieldChange('catalog', 'priceBrackets', cleaned);
                        }
                      }}
                      className="w-24 bg-white border border-[#E5E5E5] rounded px-2 py-0.5 text-xs font-mono"
                    />
                    {bArr.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleFieldChange('catalog', 'priceBrackets', bArr.filter((_, i) => i !== bIdx))}
                        className="text-rose-600 hover:text-rose-800 cursor-pointer"
                        title="Remove threshold"
                      >
                        <span className="material-symbols-outlined text-[15px]">close</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-[#666666] mt-1">
                Thresholds automatically generate Under X, X - Y, and Z+ ranges in the selected storefront currency.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EAEAEA] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-caslon text-lg font-bold text-[#111111]">Provenance &amp; Condition Filters</h3>
                <p className="text-xs text-[#666666]">
                  Define the filter buttons shown under Provenance &amp; Condition. Leave ID as <code className="font-mono">All</code> for the reset option; match keywords check product badge, condition, and provenance.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const current = Array.isArray(formData.catalog?.conditionFilters)
                    ? formData.catalog.conditionFilters
                    : [
                        { id: 'All', label: 'All Conditions', keywords: '' },
                        { id: 'CPO', label: 'Certified Pre-Owned', keywords: 'certified,pre-owned' },
                        { id: 'Unworn', label: 'Unworn Condition', keywords: 'unworn' },
                        { id: 'Vault', label: 'Collector Vault', keywords: 'vault' }
                      ];
                  handleFieldChange('catalog', 'conditionFilters', [
                    ...current,
                    { id: `cond-${Date.now()}`, label: 'New Condition', keywords: '' }
                  ]);
                }}
                className="px-3 py-1.5 bg-[#111111] text-white rounded text-xs font-blanka font-bold uppercase cursor-pointer shrink-0"
              >
                + Add Condition
              </button>
            </div>

            <div className="space-y-2.5">
              {(Array.isArray(formData.catalog?.conditionFilters) && formData.catalog.conditionFilters.length > 0
                ? formData.catalog.conditionFilters
                : [
                    { id: 'All', label: 'All Conditions', keywords: '' },
                    { id: 'CPO', label: 'Certified Pre-Owned', keywords: 'certified,pre-owned' },
                    { id: 'Unworn', label: 'Unworn Condition', keywords: 'unworn' },
                    { id: 'Vault', label: 'Collector Vault', keywords: 'vault' }
                  ]
              ).map((cond, idx, arr) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center bg-[#FAF9F8] p-3 rounded border border-[#EAEAEA]">
                  <div className="sm:col-span-4">
                    <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-0.5">Display Label</label>
                    <input
                      type="text"
                      value={cond.label || ''}
                      onChange={(e) => {
                        const next = [...arr];
                        next[idx] = { ...next[idx], label: e.target.value };
                        handleFieldChange('catalog', 'conditionFilters', next);
                      }}
                      placeholder="Certified Pre-Owned"
                      className="w-full px-2.5 py-1.5 rounded border border-[#D4D4D4] bg-white text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-0.5">Filter ID</label>
                    <input
                      type="text"
                      value={cond.id || ''}
                      onChange={(e) => {
                        const next = [...arr];
                        next[idx] = { ...next[idx], id: e.target.value };
                        handleFieldChange('catalog', 'conditionFilters', next);
                      }}
                      placeholder="CPO"
                      className="w-full px-2.5 py-1.5 rounded border border-[#D4D4D4] bg-white text-xs font-mono"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-[10px] font-blanka font-bold uppercase text-[#666666] mb-0.5">Match Keywords (comma-separated)</label>
                    <input
                      type="text"
                      value={cond.keywords || ''}
                      onChange={(e) => {
                        const next = [...arr];
                        next[idx] = { ...next[idx], keywords: e.target.value };
                        handleFieldChange('catalog', 'conditionFilters', next);
                      }}
                      placeholder="certified,pre-owned"
                      className="w-full px-2.5 py-1.5 rounded border border-[#D4D4D4] bg-white text-xs font-mono"
                    />
                  </div>
                  <div className="sm:col-span-1 flex items-end justify-end pt-3 sm:pt-0">
                    {arr.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleFieldChange('catalog', 'conditionFilters', arr.filter((_, i) => i !== idx))}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                        title="Delete condition filter"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#EAEAEA] space-y-4">
            <h3 className="font-caslon text-lg font-bold text-[#111111]">Product Detail Page (PDP) Labels</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-blanka font-bold uppercase mb-1">Buy Now Button Text</label>
                <input
                  type="text"
                  value={formData.pdp?.buyNowLabel || ''}
                  onChange={(e) => handleFieldChange('pdp', 'buyNowLabel', e.target.value)}
                  placeholder="BUY NOW"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-blanka font-bold uppercase mb-1">Add To Bag Button Text</label>
                <input
                  type="text"
                  value={formData.pdp?.addToBagLabel || ''}
                  onChange={(e) => handleFieldChange('pdp', 'addToBagLabel', e.target.value)}
                  placeholder="ADD TO BAG"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-blanka font-bold uppercase mb-1">Inspection Stamp Badge</label>
                <input
                  type="text"
                  value={formData.pdp?.inspectionStampText || ''}
                  onChange={(e) => handleFieldChange('pdp', 'inspectionStampText', e.target.value)}
                  placeholder="30-Point Certified"
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-blanka font-bold uppercase mb-1">Inspection Protocol Section Title</label>
                <input
                  type="text"
                  value={formData.pdp?.inspectionProtocolTitle || ''}
                  onChange={(e) => handleFieldChange('pdp', 'inspectionProtocolTitle', e.target.value)}
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-blanka font-bold uppercase mb-1">Concierge Advisor Prompt</label>
                <input
                  type="text"
                  value={formData.pdp?.conciergeLabel || ''}
                  onChange={(e) => handleFieldChange('pdp', 'conciergeLabel', e.target.value)}
                  className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB: CHECKOUT, TAX/VAT, SHIPPING REGIONS & CURRENCY RATES      */}
      {/* ============================================================== */}
      {activeTab === 'commerce' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs p-6 sm:p-8 space-y-8">
          <div className="border-b border-[#EAEAEA] pb-4">
            <h2 className="font-caslon text-xl font-bold text-[#111111]">Checkout, Tax / VAT, Regions &amp; Currency Exchange Rates</h2>
            <p className="text-xs text-[#666666] font-blanka tracking-wide mt-0.5">
              Control tax calculation across Cart and Checkout, supported delivery regions, payment methods, and exchange multipliers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="flex items-center gap-3 p-3.5 bg-[#FAF9F8] rounded border border-[#EAEAEA]">
              <input
                type="checkbox"
                checked={formData.commerce?.taxEnabled ?? true}
                onChange={(e) => handleFieldChange('commerce', 'taxEnabled', e.target.checked)}
                className="w-4 h-4 accent-[#111111]"
              />
              <div>
                <span className="text-xs font-bold block">Enable Checkout Tax / VAT</span>
                <span className="text-[11px] text-[#666666]">Applies percentage on Cart &amp; Checkout</span>
              </div>
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Tax / VAT Label</label>
              <input
                type="text"
                value={formData.commerce?.taxLabel || ''}
                onChange={(e) => handleFieldChange('commerce', 'taxLabel', e.target.value)}
                placeholder="Tax / VAT"
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Tax Rate (%)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={formData.commerce?.taxRatePercent ?? 5}
                onChange={(e) => handleFieldChange('commerce', 'taxRatePercent', e.target.value === '' ? '' : parseFloat(e.target.value))}
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-[#EAEAEA]">
            <div className="flex items-center justify-between p-4 bg-[#FAF9F8] rounded border border-[#EAEAEA]">
              <div>
                <span className="text-xs font-bold block">Enable Online Card Payment (Stripe)</span>
                <span className="text-[11px] text-[#666666]">Allow Visa/Mastercard/Amex on Step 4 of Checkout</span>
              </div>
              <input
                type="checkbox"
                checked={Boolean(formData.commerce?.enableOnlinePayment)}
                onChange={(e) => handleFieldChange('commerce', 'enableOnlinePayment', e.target.checked)}
                className="w-4 h-4 accent-[#111111]"
              />
            </div>
            <div className="flex items-center justify-between p-4 bg-[#FAF9F8] rounded border border-[#EAEAEA]">
              <div>
                <span className="text-xs font-bold block">Enable Cash on Delivery (COD)</span>
                <span className="text-[11px] text-[#666666]">Allow pay-on-delivery option during Checkout</span>
              </div>
              <input
                type="checkbox"
                checked={formData.commerce?.enableCodPayment ?? true}
                onChange={(e) => handleFieldChange('commerce', 'enableCodPayment', e.target.checked)}
                className="w-4 h-4 accent-[#111111]"
              />
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Default Phone Country Dial Code</label>
              <input
                type="text"
                value={formData.commerce?.defaultCountryCode || '+1'}
                onChange={(e) => handleFieldChange('commerce', 'defaultCountryCode', e.target.value)}
                placeholder="+1"
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Default City / Region</label>
              <input
                type="text"
                value={formData.commerce?.defaultCity || 'New York'}
                onChange={(e) => handleFieldChange('commerce', 'defaultCity', e.target.value)}
                placeholder="New York"
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Supported Delivery Cities / Regions (comma-separated)</label>
              <input
                type="text"
                value={(Array.isArray(formData.commerce?.shippingRegions) ? formData.commerce.shippingRegions : []).join(', ')}
                onChange={(e) => handleFieldChange('commerce', 'shippingRegions', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                placeholder="New York, Dubai, Abu Dhabi, London, Geneva, Singapore"
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Cart Heading Title</label>
              <input
                type="text"
                value={formData.commerce?.cartTitle || ''}
                onChange={(e) => handleFieldChange('commerce', 'cartTitle', e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Checkout Trust Banner Copy</label>
              <input
                type="text"
                value={formData.commerce?.checkoutTrustBanner || ''}
                onChange={(e) => handleFieldChange('commerce', 'checkoutTrustBanner', e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#EAEAEA] space-y-3">
            <h3 className="font-caslon text-lg font-bold text-[#111111]">Currency Conversion Multipliers (Base = USD 1.0)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {Object.entries(formData.commerce?.currencyRates || DEFAULT_CURRENCY_RATES).map(([code, meta]) => (
                <div key={code} className="p-3 bg-[#FAF9F8] rounded border border-[#EAEAEA] space-y-2">
                  <span className="font-blanka text-xs font-bold block">{code} ({meta.symbol})</span>
                  <input
                    type="number"
                    step="0.0001"
                    value={meta.rate}
                    onChange={(e) => {
                      const nextRates = {
                        ...(formData.commerce?.currencyRates || DEFAULT_CURRENCY_RATES),
                        [code]: { ...meta, rate: parseFloat(e.target.value) || 1 }
                      };
                      handleFieldChange('commerce', 'currencyRates', nextRates);
                    }}
                    className="w-full px-2 py-1 text-xs font-mono rounded border border-[#D4D4D4] bg-white"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB: AUTH, ACCOUNT, WISHLIST & TEAM PAGE LABELS                */}
      {/* ============================================================== */}
      {activeTab === 'client_portal' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#EAEAEA] pb-4">
            <h2 className="font-caslon text-xl font-bold text-[#111111]">Team Page, Wishlist, Account &amp; Auth Portal Copy</h2>
            <p className="text-xs text-[#666666] font-blanka tracking-wide mt-0.5">
              Customize headings, honorifics, collector tiers, and customer-facing portal messages.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Team Page Heading</label>
              <input
                type="text"
                value={formData.clientPortal?.teamTitle || ''}
                onChange={(e) => handleFieldChange('clientPortal', 'teamTitle', e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Team Page Eyebrow</label>
              <input
                type="text"
                value={formData.clientPortal?.teamEyebrow || ''}
                onChange={(e) => handleFieldChange('clientPortal', 'teamEyebrow', e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Team Page Subtitle</label>
              <textarea
                rows={2}
                value={formData.clientPortal?.teamSubtitle || ''}
                onChange={(e) => handleFieldChange('clientPortal', 'teamSubtitle', e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Wishlist Heading</label>
              <input
                type="text"
                value={formData.clientPortal?.wishlistTitle || ''}
                onChange={(e) => handleFieldChange('clientPortal', 'wishlistTitle', e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Wishlist Subtitle</label>
              <input
                type="text"
                value={formData.clientPortal?.wishlistSubtitle || ''}
                onChange={(e) => handleFieldChange('clientPortal', 'wishlistSubtitle', e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Login Portal Subtitle</label>
              <input
                type="text"
                value={formData.clientPortal?.loginSubtitle || ''}
                onChange={(e) => handleFieldChange('clientPortal', 'loginSubtitle', e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Signup Heading</label>
              <input
                type="text"
                value={formData.clientPortal?.signupTitle || ''}
                onChange={(e) => handleFieldChange('clientPortal', 'signupTitle', e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Account Tier Badge Label</label>
              <input
                type="text"
                value={formData.clientPortal?.accountMemberTierLabel || ''}
                onChange={(e) => handleFieldChange('clientPortal', 'accountMemberTierLabel', e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-blanka font-bold uppercase mb-1">Customer Honorifics (comma-separated)</label>
              <input
                type="text"
                value={(Array.isArray(formData.clientPortal?.honorifics) ? formData.clientPortal.honorifics : ['Mr.', 'Mrs.', 'Ms.', 'Dr.']).join(', ')}
                onChange={(e) => handleFieldChange('clientPortal', 'honorifics', e.target.value.split(',').map(s => s.trimStart()))}
                onBlur={(e) => handleFieldChange('clientPortal', 'honorifics', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                className="w-full px-3 py-2 rounded border border-[#D4D4D4] text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 8: CLOUD INTEGRATIONS & SHIPPING                           */}
      {/* ============================================================== */}
      {activeTab === 'integrations' && (
        <div className="bg-white rounded-xl border border-[#EAEAEA] shadow-2xs p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#EAEAEA] pb-4">
            <h2 className="font-caslon text-xl font-bold text-[#111111]">Cloud Media Storage & Fulfillment Defaults</h2>
            <p className="text-xs text-[#666666] font-blanka tracking-wide mt-0.5">
              Configure Cloudinary media bucket presets, base store currency, and complimentary FedEx delivery limits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Cloudinary Cloud Name
              </label>
              <input
                type="text"
                value={formData.integrations?.cloudinaryCloudName || ''}
                onChange={(e) => handleFieldChange('integrations', 'cloudinaryCloudName', e.target.value)}
                placeholder="dwbrabkha"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Cloudinary Unsigned Upload Preset
              </label>
              <input
                type="text"
                value={formData.integrations?.cloudinaryUploadPreset || ''}
                onChange={(e) => handleFieldChange('integrations', 'cloudinaryUploadPreset', e.target.value)}
                placeholder="store_preset"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Base Storefront Currency
              </label>
              <select
                value={formData.integrations?.defaultCurrency || formData.identity?.defaultCurrency || 'USD'}
                onChange={(e) => {
                  handleFieldChange('integrations', 'defaultCurrency', e.target.value);
                  handleFieldChange('identity', 'defaultCurrency', e.target.value);
                }}
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none font-bold cursor-pointer"
              >
                <option value="USD">USD — United States Dollar ($)</option>
                <option value="AED">AED — United Arab Emirates Dirham (AED)</option>
                <option value="EUR">EUR — Euro (€)</option>
                <option value="GBP">GBP — British Pound (£)</option>
                <option value="SAR">SAR — Saudi Riyal (SAR)</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider">
                  Complimentary Insured Shipping Threshold ($)
                </label>
                <button
                  type="button"
                  onClick={() => handleFieldChange('integrations', 'enableFreeShippingThreshold', formData.integrations?.enableFreeShippingThreshold === false)}
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-blanka font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                    formData.integrations?.enableFreeShippingThreshold !== false
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-gray-100 text-gray-500 border-gray-200'
                  }`}
                >
                  {formData.integrations?.enableFreeShippingThreshold !== false ? 'Enabled' : 'Disabled'}
                </button>
              </div>
              <input
                type="number"
                disabled={formData.integrations?.enableFreeShippingThreshold === false}
                value={formData.integrations?.freeShippingThreshold ?? 1000}
                onChange={(e) => handleFieldChange('integrations', 'freeShippingThreshold', e.target.value === '' ? '' : parseFloat(e.target.value))}
                placeholder="1000"
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none disabled:opacity-50 disabled:bg-gray-100"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                Insured Delivery Notice Text
              </label>
              <input
                type="text"
                value={formData.integrations?.shippingNotice || ''}
                onChange={(e) => handleFieldChange('integrations', 'shippingNotice', e.target.value)}
                placeholder="Complimentary insured delivery across UAE • Worldwide express courier."
                className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FDFDFD] text-sm outline-none"
              />
            </div>
          </div>

          {/* Email Notifications & Customer Receipts Configuration */}
          <div className="border-t border-[#EAEAEA] pt-6 mt-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-caslon text-lg font-bold text-[#111111] flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px] text-[#C5A880]">mail</span>
                  Executive Email Notifications & Customer Receipts
                </h3>
                <p className="text-xs text-[#666666] font-blanka tracking-wide mt-0.5">
                  Powered by Firebase Mail Queue &amp; Google Gmail Free SMTP (500 free emails/day).
                </p>
              </div>
              <span className="px-2.5 py-1 bg-[#F4F2EE] border border-[#E2DED7] text-[#111111] text-[10px] font-bold font-blanka uppercase tracking-wider rounded">
                Active &bull; Google Free Tier
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#FAFAF9] p-5 rounded-lg border border-[#EAEAEA]">
              <div>
                <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                  Admin Dispatch Notification Email
                </label>
                <input
                  type="email"
                  value={formData.integrations?.adminNotificationEmail || ''}
                  onChange={(e) => handleFieldChange('integrations', 'adminNotificationEmail', e.target.value)}
                  placeholder="admin@the1916company.com"
                  className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FFFFFF] text-sm outline-none focus:border-[#111111]"
                />
                <span className="text-[11px] text-[#777777] mt-1 block">
                  Executive dispatch alerts for new orders are routed to this address.
                </span>
              </div>

              <div>
                <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                  Email Delivery Architecture
                </label>
                <select
                  value={formData.integrations?.emailProvider || 'firebase_mail_queue'}
                  onChange={(e) => handleFieldChange('integrations', 'emailProvider', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FFFFFF] text-sm outline-none font-bold cursor-pointer"
                >
                  <option value="firebase_mail_queue">Firestore Mail Queue (/mail standard — Free)</option>
                  <option value="google_webhook">Google Apps Script Webhook (Free Gmail 500/day)</option>
                  <option value="resend_free">Resend API (3,000 free/month)</option>
                </select>
                <span className="text-[11px] text-[#777777] mt-1 block">
                  All outgoing messages are safely enqueued without blocking customer checkout.
                </span>
              </div>

              <div>
                <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                  Google Apps Script Webhook URL (Optional Free Direct Gmail)
                </label>
                <input
                  type="url"
                  value={formData.integrations?.googleAppsScriptWebhookUrl || ''}
                  onChange={(e) => handleFieldChange('integrations', 'googleAppsScriptWebhookUrl', e.target.value)}
                  placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                  className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FFFFFF] text-sm outline-none focus:border-[#111111]"
                />
                <span className="text-[11px] text-[#777777] mt-1 block">
                  Enables instant inbox delivery directly from your personal Gmail (500 free emails/day).
                </span>
              </div>

              <div>
                <label className="block text-xs font-blanka font-bold text-[#111111] uppercase tracking-wider mb-1.5">
                  Resend API Key (Optional Free Direct Delivery)
                </label>
                <input
                  type="password"
                  value={formData.integrations?.resendApiKey || ''}
                  onChange={(e) => handleFieldChange('integrations', 'resendApiKey', e.target.value)}
                  placeholder="re_xxxxxxxxxxxx"
                  className="w-full px-3.5 py-2.5 rounded border border-[#D4D4D4] bg-[#FFFFFF] text-sm outline-none focus:border-[#111111]"
                />
                <span className="text-[11px] text-[#777777] mt-1 block">
                  High-deliverability direct API alternative (3,000 free emails/month).
                </span>
              </div>

              <div className="md:col-span-2 space-y-3 pt-2">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.integrations?.enableCustomerReceipts !== false}
                    onChange={(e) => handleFieldChange('integrations', 'enableCustomerReceipts', e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-[#111111] focus:ring-[#111111]"
                  />
                  <div>
                    <span className="text-xs font-bold text-[#111111] uppercase tracking-wide block">
                      Send Customer Order Confirmation Receipts
                    </span>
                    <span className="text-xs text-[#666666]">
                      Automatically emails a 1916 Company branded invoice with itemized breakdown, currency totals, and tracking links upon purchase.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.integrations?.enableAdminOrderAlerts !== false}
                    onChange={(e) => handleFieldChange('integrations', 'enableAdminOrderAlerts', e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-[#111111] focus:ring-[#111111]"
                  />
                  <div>
                    <span className="text-xs font-bold text-[#111111] uppercase tracking-wide block">
                      Send Executive Admin Dispatch Alerts
                    </span>
                    <span className="text-xs text-[#666666]">
                      Immediately notifies administrators of new incoming orders, payment method (COD vs Stripe), and buyer shipping details.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.integrations?.enableStatusUpdateEmails !== false}
                    onChange={(e) => handleFieldChange('integrations', 'enableStatusUpdateEmails', e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-[#111111] focus:ring-[#111111]"
                  />
                  <div>
                    <span className="text-xs font-bold text-[#111111] uppercase tracking-wide block">
                      Send Customer Status Update Notifications
                    </span>
                    <span className="text-xs text-[#666666]">
                      Emails the customer whenever their order status is changed to Shipped, Out for Delivery, or Delivered.
                    </span>
                  </div>
                </label>
              </div>

              {/* Live Test Verification Action */}
              <div className="md:col-span-2 pt-4 border-t border-[#EAEAEA] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-[#111111] uppercase tracking-wider block">
                    Verify Email Deliverability
                  </span>
                  <span className="text-xs text-[#777777]">
                    Sends a luxury verification message to {formData.integrations?.adminNotificationEmail || 'your admin address'} to test connectivity.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleSendTestEmail}
                  disabled={sendingTestEmail}
                  className="px-5 py-2.5 bg-[#111827] hover:bg-[#000000] text-white text-xs font-blanka font-bold uppercase tracking-wider rounded transition-all shadow-xs disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                >
                  {sendingTestEmail ? (
                    <>
                      <span className="material-symbols-outlined text-[16px] animate-spin">refresh</span>
                      Sending Verification...
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[16px]">send</span>
                      Send Live Test Email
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

export default SiteContentAdmin;

