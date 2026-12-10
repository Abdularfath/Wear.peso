import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useSiteContent } from '../../hooks/useSiteContent';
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

const DEFAULT_SLIDES = [
  {
    id: 'elevated-essentials',
    headline: 'Elevated Essentials',
    subtitle: 'Minimalist streetwear silhouettes crafted for everyday rotation.',
    ctaText: 'SHOP NOW',
    link: '/collections',
    image: 'https://default.club/cdn/shop/files/975398977124Blue_1.png?v=1785571491&width=1200'
  },
  {
    id: 'default-edit',
    headline: 'The Default Edit',
    subtitle: 'Heavyweight 240 GSM tees, washed denim, and utility cargos.',
    ctaText: 'SHOP NOW',
    link: '/collections?category=T-Shirts',
    image: 'https://default.club/cdn/shop/files/991526853257Beige_1.jpg?v=1786104339&width=1200'
  }
];

const SiteContentAdmin = () => {
  const { content, updateSiteContent, resetToDefaults } = useSiteContent();
  const [activeTab, setActiveTab] = useState('brand');
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    identity: {
      name: 'Wear.peso',
      seoTitle: 'Wear.peso — Elevated Essentials',
      tagline: 'Elevated Essentials',
      metaDescription: 'Minimalist streetwear & elevated essentials clothing store.',
      baseCurrency: 'INR',
      logoUrl: 'https://default.club/cdn/shop/files/Default_Logo_Black_Transparent_fa62a455-cc69-4112-ac57-5bca589a4f3a.png?v=1786011587&width=160',
      faviconUrl: ''
    },
    heroSlides: DEFAULT_SLIDES,
    sections: {
      collectionsTitle: 'COLLECTIONS',
      editEyebrow: 'HOT RIGHT NOW',
      editTitle: 'The Default Edit',
      looksTitle: 'Shop Our looks',
      potdTitle: 'Product of the day'
    },
    policies: {
      qualityGuarantee: '100% Combed Heavyweight Cotton & Quality-Checked Stitching.',
      fitGuideNote: 'All silhouettes follow an oversized/relaxed streetwear block. Size down for a closer fit.',
      returnPolicy: '14-day hassle-free size exchange and returns on unworn items with tags attached.',
      shippingPolicy: 'Dispatched within 24–48 hours with tracked express delivery.'
    },
    newsletter: {
      searchPlaceholder: 'Search t-shirts, hoodies, cargos, jackets...',
      title: 'Signup for our newsletter',
      subtitle: 'Subscribe to receive updates, access to exclusive drops, and more.'
    },
    contact: {
      email: 'support@wearpeso.com',
      phone: '',
      instagramUrl: 'https://www.instagram.com/default.club/?hl=en',
      address: 'Online Flagship Store'
    },
    footer: {
      copyright: '© 2026 - Wear.peso',
      tagline: 'Elevated Essentials'
    }
  });

  useEffect(() => {
    if (content && Object.keys(content).length > 0) {
      setForm((prev) => ({
        ...prev,
        identity: { ...prev.identity, ...(content.identity || {}) },
        heroSlides: Array.isArray(content.heroSlides) && content.heroSlides.length > 0 ? content.heroSlides : prev.heroSlides,
        sections: { ...prev.sections, ...(content.sections || {}) },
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
      await updateSiteContent(form);
      toast.success('Site content saved and published live.');
    } catch (err) {
      toast.error(err?.message || 'Failed to save site content.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset site content to Wear.peso defaults?')) return;
    try {
      await resetToDefaults();
      toast.success('Reset to Wear.peso defaults.');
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

  const updateSlide = (idx, key, value) => {
    setForm((prev) => {
      const next = [...prev.heroSlides];
      next[idx] = { ...next[idx], [key]: value };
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
            Manage Wear.peso apparel storefront branding, hero slides, sections, and policies.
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

      {/* Tabs (Wrapping cleanly so all tabs are always accessible) */}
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
      <div className="bg-white border border-[#EAEAEA] p-6 space-y-5">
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
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-[0.12em]">Hero Carousel Slides (Auto-Slides Every 4.5s)</h2>
              <button
                type="button"
                onClick={addSlide}
                className="px-4 py-1.5 bg-black text-white text-xs uppercase tracking-[0.1em] cursor-pointer"
              >
                + Add Slide
              </button>
            </div>
            <div className="space-y-4">
              {form.heroSlides.map((slide, idx) => (
                <div key={slide.id || idx} className="p-4 border border-[#E5E5E5] bg-[#FAFAFA] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase">Slide {idx + 1}</span>
                    {form.heroSlides.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSlide(idx)}
                        className="text-xs text-red-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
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
                  </div>
                  <ImageUploadField
                    label="Slide Banner Image"
                    value={slide.image}
                    onChange={(url) => updateSlide(idx, 'image', url)}
                    previewClass="h-20 w-36 object-cover"
                  />
                  <input
                    type="text"
                    value={slide.subtitle}
                    onChange={(e) => updateSlide(idx, 'subtitle', e.target.value)}
                    placeholder="Subtitle"
                    className="w-full border border-[#D4D4D4] bg-white px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'sections' && (
          <>
            <h2 className="text-sm font-semibold uppercase tracking-[0.12em]">Homepage Section Headings</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Collections Heading</label>
                <input
                  type="text"
                  value={form.sections.collectionsTitle}
                  onChange={(e) => updateField('sections', 'collectionsTitle', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Edit Eyebrow</label>
                <input
                  type="text"
                  value={form.sections.editEyebrow}
                  onChange={(e) => updateField('sections', 'editEyebrow', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Edit Section Title</label>
                <input
                  type="text"
                  value={form.sections.editTitle}
                  onChange={(e) => updateField('sections', 'editTitle', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Lookbook Title</label>
                <input
                  type="text"
                  value={form.sections.looksTitle}
                  onChange={(e) => updateField('sections', 'looksTitle', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">Product of the Day Title</label>
                <input
                  type="text"
                  value={form.sections.potdTitle}
                  onChange={(e) => updateField('sections', 'potdTitle', e.target.value)}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm"
                />
              </div>
            </div>
          </>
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
