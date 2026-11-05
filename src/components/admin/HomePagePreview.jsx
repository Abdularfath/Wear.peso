import React, { useState } from 'react';
import { CARD_ARCHETYPE_PRESETS, SECTION_RHYTHM_MAP, BUTTON_SHADOW_MAP, CARD_SHADOW_MAP, CARD_PADDING_MAP, formatButtonText } from '../../config/store.config';

const SHADOW_CSS = {
  none: 'none',
  flat: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  sm: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
  luxury: '0 12px 30px -10px rgba(0, 0, 0, 0.18)',
  glow: '0 0 20px rgba(212, 175, 55, 0.35)'
};

const BUTTON_PADDING_STYLES = {
  compact: { padding: '6px 14px', fontSize: '11px', gap: '4px' },
  standard: { padding: '10px 22px', fontSize: '12px', gap: '6px' },
  spacious: { padding: '14px 28px', fontSize: '13px', gap: '8px' }
};

const PREVIEW_PRODUCTS = [
  {
    id: 'p-1',
    name: "Royal Do'ani Sidr Honey",
    category: "Honey",
    price: "AED 420.00",
    badge: "BESTSELLER",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg",
    vip: true
  },
  {
    id: 'p-2',
    name: "Stuffed Medjool Dates",
    category: "Dates & Sweets",
    price: "AED 280.00",
    badge: "HOT",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAREnQImJsNdn-dkjD4m22pYjPo7axdIEcK3mwCFD1leXrqZCMdxgC11CEZpa2GjNfEsG3JgxfM8k_CPZJBkx8mhRFUQu0D7iDB59qfCGBdJI_aH8WQc813J8dEEOI7tAtek8wy7H2iSZKfRnF6OmqDwFRnoA8aPvw8I0fFJdoxegIP87TQmjrAzN3uN68IL5CwfTJ_h52a8Z7YQVLVjs8BcEKryXEglKSmelwsCoMi6A59iA-_1Dq5yw",
    vip: false
  },
  {
    id: 'p-3',
    name: "White Mountain Honey",
    category: "Honey",
    price: "AED 310.00",
    badge: "NEW",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCkvwOpYye1euzKHF1CQmHWOrVVbg6EAmSxj0o8dc994NRyNwE83KUsf0fuivbnSYuhLYPVFPU11bVCZyWF8aVJX68Llq9btYjQwiFrwlf4MZFlEn_gyUY8yLefcc8AS2oNQd9Dd4jiNGQ4bGRbEh9tK-oAqpH3IFaBvw9_NH1-iJKIYKVBlAMqs4bDrvgJfouY4UnerYzoGCIcsSBYudZtCqk7MhqsC5YfNE5zBXu1JKIo-NolN9qEeg",
    vip: true
  },
  {
    id: 'p-4',
    name: "Grand Cru Chocolates",
    category: "Gift Coffrets",
    price: "AED 650.00",
    badge: "VIP RESERVE",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCi1uqtzLkhzEXLTYTaBNJFTazDqmSy9gO7K4ahIAHd1bgqqJeMLoLsvoGUJUhhgQkqQKOkFw8GUM98kS9SZ4h20lF2Xg3eTy3TJymrj8aGTp9yCQZO7eQzl5_tqPvkO6auIFwcje7gF86j8P29p0d3RnyQwRRSNwCFOxwPXjgrtZT1fTqzM_eWmx_B9ZNUF8lsM0sqqh6UR0Jftg0BPzKLpSECZYpNVSZyRdRshcgmfVmtfP1QSvOmfw",
    vip: true
  }
];

