/**
 * MASTER WEBSTORE TEMPLATE CONFIGURATION
 * Single source of truth for Store Identity, Theming, Features, and Cloud Integrations.
 * 
 * Includes:
 * - Universal Design Archetypes (Full-store transformational themes)
 * - Navigation Bar Styles & Archetypes
 * - Hero Section Layout Styles
 * - Card Border, Corner, and Elevation Controls
 * - Button Border, Corner, Spacing, and Elevation Controls
 * - Dynamic Typography and Color Palettes
 */

export const UNIVERSAL_HERO_STYLES = [
  {
    id: "luxury_editorial",
    name: "Luxury Editorial (Split Promo)",
    description: "Classic high-fashion split stage with large feature banner, dual side promo cards, antique gold accents, and serif headings.",
    badge: "Al Sultan Default"
  },
  {
    id: "modern_minimal",
    name: "Modern Minimalist (Clean Centered)",
    description: "Full-width edge-to-edge clean layout, high-contrast monochrome typography, centered headline, and ghost border action buttons.",
    badge: "Contemporary"
  },
  {
    id: "bold_showcase",
    name: "Bold Showcase (Asymmetric Spotlight)",
    description: "Dynamic asymmetric layout spotlighting hero product with floating glassmorphic privilege badges and vibrant gradient accents.",
    badge: "High Impact"
  },
  {
    id: "boutique_artisan",
    name: "Boutique Artisan (Framed Canvas)",
    description: "Framed photography canvas with curved organic borders, warm heritage serif typography, and natural artisanal tones.",
    badge: "Warm & Organic"
  },
  {
    id: "neo_brutalist",
    name: "Neo Brutalist (High-Contrast Grid)",
    description: "Stark bold borders, solid drop shadows, uppercase heavy typography, and punchy high-fashion geometric layout.",
    badge: "Avant-Garde"
  }
];

export const UNIVERSAL_NAVBAR_STYLES = [
  {
    id: "classic_luxury",
    name: "Classic Luxury Header",
    description: "Top announcement ticker bar, centered royal brand logo, secondary category pill row with gold accents, and search bar."
  },
  {
    id: "floating_glass",
    name: "Floating Glass Island",
    description: "Detached floating pill container with backdrop blur, rounded border, compact brand identity, and floating quick-action badges."
  },
  {
    id: "minimal_clean",
    name: "Minimal Edge-to-Edge",
    description: "Clean sticky bar, sleek typography, minimal hairline border, and streamlined navigation links."
  },
  {
    id: "bold_statement",
    name: "Solid Statement Bar",
    description: "Solid high-contrast brand background with crisp dividing borders, integrated prominent search bar, and high-visibility CTAs."
  }
];

export const UNIVERSAL_CARD_STYLES = [
  {
    id: "luxury_framed",
    name: "Luxury Framed (1.5px Gold Frame • 14px Curve • Subtle Glow)",
    description: "Soft surface background, delicate gold/accent border, subtle shadow lift, and serif title typography."
  },
  {
    id: "clean_minimal",
    name: "Clean Minimal (0px Borderless • 0px Sharp • Flat Clean)",
    description: "Borderless or hairline neutral outline, flat white surface, and modern sans typography."
  },
  {
    id: "modern_floating",
    name: "Modern Floating (28px Deep Pill Curve • Deep Lift Shadow)",
    description: "Elevated smooth drop shadow, rounded pill tags, and floating action button cluster."
  },
  {
    id: "bold_outlined",
    name: "Bold Outlined (3px Solid Black Border • 0px Brutalist • Hard Shadow)",
    description: "Crisp 3px solid border, distinct corner contour, and high-contrast buttons."
  }
];

export const CARD_ARCHETYPE_PRESETS = {
  luxury_framed: {
    borderRadius: "14px",
    borderWidth: "1.5px",
    borderStyle: "solid",
    borderColor: "rgba(212, 175, 55, 0.65)",
    shadow: "luxury",
    padding: "comfortable"
  },
  clean_minimal: {
    borderRadius: "0px",
    borderWidth: "0px",
    borderStyle: "none",
    borderColor: "transparent",
    shadow: "none",
    padding: "compact"
  },
  modern_floating: {
    borderRadius: "28px",
    borderWidth: "0px",
    borderStyle: "none",
    borderColor: "transparent",
    shadow: "lg",
    padding: "comfortable"
  },
  bold_outlined: {
    borderRadius: "0px",
    borderWidth: "3px",
    borderStyle: "solid",
    borderColor: "#000000",
    shadow: "flat",
    padding: "comfortable"
  }
};

