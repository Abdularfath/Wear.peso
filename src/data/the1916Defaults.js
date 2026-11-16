/**
 * YOUR STORE BASE MASTER TEMPLATE — DEFAULT SITE CONTENT CONFIGURATION
 * Single source of truth baseline for all client-specific text, contact channels,
 * lounges, plaques, guarantees, and editorial banners.
 * 
 * Configured as a universal base template for creating n number of watch stores.
 */

export const DEFAULT_SITE_CONTENT = {
  // 1. Brand Identity & SEO
  identity: {
    name: 'Your Store',
    legalName: '[Your Store Legal Name LLC]',
    tagline: '[Your Store Tagline — The Premier Destination for Luxury Timepieces]',
    anniversaryTagline: '[Since 2026 • Discover Our Horological Atelier]',
    anniversaryText: 'ATELIER',
    establishedYear: '2026',
    originCity: '[Your City • Geneva • Dubai]',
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
    announcementTextAr: '[توصيل فاخر مؤمن مجاناً • ضمان ميكانيكي دولي لمدة سنتين • معتمدة وأصلية 100%]',
    announcementActive: true,
    announcementLink: '/collections',
    searchPlaceholder: '[Search reference numbers, brands, complications...]',
    searchPills: ['[Featured Brand]', '[Chronograph]', '[Tourbillon]', '[Available Now]']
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
        imageUrl: 'https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto/v1794552817/zsw_watches/1916/odqskx3aggwc1vnuitz3.jpg',
        isActive: true
      },
      {
        id: 'slide-2',
        title: '[Iconic Haute Horology]',
        subtitle: '[From timeless classics to modern grand complications, acquire legendary designs restored to factory tolerance.]',
        badge: '[ICONIC DESIGN]',
        ctaText: '[Discover Timepieces]',
        ctaLink: '/collections',
        imageUrl: 'https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto/v1794552815/zsw_watches/1916/xhepttfruyd1l6ppvx5v.jpg',
        isActive: true
      },
      {
        id: 'slide-3',
        title: '[Grand Complications & Rare Provenance]',
        subtitle: '[Minute repeaters, perpetual calendars, and tourbillons from the world\'s most prestigious ateliers.]',
        badge: '[HAUTE HOROLOGY]',
        ctaText: '[View Vault]',
        ctaLink: '/collections',
        imageUrl: 'https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto/v1794552827/zsw_watches/1916/dupyomt9gdhl2figuyqs.jpg',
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
      image: 'https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto/v1794552818/zsw_watches/1916/sw25i7ylzcsasd3zgd2b.jpg',
      badgeImage: 'https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto/v1794552826/zsw_watches/1916/xuzjbulrmwlpqvjwnmpp.png',
      link: '/collections'
    },
    cartierSection: {
      enabled: true,
      title: '[Now Available Online: Curated Collection]',
      subtitle: '[CLASSIC & CONTEMPORARY DESIGNS]',
      description: '[Explore authenticated luxury timepieces available for immediate online acquisition and bespoke white-glove delivery.]',
      image: 'https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto/v1794552818/zsw_watches/1916/djsl8lyjx0rfaq0y4c7b.jpg',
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
    complimentaryGiftThreshold: 1000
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

  // 8. Integrations & Shipping Defaults
  integrations: {
    cloudinaryCloudName: 'dwbrabkha',
    cloudinaryUploadPreset: 'alsultan_preset',
    defaultCurrency: 'USD',
    freeShippingThreshold: 1000,
    shippingNotice: '[Complimentary insured express delivery • Worldwide courier.]'
  }
};
