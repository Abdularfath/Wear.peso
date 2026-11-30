import fs from 'fs';
import path from 'path';
import os from 'os';

const TARGET_PROJECT = 'zsw-watches';

async function getAccessToken() {
  const configPath = path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json');
  if (!fs.existsSync(configPath)) {
    throw new Error(`Firebase tools config not found at ${configPath}`);
  }
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  let { access_token, expires_at, refresh_token } = config.tokens || {};

  if (!access_token || Date.now() >= (expires_at - 60000)) {
    console.log('Refreshing token...');
    const refreshRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: '563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com',
        grant_type: 'refresh_token',
        refresh_token: refresh_token,
      }),
    });
    const refreshData = await refreshRes.json();
    access_token = refreshData.access_token;
    config.tokens.access_token = access_token;
    config.tokens.expires_at = Date.now() + (refreshData.expires_in * 1000);
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
  }

  return access_token;
}

function toFirestoreValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: val.toString() } : { doubleValue: val };
  }
  if (typeof val === 'string') return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map(toFirestoreValue) } };
  }
  if (typeof val === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(val)) {
      fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

async function writeDoc(collection, docId, data, token) {
  const fields = {};
  for (const [k, v] of Object.entries(data)) {
    fields[k] = toFirestoreValue(v);
  }

  const url = `https://firestore.googleapis.com/v1/projects/${TARGET_PROJECT}/databases/(default)/documents/${collection}/${docId}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ fields })
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error(`Failed to write ${collection}/${docId}:`, res.status, errText);
    return false;
  }
  console.log(`Successfully wrote ${collection}/${docId}`);
  return true;
}

async function main() {
  const token = await getAccessToken();

  // 1. Seed Categories
  const categories = [
    {
      id: 'cat_tourbillons',
      name: 'Tourbillons',
      slug: 'tourbillons',
      subtitle: 'High Horology & Complications',
      icon: 'timelapse',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'cat_chronographs',
      name: 'Chronographs',
      slug: 'chronographs',
      subtitle: 'Precision Timing & Motorsport Heritage',
      icon: 'timer',
      image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'cat_automatic',
      name: 'Automatic',
      slug: 'automatic',
      subtitle: 'Self-Winding Mechanical Precision',
      icon: 'watch',
      image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'cat_limited_edition',
      name: 'Limited Edition',
      slug: 'limited-edition',
      subtitle: 'Numbered Collector Vault Pieces',
      icon: 'stars',
      image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'cat_watch_accessories',
      name: 'Watch Accessories',
      slug: 'watch-accessories',
      subtitle: 'Automated Winders, Storage & Straps',
      icon: 'diamond',
      image: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=80',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  for (const cat of categories) {
    const { id, ...data } = cat;
    await writeDoc('categories', id, data, token);
  }

  // 2. Seed settings/storefront
  const storefrontSettings = {
    bannerBadge: 'LIMITED HOROLOGY RELEASE',
    bannerTitle: 'ZSW Royal Skeleton Tourbillon Limited Edition',
    bannerDescription: 'Hand-finished titanium and rose gold skeletonized movement with 72-hour power reserve and flying tourbillon cage. Handcrafted in Geneva and presented in a velvet winder coffret.',
    dealProductId: '',
    dealPrice: 18500,
    originalPrice: 22000,
    soldCount: 8,
    remainingCount: 2,
    couponCode: 'ZSWVIP',
    discountPercentage: '15% PRIVILEGE',
    countdownHours: 18,
    countdownMinutes: 45,
    countdownSeconds: 0,
    tickerAnnouncement: 'ZSW_WATCHES HOROLOGY DISPATCH: COMPLIMENTARY INSURED WHITE-GLOVE COURIER ACROSS UAE & WORLDWIDE ON ALL ORDERS',
    isTickerActive: true,
    isBannerActive: true,
    freeShippingThreshold: 1000,
    isChilledTransitActive: false,
    chilledTransitFee: 0,
    chilledTransitDeductionAmount: 0,
    isComplimentaryGiftActive: true,
    complimentaryGiftThreshold: 5000,
    complimentaryGiftName: 'Handcrafted Alligator Travel Roll & Spring Bar Tool Set',
    vipHotline: '+971 4 800 WATCHES',
    whatsappNumber: '+971 50 123 4567',
    conciergeEmail: 'concierge@zsw_watches.dev',
    flagshipAddress: 'Boulevard Plaza Tower 1, Downtown Dubai, UAE',
    productShippingNotice: 'White-glove insured delivery across UAE • Worldwide express dispatch.',
    sommelierName: 'Master Horologist Antoine Renaud',
    sommelierTitle: 'Head of High Horology & Complications',
    sommelierAvatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    instagramUrl: 'https://instagram.com/zsw_watches',
    facebookUrl: 'https://facebook.com/zsw_watches',
    twitterUrl: 'https://x.com/zsw_watches',
    boutiqueSalons: [
      {
        id: 'salon-1',
        nameEn: 'Dubai Mall Flagship Salon',
        locationEn: 'Fashion Avenue, Level 1, Dubai Mall',
        hoursEn: 'Daily: 10:00 AM – 12:00 AM',
        phone: '+971 4 362 7500',
        isActive: true
      },
      {
        id: 'salon-2',
        nameEn: 'DIFC Private Horology Lounge',
        locationEn: 'Gate Village, Building 3, DIFC, Dubai',
        hoursEn: 'Sunday to Thursday: 10:00 AM – 09:00 PM',
        phone: '+971 4 401 8800',
        isActive: true
      },
      {
        id: 'salon-3',
        nameEn: 'Mall of the Emirates Suite',
        locationEn: 'VIP Luxury Dome, Ground Level',
        hoursEn: 'Daily: 10:00 AM – 11:00 PM',
        phone: '+971 4 409 9000',
        isActive: true
      }
    ],
    conciergePackages: [
      {
        id: 'pkg-1',
        nameEn: 'Private Horology Consultation',
        descriptionEn: 'One-on-one session with our master horologist at our private DIFC salon or your private residence.',
        duration: '90 Minutes',
        price: 'Complimentary for Patrons'
      },
      {
        id: 'pkg-2',
        nameEn: 'Bespoke Timepiece Commission',
        descriptionEn: 'Custom engraved caseback, customized dial colors, and individualized complication finishing.',
        duration: 'Custom Project',
        price: 'By Estimate'
      }
    ],
    homepageCategoryTiles: [
      {
        id: 'tile-1',
        titleEn: 'Tourbillon Complications',
        subtitleEn: 'High Horology Masterpieces',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
        link: '/collections?category=Tourbillons',
        badgeEn: 'Swiss Master Finish',
        isActive: true
      },
      {
        id: 'tile-2',
        titleEn: 'Motorsport Chronographs',
        subtitleEn: 'Split-Second Precision Timing',
        image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80',
        link: '/collections?category=Chronographs',
        badgeEn: 'Titanium & Rose Gold',
        isActive: true
      },
      {
        id: 'tile-3',
        titleEn: 'Numbered Limited Editions',
        subtitleEn: 'Sovereign Heritage Collections',
        image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
        link: '/collections?category=Limited%20Edition',
        badgeEn: '1 of 50 Produced',
        isActive: true
      },
      {
        id: 'tile-4',
        titleEn: 'Watch Boxes & Dual Winders',
        subtitleEn: 'Piano Lacquer & Leatherette',
        image: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=80',
        link: '/collections?category=Watch%20Accessories',
        badgeEn: 'Collector Grade',
        isActive: true
      }
    ],
    navigationBarItems: [
      {
        id: 'nav-1',
        titleEn: 'Tourbillons',
        subtitleEn: 'High Complications',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80',
        link: '/collections?category=Tourbillons',
        badge: 'ROYAL',
        isActive: true
      },
      {
        id: 'nav-2',
        titleEn: 'Chronographs',
        subtitleEn: 'Precision Timing',
        image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=400&q=80',
        link: '/collections?category=Chronographs',
        badge: '',
        isActive: true
      },
      {
        id: 'nav-3',
        titleEn: 'Automatic',
        subtitleEn: 'Mechanical Calibres',
        image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=400&q=80',
        link: '/collections?category=Automatic',
        badge: '',
        isActive: true
      },
      {
        id: 'nav-4',
        titleEn: 'Limited Editions',
        subtitleEn: 'Vault Masterpieces',
        image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=400&q=80',
        link: '/collections?category=Limited%20Edition',
        badge: 'LIMITED',
        isActive: true
      },
      {
        id: 'nav-5',
        titleEn: 'VIP Concierge',
        subtitleEn: 'Private Appointments',
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
        link: '/concierge',
        badge: '',
        isActive: true
      }
    ],
    updatedAt: new Date().toISOString()
  };

  await writeDoc('settings', 'storefront', storefrontSettings, token);

  // 3. Seed storefront_settings/default
  const defaultStoreConfigDoc = {
    masterStoreConfig: {
      identity: {
        name: "ZSW_Watches",
        legalName: "ZSW Watches LLC",
        tagline: "Luxury Timepieces & Curated Horology",
        establishedYear: "2024",
        originCity: "Dubai",
        region: "UAE & Global",
        logoUrl: "https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto:best,dpr_auto/v1795597981/mx0ezs955md3otbl9eod.svg",
        faviconUrl: "https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto:best,dpr_auto/v1795597981/mx0ezs955md3otbl9eod.svg",
        defaultCurrency: "AED",
        contactEmail: "concierge@zsw_watches.dev",
        contactPhone: "+971 4 800 WATCHES",
        whatsappNumber: "+971 50 123 4567",
        physicalAddress: "Boulevard Plaza Tower 1, Downtown Dubai, UAE",
        socialLinks: {
          instagram: "https://instagram.com/zsw_watches",
          facebook: "https://facebook.com/zsw_watches",
          twitter: "https://x.com/zsw_watches",
          tiktok: ""
        }
      },
      theme: {
        activePreset: "royal_luxury"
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
      }
    },
    updatedAt: new Date().toISOString()
  };

  await writeDoc('storefront_settings', 'default', defaultStoreConfigDoc, token);

  console.log('\n✨ All storefront configuration and categories successfully initialized on zsw-watches! ✨');
}

main().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});