export const SECTION_RHYTHM_MAP = {
  compact: {
    gap: "28px",
    paddingY: "24px",
    marginBottom: "28px",
    label: "Compact (28px - Dense & Modern)"
  },
  balanced: {
    gap: "64px",
    paddingY: "56px",
    marginBottom: "64px",
    label: "Balanced (64px - Standard Comfort)"
  },
  grand: {
    gap: "120px",
    paddingY: "110px",
    marginBottom: "120px",
    label: "Grand Luxury (120px - Spacious Editorial)"
  }
};

export const CARD_SHADOW_MAP = {
  none: "none",
  flat: "0 2px 5px 0 rgba(0, 0, 0, 0.08)",
  sm: "0 4px 12px -2px rgba(0, 0, 0, 0.12), 0 2px 6px -1px rgba(0, 0, 0, 0.08)",
  md: "0 10px 24px -4px rgba(0, 0, 0, 0.16), 0 4px 8px -2px rgba(0, 0, 0, 0.08)",
  lg: "0 20px 38px -6px rgba(0, 0, 0, 0.22), 0 8px 16px -4px rgba(0, 0, 0, 0.12)",
  luxury: "0 14px 32px -4px rgba(212, 175, 55, 0.32), 0 6px 14px -2px rgba(0, 0, 0, 0.12)",
  glow: "0 0 24px 2px rgba(212, 175, 55, 0.45), 0 6px 16px rgba(0, 0, 0, 0.15)"
};

export const CARD_PADDING_MAP = {
  compact: "12px",
  comfortable: "18px",
  spacious: "26px"
};

export const BUTTON_SHADOW_MAP = {
  none: "none",
  sm: "0 2px 5px 0 rgba(0, 0, 0, 0.16), 0 1px 2px 0 rgba(0, 0, 0, 0.12)",
  md: "0 6px 14px -2px rgba(0, 0, 0, 0.25), 0 3px 6px -2px rgba(0, 0, 0, 0.15)",
  lg: "0 14px 28px -4px rgba(0, 0, 0, 0.35), 0 8px 12px -4px rgba(0, 0, 0, 0.2)",
  glow: "0 0 18px 2px rgba(197, 160, 89, 0.65), 0 4px 10px rgba(0, 0, 0, 0.25)"
};

export const formatButtonText = (text, textTransform) => {
  if (!text || typeof text !== 'string') return text;
  switch (textTransform) {
    case 'lowercase':
      return text.toLowerCase();
    case 'none':
      // Standard Sentence Case: "Add to bag", "Explore reserve"
      return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    case 'capitalize':
      // Capitalize Each Word: "Add To Bag", "Explore Reserve"
      return text.toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
    case 'uppercase':
    default:
      return text.toUpperCase();
  }
};

