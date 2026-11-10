import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useStoreConfig } from '../../context/StoreConfigContext';
import { testCloudinaryConnection, uploadImageToCloudinary } from '../../services/cloudinary';
import { HomePagePreview } from '../../components/admin/HomePagePreview';
import {
  UNIVERSAL_HERO_STYLES,
  UNIVERSAL_NAVBAR_STYLES,
  UNIVERSAL_CARD_STYLES,
  CARD_ARCHETYPE_PRESETS,
  SECTION_RHYTHM_MAP,
  THEME_PRESETS,
  BUTTON_SHADOW_MAP,
  CARD_SHADOW_MAP,
  CARD_PADDING_MAP
} from '../../config/store.config';
import toast from 'react-hot-toast';

const MasterTemplatePortal = () => {
  const {
    storeConfig,
    updateStoreConfig,
    applyThemePreset,
    exportConfigJson,
    importConfigJson
  } = useStoreConfig();

  const { currentUser, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('theme'); // 'theme' | 'identity' | 'cloud' | 'features'
  const [themeSubTab, setThemeSubTab] = useState('universal'); // 'universal' | 'hero' | 'navbar' | 'buttons' | 'cards' | 'colors' | 'typography'
  const [formData, setFormData] = useState(storeConfig);
  const [isPublishing, setIsPublishing] = useState(false);
  const [testingCloudinary, setTestingCloudinary] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);

  // Sync formData if external storeConfig updates
  useEffect(() => {
    setFormData(storeConfig);
  }, [storeConfig]);

  const handleInputChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleArchetypeChange = (field, value) => {
    setFormData(prev => {
      const updatedArchetype = {
        ...prev.theme?.universalArchetype,
        [field]: value
      };
      let updatedCards = prev.theme?.cards ? { ...prev.theme.cards } : {};
      if (field === 'cardStyle' && CARD_ARCHETYPE_PRESETS[value]) {
        updatedCards = {
          ...updatedCards,
          ...CARD_ARCHETYPE_PRESETS[value]
        };
      }
      return {
        ...prev,
        theme: {
          ...prev.theme,
          universalArchetype: updatedArchetype,
          cards: updatedCards
        }
      };
    });
  };

  const handleColorChange = (colorKey, value) => {
    setFormData(prev => ({
      ...prev,
      theme: {
        ...prev.theme,
        colors: {
          ...prev.theme.colors,
          [colorKey]: value
        }
      }
    }));
  };

  const handleTypographyChange = (typeKey, value) => {
    setFormData(prev => ({
      ...prev,
      theme: {
        ...prev.theme,
        typography: {
          ...prev.theme.typography,
          [typeKey]: value
        }
      }
    }));
  };

  const handleButtonChange = (btnKey, value) => {
    setFormData(prev => ({
      ...prev,
      theme: {
        ...prev.theme,
        buttons: {
          ...prev.theme.buttons,
          [btnKey]: value
        }
      }
    }));
  };

  const handleCardChange = (cardKey, value) => {
    setFormData(prev => ({
      ...prev,
      theme: {
        ...prev.theme,
        cards: {
          ...prev.theme.cards,
          [cardKey]: value
        }
      }
    }));
  };

  const handleLayoutChange = (layoutKey, value) => {
    setFormData(prev => ({
      ...prev,
      theme: {
        ...prev.theme,
        layout: {
          ...prev.theme.layout,
          [layoutKey]: value
        }
      }
    }));
  };

  const handleFeatureToggle = (featureKey) => {
    setFormData(prev => ({
      ...prev,
      features: {
        ...prev.features,
        [featureKey]: !prev.features[featureKey]
      }
    }));
  };

  const handleSaveAll = async (e) => {
    if (e) e.preventDefault();
    setIsPublishing(true);
    try {
      await updateStoreConfig(formData);
    } catch (err) {
      console.error(err);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const url = await uploadImageToCloudinary(file);
      handleInputChange('identity', 'logoUrl', url);
      toast.success('Store logo uploaded and updated!');
    } catch (err) {
      toast.error('Logo upload failed: ' + err.message);
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleFaviconUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFavicon(true);
    try {
      const url = await uploadImageToCloudinary(file);
      handleInputChange('identity', 'faviconUrl', url);
      toast.success('Store favicon uploaded and updated!');
    } catch (err) {
      toast.error('Favicon upload failed: ' + err.message);
    } finally {
      setUploadingFavicon(false);
    }
  };

  const handleTestCloudinary = async () => {
    const cloudName = formData.cloudinary?.cloudName;
    const preset = formData.cloudinary?.uploadPreset;
    if (!cloudName || !preset) {
      toast.error('Please enter Cloud Name and Upload Preset first.');
      return;
    }
    setTestingCloudinary(true);
    const result = await testCloudinaryConnection(cloudName, preset);
    setTestingCloudinary(false);
    if (result.success) {
      toast.success('Cloudinary connection successful! Media engine is ready.');
    } else {
      toast.error('Cloudinary connection failed: ' + result.error);
    }
  };

  const theme = formData.theme || {};
  const colors = theme.colors || {};
  const typography = theme.typography || {};
  const buttons = theme.buttons || {};
  const cards = theme.cards || {};
  const universal = theme.universalArchetype || {};
  const layout = theme.layout || {};
  const identity = formData.identity || {};

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col font-sans selection:bg-[#0EA5E9] selection:text-white">
      {/* ============================================================== */}
      {/* STANDALONE MASTER TEMPLATE TOPBAR & BRAND DECK                 */}
      {/* ============================================================== */}
      <header className="sticky top-0 z-50 bg-[#0F172A] text-white border-b border-slate-800 shadow-lg px-4 sm:px-8">
        <div className="max-w-[1720px] mx-auto h-18 flex items-center justify-between gap-4">
          {/* Brand & Mode Identification */}
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0284C7] to-[#38BDF8] flex items-center justify-center shadow-md shadow-sky-500/20 ring-1 ring-sky-400/30">
              <span className="material-symbols-outlined text-[24px] text-white">architecture</span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-base tracking-tight text-white uppercase">
                  Master Store Studio
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-500/20 text-sky-300 border border-sky-400/30">
                  Standalone Portal
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Client Store: <strong className="text-slate-200">{identity.name || 'Al Sultan'}</strong></span>
                <span className="text-slate-600">•</span>
                <span className="text-slate-400 font-mono text-[11px]">Archetype: {universal.heroStyle || 'luxury_editorial'}</span>
              </div>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Direct Switcher to Storefront */}
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all flex items-center gap-1.5 shadow-xs"
              title="Open customer storefront in a new tab"
            >
              <span className="material-symbols-outlined text-[16px] text-sky-400">storefront</span>
              <span className="hidden md:inline">View Storefront</span>
              <span className="material-symbols-outlined text-[13px] text-slate-400">arrow_outward</span>
            </a>

            {/* Direct Switcher to Store Operations Admin */}
            <Link
              to="/admin"
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all flex items-center gap-1.5 shadow-xs"
              title="Open Store Operations Admin (Orders, Products, Customers)"
            >
              <span className="material-symbols-outlined text-[16px] text-amber-400">admin_panel_settings</span>
              <span className="hidden md:inline">Store Operations Admin</span>
            </Link>

            {/* JSON Export */}
            <button
              type="button"
              onClick={exportConfigJson}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all flex items-center gap-1 shadow-xs cursor-pointer"
              title="Export complete master configuration as JSON"
            >
              <span className="material-symbols-outlined text-[16px]">file_download</span>
              <span className="hidden lg:inline">Export JSON</span>
            </button>

            {/* JSON Import */}
            <label
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all flex items-center gap-1 shadow-xs cursor-pointer"
              title="Import master configuration JSON"
            >
              <span className="material-symbols-outlined text-[16px]">file_upload</span>
              <span className="hidden lg:inline">Import JSON</span>
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = (event) => importConfigJson(event.target.result);
                  reader.readAsText(file);
                }}
              />
            </label>

            {/* Primary Publish Changes Action */}
            <button
              type="button"
              data-testid="master-publish-btn"
              onClick={handleSaveAll}
              disabled={isPublishing}
              className="px-4 py-2 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white rounded-lg text-xs font-bold shadow-md shadow-sky-600/20 hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[18px]">
                {isPublishing ? 'sync' : 'cloud_upload'}
              </span>
              <span>{isPublishing ? 'Publishing...' : 'Publish Master Changes'}</span>
            </button>

            {/* Lock / Exit Master Studio Session */}
            <button
              type="button"
              onClick={async () => {
                await logout();
                toast.success('Master Studio session locked.');
              }}
              className="px-3 py-2 rounded-lg text-xs font-semibold bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-800/60 transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
              title="Lock Master Studio session and sign out"
            >
              <span className="material-symbols-outlined text-[16px]">lock</span>
              <span className="hidden sm:inline">Lock Studio</span>
            </button>
          </div>
        </div>

        {/* Studio Primary Navigation Tabs */}
        <div className="max-w-[1720px] mx-auto flex items-center gap-1 overflow-x-auto border-t border-slate-800/80 pt-2 pb-px">
          {[
            { id: 'theme', label: '🎨 Universal Design & UI Studio', icon: 'palette' },
            { id: 'identity', label: '🏷️ Store Identity & Branding', icon: 'badge' },
            { id: 'cloud', label: '☁️ Cloud & Database Integrations', icon: 'database' },
            { id: 'features', label: '⚙️ Modules & Store Features', icon: 'tune' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              data-testid={`master-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap rounded-t-lg cursor-pointer border-b-2 ${
                activeTab === tab.id
                  ? 'bg-slate-800/90 text-sky-400 border-sky-400'
                  : 'text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-800/40'
              }`}
            >
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </header>

      {/* ============================================================== */}
      {/* PORTAL MAIN CONTENT CANVAS                                     */}
      {/* ============================================================== */}
      <main className="flex-1 max-w-[1720px] w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-8">
        {/* ============================================================== */}
        {/* TAB 1: UNIVERSAL DESIGN & COMPLETE HOME PAGE DESIGN STUDIO    */}
        {/* ============================================================== */}
        {activeTab === 'theme' && (
          <div className="flex flex-col gap-8">
            {/* 1. UNIVERSAL DESIGN MASTER PRESETS (1-Click Transform) */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-sky-800 bg-sky-50 px-2.5 py-1 rounded-full border border-sky-200">
                    🌟 1-CLICK MASTER MORPH
                  </span>
                  <h2 className="font-headline text-lg sm:text-xl font-bold text-slate-900 mt-1">
                    Universal Design Presets (Full Store Morph)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Select a preset to instantaneously re-theme hero architecture, navigation style, card borders, shadows, button elevation, and typography across the entire webstore.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
                {Object.values(THEME_PRESETS).map(preset => {
                  const isActive = formData.theme?.activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`preset-card-${preset.id}`}
                      onClick={() => {
                        setFormData(prev => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            activePreset: preset.id,
                            ...preset,
                            universalArchetype: { ...preset.universalArchetype },
                            colors: { ...preset.colors },
                            typography: { ...preset.typography },
                            buttons: { ...preset.buttons },
                            cards: { ...preset.cards },
                            layout: { ...preset.layout }
                          }
                        }));
                        applyThemePreset(preset.id);
                      }}
                      className={`p-3.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer relative overflow-hidden group ${
                        isActive
                          ? 'border-sky-500 ring-2 ring-sky-500 shadow-md bg-sky-50/40'
                          : 'border-slate-200 hover:border-slate-400 bg-white hover:shadow-xs'
                      }`}
                    >
                      <div>
                        {/* Color Palette Samples */}
                        <div className="flex items-center gap-1.5 mb-2">
                          <span className="w-3.5 h-3.5 rounded-full border border-black/10 shadow-2xs" style={{ backgroundColor: preset.colors.primary }} />
                          <span className="w-3.5 h-3.5 rounded-full border border-black/10 shadow-2xs" style={{ backgroundColor: preset.colors.accent }} />
                          <span className="w-3.5 h-3.5 rounded-full border border-black/10 shadow-2xs" style={{ backgroundColor: preset.colors.background }} />
                          <span className="w-3.5 h-3.5 rounded-full border border-black/10 shadow-2xs" style={{ backgroundColor: preset.colors.headerBg }} />
                        </div>
                        <span className="font-bold text-xs text-slate-900 block leading-snug">{preset.name}</span>
                        <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{preset.description}</p>
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[9px] font-bold">
                        <span className="text-slate-400 font-mono">{preset.universalArchetype?.heroStyle?.replace('_', ' ')}</span>
                        {isActive && <span className="text-sky-600 uppercase tracking-wider font-extrabold">● Active</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. GRANULAR CUSTOMIZATION STUDIO CONTROLS */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
              {/* Sub-Tabs Selector */}
              <div className="flex items-center gap-1 border-b border-slate-200 px-4 pt-3 overflow-x-auto bg-slate-50/80">
                {[
                  { id: 'universal', label: '🌟 Universal Layout', icon: 'view_quilt' },
                  { id: 'hero', label: '🖼️ Hero Section', icon: 'view_carousel' },
                  { id: 'navbar', label: '🧭 Navigation Bar', icon: 'navigation' },
                  { id: 'buttons', label: '🔲 Button Border & Spacing', icon: 'smart_button' },
                  { id: 'cards', label: '🃏 Card Border & Shadows', icon: 'dashboard' },
                  { id: 'colors', label: '🎨 Color Palette', icon: 'palette' },
                  { id: 'typography', label: '🔤 Typography & Fonts', icon: 'text_fields' }
                ].map(sub => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setThemeSubTab(sub.id)}
                    className={`px-3.5 py-2 rounded-t-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      themeSubTab === sub.id
                        ? 'bg-white text-sky-700 border-t-2 border-t-sky-600 border-x border-slate-200 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <span>{sub.label}</span>
                  </button>
                ))}
              </div>

              {/* Sub-Tab Contents */}
              <div className="p-6">
                {/* SUB-TAB: UNIVERSAL LAYOUT */}
                {themeSubTab === 'universal' && (
                  <div className="flex flex-col gap-5">
                    <div>
                      <h3 className="font-headline text-base font-bold text-slate-900">Universal Home Page Layout Controls</h3>
                      <p className="text-xs text-slate-500">Configure global layout rhythms and select individual component archetypes.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Hero Section Archetype
                        </label>
                        <select
                          value={universal.heroStyle || 'luxury_editorial'}
                          onChange={(e) => handleArchetypeChange('heroStyle', e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium"
                        >
                          {UNIVERSAL_HERO_STYLES.map(h => (
                            <option key={h.id} value={h.id}>{h.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Navigation Bar Archetype
                        </label>
                        <select
                          value={universal.navbarStyle || 'classic_luxury'}
                          onChange={(e) => handleArchetypeChange('navbarStyle', e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium"
                        >
                          {UNIVERSAL_NAVBAR_STYLES.map(n => (
                            <option key={n.id} value={n.id}>{n.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Product Card Archetype
                        </label>
                        <select
                          value={universal.cardStyle || 'luxury_framed'}
                          onChange={(e) => handleArchetypeChange('cardStyle', e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium"
                        >
                          {UNIVERSAL_CARD_STYLES.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Section Rhythm Spacing
                        </label>
                        <select
                          value={layout.sectionRhythm || 'balanced'}
                          onChange={(e) => handleLayoutChange('sectionRhythm', e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium"
                        >
                          <option value="compact">Compact (28px rhythm - Dense & Modern)</option>
                          <option value="balanced">Balanced (64px rhythm - Standard Comfort)</option>
                          <option value="grand">Grand Luxury (120px rhythm - Spacious Editorial)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-TAB: HERO SECTION */}
                {themeSubTab === 'hero' && (
                  <div className="flex flex-col gap-5">
                    <div>
                      <h3 className="font-headline text-base font-bold text-slate-900">Hero Section Design Archetypes</h3>
                      <p className="text-xs text-slate-500">Choose the flagship hero stage that defines your store's first impression.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {UNIVERSAL_HERO_STYLES.map(hero => {
                        const isSelected = (universal.heroStyle || 'luxury_editorial') === hero.id;
                        return (
                          <div
                            key={hero.id}
                            onClick={() => handleArchetypeChange('heroStyle', hero.id)}
                            className={`p-4 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                              isSelected
                                ? 'border-sky-500 ring-2 ring-sky-500 bg-sky-50/30 shadow-sm'
                                : 'border-slate-200 hover:border-slate-400 bg-white'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-bold text-xs text-slate-900">{hero.name}</span>
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700">{hero.badge}</span>
                              </div>
                              <p className="text-[11px] text-slate-500 leading-relaxed">{hero.description}</p>
                            </div>
                            <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                              <span className="text-[10px] font-bold text-slate-400 font-mono">ID: {hero.id}</span>
                              {isSelected && <span className="text-sky-600 font-bold text-[11px] uppercase">Selected</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* SUB-TAB: NAVIGATION BAR */}
                {themeSubTab === 'navbar' && (
                  <div className="flex flex-col gap-5">
                    <div>
                      <h3 className="font-headline text-base font-bold text-slate-900">Navigation Bar Archetypes & Layout</h3>
                      <p className="text-xs text-slate-500">Select how the top header and navigation menu structure renders.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {UNIVERSAL_NAVBAR_STYLES.map(nav => {
                        const isSelected = (universal.navbarStyle || 'classic_luxury') === nav.id;
                        return (
                          <div
                            key={nav.id}
                            onClick={() => handleArchetypeChange('navbarStyle', nav.id)}
                            className={`p-4 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                              isSelected
                                ? 'border-sky-500 ring-2 ring-sky-500 bg-sky-50/30 shadow-sm'
                                : 'border-slate-200 hover:border-slate-400 bg-white'
                            }`}
                          >
                            <div>
                              <span className="font-bold text-xs text-slate-900 block mb-1">{nav.name}</span>
                              <p className="text-[11px] text-slate-500 leading-relaxed">{nav.description}</p>
                            </div>
                            <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                              <span className="text-[10px] font-bold text-slate-400 font-mono">ID: {nav.id}</span>
                              {isSelected && <span className="text-sky-600 font-bold text-[11px] uppercase">Selected</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* SUB-TAB: BUTTON BORDER & SPACING STUDIO */}
                {themeSubTab === 'buttons' && (
                  <div className="flex flex-col gap-5">
                    <div>
                      <h3 className="font-headline text-base font-bold text-slate-900">Button Border, Radius & Spacing Studio</h3>
                      <p className="text-xs text-slate-500">Fine-tune button border widths, styles, colors, padding, and corner curvature across the entire storefront.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Border Width */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Button Border Width
                        </label>
                        <select
                          value={buttons.borderWidth || '1px'}
                          onChange={(e) => handleButtonChange('borderWidth', e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium"
                        >
                          <option value="0px">0px (No Border / Flat)</option>
                          <option value="1px">1px (Hairline Clean)</option>
                          <option value="2px">2px (Medium Contrast)</option>
                          <option value="3px">3px (Bold Statement)</option>
                        </select>
                      </div>

                      {/* Border Style */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Button Border Style
                        </label>
                        <select
                          value={buttons.borderStyle || 'solid'}
                          onChange={(e) => handleButtonChange('borderStyle', e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium"
                        >
                          <option value="solid">Solid (Classic Standard)</option>
                          <option value="dashed">Dashed (Artisanal Craft)</option>
                          <option value="double">Double (Regal Heritage)</option>
                          <option value="none">None (Borderless)</option>
                        </select>
                      </div>

                      {/* Border Color */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Button Border Color
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={buttons.borderColor?.startsWith('#') ? buttons.borderColor : '#C5A059'}
                            onChange={(e) => handleButtonChange('borderColor', e.target.value)}
                            className="w-10 h-10 rounded-lg cursor-pointer border p-0.5"
                          />
                          <input
                            type="text"
                            value={buttons.borderColor || '#C5A059'}
                            onChange={(e) => handleButtonChange('borderColor', e.target.value)}
                            className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono"
                          />
                        </div>
                      </div>

                      {/* Corner Radius */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Button Corner Radius
                        </label>
                        <select
                          value={buttons.borderRadius || '14px'}
                          onChange={(e) => handleButtonChange('borderRadius', e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium"
                        >
                          <option value="0px">Sharp 0px (High Fashion & Brutalist)</option>
                          <option value="4px">Subtle 4px (Clean Classic)</option>
                          <option value="8px">Modern 8px (Contemporary)</option>
                          <option value="14px">Luxury 14px (Al Sultan Curve)</option>
                          <option value="9999px">Full Pill (Organic & Friendly)</option>
                        </select>
                      </div>

                      {/* Button Spacing / Padding */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Button Spacing / Padding
                        </label>
                        <select
                          value={buttons.spacing || 'standard'}
                          onChange={(e) => handleButtonChange('spacing', e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium"
                        >
                          <option value="compact">Compact (Tighter padding for dense UI)</option>
                          <option value="standard">Standard (Balanced luxury spacing)</option>
                          <option value="spacious">Spacious (Generous grand padding)</option>
                        </select>
                      </div>

                      {/* Button Shadow */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Button Elevation / Shadow
                        </label>
                        <select
                          value={buttons.shadow || 'none'}
                          onChange={(e) => handleButtonChange('shadow', e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium"
                        >
                          <option value="none">None (100% Flat aesthetic)</option>
                          <option value="sm">Soft Subtle Shadow (2px lift)</option>
                          <option value="md">Medium Elevated (6px shadow)</option>
                          <option value="lg">Deep Floating (14px luxury elevation)</option>
                          <option value="glow">Gold Ambient Glow (18px radiant halo)</option>
                        </select>
                      </div>

                      {/* Text Transform */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Button Text Transform
                        </label>
                        <select
                          value={buttons.textTransform || 'uppercase'}
                          onChange={(e) => handleButtonChange('textTransform', e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium"
                        >
                          <option value="uppercase">UPPERCASE (e.g. ADD TO BAG)</option>
                          <option value="capitalize">Capitalize Each Word (e.g. Add To Bag)</option>
                          <option value="none">Standard Sentence Case (e.g. Add to bag)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-TAB: CARD BORDER & SHADOW STUDIO */}
                {themeSubTab === 'cards' && (
                  <div className="flex flex-col gap-5">
                    <div>
                      <h3 className="font-headline text-base font-bold text-slate-900">Card Border, Curvature & Elevation Studio</h3>
                      <p className="text-xs text-slate-500">Pick a complete card archetype preset or customize fine-grained border widths, styles, curvature, elevation shadows, and inner padding.</p>
                    </div>

                    {/* Quick Card Archetype Presets */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        1-Click Product Card Archetype
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {UNIVERSAL_CARD_STYLES.map(cardStyleOpt => {
                          const isSelected = (universal.cardStyle || 'luxury_framed') === cardStyleOpt.id;
                          return (
                            <button
                              key={cardStyleOpt.id}
                              type="button"
                              onClick={() => handleArchetypeChange('cardStyle', cardStyleOpt.id)}
                              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                                isSelected
                                  ? 'border-sky-500 ring-2 ring-sky-500 bg-sky-50/30 shadow-xs'
                                  : 'border-slate-200 hover:border-slate-400 bg-white'
                              }`}
                            >
                              <div>
                                <span className="font-bold text-xs text-slate-900 block leading-snug">{cardStyleOpt.name}</span>
                                <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">{cardStyleOpt.description}</p>
                              </div>
                              <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[9px] font-bold">
                                <span className="font-mono text-slate-400">{cardStyleOpt.id}</span>
                                <span className={isSelected ? 'text-sky-600 uppercase tracking-wider font-extrabold' : 'text-slate-500'}>
                                  {isSelected ? '● Active' : 'Apply'}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Granular Card Styling Overrides
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Card Border Width */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Card Border Width
                        </label>
                        <select
                          value={cards.borderWidth || '1px'}
                          onChange={(e) => handleCardChange('borderWidth', e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium"
                        >
                          <option value="0px">0px (Borderless)</option>
                          <option value="1px">1px (Hairline Outline)</option>
                          <option value="2px">2px (Defined Outline)</option>
                          <option value="3px">3px (Chunky Brutalist)</option>
                        </select>
                      </div>

                      {/* Card Border Style */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Card Border Style
                        </label>
                        <select
                          value={cards.borderStyle || 'solid'}
                          onChange={(e) => handleCardChange('borderStyle', e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium"
                        >
                          <option value="solid">Solid</option>
                          <option value="dashed">Dashed Outline</option>
                          <option value="none">None</option>
                        </select>
                      </div>

                      {/* Card Border Color */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Card Border Color
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={cards.borderColor?.startsWith('#') ? cards.borderColor : '#D4AF37'}
                            onChange={(e) => handleCardChange('borderColor', e.target.value)}
                            className="w-10 h-10 rounded-lg cursor-pointer border p-0.5"
                          />
                          <input
                            type="text"
                            value={cards.borderColor || 'rgba(212, 175, 55, 0.28)'}
                            onChange={(e) => handleCardChange('borderColor', e.target.value)}
                            className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono"
                          />
                        </div>
                      </div>

                      {/* Card Corner Radius */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Card Corner Radius
                        </label>
                        <select
                          value={cards.borderRadius || '16px'}
                          onChange={(e) => handleCardChange('borderRadius', e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium"
                        >
                          <option value="0px">Sharp 0px (Brutalist / Modern Grid)</option>
                          <option value="8px">Subtle 8px (Contemporary)</option>
                          <option value="16px">Modern 16px (Standard Luxury)</option>
                          <option value="24px">Curved 24px (Soft Organic)</option>
                          <option value="32px">Ultra-Round 32px (Playful & Friendly)</option>
                        </select>
                      </div>

                      {/* Card Shadow */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Card Elevation / Shadow
                        </label>
                        <select
                          value={cards.shadow || 'sm'}
                          onChange={(e) => handleCardChange('shadow', e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium"
                        >
                          <option value="none">None (100% Flat aesthetic)</option>
                          <option value="flat">Minimal Hairline (2px subtle border shadow)</option>
                          <option value="sm">Soft Subtle Lift (4px elevation)</option>
                          <option value="md">Elevated Medium (10px clean shadow)</option>
                          <option value="lg">Deep Floating (18px high-elevation luxury)</option>
                          <option value="luxury">Luxury Ambient Glow (Gold radiant halo)</option>
                        </select>
                      </div>

                      {/* Card Padding */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Card Inner Padding
                        </label>
                        <select
                          value={cards.padding || 'comfortable'}
                          onChange={(e) => handleCardChange('padding', e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs bg-white font-medium"
                        >
                          <option value="compact">Compact (12px padding — dense & modern)</option>
                          <option value="comfortable">Comfortable (18px padding — standard luxury)</option>
                          <option value="spacious">Spacious (26px padding — generous grand spacing)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-TAB: COLOR PALETTE */}
                {themeSubTab === 'colors' && (
                  <div className="flex flex-col gap-5">
                    <div>
                      <h3 className="font-headline text-base font-bold text-slate-900">Storefront Color Palette</h3>
                      <p className="text-xs text-slate-500">Customize brand pigments that propagate across all buttons, navigation, and accents.</p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {[
                        { key: 'primary', label: 'Primary Accent' },
                        { key: 'primaryHover', label: 'Primary Hover' },
                        { key: 'secondary', label: 'Secondary Accent' },
                        { key: 'accent', label: 'Accent / Highlight' },
                        { key: 'background', label: 'Body Background' },
                        { key: 'surface', label: 'Surface / Containers' },
                        { key: 'cardBg', label: 'Product Card Surface' },
                        { key: 'headerBg', label: 'Header Background' },
                        { key: 'headerTickerBg', label: 'Ticker Background' },
                        { key: 'headerText', label: 'Header Text' },
                        { key: 'textPrimary', label: 'Text Primary' },
                        { key: 'textMuted', label: 'Text Muted' }
                      ].map(col => (
                        <div key={col.key}>
                          <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1.5">{col.label}</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={colors[col.key]?.startsWith('#') ? colors[col.key] : '#58111A'}
                              onChange={(e) => handleColorChange(col.key, e.target.value)}
                              className="w-10 h-10 rounded-lg cursor-pointer border p-0.5"
                            />
                            <input
                              type="text"
                              value={colors[col.key] || ''}
                              onChange={(e) => handleColorChange(col.key, e.target.value)}
                              className="w-24 px-2 py-1.5 border border-slate-300 rounded-lg text-xs font-mono"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* SUB-TAB: TYPOGRAPHY */}
                {themeSubTab === 'typography' && (
                  <div className="flex flex-col gap-5">
                    <div>
                      <h3 className="font-headline text-base font-bold text-slate-900">Storefront Typography</h3>
                      <p className="text-xs text-slate-500">Select Google Fonts pairs loaded dynamically on the webstore.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Headings Font Family
                        </label>
                        <select
                          value={typography.fontHeadline || 'EB Garamond'}
                          onChange={(e) => handleTypographyChange('fontHeadline', e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"
                        >
                          <option value="EB Garamond">EB Garamond (Editorial Luxury Serif)</option>
                          <option value="Playfair Display">Playfair Display (High-Fashion Serif)</option>
                          <option value="Cinzel">Cinzel (Imperial Roman Serif)</option>
                          <option value="Inter">Inter (Clean Modern Sans-Serif)</option>
                          <option value="Plus Jakarta Sans">Plus Jakarta Sans (Contemporary Tech Sans)</option>
                          <option value="Montserrat">Montserrat (Geometric Sans)</option>
                          <option value="Amiri">Amiri (Classical Arabic Serif)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Body & Labels Font Family
                        </label>
                        <select
                          value={typography.fontBody || 'Manrope'}
                          onChange={(e) => handleTypographyChange('fontBody', e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white"
                        >
                          <option value="Manrope">Manrope (Modern Geometric Sans)</option>
                          <option value="Inter">Inter (Ultra-Legible Sans)</option>
                          <option value="Outfit">Outfit (Friendly Organic Sans)</option>
                          <option value="Roboto">Roboto (Clean Neutral Sans)</option>
                          <option value="Open Sans">Open Sans (Balanced Humanist Sans)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 3. COMPLETE HOME PAGE DESIGN LIVE PREVIEW */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-headline text-lg font-bold text-slate-900">Complete Home Page Live Design Preview</h3>
                  <p className="text-xs text-slate-500">
                    Instant real-time rendering of your hero section, navigation bar, button borders, card borders, and product cards before publishing.
                  </p>
                </div>
              </div>

              {/* LIVE PREVIEW COMPONENT */}
              <HomePagePreview config={formData} />
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: STORE IDENTITY & BRANDING                               */}
        {/* ============================================================== */}
        {activeTab === 'identity' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-5">
              <h3 className="font-headline text-base font-bold text-slate-900 border-b pb-2">Core Store Identity</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Store Public Name *
                  </label>
                  <input
                    type="text"
                    value={formData.identity?.name || ''}
                    onChange={(e) => handleInputChange('identity', 'name', e.target.value)}
                    placeholder="e.g. Al Sultan"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Legal / Corporate Entity Name
                  </label>
                  <input
                    type="text"
                    value={formData.identity?.legalName || ''}
                    onChange={(e) => handleInputChange('identity', 'legalName', e.target.value)}
                    placeholder="e.g. Al Sultan Confectionery LLC"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Brand Tagline / Descriptor
                  </label>
                  <input
                    type="text"
                    value={formData.identity?.tagline || ''}
                    onChange={(e) => handleInputChange('identity', 'tagline', e.target.value)}
                    placeholder="Haute Confectionery & Honey • Dubai"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Default Base Currency
                  </label>
                  <select
                    value={formData.identity?.defaultCurrency || 'AED'}
                    onChange={(e) => handleInputChange('identity', 'defaultCurrency', e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white"
                  >
                    <option value="AED">AED — United Arab Emirates Dirham</option>
                    <option value="USD">USD — US Dollar ($)</option>
                    <option value="EUR">EUR — Euro (€)</option>
                    <option value="SAR">SAR — Saudi Riyal</option>
                    <option value="GBP">GBP — British Pound (£)</option>
                    <option value="INR">INR — Indian Rupee (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Customer Support Phone
                  </label>
                  <input
                    type="text"
                    value={formData.identity?.contactPhone || ''}
                    onChange={(e) => handleInputChange('identity', 'contactPhone', e.target.value)}
                    placeholder="+971 4 800 SULTAN"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    WhatsApp Concierge Number
                  </label>
                  <input
                    type="text"
                    value={formData.identity?.whatsappNumber || ''}
                    onChange={(e) => handleInputChange('identity', 'whatsappNumber', e.target.value)}
                    placeholder="+971501234567"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Origin City / Base
                  </label>
                  <input
                    type="text"
                    value={formData.identity?.originCity || ''}
                    onChange={(e) => handleInputChange('identity', 'originCity', e.target.value)}
                    placeholder="e.g. Dubai or Paris"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Logo & Favicon Assets */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              {/* Logo Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700">Store Crest / Brand Logo</h4>
                <div className="p-4 bg-slate-50 rounded-xl flex items-center justify-center border border-dashed border-slate-300 min-h-[120px]">
                  {formData.identity?.logoUrl ? (
                    <img src={formData.identity.logoUrl} alt="Store Logo" className="max-h-16 w-auto object-contain" />
                  ) : (
                    <span className="text-xs text-slate-400">No logo uploaded yet</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex-1 py-2 px-3 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-xl text-xs font-bold text-center cursor-pointer transition-all">
                    <span>{uploadingLogo ? 'Uploading to Cloudinary...' : 'Upload New Logo'}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} disabled={uploadingLogo} />
                  </label>
                  {formData.identity?.logoUrl && (
                    <button
                      type="button"
                      onClick={() => handleInputChange('identity', 'logoUrl', '')}
                      className="p-2 border border-slate-200 rounded-xl hover:bg-rose-50 text-rose-600 transition-all cursor-pointer"
                      title="Reset Logo"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Favicon Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700">Browser Favicon</h4>
                <div className="p-4 bg-slate-50 rounded-xl flex items-center justify-center border border-dashed border-slate-300 min-h-[80px]">
                  {formData.identity?.faviconUrl ? (
                    <img src={formData.identity.faviconUrl} alt="Store Favicon" className="w-8 h-8 object-contain" />
                  ) : (
                    <span className="text-xs text-slate-400">No favicon uploaded</span>
                  )}
                </div>
                <label className="py-2 px-3 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-xl text-xs font-bold text-center cursor-pointer transition-all">
                  <span>{uploadingFavicon ? 'Uploading...' : 'Upload Favicon'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleFaviconUpload} disabled={uploadingFavicon} />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: CLOUD & DATABASE INTEGRATIONS                           */}
        {/* ============================================================== */}
        {activeTab === 'cloud' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Firebase Configuration Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4">
              <div className="flex items-center gap-3 border-b pb-3">
                <span className="material-symbols-outlined text-amber-500 text-2xl">local_fire_department</span>
                <div>
                  <h3 className="font-headline text-base font-bold text-slate-900">Firebase Firestore Database</h3>
                  <p className="text-xs text-slate-500">Connected database storing orders, products, customers, and master store configs.</p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Firebase Project ID
                  </label>
                  <input
                    type="text"
                    value={formData.firebase?.projectId || import.meta.env.VITE_FIREBASE_PROJECT_ID || 'master-template-engine'}
                    onChange={(e) => handleInputChange('firebase', 'projectId', e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm font-mono bg-slate-50 text-slate-800"
                    placeholder="master-template-engine"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Auth Domain
                  </label>
                  <input
                    type="text"
                    value={formData.firebase?.authDomain || import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'master-template-engine.firebaseapp.com'}
                    onChange={(e) => handleInputChange('firebase', 'authDomain', e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm font-mono bg-slate-50 text-slate-800"
                    placeholder="master-template-engine.firebaseapp.com"
                  />
                </div>

                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5 text-xs text-emerald-800 mt-2">
                  <span className="material-symbols-outlined text-emerald-600">verified</span>
                  <span>Active Firestore Connection: <strong>{import.meta.env.VITE_FIREBASE_PROJECT_ID || 'master-template-engine'}</strong> is ready.</span>
                </div>
              </div>
            </div>

            {/* Cloudinary Media Engine Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4">
              <div className="flex items-center gap-3 border-b pb-3">
                <span className="material-symbols-outlined text-sky-500 text-2xl">cloud_upload</span>
                <div>
                  <h3 className="font-headline text-base font-bold text-slate-900">Cloudinary CDN & Media Engine</h3>
                  <p className="text-xs text-slate-500">Global CDN for optimized product imagery and client brand assets.</p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Cloud Name
                  </label>
                  <input
                    type="text"
                    value={formData.cloudinary?.cloudName || ''}
                    onChange={(e) => handleInputChange('cloudinary', 'cloudName', e.target.value)}
                    placeholder="e.g. your-cloud-name"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Unsigned Upload Preset
                  </label>
                  <input
                    type="text"
                    value={formData.cloudinary?.uploadPreset || ''}
                    onChange={(e) => handleInputChange('cloudinary', 'uploadPreset', e.target.value)}
                    placeholder="e.g. master_store_preset"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm font-mono"
                  />
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={handleTestCloudinary}
                    disabled={testingCloudinary}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {testingCloudinary ? 'sync' : 'network_check'}
                    </span>
                    <span>{testingCloudinary ? 'Testing...' : 'Test Cloudinary Connection'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 4: MODULES & FEATURES TOGGLES                              */}
        {/* ============================================================== */}
        {activeTab === 'features' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-5">
            <div>
              <h3 className="font-headline text-base font-bold text-slate-900">Client Store Feature Toggles</h3>
              <p className="text-xs text-slate-500">Enable or disable specialized e-commerce modules for the active client webstore.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { key: 'giftBoxModule', title: '🎁 Bespoke Gift Box Atelier', desc: 'Allows customers to construct customized luxury gift coffrets.' },
                { key: 'conciergeModule', title: '🍷 Sommelier Tasting Concierge', desc: 'Dedicated booking inquiries for honey & tasting sommelier sessions.' },
                { key: 'reviewsModule', title: '⭐ Customer Reviews & Ratings', desc: 'Public customer feedback and product star ratings.' },
                { key: 'wishlistModule', title: '❤️ VIP Wishlist & Collections', desc: 'Persistent customer favorite product wishlist.' },
                { key: 'multiCurrency', title: '💱 Multi-Currency Switcher', desc: 'Real-time conversion across AED, USD, EUR, SAR, GBP, INR.' },
                { key: 'multiLanguage', title: '🌐 Bilingual English & Arabic', desc: 'Instant RTL / LTR layout and language toggling.' },
                { key: 'coupons', title: '🏷️ Discount & Promo Engine', desc: 'Checkout promo code validation and discount calculation.' }
              ].map(feat => {
                const isEnabled = formData.features?.[feat.key] !== false;
                return (
                  <div
                    key={feat.key}
                    onClick={() => handleFeatureToggle(feat.key)}
                    className={`p-4 rounded-xl border flex items-start justify-between cursor-pointer transition-all ${
                      isEnabled
                        ? 'border-sky-500 bg-sky-50/20 shadow-xs'
                        : 'border-slate-200 bg-slate-50/50 opacity-70'
                    }`}
                  >
                    <div className="pr-3">
                      <span className="font-bold text-xs text-slate-900 block mb-1">{feat.title}</span>
                      <p className="text-[11px] text-slate-500 leading-relaxed">{feat.desc}</p>
                    </div>
                    <div className={`w-9 h-5 rounded-full flex items-center transition-colors p-0.5 ${isEnabled ? 'bg-sky-600 justify-end' : 'bg-slate-300 justify-start'}`}>
                      <div className="w-4 h-4 rounded-full bg-white shadow-xs" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default MasterTemplatePortal;

