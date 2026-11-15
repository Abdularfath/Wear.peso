/**
 * THE 1916 COMPANY — DEFAULT SITE CONTENT CONFIGURATION
 * Single source of truth baseline for all client-specific text, contact channels,
 * lounges, plaques, guarantees, and editorial banners.
 */

export const DEFAULT_SITE_CONTENT = {
  // 1. Brand Identity & SEO
  identity: {
    name: 'The 1916 Company',
    legalName: 'The 1916 Company & ZSW Watches LLC',
    tagline: 'The Global Destination for Luxury Watches & Fine Jewelry',
    anniversaryTagline: 'Since 1916. Discover 110 Years.',
    establishedYear: '1916',
    originCity: 'New York • Geneva • Dubai',
    seoTitle: 'Luxury Watches, Jewelry & Pre-Owned Handbags | The 1916 Company — ZSW_Watches',
    seoDescription: 'Shop luxury watches, fine jewelry, and authenticated pre-owned timepieces at The 1916 Company. Discover curated collector collections and expert horological service today.'
  },

  // 2. Branding, Logos & Partner Plaques
  branding: {
    logoType: 'crest', // 'crest' | 'image'
    crestPrefix: 'The',
    crestYear: '1916',
    crestSuffix: 'Company',
    logoUrl: '/logo.png',
    faviconUrl: 'https://the1916company.imgix.net/favicons/favicon.ico',
    ogImageUrl: 'https://the1916company.imgix.net/1916_og_logo.png',
    patekPlaque: {
      enabled: true,
      title: 'PATEK PHILIPPE',
      subtitle: 'GENEVE • AUTHORIZED RETAILER',
      image: '/1916_files/PatekPhilippe_authorized_retailer_Large_500pxl.webp',
      link: '/collections?search=Patek'
    },
    rolexPlaque: {
      enabled: true,
      title: 'ROLEX',
      subtitle: 'OFFICIAL JEWELER',
      image: 'https://strapi-five.imgix.net/page-maker/202611_Mobile_Rolex_WOM_8745d6d3f9.png?w=80&auto=format%2Ccompress',
      link: '/collections?search=Rolex'
    },
    rolexFooterPlaque: {
      enabled: true,
      title: 'Official Rolex Jeweler',
      text: 'The 1916 Company is proud to be part of the worldwide network of Official Rolex Jewelers and authorized luxury watchmakers.'
    }
  },

  // 3. Contact Channels & Global Lounges
  contact: {
    phone: '+1 (866) 853-5388',
    conciergePhone: '+1 (844) 485-2929',
    email: 'clientadvisor@the1916company.com',
    whatsapp: '+971 50 123 4567',
    lounges: [
      {
        id: 'lounge-ny',
        city: 'New York City',
        address: '535 Madison Avenue, 11th Floor, New York, NY 10022',
        phone: '+1 (212) 465-2255',
        hours: 'Mon-Fri: 10:00 AM – 6:00 PM • Sat: By Appt',
        isActive: true
      },
      {
        id: 'lounge-philly',
        city: 'Philadelphia Flagship',
        address: '1528 Walnut Street, Philadelphia, PA 19102',
        phone: '+1 (866) 853-5388',
        hours: 'Mon-Sat: 10:00 AM – 5:30 PM',
        isActive: true
      },
      {
        id: 'lounge-geneva',
        city: 'Geneva Atelier',
        address: 'Rue du Rhône 42, 1204 Genève, Switzerland',
        phone: '+41 22 819 94 00',
        hours: 'Mon-Fri: 9:30 AM – 6:30 PM',
        isActive: true
      },
      {
        id: 'lounge-zurich',
        city: 'Zurich Boutique',
        address: 'Bahnhofstrasse 28, 8001 Zürich, Switzerland',
        phone: '+41 44 214 60 00',
        hours: 'Mon-Fri: 10:00 AM – 6:30 PM • Sat: 10:00 AM – 5:00 PM',
        isActive: true
      },
      {
        id: 'lounge-dubai',
        city: 'Dubai (DIFC)',
        address: 'Gate Village, Building 3, Podium Level, DIFC, UAE',
        phone: '+971 4 800 92824',
        hours: 'Sun-Thu: 10:00 AM – 8:00 PM',
        isActive: true
      },
      {
        id: 'lounge-hk',
        city: 'Hong Kong Lounge',
        address: 'Two International Finance Centre, Central, Hong Kong',
        phone: '+852 3018 3045',
        hours: 'Mon-Fri: 10:00 AM – 7:00 PM',
        isActive: true
      },
      {
        id: 'lounge-sg',
        city: 'Singapore Lounge',
        address: 'Marina Bay Financial Centre Tower 1, Singapore',
        phone: '+65 6817 8390',
        hours: 'Mon-Fri: 10:00 AM – 7:00 PM',
        isActive: true
      }
    ]
  },

  // 4. Header, Navigation & Search Elements
  navigation: {
    announcementText: 'Complimentary Insured Overnight FedEx Delivery • 2-Year Global Mechanical Warranty • 100% Certified Authentic',
    announcementTextAr: 'توصيل فاخر مؤمن مجاناً • ضمان ميكانيكي دولي لمدة سنتين • معتمدة وأصلية 100%',
    announcementActive: true,
    announcementLink: '/collections',
    searchPlaceholder: 'Search reference numbers, Rolex, Patek Philippe, Daytona...',
    searchPills: ['Rolex Daytona', 'Nautilus', 'Cartier', 'Available Now']
  },

  // 5. Homepage Editorial Stories & Hero Slides
  hero: {
    slides: [
      {
        id: 'slide-rolex',
        title: 'Rolex Certified Pre-Owned',
        subtitle: 'Discover certified authentic Rolex timepieces. Backed by our international guarantee and master watchmaker certification.',
        badge: '1916 CERTIFIED PRE-OWNED',
        ctaText: 'Explore Rolex CPO',
        ctaLink: '/collections?category=Rolex%20CPO',
        imageUrl: 'https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto/v1794552817/zsw_watches/1916/odqskx3aggwc1vnuitz3.jpg',
        isActive: true
      },
      {
        id: 'slide-cartier',
        title: 'The Shapes of Cartier',
        subtitle: 'From the Santos to the Tank Normale, acquire legendary Parisian design restored to factory tolerance.',
        badge: 'ICONIC DESIGN',
        ctaText: 'Discover Cartier',
        ctaLink: '/collections?category=Cartier',
        imageUrl: 'https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto/v1794552815/zsw_watches/1916/xhepttfruyd1l6ppvx5v.jpg',
        isActive: true
      },
      {
        id: 'slide-festive',
        title: 'Grand Complications & Rare Provenance',
        subtitle: 'Minute repeaters, perpetual calendars, and tourbillons from Patek Philippe, A. Lange & Söhne, and F.P. Journe.',
        badge: 'HAUTE HOROLOGY',
        ctaText: 'View Collector Vault',
        ctaLink: '/collections?category=Tourbillons',
        imageUrl: 'https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto/v1794552827/zsw_watches/1916/dupyomt9gdhl2figuyqs.jpg',
        isActive: true
      }
    ]
  },
  editorial: {
    patekSection: {
      enabled: true,
      title: 'Authorized Patek Philippe Retailer',
      subtitle: 'GENEVA SEAL MASTERPIECES',
      description: 'Preserving legendary references from the Calatrava, Aquanaut, and Grand Complications. Masterfully finished by Swiss horologists with Geneva Seal pedigree.',
      image: 'https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto/v1794552818/zsw_watches/1916/sw25i7ylzcsasd3zgd2b.jpg',
      badgeImage: 'https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto/v1794552826/zsw_watches/1916/xuzjbulrmwlpqvjwnmpp.png',
      link: '/collections?search=Patek'
    },
    cartierSection: {
      enabled: true,
      title: 'Now Available Online: Cartier',
      subtitle: 'PANTHÈRE, ROADSTER & SANTOS',
      description: 'From the Roadster to the Santos, Cartier watches are now available for purchase through our website. Browse the collection and complete your purchase directly online.',
      image: 'https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto/v1794552818/zsw_watches/1916/djsl8lyjx0rfaq0y4c7b.jpg',
      link: '/collections?search=Cartier'
    },
    heritageSection: {
      enabled: true,
      title: 'Celebrating Since 1916',
      subtitle: 'WRAPPED IN HERITAGE',
      description: "For over a century, The 1916 Company has delivered peerless authentication, rare provenance, and personal advisory across the world's greatest private vaults.",
      establishedYear: '1916'
    },
    experienceSection: {
      enabled: true,
      title: 'EXPERIENCE THE 1916 COMPANY IN PERSON',
      subtitle: 'COLLECTOR LOUNGES WORLDWIDE',
      description: 'The 1916 Company merges WatchBox, Govberg, Radcliffe, and Hyde Park for a new era in luxury watches, jewelry, and handbags.'
    }
  },

  // 6. Horology Guarantees & Protocols
  guarantees: {
    defaultBadge: '1916 CERTIFIED PRE-OWNED',
    defaultWarranty: 'The 1916 Company 2-Year Global Mechanical Warranty',
    boxAndPapers: 'Accompanied by the manufacturer presentation box, dated guarantee card, user manual, and The 1916 Company certification dossier.',
    certificationProtocol: 'Every timepiece acquired by The 1916 Company is subjected to a comprehensive diagnostic and physical inspection conducted by our Swiss-trained master watchmakers.',
    complimentaryGiftName: '1916 Horology Care Kit & Travel Pouch',
    complimentaryGiftThreshold: 1000
  },

  // 7. Footer, Social & Legal Notices
  footer: {
    newsletterTitle: 'THE 1916 COLLECTOR CIRCLE',
    newsletterSubtitle: 'Subscribe to receive curated allocations, private vault access, and horological editorial drops.',
    copyright: '© 2026 THE 1916 COMPANY & ZSW_WATCHES. ALL RIGHTS RESERVED.',
    legalDisclaimer: 'The 1916 Company is an independent luxury watch retailer and is not affiliated with Rolex S.A., Patek Philippe, Audemars Piguet, or any manufacturer mentioned.',
    socialLinks: {
      instagram: 'https://www.instagram.com/the1916company/',
      youtube: 'https://www.youtube.com/@the1916company',
      linkedin: 'https://www.linkedin.com/company/the1916company',
      facebook: 'https://www.facebook.com/the1916company',
      twitter: 'https://x.com/the1916company'
    }
  },

  // 8. Integrations & Shipping Defaults
  integrations: {
    cloudinaryCloudName: 'dwbrabkha',
    cloudinaryUploadPreset: 'alsultan_preset',
    defaultCurrency: 'USD',
    freeShippingThreshold: 1000,
    shippingNotice: 'Complimentary insured delivery across UAE • Worldwide express courier.'
  }
};