export const THEME_PRESETS = {
  the_1916_luxury: {
    id: "the_1916_luxury",
    name: "The 1916 Company Horology Luxury",
    description: "Pure white (#FFFFFF) and warm studio ecru (#F4F2EE), midnight noir (#111827) accents, pitch black (#111111) text, and haute horology serif & grotesk typography.",
    universalArchetype: {
      heroStyle: "modern_minimal",
      navbarStyle: "minimal_clean",
      cardStyle: "clean_minimal"
    },
    colors: {
      primary: "#111827", // The 1916 Company Midnight Noir
      primaryHover: "#000000",
      secondary: "#111111", // Jet Black
      accent: "#C5A880", // Warm Champagne Gold
      accentLight: "#EFE8DC",
      accentGold: "#C5A880",
      rolexGreen: "#111827",
      stone: "#dfddd2",
      sale: "#b93535",
      background: "#FFFFFF",
      surface: "#F8F8F7",
      surfaceAlt: "#F4F2EE",
      cardBg: "#FFFFFF",
      headerBg: "#FFFFFF",
      headerTickerBg: "#F6F6F6",
      headerText: "#111111",
      headerTextMuted: "#666666",
      footerBg: "#111111",
      footerText: "#FFFFFF",
      textPrimary: "#111111",
      textMuted: "#666666",
      border: "#E5E5E5"
    },
    typography: {
      fontHeadline: "Caslon Text Regular Condensed",
      fontBody: "Blanka"
    },
    buttons: {
      borderRadius: "3px",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: "#111827",
      spacing: "standard",
      textTransform: "uppercase",
      shadow: "none"
    },
    cards: {
      borderRadius: "0px",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: "#EAEAEA",
      shadow: "none",
      padding: "comfortable"
    },
    layout: {
      sectionRhythm: "balanced"
    }
  },

  royal_luxury: {
    id: "royal_luxury",
    name: "Al Sultan Royal Luxury",
    description: "Deep royal burgundy, antique burnished gold, and alabaster cream with elegant serif typography and editorial split hero.",
    universalArchetype: {
      heroStyle: "luxury_editorial",
      navbarStyle: "classic_luxury",
      cardStyle: "luxury_framed"
    },
    colors: {
      primary: "#58111A",
      primaryHover: "#420A11",
      secondary: "#994348",
      accent: "#C5A059",
      accentLight: "#E5C158",
      accentGold: "#D4AF37",
      background: "#FCF9F4",
      surface: "#FAF7F2",
      surfaceAlt: "#F4EFEB",
      cardBg: "#FFFFFF",
      headerBg: "#4A0D1A",
      headerTickerBg: "#420B17",
      headerText: "#FFFFFF",
      headerTextMuted: "#E5C158",
      footerBg: "#151214",
      textPrimary: "#1A1414",
      textMuted: "#6B5E5E",
      border: "rgba(212, 175, 55, 0.28)"
    },
    typography: {
      fontHeadline: "EB Garamond",
      fontBody: "Manrope"
    },
    buttons: {
      borderRadius: "14px",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: "rgba(212, 175, 55, 0.4)",
      spacing: "standard",
      textTransform: "uppercase",
      shadow: "md"
    },
    cards: {
      borderRadius: "16px",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: "rgba(212, 175, 55, 0.28)",
      shadow: "sm",
      padding: "comfortable"
    },
    layout: {
      sectionRhythm: "balanced"
    }
  },

  modern_minimal: {
    id: "modern_minimal",
    name: "Modern Minimalist",
    description: "Crisp monochrome black & white with high contrast, clean sans-serif typography, edge-to-edge centered hero, and sharp lines.",
    universalArchetype: {
      heroStyle: "modern_minimal",
      navbarStyle: "minimal_clean",
      cardStyle: "clean_minimal"
    },
    colors: {
      primary: "#111111",
      primaryHover: "#282828",
      secondary: "#333333",
      accent: "#111111",
      accentLight: "#444444",
      accentGold: "#111111",
      background: "#FFFFFF",
      surface: "#F8F8F8",
      surfaceAlt: "#EEEEEE",
      cardBg: "#FFFFFF",
      headerBg: "#FFFFFF",
      headerTickerBg: "#111111",
      headerText: "#111111",
      headerTextMuted: "#666666",
      footerBg: "#0A0A0A",
      textPrimary: "#111111",
      textMuted: "#737373",
      border: "#E5E5E5"
    },
    typography: {
      fontHeadline: "Inter",
      fontBody: "Inter"
    },
    buttons: {
      borderRadius: "4px",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: "#111111",
      spacing: "compact",
      textTransform: "uppercase",
      shadow: "none"
    },
    cards: {
      borderRadius: "8px",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: "#E5E5E5",
      shadow: "none",
      padding: "comfortable"
    },
    layout: {
      sectionRhythm: "compact"
    }
  },

  emerald_gold: {
    id: "emerald_gold",
    name: "Emerald & Champagne Gold",
    description: "Opulent imperial emerald green paired with warm champagne gold accents, floating island navbar, and distinguished serif titles.",
    universalArchetype: {
      heroStyle: "bold_showcase",
      navbarStyle: "floating_glass",
      cardStyle: "luxury_framed"
    },
    colors: {
      primary: "#0A3B2C",
      primaryHover: "#06281E",
      secondary: "#165B45",
      accent: "#D4AF37",
      accentLight: "#F0D379",
      accentGold: "#C5A059",
      background: "#F8FAF8",
      surface: "#F0F5F2",
      surfaceAlt: "#E4EDE7",
      cardBg: "#FFFFFF",
      headerBg: "#06281E",
      headerTickerBg: "#041B14",
      headerText: "#FFFFFF",
      headerTextMuted: "#F0D379",
      footerBg: "#051A13",
      textPrimary: "#0D211A",
      textMuted: "#4F685F",
      border: "rgba(212, 175, 55, 0.25)"
    },
    typography: {
      fontHeadline: "Playfair Display",
      fontBody: "Manrope"
    },
    buttons: {
      borderRadius: "10px",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: "#D4AF37",
      spacing: "standard",
      textTransform: "uppercase",
      shadow: "md"
    },
    cards: {
      borderRadius: "14px",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: "rgba(212, 175, 55, 0.25)",
      shadow: "md",
      padding: "comfortable"
    },
    layout: {
      sectionRhythm: "balanced"
    }
  },

  botanical_sage: {
    id: "botanical_sage",
    name: "Organic Artisan & Botanical",
    description: "Soothing sage green, warm terracotta accents, framed canvas hero, and soft organic curves for wellness and artisanal brands.",
    universalArchetype: {
      heroStyle: "boutique_artisan",
      navbarStyle: "floating_glass",
      cardStyle: "modern_floating"
    },
    colors: {
      primary: "#2C4A3E",
      primaryHover: "#1E332A",
      secondary: "#C86D51",
      accent: "#C86D51",
      accentLight: "#E0876B",
      accentGold: "#A3B19B",
      background: "#FAF9F5",
      surface: "#F2F0E6",
      surfaceAlt: "#E6E3D5",
      cardBg: "#FFFFFF",
      headerBg: "#2C4A3E",
      headerTickerBg: "#1E332A",
      headerText: "#FFFFFF",
      headerTextMuted: "#E0876B",
      footerBg: "#1C2923",
      textPrimary: "#222B27",
      textMuted: "#606D66",
      border: "rgba(200, 109, 81, 0.22)"
    },
    typography: {
      fontHeadline: "Playfair Display",
      fontBody: "Outfit"
    },
    buttons: {
      borderRadius: "9999px",
      borderWidth: "0px",
      borderStyle: "none",
      borderColor: "transparent",
      spacing: "spacious",
      textTransform: "none",
      shadow: "sm"
    },
    cards: {
      borderRadius: "24px",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: "rgba(200, 109, 81, 0.18)",
      shadow: "sm",
      padding: "comfortable"
    },
    layout: {
      sectionRhythm: "grand"
    }
  },

  cyber_tech: {
    id: "cyber_tech",
    name: "Cyber & Tech Avant-Garde",
    description: "Deep midnight slate navy with high-luminance electric cyan accents, solid statement navbar, and sharp geometric layouts.",
    universalArchetype: {
      heroStyle: "bold_showcase",
      navbarStyle: "bold_statement",
      cardStyle: "modern_floating"
    },
    colors: {
      primary: "#0F172A",
      primaryHover: "#1E293B",
      secondary: "#0284C7",
      accent: "#06B6D4",
      accentLight: "#38BDF8",
      accentGold: "#06B6D4",
      background: "#F8FAFC",
      surface: "#F1F5F9",
      surfaceAlt: "#E2E8F0",
      cardBg: "#FFFFFF",
      headerBg: "#0F172A",
      headerTickerBg: "#020617",
      headerText: "#FFFFFF",
      headerTextMuted: "#38BDF8",
      footerBg: "#020617",
      textPrimary: "#0F172A",
      textMuted: "#64748B",
      border: "rgba(6, 182, 212, 0.28)"
    },
    typography: {
      fontHeadline: "Plus Jakarta Sans",
      fontBody: "Plus Jakarta Sans"
    },
    buttons: {
      borderRadius: "6px",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: "#06B6D4",
      spacing: "standard",
      textTransform: "uppercase",
      shadow: "md"
    },
    cards: {
      borderRadius: "12px",
      borderWidth: "1px",
      borderStyle: "solid",
      borderColor: "rgba(6, 182, 212, 0.25)",
      shadow: "md",
      padding: "comfortable"
    },
    layout: {
      sectionRhythm: "compact"
    }
  },

  neo_brutalist: {
    id: "neo_brutalist",
    name: "Neo-Brutalist Fashion Studio",
    description: "Stark black 2px outlines, flat drop-shadows, sharp 0px corners, bold statement header, and high-contrast editorial impact.",
    universalArchetype: {
      heroStyle: "neo_brutalist",
      navbarStyle: "bold_statement",
      cardStyle: "bold_outlined"
    },
    colors: {
      primary: "#000000",
      primaryHover: "#222222",
      secondary: "#FF3366",
      accent: "#FFE600",
      accentLight: "#FFF066",
      accentGold: "#FFE600",
      background: "#FFFDF9",
      surface: "#FFF8E7",
      surfaceAlt: "#F4ECD8",
      cardBg: "#FFFFFF",
      headerBg: "#000000",
      headerTickerBg: "#FFE600",
      headerText: "#FFFFFF",
      headerTextMuted: "#FFE600",
      footerBg: "#000000",
      textPrimary: "#000000",
      textMuted: "#444444",
      border: "#000000"
    },
    typography: {
      fontHeadline: "Montserrat",
      fontBody: "Inter"
    },
    buttons: {
      borderRadius: "0px",
      borderWidth: "2px",
      borderStyle: "solid",
      borderColor: "#000000",
      spacing: "spacious",
      textTransform: "uppercase",
      shadow: "none"
    },
    cards: {
      borderRadius: "0px",
      borderWidth: "2px",
      borderStyle: "solid",
      borderColor: "#000000",
      shadow: "none",
      padding: "comfortable"
    },
    layout: {
      sectionRhythm: "grand"
    }
  }
};

