import React, { useState } from 'react';
import { useStoreConfig } from '../../context/StoreConfigContext';
import { testCloudinaryConnection, uploadImageToCloudinary } from '../../services/cloudinary';
import { HomePagePreview } from '../../components/admin/HomePagePreview';
import {
  UNIVERSAL_HERO_STYLES,
  UNIVERSAL_NAVBAR_STYLES,
  UNIVERSAL_CARD_STYLES,
  CARD_ARCHETYPE_PRESETS,
  SECTION_RHYTHM_MAP,
  THEME_PRESETS
} from '../../config/store.config';
import toast from 'react-hot-toast';

const StoreSettings = () => {
  const {
    storeConfig,
    updateStoreConfig,
    applyThemePreset,
    exportConfigJson,
    importConfigJson
  } = useStoreConfig();

  const [activeTab, setActiveTab] = useState('theme'); // Default to theme studio
  const [themeSubTab, setThemeSubTab] = useState('universal'); // 'universal' | 'hero' | 'navbar' | 'buttons' | 'cards' | 'colors' | 'typography'
  const [formData, setFormData] = useState(storeConfig);
  const [isPublishing, setIsPublishing] = useState(false);
  const [testingCloudinary, setTestingCloudinary] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);

  // Sync formData if external storeConfig updates
  React.useEffect(() => {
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

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto pb-16 px-4 sm:px-6">
      {/* TOP HEADER & ACTION BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-2xl text-[#111827]">palette</span>
            <h1 className="font-headline text-2xl sm:text-3xl font-bold text-[#1A1414]">
              Master Store Studio & Universal Designer
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Transform complete Home page designs, navigation archetypes, hero sections, button borders, and card styling with real-time preview.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2 border rounded-xl text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 transition-all flex items-center gap-1.5 shadow-xs"
          >
            <span className="material-symbols-outlined text-[16px]">visibility</span>
            <span>View Live Store</span>
          </a>

          <button
            type="button"
            onClick={exportConfigJson}
            className="px-3 py-2 border rounded-xl text-xs font-bold text-gray-600 bg-white hover:bg-gray-50 transition-all flex items-center gap-1 shadow-xs"
            title="Export complete configuration as JSON"
          >
            <span className="material-symbols-outlined text-[16px]">file_download</span>
            <span className="hidden md:inline">Export</span>
          </button>

          <label
            className="px-3 py-2 border rounded-xl text-xs font-bold text-gray-600 bg-white hover:bg-gray-50 transition-all flex items-center gap-1 shadow-xs cursor-pointer"
            title="Import configuration JSON"
          >
            <span className="material-symbols-outlined text-[16px]">file_upload</span>
            <span className="hidden md:inline">Import</span>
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

          {/* Primary Save Button */}
          <button
            type="button"
            data-testid="publish-changes-btn"
            onClick={handleSaveAll}
            disabled={isPublishing}
            className="px-5 py-2.5 bg-[#8B5A2B] hover:bg-[#6F441F] text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[16px]">
              {isPublishing ? 'sync' : 'check_circle'}
            </span>
            <span>{isPublishing ? 'Publishing...' : 'Publish Changes'}</span>
          </button>
        </div>
      </div>

      {/* PRIMARY TAB NAVIGATION */}
      <div className="flex items-center gap-2 border-b border-gray-200 overflow-x-auto pb-px">
        {[
          { id: 'theme', label: '🎨 Universal Design & UI Studio', icon: 'design_services' },
          { id: 'identity', label: '🏷️ Store Identity & Branding', icon: 'storefront' },
          { id: 'cloud', label: '☁️ Cloud Integrations (Firebase & Cloudinary)', icon: 'cloud' },
          { id: 'features', label: '⚙️ Modules & Features', icon: 'toggle_on' }
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'border-[#111827] text-[#111827]'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ============================================================== */}
      {/* TAB 1: UNIVERSAL DESIGN & COMPLETE HOME PAGE DESIGN STUDIO    */}
      {/* ============================================================== */}
      {activeTab === 'theme' && (
        <div className="flex flex-col gap-8">
          {/* 1. UNIVERSAL DESIGN MASTER PRESETS (1-Click Transform) */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                  🌟 MASTER ARCHETYPE
                </span>
                <h2 className="font-headline text-lg sm:text-xl font-bold text-[#1A1414] mt-1">
                  Universal Design Presets (Full Store Morph)
                </h2>
                <p className="text-xs text-gray-500">
                  One click completely changes the whole Home page design archetype (Hero layout, Navigation bar, Card borders, Button spacing, Colors, and Typography).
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
                        ? 'border-[#111827] ring-2 ring-[#111827] shadow-md bg-[#F8F8F7]'
                        : 'border-gray-200 hover:border-gray-400 bg-white hover:shadow-xs'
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
                      <span className="font-bold text-xs text-[#1A1414] block leading-snug">{preset.name}</span>
                      <p className="text-[10px] text-gray-500 mt-1 line-clamp-2 leading-relaxed">{preset.description}</p>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between text-[9px] font-bold">
                      <span className="text-gray-400 font-mono">{preset.universalArchetype?.heroStyle?.replace('_', ' ')}</span>
                      {isActive && <span className="text-[#111827] uppercase tracking-wider font-extrabold">Active</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. GRANULAR CUSTOMIZATION STUDIO CONTROLS */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
            {/* Sub-Tabs Selector */}
            <div className="flex items-center gap-1 border-b border-gray-200 px-4 pt-3 overflow-x-auto bg-gray-50/70">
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
                      ? 'bg-white text-[#111827] border-t-2 border-t-[#111827] border-x border-gray-200 shadow-2xs'
                      : 'text-gray-500 hover:text-gray-800'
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
                    <h3 className="font-headline text-base font-bold text-[#1A1414]">Universal Home Page Layout Controls</h3>
                    <p className="text-xs text-gray-500">Configure global layout rhythms and select individual component archetypes.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Hero Section Archetype
                      </label>
                      <select
                        value={universal.heroStyle || 'luxury_editorial'}
                        onChange={(e) => handleArchetypeChange('heroStyle', e.target.value)}
                        className="w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium"
                      >
                        {UNIVERSAL_HERO_STYLES.map(h => (
                          <option key={h.id} value={h.id}>{h.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Navigation Bar Archetype
                      </label>
                      <select
                        value={universal.navbarStyle || 'classic_luxury'}
                        onChange={(e) => handleArchetypeChange('navbarStyle', e.target.value)}
                        className="w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium"
                      >
                        {UNIVERSAL_NAVBAR_STYLES.map(n => (
                          <option key={n.id} value={n.id}>{n.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Product Card Archetype
                      </label>
                      <select
                        value={universal.cardStyle || 'luxury_framed'}
                        onChange={(e) => handleArchetypeChange('cardStyle', e.target.value)}
                        className="w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium"
                      >
                        {UNIVERSAL_CARD_STYLES.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Section Rhythm Spacing
                      </label>
                      <select
                        value={layout.sectionRhythm || 'balanced'}
                        onChange={(e) => handleLayoutChange('sectionRhythm', e.target.value)}
                        className="w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium"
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
                    <h3 className="font-headline text-base font-bold text-[#1A1414]">Hero Section Design Archetypes</h3>
                    <p className="text-xs text-gray-500">Choose the flagship hero stage that defines your store's first impression.</p>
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
                              ? 'border-[#111827] ring-2 ring-[#111827] bg-[#F8F8F7] shadow-sm'
                              : 'border-gray-200 hover:border-gray-400 bg-white'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-bold text-xs text-[#1A1414]">{hero.name}</span>
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gray-100 text-gray-700">{hero.badge}</span>
                            </div>
                            <p className="text-[11px] text-gray-500 leading-relaxed">{hero.description}</p>
                          </div>
                          <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                            <span className="text-[10px] font-bold text-gray-400 font-mono">ID: {hero.id}</span>
                            {isSelected && <span className="text-[#111827] font-bold text-[11px] uppercase">Selected</span>}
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
                    <h3 className="font-headline text-base font-bold text-[#1A1414]">Navigation Bar Archetypes & Layout</h3>
                    <p className="text-xs text-gray-500">Select how the top header and navigation menu structure renders.</p>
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
                              ? 'border-[#111827] ring-2 ring-[#111827] bg-[#F8F8F7] shadow-sm'
                              : 'border-gray-200 hover:border-gray-400 bg-white'
                          }`}
                        >
                          <div>
                            <span className="font-bold text-xs text-[#1A1414] block mb-1">{nav.name}</span>
                            <p className="text-[11px] text-gray-500 leading-relaxed">{nav.description}</p>
                          </div>
                          <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                            <span className="text-[10px] font-bold text-gray-400 font-mono">ID: {nav.id}</span>
                            {isSelected && <span className="text-[#111827] font-bold text-[11px] uppercase">Selected</span>}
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
                    <h3 className="font-headline text-base font-bold text-[#1A1414]">Button Border, Radius & Spacing Studio</h3>
                    <p className="text-xs text-gray-500">Fine-tune button border widths, styles, colors, padding, and corner curvature across the entire storefront.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Border Width */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Button Border Width
                      </label>
                      <select
                        value={buttons.borderWidth || '1px'}
                        onChange={(e) => handleButtonChange('borderWidth', e.target.value)}
                        className="w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium"
                      >
                        <option value="0px">0px (No Border / Flat)</option>
                        <option value="1px">1px (Hairline Clean)</option>
                        <option value="2px">2px (Medium Contrast)</option>
                        <option value="3px">3px (Bold Statement)</option>
                      </select>
                    </div>

                    {/* Border Style */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Button Border Style
                      </label>
                      <select
                        value={buttons.borderStyle || 'solid'}
                        onChange={(e) => handleButtonChange('borderStyle', e.target.value)}
                        className="w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium"
                      >
                        <option value="solid">Solid (Classic Standard)</option>
                        <option value="dashed">Dashed (Artisanal Craft)</option>
                        <option value="double">Double (Regal Heritage)</option>
                        <option value="none">None (Borderless)</option>
                      </select>
                    </div>

                    {/* Border Color */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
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
                          className="flex-1 px-3 py-2 border rounded-lg text-xs font-mono"
                        />
                      </div>
                    </div>

                    {/* Corner Radius */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Button Corner Radius
                      </label>
                      <select
                        value={buttons.borderRadius || '14px'}
                        onChange={(e) => handleButtonChange('borderRadius', e.target.value)}
                        className="w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium"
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
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Button Spacing / Padding
                      </label>
                      <select
                        value={buttons.spacing || 'standard'}
                        onChange={(e) => handleButtonChange('spacing', e.target.value)}
                        className="w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium"
                      >
                        <option value="compact">Compact (Tighter padding for dense UI)</option>
                        <option value="standard">Standard (Balanced luxury spacing)</option>
                        <option value="spacious">Spacious (Generous grand padding)</option>
                      </select>
                    </div>

                    {/* Button Shadow */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Button Elevation / Shadow
                      </label>
                      <select
                        value={buttons.shadow || 'none'}
                        onChange={(e) => handleButtonChange('shadow', e.target.value)}
                        className="w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium"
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
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Button Text Transform
                      </label>
                      <select
                        value={buttons.textTransform || 'uppercase'}
                        onChange={(e) => handleButtonChange('textTransform', e.target.value)}
                        className="w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium"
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
                    <h3 className="font-headline text-base font-bold text-[#1A1414]">Card Border, Curvature & Elevation Studio</h3>
                    <p className="text-xs text-gray-500">Pick a complete card archetype preset or customize fine-grained border widths, styles, curvature, and drop shadows.</p>
                  </div>

                  {/* Quick Card Archetype Presets */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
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
                                ? 'border-[#111827] ring-2 ring-[#111827] bg-[#F8F8F7] shadow-xs'
                                : 'border-gray-200 hover:border-gray-400 bg-white'
                            }`}
                          >
                            <div>
                              <span className="font-bold text-xs text-[#1A1414] block leading-snug">{cardStyleOpt.name}</span>
                              <p className="text-[10px] text-gray-500 mt-1 leading-relaxed">{cardStyleOpt.description}</p>
                            </div>
                            <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between text-[9px] font-bold">
                              <span className="font-mono text-gray-400">{cardStyleOpt.id}</span>
                              <span className={isSelected ? 'text-[#111827] uppercase tracking-wider font-extrabold' : 'text-gray-500'}>
                                {isSelected ? '● Active' : 'Apply'}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                      Granular Card Styling Overrides
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Card Border Width */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Card Border Width
                      </label>
                      <select
                        value={cards.borderWidth || '1px'}
                        onChange={(e) => handleCardChange('borderWidth', e.target.value)}
                        className="w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium"
                      >
                        <option value="0px">0px (Borderless)</option>
                        <option value="1px">1px (Hairline Outline)</option>
                        <option value="2px">2px (Defined Outline)</option>
                        <option value="3px">3px (Chunky Brutalist)</option>
                      </select>
                    </div>

                    {/* Card Border Style */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Card Border Style
                      </label>
                      <select
                        value={cards.borderStyle || 'solid'}
                        onChange={(e) => handleCardChange('borderStyle', e.target.value)}
                        className="w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium"
                      >
                        <option value="solid">Solid</option>
                        <option value="dashed">Dashed Outline</option>
                        <option value="none">None</option>
                      </select>
                    </div>

                    {/* Card Border Color */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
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
                          className="flex-1 px-3 py-2 border rounded-lg text-xs font-mono"
                        />
                      </div>
                    </div>

                    {/* Card Corner Radius */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Card Corner Radius
                      </label>
                      <select
                        value={cards.borderRadius || '16px'}
                        onChange={(e) => handleCardChange('borderRadius', e.target.value)}
                        className="w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium"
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
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Card Elevation / Shadow
                      </label>
                      <select
                        value={cards.shadow || 'sm'}
                        onChange={(e) => handleCardChange('shadow', e.target.value)}
                        className="w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium"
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
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Card Inner Padding
                      </label>
                      <select
                        value={cards.padding || 'comfortable'}
                        onChange={(e) => handleCardChange('padding', e.target.value)}
                        className="w-full px-3.5 py-2.5 border rounded-xl text-xs bg-white font-medium"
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
                    <h3 className="font-headline text-base font-bold text-[#1A1414]">Storefront Color Palette</h3>
                    <p className="text-xs text-gray-500">Customize brand pigments that propagate across all buttons, navigation, and accents.</p>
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
                        <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1.5">{col.label}</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={colors[col.key]?.startsWith('#') ? colors[col.key] : '#111827'}
                            onChange={(e) => handleColorChange(col.key, e.target.value)}
                            className="w-10 h-10 rounded-lg cursor-pointer border p-0.5"
                          />
                          <input
                            type="text"
                            value={colors[col.key] || ''}
                            onChange={(e) => handleColorChange(col.key, e.target.value)}
                            className="w-24 px-2 py-1.5 border rounded-lg text-xs font-mono"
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
                    <h3 className="font-headline text-base font-bold text-[#1A1414]">Storefront Typography</h3>
                    <p className="text-xs text-gray-500">Select Google Fonts pairs loaded dynamically on the webstore.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Headings Font Family
                      </label>
                      <select
                        value={typography.fontHeadline || 'EB Garamond'}
                        onChange={(e) => handleTypographyChange('fontHeadline', e.target.value)}
                        className="w-full px-3.5 py-2.5 border rounded-xl text-sm bg-white"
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
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Body & Labels Font Family
                      </label>
                      <select
                        value={typography.fontBody || 'Manrope'}
                        onChange={(e) => handleTypographyChange('fontBody', e.target.value)}
                        className="w-full px-3.5 py-2.5 border rounded-xl text-sm bg-white"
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

          {/* 3. COMPLETE HOME PAGE DESIGN LIVE PREVIEW (REPLACES PREVIOUS CARD PREVIEW) */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-headline text-lg font-bold text-[#1A1414]">Complete Home Page Live Design Preview</h3>
                <p className="text-xs text-gray-500">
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
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col gap-5">
            <h3 className="font-headline text-base font-bold text-[#1A1414] border-b pb-2">Core Store Identity</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Store Public Name *
                </label>
                <input
                  type="text"
                  value={formData.identity?.name || ''}
                  onChange={(e) => handleInputChange('identity', 'name', e.target.value)}
                  placeholder="e.g. Al Sultan"
                  className="w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-[#111827] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Legal / Corporate Entity Name
                </label>
                <input
                  type="text"
                  value={formData.identity?.legalName || ''}
                  onChange={(e) => handleInputChange('identity', 'legalName', e.target.value)}
                  placeholder="e.g. Al Sultan Confectionery LLC"
                  className="w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-[#111827] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Brand Tagline / Descriptor
                </label>
                <input
                  type="text"
                  value={formData.identity?.tagline || ''}
                  onChange={(e) => handleInputChange('identity', 'tagline', e.target.value)}
                  placeholder="Haute Confectionery & Honey • Dubai"
                  className="w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-[#111827] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Default Base Currency
                </label>
                <select
                  value={formData.identity?.defaultCurrency || 'AED'}
                  onChange={(e) => handleInputChange('identity', 'defaultCurrency', e.target.value)}
                  className="w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-[#111827] focus:outline-none bg-white"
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
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Customer Support Phone
                </label>
                <input
                  type="text"
                  value={formData.identity?.contactPhone || ''}
                  onChange={(e) => handleInputChange('identity', 'contactPhone', e.target.value)}
                  placeholder="+971 4 800 SULTAN"
                  className="w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-[#111827] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  WhatsApp Concierge Number
                </label>
                <input
                  type="text"
                  value={formData.identity?.whatsappNumber || ''}
                  onChange={(e) => handleInputChange('identity', 'whatsappNumber', e.target.value)}
                  placeholder="+971 50 123 4567"
                  className="w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-[#111827] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Customer Support Email
                </label>
                <input
                  type="email"
                  value={formData.identity?.contactEmail || ''}
                  onChange={(e) => handleInputChange('identity', 'contactEmail', e.target.value)}
                  placeholder="concierge@alsultan.ae"
                  className="w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-[#111827] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Physical Flagship / Headquarters Address
                </label>
                <input
                  type="text"
                  value={formData.identity?.physicalAddress || ''}
                  onChange={(e) => handleInputChange('identity', 'physicalAddress', e.target.value)}
                  placeholder="Boulevard Plaza Tower 1, Downtown Dubai, UAE"
                  className="w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-[#111827] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Logo & Favicon Upload */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col gap-4">
              <h3 className="font-headline text-base font-bold text-[#1A1414] border-b pb-2">Brand Logos & Icons</h3>

              {/* Logo Preview & Upload */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Store Logo</span>
                <div className="w-full h-28 bg-[#F8F8F7] rounded-xl border border-dashed border-gray-300 flex items-center justify-center p-3 relative overflow-hidden group">
                  {formData.identity?.logoUrl ? (
                    <img src={formData.identity.logoUrl} alt="Store Logo" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <span className="text-xs text-gray-400">No logo uploaded</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={formData.identity?.logoUrl || ''}
                    onChange={(e) => handleInputChange('identity', 'logoUrl', e.target.value)}
                    placeholder="Image URL or upload"
                    className="flex-1 px-3 py-1.5 border rounded-lg text-xs"
                  />
                  <label className="px-3 py-1.5 bg-[#8B5A2B] text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-[#6F441F] transition-all">
                    {uploadingLogo ? '...' : 'Upload'}
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" disabled={uploadingLogo} />
                  </label>
                </div>
              </div>

              {/* Favicon Preview & Upload */}
              <div className="flex flex-col gap-2 mt-2">
                <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Browser Favicon</span>
                <div className="w-16 h-16 bg-[#F8F8F7] rounded-xl border border-dashed border-gray-300 flex items-center justify-center p-2">
                  {formData.identity?.faviconUrl ? (
                    <img src={formData.identity.faviconUrl} alt="Favicon" className="w-8 h-8 object-contain" />
                  ) : (
                    <span className="material-symbols-outlined text-gray-400">image</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={formData.identity?.faviconUrl || ''}
                    onChange={(e) => handleInputChange('identity', 'faviconUrl', e.target.value)}
                    placeholder="Favicon URL"
                    className="flex-1 px-3 py-1.5 border rounded-lg text-xs"
                  />
                  <label className="px-3 py-1.5 bg-[#8B5A2B] text-white rounded-lg text-xs font-bold cursor-pointer hover:bg-[#6F441F] transition-all">
                    {uploadingFavicon ? '...' : 'Upload'}
                    <input type="file" accept="image/*" onChange={handleFaviconUpload} className="hidden" disabled={uploadingFavicon} />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: CLOUD INTEGRATIONS                                      */}
      {/* ============================================================== */}
      {activeTab === 'cloud' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Cloudinary Configuration */}
          <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2.5 border-b pb-2">
              <span className="material-symbols-outlined text-[#111827]">cloud_upload</span>
              <div>
                <h3 className="font-headline text-base font-bold text-[#1A1414]">Cloudinary Media Storage</h3>
                <p className="text-xs text-gray-500">Powers product images, gallery angles, and logo uploads.</p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Cloudinary Cloud Name *
                </label>
                <input
                  type="text"
                  value={formData.cloudinary?.cloudName || ''}
                  onChange={(e) => handleInputChange('cloudinary', 'cloudName', e.target.value)}
                  placeholder="e.g. your_cloud_name"
                  className="w-full px-3.5 py-2.5 border rounded-xl text-sm font-mono focus:ring-2 focus:ring-[#111827] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Cloudinary Upload Preset (Unsigned) *
                </label>
                <input
                  type="text"
                  value={formData.cloudinary?.uploadPreset || ''}
                  onChange={(e) => handleInputChange('cloudinary', 'uploadPreset', e.target.value)}
                  placeholder="e.g. client_preset"
                  className="w-full px-3.5 py-2.5 border rounded-xl text-sm font-mono focus:ring-2 focus:ring-[#111827] focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleTestCloudinary}
                  disabled={testingCloudinary}
                  className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[16px]">network_check</span>
                  <span>{testingCloudinary ? 'Testing Upload...' : 'Test Cloudinary Connection'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Firebase Backend Overview */}
          <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2.5 border-b pb-2">
              <span className="material-symbols-outlined text-[#111827]">database</span>
              <div>
                <h3 className="font-headline text-base font-bold text-[#1A1414]">Firebase Database & Authentication</h3>
                <p className="text-xs text-gray-500">Current live backend connection status.</p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 text-xs">
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border">
                <span className="font-bold text-gray-600">Active Firebase Project:</span>
                <span className="font-mono font-bold text-emerald-800">{import.meta.env.VITE_FIREBASE_PROJECT_ID || 'Connected'}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border">
                <span className="font-bold text-gray-600">Auth Domain:</span>
                <span className="font-mono text-gray-800">{import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'Configured'}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border">
                <span className="font-bold text-gray-600">Firestore Rules Status:</span>
                <span className="font-bold text-emerald-700 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Live & Persistent
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 4: MODULES & FEATURE TOGGLES                               */}
      {/* ============================================================== */}
      {activeTab === 'features' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-lg font-bold text-[#1A1414] border-b pb-2">Active Store Modules & Features</h2>
          <p className="text-xs text-gray-500">Enable or disable specialty modules depending on the client's industry.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
            {[
              { id: 'enableColdChainShipping', title: 'Refrigerated Cold-Chain Shipping', desc: 'Chilled delivery meter for food, chocolate, perfume, or perishable items.' },
              { id: 'enableGiftAtelier', title: 'Bespoke Gift Box Atelier (/gift-box)', desc: 'Interactive custom coffret box builder with compartment slots and confections.' },
              { id: 'enableConciergeBooking', title: 'VIP Concierge & Tasting Booking (/concierge)', desc: 'Private tasting reservation modal and WhatsApp direct butler integration.' },
              { id: 'enablePhysicalSalons', title: 'Physical Flagship Salons & Boutiques', desc: 'Displays flagship salon addresses, operating hours, and maps.' },
              { id: 'enableUrgencyBanner', title: 'Deal of the Day Urgency Banner', desc: 'Real-time countdown flip clock and inventory claim progress bar.' },
              { id: 'enableReviews', title: 'Customer Connoisseur Reviews', desc: 'Ratings breakdown, star submission modal, and admin review moderation queue.' },
              { id: 'enableMultiLanguage', title: 'English / Arabic Bilingual Engine', desc: 'Header toggle with bidirectional RTL layout and localized Arabic typography.' },
              { id: 'enableWishlist', title: 'Patron Wishlist Vault (/wishlist)', desc: 'Allows customers to save items to bag and view saved royal items.' }
            ].map(f => {
              const isEnabled = formData.features?.[f.id] ?? true;
              return (
                <div
                  key={f.id}
                  onClick={() => handleFeatureToggle(f.id)}
                  className={`p-4 rounded-xl border flex items-start gap-3 cursor-pointer transition-all ${
                    isEnabled
                      ? 'border-[#111827]/40 bg-[#F8F8F7] shadow-xs'
                      : 'border-gray-200 bg-gray-50 opacity-70'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isEnabled}
                    onChange={() => {}}
                    className="mt-1 w-4 h-4 rounded text-[#111827] focus:ring-[#111827]"
                  />
                  <div>
                    <span className="font-bold text-xs text-[#1A1414] block leading-tight">{f.title}</span>
                    <p className="text-[11px] text-[#6B5E5E] mt-1 leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default StoreSettings;
