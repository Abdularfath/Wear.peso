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
  imageUrl: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=1200&auto=format&fit=crop'
};

export const DEFAULT_CART_TRUST_ITEMS = [
  { id: 'trust-warranty', icon: 'verified', text: '2-Year Global Mechanical Warranty', isActive: true },
  { id: 'trust-insured', icon: 'security', text: '100% Insured Against Loss or Damage', isActive: true },
  { id: 'trust-returns', icon: 'replay', text: '7-Day Return Policy for Unworn Items', isActive: true }
];

export const DEFAULT_SITE_CONTENT = {
  // 1. Brand Identity & SEO
  identity: {
    name: 'Your Store',
    legalName: '[Your Store Legal Name LLC]',
    tagline: '[Your Store Tagline — The Premier Destination for Luxury Timepieces]',
    anniversaryTagline: '[Since 2026 • Discover Our Horological Atelier]',
    anniversaryText: 'ATELIER',
    establishedYear: '2026',
    originCity: '[Your City]',
    defaultCurrency: 'USD',
    seoTitle: '[Your Store] — Luxury Watches & Certified Pre-Owned Timepieces',
    seoDescription: '[Shop authenticated luxury watches and fine timepieces at Your Store. Explore curated collector collections and expert horological service.]'
  },

  // 2. Branding, Logos & Partner Plaques
  branding: {
    logoType: 'image', // 'image' | 'crest'
    crestPrefix: '[Your]',
    crestYear: '[Store]',
    crestSuffix: '[Atelier]',
    logoUrl: 'https://res.cloudinary.com/dwbrabkha/image/upload/v1794849311/zsw_watches/branding/your_store_logo.svg',
    faviconUrl: 'https://res.cloudinary.com/dwbrabkha/image/upload/v1794849311/zsw_watches/branding/your_store_logo.svg',
    ogImageUrl: 'https://res.cloudinary.com/dwbrabkha/image/upload/v1794849311/zsw_watches/branding/your_store_logo.svg',
    rolexPlaque: {
      enabled: true,
      title: '[OFFICIAL PARTNER]',
      subtitle: '[CERTIFIED LUXURY JEWELER]',
      image: 'https://strapi-five.imgix.net/page-maker/202611_Mobile_Rolex_WOM_8745d6d3f9.png?w=80&auto=format%2Ccompress',
      link: '/collections'
    },
    rolexFooterPlaque: {
      enabled: true,
      title: '[Official Luxury Jeweler]',
      text: '[Your Store is proud to be part of the worldwide network of certified luxury watchmakers and authorized jewelers.]'
    }
  },

  // 3. Contact Channels & Global Lounges
  contact: {
    phone: '[+1 (800) 000-0000]',
    conciergePhone: '[+1 (800) 000-0001]',
    email: 'concierge@yourstore.com',
    whatsapp: '+971 50 000 0000',
    lounges: [
      {
        id: 'lounge-1',
        city: '[Your Flagship Atelier]',
        address: '[123 Luxury Boulevard, New York, NY 10022]',
        phone: '[+1 (800) 000-0000]',
        hours: 'Mon-Fri: 10:00 AM – 6:00 PM • Sat: By Appt',
        isActive: true
      },
      {
        id: 'lounge-2',
        city: '[Your Dubai Boutique]',
        address: '[Gate Village, Building 3, DIFC, Dubai, UAE]',
        phone: '[+971 4 000 0000]',
        hours: 'Sun-Thu: 10:00 AM – 8:00 PM',
        isActive: true
      },
      {
        id: 'lounge-3',
        city: '[Your Geneva Salon]',
        address: '[Rue du Rhône 42, 1204 Genève, Switzerland]',
        phone: '[+41 22 000 00 00]',
        hours: 'Mon-Fri: 9:30 AM – 6:30 PM',
        isActive: true
      },
      {
        id: 'lounge-4',
        city: '[Your London Showroom]',
        address: '[14 Old Bond Street, Mayfair, London W1S 4PP]',
        phone: '[+44 20 7000 0000]',
        hours: 'Mon-Sat: 10:00 AM – 6:30 PM',
        isActive: true
      },
      {
        id: 'lounge-5',
        city: '[Your Singapore Lounge]',
        address: '[2 Bayfront Avenue, Marina Bay Sands, Singapore]',
        phone: '[+65 6000 0000]',
        hours: 'Mon-Sun: 10:30 AM – 9:00 PM',
        isActive: true
      },
      {
        id: 'lounge-6',
        city: '[Your Zurich Vault]',
        address: '[Bahnhofstrasse 28, 8001 Zürich, Switzerland]',
        phone: '[+41 44 000 00 00]',
        hours: 'Mon-Fri: 9:00 AM – 6:30 PM',
        isActive: true
      },
      {
        id: 'lounge-7',
        city: '[Your Tokyo Atelier]',
        address: '[6-10-1 Roppongi, Minato-ku, Tokyo 106-6108, Japan]',
        phone: '[+81 3 0000 0000]',
        hours: 'Mon-Sun: 11:00 AM – 8:00 PM',
        isActive: true
      }
    ]
  },

  // 4. Header, Navigation & Search Elements
  navigation: {
    announcementText: '[Complimentary Insured Worldwide Delivery • 2-Year Mechanical Warranty • 100% Certified Authentic]',
    announcementActive: true,
    announcementLink: '/collections',
    searchPlaceholder: '[Search reference numbers, brands, complications...]',
    searchPills: ['[Featured Brand]', '[Chronograph]', '[Tourbillon]', '[Available Now]'],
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
          subtitle: "Discover The 1916 Company's curated collection of pre-owned watches, offering authenticated timepieces from the world's most prestigious brands, certified by our master watchmakers.",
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
      },
      {
        id: 'nav-journal',
        label: 'Journal',
        path: '/collections?category=Journal',
        banner: {
          title: 'Horological Journal & Insights',
          subtitle: 'In-depth watch reviews, collector guides, and industry news.',
          imageUrl: 'https://strapi-five.imgix.net/page-maker/202506_Walnut_5_3d4ebfef5a.png?dpr=2&w=2000&auto=format%2Ccompress'
        }
      }
    ]
  },

  // 5. Homepage Editorial Stories & Hero Slides
  hero: {
    slides: [
      {
        id: 'slide-1',
        title: '[Certified Pre-Owned Timepieces]',
        subtitle: '[Discover hand-selected certified authentic luxury watches. Backed by our master horologist guarantee.]',
        badge: '[CERTIFIED AUTHENTIC]',
        ctaText: '[Explore Collection]',
        ctaLink: '/collections',
        imageUrl: 'https://strapi-five.imgix.net/page-maker/202610_Desktop_Rolex_Homepage_Hero_WOM_3abd39542d.png?dpr=2&w=1546&auto=format%2Ccompress',
        fallbackCdn: 'https://strapi-five.imgix.net/page-maker/202610_Desktop_Rolex_Homepage_Hero_WOM_3abd39542d.png?dpr=2&w=1546&auto=format%2Ccompress',
        isActive: true
      },
      {
        id: 'slide-2',
        title: '[Iconic Haute Horology]',
        subtitle: '[From timeless classics to modern grand complications, acquire legendary designs restored to factory tolerance.]',
        badge: '[ICONIC DESIGN]',
        ctaText: '[Discover Timepieces]',
        ctaLink: '/collections',
        imageUrl: 'https://strapi-five.imgix.net/page-maker/202605_Desktop_Homepage_Hero_Cartier_v5_b7557f4ffd.png?dpr=2&w=1546&auto=format%2Ccompress',
        fallbackCdn: 'https://strapi-five.imgix.net/page-maker/202605_Desktop_Homepage_Hero_Cartier_v5_b7557f4ffd.png?dpr=2&w=1546&auto=format%2Ccompress',
        isActive: true
      },
      {
        id: 'slide-3',
        title: '[Grand Complications & Rare Provenance]',
        subtitle: '[Minute repeaters, perpetual calendars, and tourbillons from the world\'s most prestigious ateliers.]',
        badge: '[HAUTE HOROLOGY]',
        ctaText: '[View Vault]',
        ctaLink: '/collections',
        imageUrl: 'https://strapi-five.imgix.net/page-maker/TOCC_FESTIVE_banner_5000x2500px_01_5000x2500_1_0fbb7abfd6.jpg?dpr=2&w=2500&auto=format%2Ccompress',
        fallbackCdn: 'https://strapi-five.imgix.net/page-maker/TOCC_FESTIVE_banner_5000x2500px_01_5000x2500_1_0fbb7abfd6.jpg?dpr=2&w=2500&auto=format%2Ccompress',
        isActive: true
      }
    ]
  },
  editorial: {
    patekSection: {
      enabled: true,
      title: '[Authorized Atelier Partner]',
      subtitle: '[GENEVA SEAL MASTERPIECES]',
      description: '[Preserving legendary references and grand complications, masterfully finished by certified horologists.]',
      image: 'https://watchbox-blog.imgix.net/wp-content/uploads/2022/05/Calatrava-Blog-Header-Image.jpg?w=1600&auto=format%2Ccompress',
      badgeImage: 'https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto:best,dpr_auto/v1794552826/zsw_watches/1916/xuzjbulrmwlpqvjwnmpp.png',
      link: '/collections'
    },
    cartierSection: {
      enabled: true,
      title: '[Now Available Online: Curated Collection]',
      subtitle: '[CLASSIC & CONTEMPORARY DESIGNS]',
      description: '[Explore authenticated luxury timepieces available for immediate online acquisition and bespoke white-glove delivery.]',
      image: 'https://strapi-five.imgix.net/page-maker/Brand_Feature_Blocks_1546_x_1546_d17a568fb0.png?dpr=2&w=1546&auto=format%2Ccompress',
      link: '/collections'
    },
    heritageSection: {
      enabled: true,
      title: '[Wrapped in Heritage]',
      subtitle: '[Celebrating Our Heritage]',
      description: '[Delivering peerless authentication, rare provenance, and personal client advisory across private collector vaults worldwide.]',
      establishedYear: '2026'
    },
    experienceSection: {
      enabled: true,
      title: '[EXPERIENCE YOUR STORE IN PERSON]',
      subtitle: '[COLLECTOR LOUNGES WORLDWIDE]',
      description: '[Your Store is your dedicated destination for certified luxury watches, curated collections, and master horological care.]'
    },
    friendsOfTheHouse: '[Our Friends of the House share a commitment to precision and excellence that mirrors the world\'s finest watchmakers, choosing timepieces that represent distinction and artistry.]'
  },

  // 6. Horology Guarantees & Protocols
  guarantees: {
    defaultBadge: '[CERTIFIED PRE-OWNED]',
    defaultWarranty: '[Your Store 2-Year Global Mechanical Warranty]',
    boxAndPapers: '[Accompanied by manufacturer presentation box, dated certificate of authenticity, user manual, and diagnostic certification dossier.]',
    certificationProtocol: '[Every timepiece acquired by Your Store is subjected to a comprehensive diagnostic and physical inspection conducted by certified master watchmakers.]',
    complimentaryGiftName: '[Horology Care Kit & Travel Pouch]',
    complimentaryGiftThreshold: 1000,
    cartTrustItems: DEFAULT_CART_TRUST_ITEMS
  },

  // 7. Footer, Social & Legal Notices
  footer: {
    newsletterTitle: '[THE COLLECTOR CIRCLE]',
    newsletterSubtitle: '[Subscribe to receive curated allocations, private vault access, and horological editorial drops.]',
    copyright: '© 2026 [YOUR STORE]. ALL RIGHTS RESERVED.',
    legalDisclaimer: '[Your Store is an independent luxury watch retailer and is not affiliated with any brand or manufacturer mentioned.]',
    mergerBanner: '[Your Store merges world-class horology and authenticated luxury watchmaking for a new era in fine timepieces.]',
    socialLinks: {
      instagram: 'https://instagram.com/yourstore',
      youtube: 'https://youtube.com/@yourstore',
      linkedin: 'https://linkedin.com/company/yourstore',
      facebook: 'https://facebook.com/yourstore',
      twitter: 'https://x.com/yourstore'
    }
  },

  // 8. Integrations, Shipping & Email Notifications Defaults
  integrations: {
    cloudinaryCloudName: 'dwbrabkha',
    cloudinaryUploadPreset: 'store_preset',
    defaultCurrency: 'USD',
    freeShippingThreshold: 1000,
    shippingNotice: '[Complimentary insured express delivery • Worldwide courier.]',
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
      name: '[Managing Director]',
      role: '[Head of Haute Horlogerie & Curation]',
      bio: '[Specializing in high-complication mechanical timepieces, independent watchmakers, and private provenance verification.]',
      email: 'advisory@yourstore.com',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop',
      displayOrder: 1,
      isActive: true
    },
    {
      id: 'team-2',
      name: '[Master Horologist]',
      role: '[Chief Watchmaker & Head of Diagnostics]',
      bio: '[Certified master watchmaker overseeing timing precision, escapement regulation, and archival restoration.]',
      email: 'atelier@yourstore.com',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=600&auto=format&fit=crop',
      displayOrder: 2,
      isActive: true
    },
    {
      id: 'team-3',
      name: '[Senior Client Advisor]',
      role: '[Private Client Services & Acquisitions]',
      bio: '[Dedicated advisor facilitating private viewings, collector portfolio curation, and insured worldwide delivery.]',
      email: 'concierge@yourstore.com',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=600&auto=format&fit=crop',
      displayOrder: 3,
      isActive: true
    }
  ]
};
