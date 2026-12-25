import React, { useState, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import { useSiteContent, WEARPESO_DEFAULT_SITE_CONTENT } from '../../hooks/useSiteContent';
import { useProducts } from '../../hooks/useProducts';
import { useCategories } from '../../hooks/useCategories';
import { DEFAULT_CATEGORIES } from '../../data/storeProducts';
import ImageUploadField from '../../components/admin/ImageUploadField';

const TABS = [
  { id: 'brand', label: 'Brand & SEO', icon: 'storefront' },
  { id: 'logos', label: 'Logos & Identity', icon: 'image' },
  { id: 'hero', label: 'Hero Carousel', icon: 'view_carousel' },
  { id: 'sections', label: 'Homepage Sections', icon: 'dashboard' },
  { id: 'policies', label: 'Apparel Standards & Policies', icon: 'verified' },
  { id: 'newsletter', label: 'Header & Newsletter', icon: 'mail' },
  { id: 'contact', label: 'Contact & Socials', icon: 'support_agent' },
  { id: 'footer', label: 'Footer & Legal', icon: 'article' }
];

const SECTION_META = {
  collections: { label: 'Collections Grid', icon: 'grid_view' },
  defaultEdit: { label: 'The Default Edit (Featured Carousel)', icon: 'local_fire_department' },
  shopLooks: { label: 'Shop Our Looks (Lookbook)', icon: 'styler' },
  productOfDay: { label: 'Product of the Day (Split Quick-Buy)', icon: 'star' }
};

const DEFAULT_ORDER = ['collections', 'defaultEdit', 'shopLooks', 'productOfDay'];

const normalizeSections = (raw = {}) => {
  const base = WEARPESO_DEFAULT_SITE_CONTENT.sections;
  const order = Array.isArray(raw.sectionOrder) && raw.sectionOrder.length > 0
    ? [...new Set([...raw.sectionOrder.filter((k) => SECTION_META[k]), ...DEFAULT_ORDER])]
    : [...DEFAULT_ORDER];

  return {
    ...base,
    ...raw,
    sectionOrder: order,
    collections: {
      ...base.collections,
      title: raw.collections?.title ?? raw.collectionsTitle ?? base.collections.title,
      ...(raw.collections || {})
    },
    defaultEdit: {
      ...base.defaultEdit,
      eyebrow: raw.defaultEdit?.eyebrow ?? raw.editEyebrow ?? base.defaultEdit.eyebrow,
      title: raw.defaultEdit?.title ?? raw.editTitle ?? base.defaultEdit.title,
      ...(raw.defaultEdit || {}),
      productIds: Array.isArray(raw.defaultEdit?.productIds) ? raw.defaultEdit.productIds : []
    },
    shopLooks: {
      ...base.shopLooks,
      title: raw.shopLooks?.title ?? raw.looksTitle ?? base.shopLooks.title,
      ...(raw.shopLooks || {}),
      productIds: Array.isArray(raw.shopLooks?.productIds) ? raw.shopLooks.productIds : []
    },
    productOfDay: {
      ...base.productOfDay,
      title: raw.productOfDay?.title ?? raw.potdTitle ?? base.productOfDay.title,
      ...(raw.productOfDay || {})
    }
  };
};

const SiteContentAdmin = () => {
  const { content, updateSiteContent, resetToDefaults } = useSiteContent();
  const { products } = useProducts();
  const { categories } = useCategories();

  const [activeTab, setActiveTab] = useState('brand');
  const [saving, setSaving] = useState(false);

  const availableCategories = useMemo(() => {
    if (categories && categories.length > 0) {
      return categories.filter((c) => !c.isDeleted).map((c) => (typeof c === 'string' ? c : c.name));
    }
    return DEFAULT_CATEGORIES.map((c) => c.name);
  }, [categories]);

  const safeProducts = useMemo(() => (Array.isArray(products) ? products : []), [products]);

  const [form, setForm] = useState(() => ({
    identity: { ...WEARPESO_DEFAULT_SITE_CONTENT.identity },
    heroSettings: { ...WEARPESO_DEFAULT_SITE_CONTENT.heroSettings },
    heroSlides: [...WEARPESO_DEFAULT_SITE_CONTENT.heroSlides],
    sections: normalizeSections(WEARPESO_DEFAULT_SITE_CONTENT.sections),
    policies: { ...WEARPESO_DEFAULT_SITE_CONTENT.policies },
    newsletter: { ...WEARPESO_DEFAULT_SITE_CONTENT.newsletter },
    contact: { ...WEARPESO_DEFAULT_SITE_CONTENT.contact },
    footer: { ...WEARPESO_DEFAULT_SITE_CONTENT.footer }
  }));

  useEffect(() => {
    if (content && Object.keys(content).length > 0) {
      setForm((prev) => ({
        ...prev,
        identity: { ...prev.identity, ...(content.identity || {}) },
        heroSettings: { ...prev.heroSettings, ...(content.heroSettings || {}) },
        heroSlides:
          Array.isArray(content.heroSlides) && content.heroSlides.length > 0
            ? content.heroSlides
            : prev.heroSlides,
        sections: normalizeSections(content.sections || {}),
        policies: { ...prev.policies, ...(content.policies || {}) },
        newsletter: { ...prev.newsletter, ...(content.newsletter || {}) },
        contact: { ...prev.contact, ...(content.contact || {}) },
        footer: { ...prev.footer, ...(content.footer || {}) }
      }));
    }
  }, [content]);

  const handleSave = async () => {
    setSaving(true);
    try {
      // Keep flat legacy section titles in sync
      const payload = {
        ...form,
        sections: {
          ...form.sections,
          collectionsTitle: form.sections.collections.title,
          editEyebrow: form.sections.defaultEdit.eyebrow,
          editTitle: form.sections.defaultEdit.title,
          looksTitle: form.sections.shopLooks.title,
          potdTitle: form.sections.productOfDay.title
        }
      };
      const ok = await updateSiteContent(payload);
      if (ok) toast.success('Site content saved and published live.');
    } catch (err) {
      toast.error(err?.message || 'Failed to save site content.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset site content to Wear.peso defaults?')) return;
    try {
      const ok = await resetToDefaults();
      if (ok) toast.success('Reset to Wear.peso defaults.');
    } catch (err) {
      toast.error(err?.message || 'Reset failed.');
    }
  };

  const updateField = (section, key, value) => {
    setForm((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value
      }
    }));
  };

  const updateSection = (sectionKey, key, value) => {
    setForm((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        [sectionKey]: {
          ...prev.sections[sectionKey],
          [key]: value
        }
      }
    }));
  };

  const moveSectionOrder = (idx, dir) => {
    setForm((prev) => {
      const order = [...prev.sections.sectionOrder];
      const target = idx + dir;
      if (target < 0 || target >= order.length) return prev;
      [order[idx], order[target]] = [order[target], order[idx]];
      return { ...prev, sections: { ...prev.sections, sectionOrder: order } };
    });
  };

  const toggleProductInSection = (sectionKey, productId) => {
    setForm((prev) => {
      const list = prev.sections[sectionKey].productIds || [];
      const exists = list.includes(productId);
      const next = exists ? list.filter((id) => id !== productId) : [...list, productId];
      return {
        ...prev,
        sections: {
          ...prev.sections,
          [sectionKey]: {
            ...prev.sections[sectionKey],
            productIds: next
          }
        }
      };
    });
  };

  const updateSlide = (idx, key, value) => {
    setForm((prev) => {
      const next = [...prev.heroSlides];
      next[idx] = { ...next[idx], [key]: value };
      return { ...prev, heroSlides: next };
    });
  };

  const moveSlide = (idx, dir) => {
    setForm((prev) => {
      const next = [...prev.heroSlides];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, heroSlides: next };
    });
  };

  const addSlide = () => {
    setForm((prev) => ({
      ...prev,
      heroSlides: [
        ...prev.heroSlides,
        {
          id: `slide-${Date.now()}`,
          headline: 'New Drop',
          subtitle: 'Explore the latest essentials.',
          ctaText: 'SHOP NOW',
          link: '/collections',
          image: 'https://default.club/cdn/shop/files/991526853257Beige_1.jpg?v=1786104339&width=1200'
        }
      ]
    }));
  };

  const removeSlide = (idx) => {
    setForm((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.filter((_, i) => i !== idx)
    }));
  };

  return (
    <div className="max-w-6xl mx-auto font-sans pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#E5E5E5]">
        <div>
          <h1 className="text-2xl font-medium text-[#111111]">Site Content & Brand Studio</h1>
          <p className="text-xs text-[#666666] mt-1">
            Full live control over Wear.peso storefront branding, hero carousel, homepage sections, and policies.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 border border-[#D4D4D4] text-xs uppercase tracking-[0.1em] hover:border-black cursor-pointer"
          >
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-black text-white text-xs uppercase tracking-[0.12em] hover:bg-[#222222] disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save & Publish Live'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 pb-4 mb-6 border-b border-[#EAEAEA]">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-[0.08em] whitespace-nowrap border transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-black text-white border-black'
                : 'bg-white text-[#333333] border-[#E5E5E5] hover:border-black'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-white border border-[#EAEAEA] p-6 space-y-6">
        {activeTab === 'brand' && (
          <>
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em]">Brand & SEO</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Store Name</label>
                <input
                  type="text"
                  value={form.identity.name}
                  onChange={(e) => updateField('identity', 'name', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Tagline</label>
                <input
                  type="text"
                  value={form.identity.tagline}
                  onChange={(e) => updateField('identity', 'tagline', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">SEO Browser Tab Title</label>
                <input
                  type="text"
                  value={form.identity.seoTitle || ''}
                  onChange={(e) => updateField('identity', 'seoTitle', e.target.value)}
                  placeholder="e.g. Wear.peso — Elevated Essentials"
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Base Storefront Currency</label>
                <select
                  value={form.identity.baseCurrency || 'INR'}
                  onChange={(e) => updateField('identity', 'baseCurrency', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm bg-white"
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="AED">AED</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">SEO Meta Description</label>
              <textarea
                rows={3}
                value={form.identity.metaDescription}
                onChange={(e) => updateField('identity', 'metaDescription', e.target.value)}
                className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
              />
            </div>
          </>
        )}

        {activeTab === 'logos' && (
          <>
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em]">Logos & Identity</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ImageUploadField
                label="Storefront & Admin Logo"
                value={form.identity.logoUrl}
                onChange={(url) => updateField('identity', 'logoUrl', url)}
                previewClass="h-12 w-auto object-contain"
              />
              <ImageUploadField
                label="Favicon"
                value={form.identity.faviconUrl}
                onChange={(url) => updateField('identity', 'faviconUrl', url)}
                previewClass="h-12 w-12 object-contain"
              />
            </div>
          </>
        )}

        {activeTab === 'hero' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#EEEEEE]">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-[0.12em]">Hero Carousel</h2>
                <p className="text-xs text-[#666666] mt-0.5">Configure visibility, auto-slide timing, order, and slides.</p>
              </div>
              <button
                type="button"
                onClick={addSlide}
                className="px-4 py-2 bg-black text-white text-xs uppercase tracking-[0.1em] cursor-pointer"
              >
                + Add Slide
              </button>
            </div>

            {/* Hero Behavior Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-[#FAFAFA] border border-[#EAEAEA]">
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.heroSettings.enabled !== false}
                  onChange={(e) => updateField('heroSettings', 'enabled', e.target.checked)}
                />
                <span>Show Hero Carousel</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.heroSettings.autoSlide !== false}
                  onChange={(e) => updateField('heroSettings', 'autoSlide', e.target.checked)}
                />
                <span>Auto-Slide Enabled</span>
              </label>
              <div className="flex items-center gap-2">
                <label className="text-xs uppercase tracking-wider text-[#555555] whitespace-nowrap">
                  Interval (sec)
                </label>
                <input
                  type="number"
                  min="2"
                  max="20"
                  step="0.5"
                  value={form.heroSettings.intervalSec ?? 4.5}
                  onChange={(e) => updateField('heroSettings', 'intervalSec', Math.max(2, Number(e.target.value) || 4.5))}
                  className="w-20 border border-[#D4D4D4] bg-white px-2.5 py-1 text-sm"
                />
              </div>
            </div>

            <div className="space-y-4">
              {form.heroSlides.map((slide, idx) => (
                <div key={slide.id || idx} className="p-4 border border-[#E5E5E5] bg-[#FAFAFA] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider">Slide {idx + 1}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => moveSlide(idx, -1)}
                        disabled={idx === 0}
                        className="px-2 py-1 border border-[#D4D4D4] bg-white text-xs disabled:opacity-40 cursor-pointer"
                        title="Move Up"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSlide(idx, 1)}
                        disabled={idx === form.heroSlides.length - 1}
                        className="px-2 py-1 border border-[#D4D4D4] bg-white text-xs disabled:opacity-40 cursor-pointer"
                        title="Move Down"
                      >
                        ↓
                      </button>
                      {form.heroSlides.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeSlide(idx)}
                          className="text-xs text-red-600 hover:underline ml-2 cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={slide.headline}
                      onChange={(e) => updateSlide(idx, 'headline', e.target.value)}
                      placeholder="Headline"
                      className="border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={slide.ctaText}
                      onChange={(e) => updateSlide(idx, 'ctaText', e.target.value)}
                      placeholder="CTA Text (e.g. SHOP NOW)"
                      className="border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={slide.link}
                      onChange={(e) => updateSlide(idx, 'link', e.target.value)}
                      placeholder="Link (e.g. /collections)"
                      className="border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={slide.subtitle}
                      onChange={(e) => updateSlide(idx, 'subtitle', e.target.value)}
                      placeholder="Subtitle"
                      className="border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <ImageUploadField
                    label="Slide Banner Image"
                    value={slide.image}
                    onChange={(url) => updateSlide(idx, 'image', url)}
                    previewClass="h-20 w-36 object-cover"
                  />
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'sections' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.12em]">
                Homepage Sections Manager
              </h2>
              <p className="text-xs text-[#666666] mt-1">
                Show or hide sections, reorder them, customize headings, CTAs, links, and pick featured products.
              </p>
            </div>

            {/* Section Order & Visibility List */}
            <div className="space-y-4">
              {form.sections.sectionOrder.map((secKey, idx) => {
                const meta = SECTION_META[secKey];
                const sec = form.sections[secKey];
                if (!meta || !sec) return null;

                return (
                  <div key={secKey} className="border border-[#E5E5E5] bg-[#FAFAFA]">
                    {/* Section Header Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-white border-b border-[#EAEAEA]">
                      <div className="flex items-center gap-2.5">
                        <span className="material-symbols-outlined text-[18px] text-[#111111]">{meta.icon}</span>
                        <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#111111]">
                          {idx + 1}. {meta.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sec.enabled !== false}
                            onChange={(e) => updateSection(secKey, 'enabled', e.target.checked)}
                          />
                          <span>{sec.enabled !== false ? 'Visible' : 'Hidden'}</span>
                        </label>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveSectionOrder(idx, -1)}
                            disabled={idx === 0}
                            className="w-7 h-7 border border-[#D4D4D4] bg-white text-xs disabled:opacity-40 cursor-pointer"
                            title="Move Section Up"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSectionOrder(idx, 1)}
                            disabled={idx === form.sections.sectionOrder.length - 1}
                            className="w-7 h-7 border border-[#D4D4D4] bg-white text-xs disabled:opacity-40 cursor-pointer"
                            title="Move Section Down"
                          >
                            ↓
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Per-Section Controls */}
                    <div className="p-4 space-y-4">
                      {secKey === 'collections' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                          <div>
                            <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">Heading</label>
                            <input
                              type="text"
                              value={sec.title || ''}
                              onChange={(e) => updateSection('collections', 'title', e.target.value)}
                              className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">CTA Text</label>
                            <input
                              type="text"
                              value={sec.ctaText || ''}
                              onChange={(e) => updateSection('collections', 'ctaText', e.target.value)}
                              className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">CTA Link</label>
                            <input
                              type="text"
                              value={sec.ctaLink || ''}
                              onChange={(e) => updateSection('collections', 'ctaLink', e.target.value)}
                              className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">Max Categories</label>
                            <input
                              type="number"
                              min="2"
                              max="12"
                              value={sec.maxItems ?? 6}
                              onChange={(e) => updateSection('collections', 'maxItems', Math.max(2, Number(e.target.value) || 6))}
                              className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                            />
                          </div>
                        </div>
                      )}

                      {secKey === 'defaultEdit' && (
                        <>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">Eyebrow</label>
                              <input
                                type="text"
                                value={sec.eyebrow || ''}
                                onChange={(e) => updateSection('defaultEdit', 'eyebrow', e.target.value)}
                                className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">Heading</label>
                              <input
                                type="text"
                                value={sec.title || ''}
                                onChange={(e) => updateSection('defaultEdit', 'title', e.target.value)}
                                className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">Max Items</label>
                              <input
                                type="number"
                                min="2"
                                max="20"
                                value={sec.maxItems ?? 8}
                                onChange={(e) => updateSection('defaultEdit', 'maxItems', Math.max(2, Number(e.target.value) || 8))}
                                className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">CTA Text</label>
                              <input
                                type="text"
                                value={sec.ctaText || ''}
                                onChange={(e) => updateSection('defaultEdit', 'ctaText', e.target.value)}
                                className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">CTA Link</label>
                              <input
                                type="text"
                                value={sec.ctaLink || ''}
                                onChange={(e) => updateSection('defaultEdit', 'ctaLink', e.target.value)}
                                className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">Product Source</label>
                              <select
                                value={sec.source || 'featured'}
                                onChange={(e) => updateSection('defaultEdit', 'source', e.target.value)}
                                className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                              >
                                <option value="featured">Featured Products</option>
                                <option value="category">By Category</option>
                                <option value="manual">Manual Selection</option>
                              </select>
                            </div>
                          </div>

                          {sec.source === 'category' && (
                            <div className="max-w-xs">
                              <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">
                                Select Category
                              </label>
                              <select
                                value={sec.categoryFilter || ''}
                                onChange={(e) => updateSection('defaultEdit', 'categoryFilter', e.target.value)}
                                className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                              >
                                <option value="">-- Choose Category --</option>
                                {availableCategories.map((catName) => (
                                  <option key={catName} value={catName}>{catName}</option>
                                ))}
                              </select>
                            </div>
                          )}

                          {sec.source === 'manual' && (
                            <div>
                              <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-2">
                                Pick Products ({(sec.productIds || []).length} selected)
                              </label>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-52 overflow-y-auto p-2 bg-white border border-[#E5E5E5]">
                                {safeProducts.map((p) => (
                                  <label key={p.id} className="flex items-center gap-2 text-xs p-1.5 hover:bg-[#F9F9F9] cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={(sec.productIds || []).includes(p.id)}
                                      onChange={() => toggleProductInSection('defaultEdit', p.id)}
                                    />
                                    <span className="truncate">{p.name}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      )}

                      {secKey === 'shopLooks' && (
                        <>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">Eyebrow</label>
                              <input
                                type="text"
                                value={sec.eyebrow || ''}
                                onChange={(e) => updateSection('shopLooks', 'eyebrow', e.target.value)}
                                className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">Heading</label>
                              <input
                                type="text"
                                value={sec.title || ''}
                                onChange={(e) => updateSection('shopLooks', 'title', e.target.value)}
                                className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">CTA Text</label>
                              <input
                                type="text"
                                value={sec.ctaText || ''}
                                onChange={(e) => updateSection('shopLooks', 'ctaText', e.target.value)}
                                className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-2">
                              Lookbook Products ({(sec.productIds || []).length} selected — leave empty to auto-select Jackets)
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-2 bg-white border border-[#E5E5E5]">
                              {safeProducts.map((p) => (
                                <label key={p.id} className="flex items-center gap-2 text-xs p-1.5 hover:bg-[#F9F9F9] cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={(sec.productIds || []).includes(p.id)}
                                    onChange={() => toggleProductInSection('shopLooks', p.id)}
                                  />
                                  <span className="truncate">{p.name}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        </>
                      )}

                      {secKey === 'productOfDay' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">Eyebrow</label>
                            <input
                              type="text"
                              value={sec.eyebrow || ''}
                              onChange={(e) => updateSection('productOfDay', 'eyebrow', e.target.value)}
                              className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">Heading</label>
                            <input
                              type="text"
                              value={sec.title || ''}
                              onChange={(e) => updateSection('productOfDay', 'title', e.target.value)}
                              className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">Featured Product</label>
                            <select
                              value={sec.productId || ''}
                              onChange={(e) => updateSection('productOfDay', 'productId', e.target.value)}
                              className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                            >
                              <option value="">-- Auto (Flagged Product) --</option>
                              {safeProducts.map((p) => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">CTA Button Text</label>
                            <input
                              type="text"
                              value={sec.ctaText || ''}
                              onChange={(e) => updateSection('productOfDay', 'ctaText', e.target.value)}
                              className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">Details Link Text</label>
                            <input
                              type="text"
                              value={sec.detailsLinkText || ''}
                              onChange={(e) => updateSection('productOfDay', 'detailsLinkText', e.target.value)}
                              className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'policies' && (
          <>
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em]">Apparel Standards & Policies</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Fabric & Quality Guarantee</label>
                <textarea
                  rows={2}
                  value={form.policies.qualityGuarantee}
                  onChange={(e) => updateField('policies', 'qualityGuarantee', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Size & Fit Guide Note</label>
                <textarea
                  rows={2}
                  value={form.policies.fitGuideNote}
                  onChange={(e) => updateField('policies', 'fitGuideNote', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Return & Exchange Policy</label>
                <textarea
                  rows={2}
                  value={form.policies.returnPolicy}
                  onChange={(e) => updateField('policies', 'returnPolicy', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Shipping & Dispatch Policy</label>
                <textarea
                  rows={2}
                  value={form.policies.shippingPolicy}
                  onChange={(e) => updateField('policies', 'shippingPolicy', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'newsletter' && (
          <>
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em]">Header & Newsletter</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Search Placeholder</label>
                <input
                  type="text"
                  value={form.newsletter.searchPlaceholder}
                  onChange={(e) => updateField('newsletter', 'searchPlaceholder', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Newsletter Heading</label>
                <input
                  type="text"
                  value={form.newsletter.title}
                  onChange={(e) => updateField('newsletter', 'title', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Newsletter Subtitle</label>
                <input
                  type="text"
                  value={form.newsletter.subtitle}
                  onChange={(e) => updateField('newsletter', 'subtitle', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'contact' && (
          <>
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em]">Contact & Socials</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Support Email</label>
                <input
                  type="email"
                  value={form.contact.email}
                  onChange={(e) => updateField('contact', 'email', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Support Phone / WhatsApp</label>
                <input
                  type="text"
                  value={form.contact.phone}
                  onChange={(e) => updateField('contact', 'phone', e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Instagram URL</label>
                <input
                  type="url"
                  value={form.contact.instagramUrl}
                  onChange={(e) => updateField('contact', 'instagramUrl', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Store Location</label>
                <input
                  type="text"
                  value={form.contact.address}
                  onChange={(e) => updateField('contact', 'address', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'footer' && (
          <>
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em]">Footer & Legal</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Copyright Text</label>
                <input
                  type="text"
                  value={form.footer.copyright}
                  onChange={(e) => updateField('footer', 'copyright', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Footer Tagline</label>
                <input
                  type="text"
                  value={form.footer.tagline}
                  onChange={(e) => updateField('footer', 'tagline', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SiteContentAdmin;
