/**
 * YOUR STORE BASE MASTER TEMPLATE — DEFAULT SITE CONTENT CONFIGURATION
 * Single source of truth baseline for all client-specific text, contact channels,
 * lounges, plaques, guarantees, and editorial banners.
 * 
 * Configured as a universal base template for creating n number of watch stores.
 */

export const DEFAULT_PRE_OWNED_SUBMENUS = [
  {
    id: 'grp-by-collection',
    title: 'By Collection',
    items: [
      { id: 'po-col-1', label: 'Available Now', path: '/collections?collection=available-now', isHighlighted: true },
      { id: 'po-col-2', label: 'Rolex CPO', path: '/collections?collection=rolex-cpo', isHighlighted: false },
      { id: 'po-col-3', label: 'Grand Complications', path: '/collections?collection=grand-complications', isHighlighted: false },
      { id: 'po-col-4', label: 'Tourbillons', path: '/collections?collection=tourbillons', isHighlighted: false },
      { id: 'po-col-5', label: 'Chronographs', path: '/collections?collection=chronographs', isHighlighted: false },
      { id: 'po-col-6', label: 'Pre-Owned Jewelry', path: '/collections?category=Jewelry', isHighlighted: false },
      { id: 'po-col-7', label: 'Pre-Owned Handbags', path: '/collections?category=Handbags', isHighlighted: false }
    ],
    footerLabel: 'Shop All Collections',
    footerPath: '/collections'
  },
  {
    id: 'grp-popular-brands-1',
    title: 'Popular Brands',
    items: [
      { id: 'po-br-1', label: 'Rolex Certified Pre-Owned', path: '/collections?category=Rolex%20CPO', isHighlighted: false },
      { id: 'po-br-2', label: 'A. Lange & Söhne', path: '/collections?search=Lange', isHighlighted: false },
      { id: 'po-br-3', label: 'Audemars Piguet', path: '/collections?search=Audemars', isHighlighted: false },
      { id: 'po-br-4', label: 'Breguet', path: '/collections?search=Breguet', isHighlighted: false },
      { id: 'po-br-5', label: 'Breitling', path: '/collections?search=Breitling', isHighlighted: false },
      { id: 'po-br-6', label: 'Cartier', path: '/collections?search=Cartier', isHighlighted: false }
    ],
    footerLabel: 'View All Brands',
    footerPath: '/collections'
  },
  {
    id: 'grp-popular-brands-2',
    title: '',
    items: [
      { id: 'po-br-7', label: 'De Bethune', path: '/collections?search=De%20Bethune', isHighlighted: false },
      { id: 'po-br-8', label: 'F.P. Journe', path: '/collections?search=Journe', isHighlighted: false },
      { id: 'po-br-9', label: 'Grand Seiko', path: '/collections?search=Grand%20Seiko', isHighlighted: false },
      { id: 'po-br-10', label: 'H. Moser & Cie.', path: '/collections?search=Moser', isHighlighted: false },
      { id: 'po-br-11', label: 'IWC Schaffhausen', path: '/collections?search=IWC', isHighlighted: false },
      { id: 'po-br-12', label: 'Jaeger-LeCoultre', path: '/collections?search=Jaeger', isHighlighted: false }
    ],
    footerLabel: '',
    footerPath: ''
  },
  {
    id: 'grp-popular-brands-3',
    title: '',
    items: [
      { id: 'po-br-13', label: 'OMEGA', path: '/collections?search=Omega', isHighlighted: false },
      { id: 'po-br-14', label: 'Patek Philippe', path: '/collections?search=Patek', isHighlighted: false },
      { id: 'po-br-15', label: 'TUDOR', path: '/collections?search=Tudor', isHighlighted: false },
      { id: 'po-br-16', label: 'Vacheron Constantin', path: '/collections?search=Vacheron', isHighlighted: false }
    ],
    footerLabel: '',
    footerPath: ''
  }
];

export const DEFAULT_PRE_OWNED_PROMO_CARD = {
  enabled: true,
  title: 'Gold Watches',
  italicTitle: 'for the Holidays',
  ctaText: 'SHOP NOW',
  link: '/collections?filter=gold',
  imageUrl: 'https://strapi-five.imgix.net/page-maker/Featured_Collection_Images_Gold_9131d48492.jpg?dpr=2&w=1200&auto=format%2Ccompress'
};

export const DEFAULT_CART_TRUST_ITEMS = [
  { id: 'trust-warranty', icon: 'verified', text: '2-Year Global Mechanical Warranty', isActive: true },
  { id: 'trust-insured', icon: 'security', text: '100% Insured Against Loss or Damage', isActive: true },
  { id: 'trust-returns', icon: 'replay', text: '7-Day Return Policy for Unworn Items', isActive: true }
];