export const DEFAULT_STORE_CONFIG = {
  identity: {
    name: "YOUR STORE",
    legalName: "[Your Store Legal Name LLC]",
    tagline: "[Your Store Tagline — The Premier Destination for Luxury Timepieces]",
    establishedYear: "2026",
    originCity: "[Your City • Geneva • Dubai]",
    region: "Global & UAE",
    logoUrl: "https://res.cloudinary.com/dwbrabkha/image/upload/v1794849311/zsw_watches/branding/your_store_logo.svg",
    faviconUrl: "https://res.cloudinary.com/dwbrabkha/image/upload/v1794849311/zsw_watches/branding/your_store_logo.svg",
    defaultCurrency: "USD",
    contactEmail: "concierge@yourstore.com",
    contactPhone: "[+1 (800) 000-0000]",
    whatsappNumber: "+971 50 000 0000",
    physicalAddress: "[123 Luxury Boulevard, New York, NY | DIFC Gate Village, Dubai | Rue du Rhône, Geneva]",
    physicalAddressArabic: "جادة فاخرة، نيويورك | مركز دبي المالي العالمي، دبي | جنيف، سويسرا",
    socialLinks: {
      instagram: "https://instagram.com/yourstore",
      facebook: "https://facebook.com/yourstore",
      twitter: "https://x.com/yourstore",
      tiktok: "https://tiktok.com/@yourstore"
    }
  },
  theme: {
    activePreset: "the_1916_luxury",
    ...THEME_PRESETS.the_1916_luxury
  },
  features: {
    enableColdChainShipping: false,
    enableGiftAtelier: true,
    enableConciergeBooking: true,
    enablePhysicalSalons: true,
    enableReviews: true,
    enableUrgencyBanner: true,
    enableMultiLanguage: true,
    enableWishlist: true
  },
  shipping: {
    freeShippingThreshold: 1000,
    standardShippingFee: 50,
    shippingNoticeEn: "Complimentary insured delivery across UAE • Worldwide express courier.",
    shippingNoticeAr: "توصيل مؤمن مجاني في الإمارات • شحن سريع لجميع أنحاء العالم."
  },
  cloudinary: {
    cloudName: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_CLOUDINARY_CLOUD_NAME) || "dwbrabkha",
    uploadPreset: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_CLOUDINARY_UPLOAD_PRESET) || "alsultan_preset"
  }
};