export const HomePagePreview = ({ config }) => {
  const [deviceView, setDeviceView] = useState('desktop'); // 'desktop' | 'tablet' | 'mobile'
  const [zoomScale, setZoomScale] = useState(1); // 1 | 0.85 | 0.7

  const theme = config?.theme || {};
  const colors = theme.colors || {};
  const typography = theme.typography || {};
  const buttons = theme.buttons || {};
  const cards = theme.cards || {};
  const archetype = theme.universalArchetype || {};
  const identity = config?.identity || {};

  const heroStyle = archetype.heroStyle || 'luxury_editorial';
  const navbarStyle = archetype.navbarStyle || 'classic_luxury';
  const cardStyle = archetype.cardStyle || 'luxury_framed';

  const headlineFont = typography.fontHeadline || 'EB Garamond';
  const bodyFont = typography.fontBody || 'Manrope';

  const btnPadding = BUTTON_PADDING_STYLES[buttons.spacing] || BUTTON_PADDING_STYLES.standard;
  const btnShadow = BUTTON_SHADOW_MAP[buttons.shadow] || 'none';
  const cardShadow = SHADOW_CSS[cards.shadow] || 'none';

  // Primary Button inline styles computed mathematically
  const primaryBtnStyle = {
    backgroundColor: colors.primary || '#58111A',
    color: '#FFFFFF',
    borderRadius: buttons.borderRadius || '14px',
    borderWidth: buttons.borderWidth || '1px',
    borderStyle: buttons.borderStyle || 'solid',
    borderColor: buttons.borderColor || colors.accent || 'transparent',
    textTransform: buttons.textTransform || 'uppercase',
    boxShadow: btnShadow,
    padding: btnPadding.padding,
    fontSize: btnPadding.fontSize,
    fontFamily: bodyFont,
    fontWeight: '700',
    letterSpacing: '0.06em',
    transition: 'all 0.2s ease',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: btnPadding.gap,
    cursor: 'pointer'
  };

  // Secondary / Outline Button inline styles
  const outlineBtnStyle = {
    backgroundColor: 'transparent',
    color: colors.textPrimary || '#1A1414',
    borderRadius: buttons.borderRadius || '14px',
    borderWidth: buttons.borderWidth || '1px',
    borderStyle: buttons.borderStyle || 'solid',
    borderColor: buttons.borderColor || colors.border || '#D4AF37',
    textTransform: buttons.textTransform || 'uppercase',
    boxShadow: btnShadow,
    padding: btnPadding.padding,
    fontSize: btnPadding.fontSize,
    fontFamily: bodyFont,
    fontWeight: '600',
    letterSpacing: '0.06em',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: btnPadding.gap,
    cursor: 'pointer'
  };

  const cardArchetype = cardStyle || 'luxury_framed';
  const cardPreset = CARD_ARCHETYPE_PRESETS[cardArchetype] || CARD_ARCHETYPE_PRESETS.luxury_framed;

  const cardRadius = cards.borderRadius ?? cardPreset.borderRadius;
  const cardBorderWidth = cards.borderWidth ?? cardPreset.borderWidth;
  const cardBorderStyle = cards.borderStyle ?? cardPreset.borderStyle;
  const cardBorderColor = (cardArchetype === 'bold_outlined' && (!cards.borderColor || cards.borderColor.includes('rgba(212, 175, 55')))
    ? '#000000'
    : (cards.borderColor || cardPreset.borderColor || colors.border || '#E5E5E5');
  const cardShadowComputed = (cards.shadow && CARD_SHADOW_MAP[cards.shadow])
    ? CARD_SHADOW_MAP[cards.shadow]
    : (cardArchetype === 'bold_outlined'
      ? '5px 5px 0px 0px #000000'
      : (CARD_SHADOW_MAP[cardPreset.shadow] || CARD_SHADOW_MAP.sm));
  const cardPaddingComputed = CARD_PADDING_MAP[cards.padding] || CARD_PADDING_MAP[cardPreset.padding] || CARD_PADDING_MAP.comfortable;

  const innerImageRadius = cardArchetype === 'bold_outlined'
    ? '0px'
    : cardArchetype === 'modern_floating'
    ? '18px'
    : cardArchetype === 'clean_minimal'
    ? '0px'
    : '10px';

  const innerImageBorder = cardArchetype === 'bold_outlined'
    ? '2px solid #000000'
    : 'none';

  // Card container inline styles computed mathematically
  const cardContainerStyle = {
    backgroundColor: colors.cardBg || '#FFFFFF',
    borderRadius: cardRadius,
    borderWidth: cardBorderWidth,
    borderStyle: cardBorderStyle,
    borderColor: cardBorderColor,
    boxShadow: cardShadowComputed,
    padding: cardPaddingComputed,
    fontFamily: bodyFont,
    transition: 'all 0.25s ease'
  };

  // Section Rhythm configuration
  const layout = theme.layout || {};
  const sectionRhythm = layout.sectionRhythm || 'balanced';
  const rhythmConfig = SECTION_RHYTHM_MAP[sectionRhythm] || SECTION_RHYTHM_MAP.balanced;

  const getDeviceContainerClass = () => {
    switch (deviceView) {
      case 'mobile':
        return 'w-[375px] max-w-full';
      case 'tablet':
        return 'w-[768px] max-w-full';
      case 'desktop':
      default:
        return 'w-full';
    }
  };

  return (
    <div className="flex flex-col w-full bg-gray-900/5 rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
      {/* PREVIEW TOP TOOLBAR */}
      <div className="bg-white px-4 py-3 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider text-gray-800">
            Interactive Home Page Live Preview
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 bg-gray-100 rounded text-gray-600 border">
            {heroStyle} • {navbarStyle} • {cardStyle}
          </span>
        </div>

        {/* View Controls: Device & Zoom */}
        <div className="flex items-center gap-3">
          {/* Device Toggles */}
          <div className="bg-gray-100 p-0.5 rounded-lg flex items-center gap-0.5 border text-xs">
            <button
              type="button"
              onClick={() => setDeviceView('desktop')}
              className={`px-2.5 py-1 rounded-md font-medium flex items-center gap-1 transition-all ${
                deviceView === 'desktop' ? 'bg-white shadow-xs text-gray-900 font-bold' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <span className="material-symbols-outlined text-sm">desktop_windows</span>
              <span className="hidden sm:inline">Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setDeviceView('tablet')}
              className={`px-2.5 py-1 rounded-md font-medium flex items-center gap-1 transition-all ${
                deviceView === 'tablet' ? 'bg-white shadow-xs text-gray-900 font-bold' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <span className="material-symbols-outlined text-sm">tablet_mac</span>
              <span className="hidden sm:inline">Tablet</span>
            </button>
            <button
              type="button"
              onClick={() => setDeviceView('mobile')}
              className={`px-2.5 py-1 rounded-md font-medium flex items-center gap-1 transition-all ${
                deviceView === 'mobile' ? 'bg-white shadow-xs text-gray-900 font-bold' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <span className="material-symbols-outlined text-sm">smartphone</span>
              <span className="hidden sm:inline">Mobile</span>
            </button>
          </div>

          {/* Zoom Toggles */}
          <div className="bg-gray-100 p-0.5 rounded-lg hidden md:flex items-center gap-0.5 border text-[11px]">
            <button
              type="button"
              onClick={() => setZoomScale(1)}
              className={`px-2 py-0.5 rounded ${zoomScale === 1 ? 'bg-white font-bold text-gray-900' : 'text-gray-500'}`}
            >
              100%
            </button>
            <button
              type="button"
              onClick={() => setZoomScale(0.85)}
              className={`px-2 py-0.5 rounded ${zoomScale === 0.85 ? 'bg-white font-bold text-gray-900' : 'text-gray-500'}`}
            >
              85%
            </button>
            <button
              type="button"
              onClick={() => setZoomScale(0.7)}
              className={`px-2 py-0.5 rounded ${zoomScale === 0.7 ? 'bg-white font-bold text-gray-900' : 'text-gray-500'}`}
            >
              70%
            </button>
          </div>
        </div>
      </div>

      {/* PREVIEW CANVAS CONTAINER */}
      <div className="p-4 sm:p-6 overflow-x-auto flex justify-center bg-[#E5E7EB]/40 min-h-[750px]">
        <div
          className={`${getDeviceContainerClass()} transition-all duration-300 origin-top shadow-2xl rounded-2xl overflow-hidden border border-gray-300 flex flex-col`}
          style={{
            transform: zoomScale < 1 ? `scale(${zoomScale})` : 'none',
            backgroundColor: colors.background || '#FCF9F4',
            fontFamily: bodyFont
          }}
        >
          {/* 1. TOP ANNOUNCEMENT TICKER */}
          <div
            className="px-4 py-1.5 text-center text-[10px] sm:text-xs font-medium tracking-wider flex items-center justify-center gap-2"
            style={{
              backgroundColor: colors.headerTickerBg || '#420B17',
              color: colors.headerTextMuted || colors.accent || '#E5C158'
            }}
          >
            <span>✨ SAME-DAY COURIER IN DUBAI • BESPOKE CONFECTIONERY & HAUTE PERFUMERY</span>
          </div>

          {/* 2. DYNAMIC NAVIGATION BAR */}
          {navbarStyle === 'floating_glass' ? (
            /* Floating Glass Island Navbar */
            <div className="p-3">
              <nav
                className="mx-auto max-w-5xl px-4 py-2.5 rounded-full flex items-center justify-between shadow-lg backdrop-blur-md border"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.85)',
                  borderColor: colors.border || 'rgba(0,0,0,0.1)'
                }}
              >
                <div className="flex items-center gap-3">
                  {identity.logoUrl ? (
                    <img src={identity.logoUrl} alt="Logo" className="h-6 w-auto object-contain" />
                  ) : (
                    <span className="font-bold text-sm tracking-widest uppercase" style={{ color: colors.primary, fontFamily: headlineFont }}>
                      {identity.name || 'YOUR STORE'}
                    </span>
                  )}
                  <span className="text-[10px] uppercase font-bold text-gray-400 hidden sm:inline">• ATELIER</span>
                </div>

                <div className="hidden md:flex items-center gap-4 text-xs font-medium" style={{ color: colors.textPrimary }}>
                  <span className="hover:opacity-75 cursor-pointer">Collections</span>
                  <span className="hover:opacity-75 cursor-pointer">Best Sellers</span>
                  <span className="hover:opacity-75 cursor-pointer">Gift Atelier</span>
                  <span className="hover:opacity-75 cursor-pointer">Concierge</span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-gray-700 text-xs">
                    <span className="material-symbols-outlined text-sm">search</span>
                  </div>
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs relative" style={{ backgroundColor: colors.primary, color: '#fff' }}>
                    <span className="material-symbols-outlined text-sm">shopping_bag</span>
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-amber-400 text-black text-[9px] font-bold flex items-center justify-center">2</span>
                  </div>
                </div>
              </nav>
            </div>
          ) : navbarStyle === 'minimal_clean' ? (
            /* Minimal Clean Navbar */
            <nav
              className="px-6 py-3 border-b flex items-center justify-between"
              style={{
                backgroundColor: colors.headerBg || '#FFFFFF',
                borderColor: colors.border || '#E5E5E5',
                color: colors.headerText || '#111111'
              }}
            >
              <div className="flex items-center gap-6">
                <span className="font-bold text-sm tracking-wider uppercase" style={{ fontFamily: headlineFont }}>
                  {identity.name || 'YOUR STORE'}
                </span>
                <div className="hidden sm:flex items-center gap-4 text-xs">
                  <span>Shop</span>
                  <span>Reserve</span>
                  <span>Heritage</span>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span>AED</span>
                <span className="material-symbols-outlined text-base">shopping_bag</span>
              </div>
            </nav>
          ) : navbarStyle === 'bold_statement' ? (
            /* Solid Statement Navbar */
            <nav
              className="px-6 py-3.5 border-b shadow-md flex items-center justify-between"
              style={{
                backgroundColor: colors.headerBg || colors.primary || '#0F172A',
                borderColor: colors.border || 'transparent',
                color: colors.headerText || '#FFFFFF'
              }}
            >
              <div className="flex items-center gap-4">
                <span className="font-bold text-base tracking-widest uppercase" style={{ fontFamily: headlineFont }}>
                  {identity.name || 'YOUR STORE'}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider" style={{ backgroundColor: colors.accent, color: '#000' }}>
                  FLAGSHIP
                </span>
              </div>
              <div className="hidden md:flex items-center gap-5 text-xs font-semibold">
                <span>CATEGORIES</span>
                <span>LIMITED RELEASES</span>
                <span>GIFTING</span>
                <span>SALONS</span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <button type="button" style={{ ...primaryBtnStyle, padding: '5px 12px', fontSize: '10px' }}>
                  {formatButtonText('VIP Access', buttons.textTransform)}
                </button>
              </div>
            </nav>
          ) : (
            /* Classic Luxury Header */
            <nav
              className="px-4 sm:px-8 py-3.5 border-b flex items-center justify-between"
              style={{
                backgroundColor: colors.headerBg || '#4A0D1A',
                borderColor: colors.border || 'rgba(212,175,55,0.3)',
                color: colors.headerText || '#FFFFFF'
              }}
            >
              <div className="flex items-center gap-3">
                {identity.logoUrl ? (
                  <img src={identity.logoUrl} alt="Logo" className="h-7 w-auto object-contain" />
                ) : (
                  <div className="flex flex-col">
                    <span className="font-bold text-sm tracking-widest uppercase" style={{ fontFamily: headlineFont, color: colors.headerText || '#fff' }}>
                      {identity.name || 'AL SULTAN'}
                    </span>
                    <span className="text-[9px] tracking-wider text-amber-200/80 -mt-0.5">DUBAI • HAUTE CONFECTIONERY</span>
                  </div>
                )}
              </div>

              <div className="hidden md:flex items-center gap-5 text-xs font-medium tracking-wider" style={{ color: colors.headerText || '#FFFFFF' }}>
                <span className="hover:text-amber-200 cursor-pointer">ROYAL SIDR</span>
                <span className="hover:text-amber-200 cursor-pointer">STUFFED DATES</span>
                <span className="hover:text-amber-200 cursor-pointer">GIFT COFFRETS</span>
                <span className="hover:text-amber-200 cursor-pointer">CONCIERGE</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[11px] border border-white/20">
                  <span className="material-symbols-outlined text-xs">search</span>
                  <span className="opacity-75">Search catalogue...</span>
                </div>
                <div className="w-7 h-7 rounded-full bg-amber-400 text-black font-bold flex items-center justify-center text-xs shadow-sm">
                  <span className="material-symbols-outlined text-sm">shopping_bag</span>
                </div>
              </div>
            </nav>
          )}

          {/* 3. DYNAMIC HERO SECTION */}
          {heroStyle === 'modern_minimal' ? (
            /* Modern Minimal Centered Hero */
            <section
              className="px-6 text-center border-b flex flex-col items-center justify-center transition-all"
              style={{
                borderColor: colors.border,
                paddingTop: rhythmConfig.paddingY,
                paddingBottom: rhythmConfig.paddingY,
                marginBottom: rhythmConfig.marginBottom
              }}
            >
              <span className="text-xs uppercase font-bold tracking-widest px-3 py-1 rounded-full border mb-4" style={{ borderColor: colors.border, color: colors.textMuted }}>
                NEW 2026 COLLECTION
              </span>
              <h1 className="text-3xl sm:text-5xl font-bold max-w-2xl leading-tight" style={{ color: colors.textPrimary, fontFamily: headlineFont }}>
                Pure Aesthetic. Artisanal Perfection.
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-4 max-w-lg leading-relaxed">
                Experience refined organic harvests curated with surgical precision and modern high-fashion design.
              </p>
              <div className="flex items-center gap-3 mt-6">
                <button type="button" style={primaryBtnStyle}>
                  {formatButtonText('Explore Archive', buttons.textTransform)}
                </button>
                <button type="button" style={outlineBtnStyle}>
                  {formatButtonText('View Lookbook', buttons.textTransform)}
                </button>
              </div>
            </section>
          ) : heroStyle === 'bold_showcase' ? (
            /* Bold Showcase Asymmetric Hero */
            <section
              className="p-6 sm:p-10 border-b relative overflow-hidden transition-all"
              style={{
                backgroundColor: colors.surface,
                marginBottom: rhythmConfig.marginBottom
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-7 flex flex-col items-start gap-4 z-10">
                  <span className="px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider" style={{ backgroundColor: colors.accent, color: '#000' }}>
                    LIMITED HARVEST RELEASE
                  </span>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight" style={{ color: colors.textPrimary, fontFamily: headlineFont }}>
                    Exquisite Royal Reserve
                  </h1>
                  <p className="text-xs sm:text-sm max-w-md" style={{ color: colors.textMuted }}>
                    Distinguished single-origin honeys, crafted date coffrets, and bespoke diplomatic confectionery.
                  </p>
                  <div className="flex items-center gap-3 pt-2">
                    <button type="button" style={primaryBtnStyle}>
                      <span>{formatButtonText('Reserve Batch', buttons.textTransform)}</span>
                      <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </button>
                    <button type="button" style={outlineBtnStyle}>
                      {formatButtonText('Learn Provenance', buttons.textTransform)}
                    </button>
                  </div>
                </div>

                <div className="md:col-span-5 relative flex items-center justify-center">
                  <div className="w-56 h-56 sm:w-64 sm:h-64 rounded-2xl p-4 shadow-xl flex items-center justify-center relative overflow-hidden" style={{ backgroundColor: colors.cardBg, border: `2px solid ${colors.accent}` }}>
                    <img
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg"
                      alt="Hero Product"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
              </div>
            </section>
          ) : heroStyle === 'neo_brutalist' ? (
            /* Neo Brutalist Hero */
            <section
              className="p-6 sm:p-10 border-b-4 border-black transition-all"
              style={{
                backgroundColor: colors.surface,
                marginBottom: rhythmConfig.marginBottom
              }}
            >
              <div className="max-w-4xl mx-auto flex flex-col items-start gap-4">
                <span className="px-3 py-1 bg-black text-white font-mono text-xs font-bold uppercase">
                  DROP 01 // 2026 EDITION
                </span>
                <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tight text-black" style={{ fontFamily: headlineFont }}>
                  RADICAL CONFECTIONERY & RESERVE.
                </h1>
                <p className="text-xs sm:text-sm font-mono max-w-xl text-black">
                  Zero compromise. Direct from royal sanctuaries. Unfiltered, uncut, pristine mountain nectar.
                </p>
                <div className="flex flex-wrap gap-4 pt-3">
                  <button type="button" style={{ ...primaryBtnStyle, backgroundColor: '#000', color: '#fff', borderRadius: '0px', borderWidth: '2px', borderColor: '#000' }}>
                    {formatButtonText('Acquire Product', buttons.textTransform)}
                  </button>
                  <button type="button" style={{ ...outlineBtnStyle, borderRadius: '0px', borderWidth: '2px', borderColor: '#000', color: '#000' }}>
                    {formatButtonText('Catalogue Index', buttons.textTransform)}
                  </button>
                </div>
              </div>
            </section>
          ) : (
            /* Luxury Editorial Split Hero (Default) */
            <section
              className="p-4 sm:p-6 max-w-7xl mx-auto w-full transition-all"
              style={{ marginBottom: rhythmConfig.marginBottom }}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Main Hero Card (8 cols) */}
                <div
                  className="lg:col-span-8 rounded-2xl overflow-hidden relative min-h-[320px] sm:min-h-[380px] flex flex-col justify-end p-6 sm:p-10 border shadow-lg group"
                  style={{
                    borderColor: colors.border || 'rgba(212,175,55,0.3)',
                    borderRadius: cards.borderRadius || '16px'
                  }}
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                      backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg')`
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent" />

                  <div className="relative z-10 flex flex-col gap-2 max-w-md">
                    <span
                      className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest w-fit"
                      style={{
                        backgroundColor: colors.accent || '#C5A059',
                        color: '#000'
                      }}
                    >
                      ROYAL RESERVE COLLECTION
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight" style={{ fontFamily: headlineFont }}>
                      Nectar of the Mountain Kings
                    </h1>
                    <p className="text-xs text-white/80 line-clamp-2">
                      Extracted from ancient Sidr trees in Wadi Do'an. Decanted into museum-grade crystal flacons.
                    </p>
                    <div className="flex items-center gap-2.5 pt-2">
                      <button type="button" style={primaryBtnStyle}>
                        <span>{formatButtonText('Shop Now', buttons.textTransform)}</span>
                        <span className="material-symbols-outlined text-xs">arrow_forward</span>
                      </button>
                      <button
                        type="button"
                        style={{
                          ...outlineBtnStyle,
                          color: '#FFFFFF',
                          borderColor: 'rgba(255,255,255,0.4)',
                          backgroundColor: 'rgba(255,255,255,0.1)'
                        }}
                      >
                        {formatButtonText('Gift Atelier', buttons.textTransform)}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Promo Cards (4 cols) */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                  <div
                    className="flex-1 rounded-xl p-4 flex flex-col justify-end relative overflow-hidden min-h-[150px] border shadow-sm"
                    style={{
                      borderColor: colors.border || 'rgba(0,0,0,0.1)',
                      borderRadius: cards.borderRadius || '16px'
                    }}
                  >
                    <div
                      className="absolute inset-0 bg-cover bg-center"
                      style={{
                        backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuAREnQImJsNdn-dkjD4m22pYjPo7axdIEcK3mwCFD1leXrqZCMdxgC11CEZpa2GjNfEsG3JgxfM8k_CPZJBkx8mhRFUQu0D7iDB59qfCGBdJI_aH8WQc813J8dEEOI7tAtek8wy7H2iSZKfRnF6OmqDwFRnoA8aPvw8I0fFJdoxegIP87TQmjrAzN3uN68IL5CwfTJ_h52a8Z7YQVLVjs8BcEKryXEglKSmelwsCoMi6A59iA-_1Dq5yw')`
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
                    <div className="relative z-10">
                      <span className="text-[9px] font-bold text-amber-300 uppercase tracking-widest">DATES & SWEETS</span>
                      <h3 className="text-sm font-bold text-white" style={{ fontFamily: headlineFont }}>Saudi Medjool Dates</h3>
                      <span className="text-[10px] text-amber-200 hover:underline cursor-pointer">Explore Reserve →</span>
                    </div>
                  </div>

                  <div
                    className="flex-1 rounded-xl p-4 flex flex-col justify-end relative overflow-hidden min-h-[150px] border shadow-sm"
                    style={{
                      borderColor: colors.border || 'rgba(0,0,0,0.1)',
                      borderRadius: cards.borderRadius || '16px'
                    }}
                  >
                    <div
                      className="absolute inset-0 bg-cover bg-center"
                      style={{
                        backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCi1uqtzLkhzEXLTYTaBNJFTazDqmSy9gO7K4ahIAHd1bgqqJeMLoLsvoGUJUhhgQkqQKOkFw8GUM98kS9SZ4h20lF2Xg3eTy3TJymrj8aGTp9yCQZO7eQzl5_tqPvkO6auIFwcje7gF86j8P29p0d3RnyQwRRSNwCFOxwPXjgrtZT1fTqzM_eWmx_B9ZNUF8lsM0sqqh6UR0Jftg0BPzKLpSECZYpNVSZyRdRshcgmfVmtfP1QSvOmfw')`
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
                    <div className="relative z-10">
                      <span className="text-[9px] font-bold text-amber-300 uppercase tracking-widest">ATELIER GIFTING</span>
                      <h3 className="text-sm font-bold text-white" style={{ fontFamily: headlineFont }}>Bespoke VIP Coffrets</h3>
                      <span className="text-[10px] text-amber-200 hover:underline cursor-pointer">Craft Hamper →</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* 4. VALUE PROPOSITION STRIP */}
          <div
            className="px-6 border-y flex flex-wrap items-center justify-around gap-4 text-xs font-medium transition-all"
            style={{
              borderColor: colors.border,
              backgroundColor: colors.surface,
              paddingTop: `calc(${rhythmConfig.paddingY} / 2)`,
              paddingBottom: `calc(${rhythmConfig.paddingY} / 2)`,
              marginBottom: rhythmConfig.marginBottom
            }}
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base" style={{ color: colors.accent }}>ac_unit</span>
              <span>Express Cold-Chain Logistics</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base" style={{ color: colors.accent }}>verified</span>
              <span>100% Guaranteed Provenance</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base" style={{ color: colors.accent }}>featured_seasonal_and_gifts</span>
              <span>Bespoke Atelier Packaging</span>
            </div>
          </div>

          {/* 5. FEATURED PRODUCTS GRID (SHOWCASING CARD & BUTTON STYLES) */}
          <section
            className="px-4 sm:px-8 max-w-7xl mx-auto w-full transition-all"
            style={{
              paddingTop: rhythmConfig.paddingY,
              paddingBottom: rhythmConfig.paddingY,
              marginBottom: rhythmConfig.marginBottom
            }}
          >
            <div className="flex items-end justify-between mb-6 border-b pb-3" style={{ borderColor: colors.border }}>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest" style={{ color: colors.accent }}>
                  CURATED SELECTION
                </span>
                <h2 className="text-xl sm:text-2xl font-bold" style={{ color: colors.textPrimary, fontFamily: headlineFont }}>
                  Featured Storefront Products
                </h2>
              </div>
              <span className="text-xs font-semibold cursor-pointer" style={{ color: colors.primary }}>
                View All Catalog →
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PREVIEW_PRODUCTS.map(product => (
                <div key={product.id} style={cardContainerStyle} className="flex flex-col justify-between group">
                  <div>
                    {/* Product Image Container */}
                    <div
                      className="h-44 flex items-center justify-center p-3 relative overflow-hidden mb-3 transition-all"
                      style={{
                        backgroundColor: colors.surfaceAlt || '#F4EFEB',
                        borderRadius: innerImageRadius,
                        border: innerImageBorder
                      }}
                    >
                      {product.vip && (
                        <span
                          className="absolute top-2 left-2 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded"
                          style={{
                            backgroundColor: colors.primary,
                            color: '#FFFFFF'
                          }}
                        >
                          {product.badge}
                        </span>
                      )}
                      <img src={product.image} alt={product.name} className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300" />
                    </div>

                    {/* Product Meta */}
                    <span className="text-[10px] uppercase font-bold tracking-widest block" style={{ color: colors.accent }}>
                      {product.category}
                    </span>
                    <h3 className="text-sm font-bold mt-0.5 line-clamp-1" style={{ color: colors.textPrimary, fontFamily: headlineFont }}>
                      {product.name}
                    </h3>
                  </div>

                  {/* Price & Action Button */}
                  <div className="mt-3 pt-2.5 border-t flex flex-col gap-2" style={{ borderColor: colors.border }}>
                    <div className="flex items-baseline justify-between">
                      <span className="text-sm font-bold" style={{ color: colors.primary }}>
                        {product.price}
                      </span>
                      <span className="text-[9px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-medium">
                        In Stock
                      </span>
                    </div>

                    {/* LIVE BUTTON APPLIED HERE */}
                    <button type="button" style={primaryBtnStyle} className="w-full">
                      <span className="material-symbols-outlined text-xs">shopping_bag</span>
                      <span>{formatButtonText('Add to Bag', buttons.textTransform)}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 6. DEAL OF THE DAY / URGENCY BANNER */}
          <section
            className="px-6 border-t transition-all"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              paddingTop: rhythmConfig.paddingY,
              paddingBottom: rhythmConfig.paddingY
            }}
          >
            <div className="max-w-4xl mx-auto rounded-xl p-4 sm:p-6 border flex flex-col md:flex-row items-center justify-between gap-4" style={{ backgroundColor: colors.cardBg, borderColor: colors.border }}>
              <div className="flex flex-col gap-1 text-center md:text-left">
                <span className="text-[10px] font-bold uppercase tracking-widest text-rose-600">
                  🔥 LIMITED DAILY PRIVILEGE
                </span>
                <h3 className="text-lg font-bold" style={{ fontFamily: headlineFont, color: colors.textPrimary }}>
                  Sidr Reserve Flacon & Gold Infuser Set
                </h3>
                <span className="text-xs text-gray-500">
                  Ends in: <strong className="text-gray-800 font-mono">14h : 28m : 45s</strong>
                </span>
              </div>
              <button type="button" style={primaryBtnStyle} className="shrink-0">
                <span>{formatButtonText('Claim Privilege', buttons.textTransform)}</span>
                <span className="material-symbols-outlined text-xs">arrow_forward</span>
              </button>
            </div>
          </section>

          {/* 7. FOOTER PREVIEW */}
          <footer
            className="p-6 text-center text-xs border-t"
            style={{
              backgroundColor: colors.footerBg || '#151214',
              color: 'rgba(255,255,255,0.7)',
              borderColor: 'rgba(255,255,255,0.1)'
            }}
          >
            <div className="max-w-md mx-auto flex flex-col gap-2">
              <span className="font-bold tracking-widest uppercase text-white" style={{ fontFamily: headlineFont }}>
                {identity.name || 'YOUR STORE'}
              </span>
              <p className="text-[11px] opacity-75">{identity.tagline || 'Haute Confectionery & Luxury Goods'}</p>
              <div className="flex justify-center gap-4 text-white/80 my-1">
                <span>Terms</span>
                <span>Privacy</span>
                <span>Bespoke Gifting</span>
                <span>Salons</span>
              </div>
              <span className="text-[10px] opacity-50">
                © {new Date().getFullYear()} {identity.legalName || identity.name || 'Store'}. All Rights Reserved.
              </span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};