export const DEFAULT_HOME_CATEGORY_TILES = [
  {
    id: 'watches',
    title: 'Watches',
    subtitle: 'Authorized & Curated',
    image: 'https://strapi-five.imgix.net/page-maker/Category_Tiles_New_Watches_1fa8a377b9.jpg?dpr=2&w=1200&auto=format%2Ccompress',
    link: '/collections?category=Watches'
  },
  {
    id: 'preowned',
    title: 'Pre-Owned Watches',
    subtitle: 'Certified & Inspected',
    image: 'https://strapi-five.imgix.net/page-maker/Category_Tiles_Pre_Owned_Watches_c37227bf50.jpg?dpr=2&w=1200&auto=format%2Ccompress',
    link: '/collections?filter=preowned'
  },
  {
    id: 'jewelry',
    title: 'Jewelry',
    subtitle: 'Roberto Coin & Maisons',
    image: 'https://strapi-five.imgix.net/page-maker/Category_Tiles_Jewelry_d8297b961c.jpg?dpr=2&w=1200&auto=format%2Ccompress',
    link: '/collections?category=Jewelry'
  },
  {
    id: 'handbags',
    title: 'Pre-Owned Handbags',
    subtitle: 'Chanel & Hermès',
    image: 'https://strapi-five.imgix.net/page-maker/Category_Tiles_Handbags_61fe17cf4c.jpg?dpr=2&w=1200&auto=format%2Ccompress',
    link: '/collections?category=Handbags'
  }
];

export const DEFAULT_SEASONAL_SHOWCASES = [
  {
    id: 'gold',
    enabled: true,
    tag: 'CURATED HOROLOGY',
    archiveLabel: 'Atelier Archives',
    title: 'Wrapped in Gold',
    description: 'Rich in color and warm in a way only gold can be. Discover pre-owned gold watches from the most coveted names in watchmaking.',
    image: 'https://strapi-five.imgix.net/page-maker/Featured_Collection_Images_Gold_9131d48492.jpg?dpr=2&w=1400&auto=format%2Ccompress',
    ctaText: 'SHOP GOLD COLLECTION',
    link: '/collections?search=Gold'
  },
  {
    id: 'roberto-coin',
    enabled: true,
    tag: 'HAUTE JOAILLERIE',
    archiveLabel: 'Fine Jewelry Curation',
    title: 'Roberto Coin Collection',
    description: 'Italian craftsmanship with a secret: a ruby tucked inside every piece. Discover Roberto Coin fine jewelry creations.',
    image: 'https://strapi-five.imgix.net/page-maker/Featured_Collection_Images_Roberto_Coin_e7682c9f7f.jpg?dpr=2&w=1400&auto=format%2Ccompress',
    ctaText: 'SHOP ROBERTO COIN',
    link: '/collections?category=Jewelry'
  },
  {
    id: 'chanel',
    enabled: true,
    tag: 'PRE-OWNED LUXURY',
    archiveLabel: 'Collectible Archives',
    title: 'Chanel Archives',
    description: 'Pieces that never go out of style. Discover pre-owned Chanel creations in timeless silhouettes and rare finds.',
    image: 'https://strapi-five.imgix.net/page-maker/Featured_Collection_Images_Handbags_84cac033dc.jpg?dpr=2&w=1400&auto=format%2Ccompress',
    ctaText: 'SHOP CHANEL ARCHIVES',
    link: '/collections?category=Handbags'
  }
];

export const DEFAULT_FOOTER_COLUMNS = [
  {
    id: 'col-about',
    title: 'ABOUT US',
    links: [
      { id: 'f-story', label: 'Our Story', path: '/about' },
      { id: 'f-team', label: 'Our Team', path: '/team' },
      { id: 'f-locations', label: 'Showrooms', path: '/collections' }
    ]
  },
  {
    id: 'col-services',
    title: 'SERVICES',
    links: [
      { id: 'f-sell', label: 'Sell Your Watch', path: '/collections' },
      { id: 'f-trade', label: 'Trade Your Watch', path: '/collections' },
      { id: 'f-care', label: 'Watch Servicing', path: '/collections' }
    ]
  },
  {
    id: 'col-support',
    title: 'SUPPORT',
    links: [
      { id: 'f-account', label: 'My Account', path: '/account' },
      { id: 'f-orders', label: 'Order History', path: '/account/orders' },
      { id: 'f-wishlist', label: 'Wishlist', path: '/wishlist' },
      { id: 'f-warranty', label: 'Warranties & Care', path: '/collections' }
    ]
  }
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

export const DEFAULT_CURRENCY_RATES = {
  USD: { rate: 1.0, symbol: '$', name: 'US Dollar' },
  AED: { rate: 3.6725, symbol: 'AED', name: 'UAE Dirham' },
  EUR: { rate: 0.92, symbol: '€', name: 'Euro' },
  GBP: { rate: 0.79, symbol: '£', name: 'British Pound' },
  SAR: { rate: 3.75, symbol: 'SAR', name: 'Saudi Riyal' }
};

export const DEFAULT_SITE_CONTENT = {
  // 1. Brand Identity & SEO
  identity: {
    name: 'ZSW Watches',
    legalName: 'ZSW Watches LLC',
    tagline: 'The Premier Destination for Certified Luxury Timepieces',
    anniversaryTagline: 'Since 2026 • Discover Our Horological Atelier',
    anniversaryText: 'ATELIER',
    establishedYear: '2026',
    originCity: 'Geneva • Dubai • New York',
    defaultCurrency: 'USD',
    seoTitle: 'ZSW Watches — Luxury Watches & Certified Pre-Owned Timepieces',
    seoDescription: 'Shop authenticated luxury watches and fine timepieces at ZSW Watches. Explore curated collector collections and expert horological service.'
  },

  // 2. Branding, Logos & Partner Plaques
  branding: {
    logoType: 'image', // 'image' | 'crest'
    crestPrefix: 'The',
    crestYear: 'ZSW',
    crestSuffix: 'Atelier',
    logoUrl: 'https://default.club/cdn/shop/files/Default_Logo_Black_Transparent_fa62a455-cc69-4112-ac57-5bca589a4f3a.png?v=1786011587&width=160',
    faviconUrl: 'https://default.club/cdn/shop/files/Default_Logo_Black_Transparent_fa62a455-cc69-4112-ac57-5bca589a4f3a.png?v=1786011587&width=160',
    ogImageUrl: 'https://default.club/cdn/shop/files/Default_Logo_Black_Transparent_fa62a455-cc69-4112-ac57-5bca589a4f3a.png?v=1786011587&width=160',
    patekPlaque: {
      enabled: true,
      title: 'PATEK PHILIPPE',
      subtitle: 'GENEVE • AUTHORIZED RETAILER',
      image: '',
      link: '/collections?search=Patek'
    },
    rolexPlaque: {
      enabled: true,
      title: 'ROLEX',
      subtitle: 'SWISS LUXURY • WATCHES',
      image: 'https://strapi-five.imgix.net/page-maker/202611_Mobile_Rolex_WOM_8745d6d3f9.png?w=80&auto=format%2Ccompress',
      link: '/collections'
    },
    rolexFooterPlaque: {
      enabled: true,
      title: 'Certified Luxury Horology',
      text: 'ZSW Watches is proud to be part of the worldwide network of certified luxury watchmakers and independent collectors.'
    }
  },

  // 3. Contact Channels & Global Lounges
  contact: {
    phone: '+1 (800) 555-1916',
    conciergePhone: '+1 (800) 555-1917',
    email: 'concierge@zsw-watches.com',
    whatsapp: '+971 50 000 0000',
    lounges: [
      {
        id: 'lounge-1',
        city: 'New York',
        country: 'United States',
        tag: 'PRIVATE COLLECTOR LOUNGE',
        address: '535 Madison Avenue, New York, NY 10022',
        phone: '+1 (212) 465-2255',
        hours: 'Mon-Fri: 10:00 AM – 6:00 PM • Sat: By Appt',
        image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?q=80&w=1200&auto=format&fit=crop',
        isActive: true
      },
      {
        id: 'lounge-2',
        city: 'Dubai',
        country: 'United Arab Emirates',
        tag: 'MIDDLE EAST COLLECTORS LOUNGE',
        address: 'Gate Village, Building 3, DIFC, Dubai, UAE',
        phone: '+971 4 800 92824',
        hours: 'Sun-Thu: 10:00 AM – 8:00 PM',
        image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1200&auto=format&fit=crop',
        isActive: true
      },
      {
        id: 'lounge-3',
        city: 'Geneva',
        country: 'Switzerland',
        tag: 'SWISS HERITAGE ATELIER',
        address: 'Rue du Rhône 42, 1204 Genève, Switzerland',
        phone: '+41 22 819 94 00',
        hours: 'Mon-Fri: 9:30 AM – 6:30 PM',
        image: 'https://images.unsplash.com/photo-1509356843151-3e7d96241e11?q=80&w=1200&auto=format&fit=crop',
        isActive: true
      },
      {
        id: 'lounge-4',
        city: 'London',
        country: 'United Kingdom',
        tag: 'EUROPEAN SHOWROOM',
        address: '14 Old Bond Street, Mayfair, London W1S 4PP',
        phone: '+44 20 7946 0821',
        hours: 'Mon-Sat: 10:00 AM – 6:30 PM',
        image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=1200&auto=format&fit=crop',
        isActive: true
      }
    ]
  },

  // 4. Header, Navigation & Search Elements
  navigation: {
    announcementText: 'Complimentary Insured Worldwide Delivery • 2-Year Mechanical Warranty • 100% Certified Authentic',
    announcementActive: true,
    announcementLink: '/collections',
    contactLabel: 'Contact Us',
    contactPath: '/team',
    sellTradeLabel: 'Sell & Trade',
    sellTradeWhatsappMessage: 'Hello, I would like to inquire about selling or trading a timepiece.',
    mobileAppointmentLabel: 'Book Lounge Appointment',
    mobileAppointmentPath: '/team',
    searchPlaceholder: 'Search reference numbers, brands, complications...',
    searchPills: ['Rolex Daytona', 'Patek Philippe', 'Cartier', 'Available Now'],
    links: [
      {
        id: 'nav-rolex',
        label: 'Rolex',
        path: '/collections?search=Rolex',
        banner: {
          title: 'Rolex Timepieces',
          subtitle: 'Certified, authenticated Rolex timepieces from the world’s most coveted collections.',
          imageUrl: 'https://strapi-five.imgix.net/page-maker/202610_Desktop_Rolex_Homepage_Hero_WOM_3abd39542d.png?dpr=2&w=2000&auto=format%2Ccompress'
        }
      },
      {
        id: 'nav-rolex-cpo',
        label: 'Rolex Certified Pre-Owned',
        path: '/collections?category=Rolex%20CPO',
        banner: {
          title: 'Rolex Certified Pre-Owned',
          subtitle: 'Official Rolex Certified Pre-Owned watches with international guarantee plaque.',
          imageUrl: 'https://strapi-five.imgix.net/page-maker/202606_Desktop_Homepage_Hero_RCP_Ov2_b3fe1c84b9.png?dpr=2&w=2000&auto=format%2Ccompress'
        }
      },
      {
        id: 'nav-patek',
        label: 'Patek Philippe',
        path: '/collections?search=Patek',
        banner: {
          title: 'Patek Philippe',
          subtitle: 'Geneva’s finest high horology, Grand Complications, and iconic Calatrava references.',
          imageUrl: 'https://watchbox-blog.imgix.net/wp-content/uploads/2022/05/Calatrava-Blog-Header-Image.jpg?w=2000&auto=format%2Ccompress'
        }
      },
      {
        id: 'nav-watches',
        label: 'Watches',
        path: '/collections',
        banner: {
          title: 'Curated Timepieces',
          subtitle: 'Explore our comprehensive portfolio of authenticated luxury Swiss watches.',
          imageUrl: 'https://strapi-five.imgix.net/page-maker/Category_Tiles_New_Watches_1fa8a377b9.jpg?dpr=2&w=2000&auto=format%2Ccompress'
        }
      },
      {
        id: 'nav-pre-owned',
        label: 'Pre-Owned',
        path: '/collections?category=Pre-Owned',
        banner: {
          title: 'Pre-Owned Watches',
          subtitle: "Discover our curated collection of pre-owned watches, offering authenticated timepieces from the world's most prestigious brands, certified by our master watchmakers.",
          imageUrl: 'https://strapi-five.imgix.net/page-maker/Category_Tiles_Pre_Owned_Watches_c37227bf50.jpg?dpr=2&w=2000&auto=format%2Ccompress'
        },
        subMenuGroups: DEFAULT_PRE_OWNED_SUBMENUS,
        promoCard: DEFAULT_PRE_OWNED_PROMO_CARD
      },
      {
        id: 'nav-jewelry',
        label: 'Jewelry',
        path: '/collections?category=Jewelry',
        banner: {
          title: 'Fine Jewelry & Rarities',
          subtitle: 'High jewelry creations, diamonds, and precious metals.',
          imageUrl: 'https://strapi-five.imgix.net/page-maker/Category_Tiles_Jewelry_d8297b961c.jpg?dpr=2&w=2000&auto=format%2Ccompress'
        }
      },
      {
        id: 'nav-handbags',
        label: 'Handbags',
        path: '/collections?category=Handbags',
        banner: {
          title: 'Collectible Luxury Handbags',
          subtitle: 'Rare Hermès, Chanel, and curated luxury leathercraft.',
          imageUrl: 'https://strapi-five.imgix.net/page-maker/Category_Tiles_Handbags_61fe17cf4c.jpg?dpr=2&w=2000&auto=format%2Ccompress'
        }
      },
      {
        id: 'nav-david-yurman',
        label: 'David Yurman',
        path: '/collections?search=David%20Yurman',
        banner: {
          title: 'David Yurman Collection',
          subtitle: 'Sculptural sterling silver and gold cable designs.',
          imageUrl: 'https://strapi-five.imgix.net/page-maker/Brand_Feature_Blocks_1546_x_1546_d17a568fb0.png?dpr=2&w=2000&auto=format%2Ccompress'
        }
      }
    ]
  },

  // 5. Homepage Editorial Stories & Hero Slides
  hero: {
    slides: [
      {
        id: 'slide-1',
        title: 'Certified Pre-Owned Timepieces',
        subtitle: 'Discover hand-selected certified authentic luxury watches. Backed by our master horologist guarantee.',
        badge: 'CERTIFIED AUTHENTIC',
        ctaText: 'Explore Collection',
        ctaLink: '/collections',
        imageUrl: 'https://strapi-five.imgix.net/page-maker/202610_Desktop_Rolex_Homepage_Hero_WOM_3abd39542d.png?dpr=2&w=1546&auto=format%2Ccompress',
        fallbackCdn: 'https://strapi-five.imgix.net/page-maker/202610_Desktop_Rolex_Homepage_Hero_WOM_3abd39542d.png?dpr=2&w=1546&auto=format%2Ccompress',
        isActive: true
      },
      {
        id: 'slide-2',
        title: 'Iconic Haute Horology',
        subtitle: 'From timeless classics to modern grand complications, acquire legendary designs restored to factory tolerance.',
        badge: 'ICONIC DESIGN',
        ctaText: 'Discover Timepieces',
        ctaLink: '/collections',
        imageUrl: 'https://strapi-five.imgix.net/page-maker/202605_Desktop_Homepage_Hero_Cartier_v5_b7557f4ffd.png?dpr=2&w=1546&auto=format%2Ccompress',
        fallbackCdn: 'https://strapi-five.imgix.net/page-maker/202605_Desktop_Homepage_Hero_Cartier_v5_b7557f4ffd.png?dpr=2&w=1546&auto=format%2Ccompress',
        isActive: true
      },
      {
        id: 'slide-3',
        title: 'Grand Complications & Rare Provenance',
        subtitle: 'Minute repeaters, perpetual calendars, and tourbillons from the world’s most prestigious ateliers.',
        badge: 'HAUTE HOROLOGY',
        ctaText: 'View Vault',
        ctaLink: '/collections',
        imageUrl: 'https://strapi-five.imgix.net/page-maker/TOCC_FESTIVE_banner_5000x2500px_01_5000x2500_1_0fbb7abfd6.jpg?dpr=2&w=2500&auto=format%2Ccompress',
        fallbackCdn: 'https://strapi-five.imgix.net/page-maker/TOCC_FESTIVE_banner_5000x2500px_01_5000x2500_1_0fbb7abfd6.jpg?dpr=2&w=2500&auto=format%2Ccompress',
        isActive: true
      }
    ]
  },
  editorial: {
    curatedSelectionsSection: {
      enabled: true,
      title: 'Explore Curated Selections',
      subtitle: 'Timepieces, Fine Jewelry & Collectible Luxury',
      cardCtaText: 'EXPLORE COLLECTION',
      bottomCtaText: 'DISCOVER ALL CURATED ATELIER COLLECTIONS',
      bottomCtaLink: '/collections',
      fallbackTiles: DEFAULT_HOME_CATEGORY_TILES
    },
    availableNowSection: {
      enabled: true,
      leftBadge: 'PERMANENT LUXURY COLLECTION',
      title: 'Available Now',
      description: 'Curated horological masterpieces authenticated, mechanically inspected, and ready for complimentary insured delivery. Every timepiece is backed by our mechanical warranty and complete documentation.',
      leftCtaText: 'EXPLORE AVAILABLE NOW COLLECTION',
      leftCtaLink: '/collections?collection=available-now',
      imageUrl: 'https://strapi-five.imgix.net/page-maker/TOCC_FESTIVE_banner_5000x2500px_01_5000x2500_1_0fbb7abfd6.jpg?dpr=2&w=2000&auto=format%2Ccompress',
      rightEyebrow: 'COLLECTION SERIES • IMMEDIATE ACQUISITION',
      rightTitle: 'Available for Immediate Acquisition',
      rightDescription: 'From Rolex and Patek Philippe to Cartier and Audemars Piguet, discover certified timepieces ready for dispatch with worldwide insurance.',
      rightCtaText: 'SHOP THE AVAILABLE NOW COLLECTION'
    },
    patekSection: {
      enabled: true,
      eyebrow: 'AUTHORIZED RETAILER',
      title: 'Patek Philippe',
      quote: '"You never actually own a Patek Philippe. You merely look after it for the next generation."',
      subtitle: 'GENEVA SEAL MASTERPIECES',
      description: 'Explore legendary references from the Calatrava, Aquanaut, and Grand Complications. Masterfully finished by Swiss horologists with Geneva Seal pedigree.',
      ctaText: 'DISCOVER PATEK PHILIPPE',
      partnerBadgeLabel: 'Official House Partner',
      image: 'https://watchbox-blog.imgix.net/wp-content/uploads/2022/05/Calatrava-Blog-Header-Image.jpg?w=1600&auto=format%2Ccompress',
      badgeImage: 'https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto:best,dpr_auto/v1794552826/zsw_watches/1916/xuzjbulrmwlpqvjwnmpp.png',
      link: '/collections?search=Patek'
    },
    extraordinarySection: {
      enabled: true,
      eyebrow: 'CURATED INVENTORY',
      title: 'Discover Something Extraordinary',
      allTabLabel: 'All Curated',
      ctaText: 'DISCOVER ALL TIMEPIECES →',
      ctaLink: '/collections'
    },
    cartierSection: {
      enabled: true,
      title: 'Now Available Online',
      subtitle: 'CLASSIC & CONTEMPORARY DESIGNS',
      description: 'Explore authenticated luxury timepieces available for immediate online acquisition and bespoke white-glove delivery.',
      ctaText: 'SHOP THE CARTIER COLLECTION',
      image: 'https://strapi-five.imgix.net/page-maker/Brand_Feature_Blocks_1546_x_1546_d17a568fb0.png?dpr=2&w=1546&auto=format%2Ccompress',
      link: '/collections?search=Cartier'
    },
    seasonalShowcases: DEFAULT_SEASONAL_SHOWCASES,
    heritageSection: {
      enabled: true,
      title: 'Wrapped in Heritage',
      subtitle: 'Celebrating Our Heritage',
      description: 'Delivering peerless authentication, rare provenance, and personal client advisory across private collector vaults worldwide.',
      ctaText: 'DISCOVER CURATED TIMEPIECES',
      ctaLink: '/collections',
      establishedYear: '2026'
    },
    brandsSection: {
      enabled: true,
      eyebrow: 'AUTHORIZED HOUSE PARTNERS',
      title: '',
      subtitle: "Authorized New Watches from the World's Most Respected Watchmakers",
      description: 'Shop directly from the brands you trust, with personalized guidance and certified mechanical guarantee from our horological team.',
      ctaText: 'EXPLORE ALL AUTHORIZED BRANDS →',
      ctaLink: '/collections'
    },
    salonsSection: {
      enabled: true,
      title: 'Find a Store Near You',
      description: 'From our flagship showrooms to our brand boutiques worldwide, explore our collections in person or meet with a dedicated Client Advisor.',
      primaryCtaText: 'SCHEDULE PRIVATE ADVISORY',
      primaryCtaLink: '/team',
      secondaryCtaText: 'EXPLORE ALL SALONS',
      secondaryCtaLink: '/collections',
      openBadgeText: 'OPEN FOR APPOINTMENTS'
    },
    experienceSection: {
      enabled: true,
      title: 'EXPERIENCE OUR ATELIER IN PERSON',
      subtitle: 'COLLECTOR LOUNGES WORLDWIDE',
      description: 'Your destination for certified luxury watches, curated collections, and master horological care.'
    }
  },

  // 6. Horology Guarantees & Protocols
  guarantees: {
    defaultBadge: 'CERTIFIED PRE-OWNED',
    defaultWarranty: '2-Year Global Mechanical Warranty',
    boxAndPapers: 'Accompanied by manufacturer presentation box, dated certificate of authenticity, user manual, and diagnostic certification dossier.',
    certificationProtocol: 'Every timepiece acquired by our house is subjected to a comprehensive diagnostic and physical inspection conducted by certified master watchmakers.',
    complimentaryGiftName: 'Horology Care Kit & Travel Pouch',
    complimentaryGiftThreshold: 1000,
    cartTrustItems: DEFAULT_CART_TRUST_ITEMS
  },

  // 7. Footer, Social & Legal Notices
  footer: {
    enabled: true,
    newsletterTitle: 'COLLECT WITH US',
    newsletterSubtitle: 'Insider updates on our latest collections, invites to private events, and other personalized offerings in your inbox.',
    newsletterPlaceholder: 'Enter your email',
    newsletterButtonText: 'SUBSCRIBE',
    copyright: '© 2026 YOUR STORE. ALL RIGHTS RESERVED.',
    legalDisclaimer: 'An independent luxury watch retailer.',
    mergerBanner: 'Merging world-class horology and authenticated luxury watchmaking for a new era in fine timepieces.',
    columns: DEFAULT_FOOTER_COLUMNS,
    legalLinks: [
      { id: 'leg-privacy', label: 'Privacy Policy', path: '/collections' },
      { id: 'leg-terms', label: 'Terms & Conditions', path: '/collections' },
      { id: 'leg-contact', label: 'Contact Concierge', path: '/team' }
    ],
    socialLinks: {
      instagram: 'https://instagram.com/yourstore',
      youtube: 'https://youtube.com/@yourstore',
      linkedin: 'https://linkedin.com/company/yourstore',
      facebook: 'https://facebook.com/yourstore',
      twitter: 'https://x.com/yourstore',
      pinterest: 'https://pinterest.com/yourstore'
    },
    showHelpDeskButton: true,
    helpDeskLabel: 'HELP DESK'
  },

  // 8. Catalog, PDP, Commerce, Tax, Regions & Payment Configuration
  catalog: {
    defaultBreadcrumb: 'PRE-OWNED WATCHES',
    defaultTitle: 'Curated Timepieces',
    defaultSubtitle: 'Explore our curated collection of authenticated luxury watches, certified by our master watchmakers and concierge advisors.',
    defaultBannerImage: 'https://strapi-five.imgix.net/page-maker/Category_Tiles_Pre_Owned_Watches_c37227bf50.jpg?dpr=2&w=2000&auto=format%2Ccompress',
    brandHeading: 'Maison / Brand',
    priceRangeHeading: 'Price Range',
    conditionHeading: 'Provenance & Condition',
    priceBrackets: [20000, 50000, 100000],
    conditionFilters: [
      { id: 'All', label: 'All Conditions', keywords: '' },
      { id: 'CPO', label: 'Certified Pre-Owned', keywords: 'certified,pre-owned' },
      { id: 'Unworn', label: 'Unworn Condition', keywords: 'unworn' },
      { id: 'Vault', label: 'Collector Vault', keywords: 'vault' }
    ],
    sortLabels: {
      featured: 'Featured',
      'price-desc': 'Price: High to Low',
      'price-asc': 'Price: Low to High',
      'name-asc': 'Brand: A to Z'
    }
  },

  pdp: {
    buyNowLabel: 'BUY NOW',
    addToBagLabel: 'ADD TO BAG',
    addedToBagLabel: 'ADDED TO BAG',
    conciergeLabel: 'Need advice on this reference?',
    inspectionStampText: '30-Point Certified',
    inspectionProtocolSubtitle: 'CERTIFIED PRE-OWNED PROTOCOL',
    inspectionProtocolTitle: 'Master Watchmaker 30-Point Certification',
    defaultCondition: 'Certified Pre-Owned',
    defaultGuaranteeBadges: [
      { icon: 'security', title: '2-Year Warranty', subtitle: 'Mechanical Guarantee' },
      { icon: 'verified_user', title: '100% Authentic', subtitle: 'Certified Watchmakers' },
      { icon: 'local_shipping', title: 'Insured Transit', subtitle: 'Express Courier Delivery' }
    ],
    defaultInspectionChecklist: DEFAULT_INSPECTION_CHECKLIST
  },

  commerce: {
    taxEnabled: true,
    taxRatePercent: 5,
    taxLabel: 'Tax / VAT',
    cartTitle: 'Your Bag',
    cartSubtitle: 'Certified timepieces reserved with mechanical warranty and insured express delivery.',
    cartTopNotice: '256-Bit Escrow & Insured Delivery Guarantee',
    cartEmptyTitle: 'Your Bag is Empty',
    cartEmptySubtitle: 'Explore our master collection of certified timepieces and rare horological pieces.',
    cartCheckoutCta: 'PROCEED TO CHECKOUT',
    checkoutHeaderSubtitle: 'SECURE CHECKOUT',
    checkoutSafeBadge: '100% Safe & Secure',
    checkoutCourierLabel: 'Insured Armored Courier',
    checkoutTrustBanner: 'Safe and Secure Payments. 100% Authentic Products. Easy returns and customer support.',
    enableOnlinePayment: false,
    enableCodPayment: true,
    defaultCountryCode: '+1',
    defaultCity: 'New York',
    shippingRegions: ['New York', 'Dubai', 'Abu Dhabi', 'London', 'Geneva', 'Singapore', 'Zurich'],
    currencyRates: DEFAULT_CURRENCY_RATES
  },

  clientPortal: {
    teamEyebrow: 'HAUTE HORLOGERIE LEADERSHIP',
    teamTitle: 'Our Horological Specialists',
    teamSubtitle: 'From technical diagnostics and escapement regulation to private collector portfolio advisory, our team brings peerless expertise.',
    teamCtaEyebrow: 'BESPOKE HOROLOGICAL SERVICES',
    teamCtaTitle: 'Private Viewings & Collector Consultations',
    teamCtaSubtitle: 'Schedule an appointment with our master horologists for portfolio appraisals, consignment verifications, and rare timepiece sourcing.',
    wishlistTitle: 'Saved Curations',
    wishlistSubtitle: 'Curated Timepieces & Collector Favorites',
    wishlistGuaranteeTitle: 'Authenticity Guarantee',
    wishlistGuaranteeSubtitle: 'Certified Authenticity & Provenance',
    accountBadgeLabel: 'Client Registry',
    accountMemberTierLabel: 'Verified Collector',
    accountLogoutLabel: 'Sign Out',
    loginTitleSuffix: 'CLIENT LOUNGE',
    loginSubtitle: 'Exclusive Client & Horology Portal',
    loginButtonText: 'Sign In',
    signupTitle: 'Create Collector Account',
    signupSubtitle: 'Access curated allocations, insured logistics, and private client consultations.',
    signupButtonText: 'Create Account',
    honorifics: ['Mr.', 'Mrs.', 'Ms.', 'Dr.'],
    collectingPreferences: [
      { id: 'grand_complications', name: 'Grand Complications', desc: 'Tourbillons, Minute Repeaters & Perpetual Calendars', icon: 'watch' },
      { id: 'vintage_archives', name: 'Vintage & Historical Archive Pieces', desc: 'Rare references from mid-century Swiss ateliers', icon: 'history_edu' },
      { id: 'chronographs', name: 'Sports & Racing Chronographs', desc: 'Daytona, Speedmaster & Precision Tachymeters', icon: 'timer' },
      { id: 'independent_maisons', name: 'Independent Haute Horlogerie', desc: 'F.P. Journe, De Bethune & Atelier Craft', icon: 'stars' },
      { id: 'gemset_jewelry', name: 'High Jewelry & Gem-Set Bezels', desc: 'Diamonds, gemstones & precious metals', icon: 'diamond' },
      { id: 'modern_materials', name: 'Advanced Materials & Titanium', desc: 'Carbon composite, ceramic & titanium', icon: 'architecture' }
    ]
  },

  // 9. Integrations, Shipping & Email Notifications Defaults
  integrations: {
    cloudinaryCloudName: 'dwbrabkha',
    cloudinaryUploadPreset: 'store_preset',
    defaultCurrency: 'USD',
    freeShippingThreshold: 1000,
    shippingNotice: 'Complimentary insured express delivery • Worldwide courier.',
    adminNotificationEmail: 'admin@the1916company.com',
    enableCustomerReceipts: true,
    enableAdminOrderAlerts: true,
    enableStatusUpdateEmails: true,
    emailProvider: 'firebase_mail_queue'
  },

  // 9. Brands & Maisons Portfolio
  brands: [
    { id: 'rolex', name: 'Rolex', origin: 'Switzerland', website: 'https://www.rolex.com', initial: 'R', link: '/collections?brand=Rolex', isActive: true },
    { id: 'patek-philippe', name: 'Patek Philippe', origin: 'Switzerland', website: 'https://www.patek.com', initial: 'P', link: '/collections?brand=Patek+Philippe', isActive: true },
    { id: 'audemars-piguet', name: 'Audemars Piguet', origin: 'Switzerland', website: 'https://www.audemarspiguet.com', initial: 'AP', link: '/collections?brand=Audemars+Piguet', isActive: true },
    { id: 'a-lange-sohne', name: 'A. Lange & Söhne', origin: 'Germany', website: 'https://www.alange-soehne.com', initial: 'ALS', link: '/collections?brand=A.+Lange+%26+S%C3%B6hne', isActive: true },
    { id: 'vacheron-constantin', name: 'Vacheron Constantin', origin: 'Switzerland', website: 'https://www.vacheron-constantin.com', initial: 'VC', link: '/collections?brand=Vacheron+Constantin', isActive: true },
    { id: 'cartier', name: 'Cartier', origin: 'France', website: 'https://www.cartier.com', initial: 'C', link: '/collections?brand=Cartier', isActive: true },
    { id: 'omega', name: 'Omega', origin: 'Switzerland', website: 'https://www.omegawatches.com', initial: 'Ω', link: '/collections?brand=Omega', isActive: true },
    { id: 'breitling', name: 'Breitling', origin: 'Switzerland', website: 'https://www.breitling.com', initial: 'B', link: '/collections?brand=Breitling', isActive: true },
    { id: 'iwc-schaffhausen', name: 'IWC Schaffhausen', origin: 'Switzerland', website: 'https://www.iwc.com', initial: 'IWC', link: '/collections?brand=IWC+Schaffhausen', isActive: true },
    { id: 'jaeger-lecoultre', name: 'Jaeger-LeCoultre', origin: 'Switzerland', website: 'https://www.jaeger-lecoultre.com', initial: 'JLC', link: '/collections?brand=Jaeger-LeCoultre', isActive: true },
    { id: 'tudor', name: 'Tudor', origin: 'Switzerland', website: 'https://www.tudorwatch.com', initial: 'T', link: '/collections?brand=Tudor', isActive: true },
    { id: 'panerai', name: 'Panerai', origin: 'Italy', website: 'https://www.panerai.com', initial: 'OP', link: '/collections?brand=Panerai', isActive: true },
    { id: 'richard-mille', name: 'Richard Mille', origin: 'Switzerland', website: 'https://www.richardmille.com', initial: 'RM', link: '/collections?brand=Richard+Mille', isActive: true },
    { id: 'fp-journe', name: 'F.P. Journe', origin: 'Switzerland', website: 'https://www.fpjourne.com', initial: 'FPJ', link: '/collections?brand=F.P.+Journe', isActive: true },
    { id: 'grand-seiko', name: 'Grand Seiko', origin: 'Japan', website: 'https://www.grand-seiko.com', initial: 'GS', link: '/collections?brand=Grand+Seiko', isActive: true },
    { id: 'hublot', name: 'Hublot', origin: 'Switzerland', website: 'https://www.hublot.com', initial: 'H', link: '/collections?brand=Hublot', isActive: true },
    { id: 'zenith', name: 'Zenith', origin: 'Switzerland', website: 'https://www.zenith-watches.com', initial: 'Z', link: '/collections?brand=Zenith', isActive: true },
    { id: 'chopard', name: 'Chopard', origin: 'Switzerland', website: 'https://www.chopard.com', initial: 'CH', link: '/collections?brand=Chopard', isActive: true },
    { id: 'breguet', name: 'Breguet', origin: 'Switzerland', website: 'https://www.breguet.com', initial: 'BR', link: '/collections?brand=Breguet', isActive: true },
    { id: 'blancpain', name: 'Blancpain', origin: 'Switzerland', website: 'https://www.blancpain.com', initial: 'BP', link: '/collections?brand=Blancpain', isActive: true },
    { id: 'roberto-coin', name: 'Roberto Coin', origin: 'Italy', website: 'https://www.robertocoin.com', initial: 'RC', link: '/collections?brand=Roberto+Coin', isActive: true },
    { id: 'chanel', name: 'Chanel', origin: 'France', website: 'https://www.chanel.com', initial: 'CH', link: '/collections?brand=Chanel', isActive: true },
    { id: 'other', name: 'Other Luxury Watchmaker', origin: 'Global', website: '', initial: '★', link: '/collections', isActive: true }
  ],

  // 10. Horological Leadership & Client Advisory Team
  team: [
    {
      id: 'team-1',
      name: 'Henrik Lindqvist',
      role: 'Head of Haute Horlogerie & Curation',
      bio: 'Specializing in high-complication mechanical timepieces, independent watchmakers, and private provenance verification.',
      email: 'advisory@zsw-watches.com',
      phone: '+1 (800) 555-1916',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop',
      displayOrder: 1,
      isActive: true
    },
    {
      id: 'team-2',
      name: 'Antoine Renaud',
      role: 'Chief Watchmaker & Head of Diagnostics',
      bio: 'Certified master watchmaker overseeing timing precision, escapement regulation, and archival restoration.',
      email: 'atelier@zsw-watches.com',
      phone: '+41 22 819 94 00',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=600&auto=format&fit=crop',
      displayOrder: 2,
      isActive: true
    },
    {
      id: 'team-3',
      name: 'Claire Beaumont',
      role: 'Senior Private Client Advisor',
      bio: 'Dedicated advisor facilitating private viewings, collector portfolio curation, and insured worldwide delivery.',
      email: 'concierge@zsw-watches.com',
      phone: '+971 4 800 92824',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=600&auto=format&fit=crop',
      displayOrder: 3,
      isActive: true
    }
  ]
};
