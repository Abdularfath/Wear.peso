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
      arabicName: 'توربيون',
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
      arabicName: 'كرونوغراف',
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
      arabicName: 'أوتوماتيك وميكانيكية',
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
      arabicName: 'إصدارات محدودة',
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
      arabicName: 'إكسسوارات الساعات',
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
    bannerBadgeArabic: 'إصدار ساعات حصري ومحدود',
    bannerTitle: 'ZSW Royal Skeleton Tourbillon Limited Edition',
    bannerTitleArabic: 'توربيون رويال سكيليتون — الإصدار الذهبي الحصري',
    bannerDescription: 'Hand-finished titanium and rose gold skeletonized movement with 72-hour power reserve and flying tourbillon cage. Handcrafted in Geneva and presented in a velvet winder coffret.',
    bannerDescriptionArabic: 'محرك ميكانيكي سكيليتون مذهب مصنوع يدوياً في جنيف مع قفص توربيون طائر واحتياطي طاقة 72 ساعة، مقترن بصندوق تدوير فاخر من الجلد والمخمل.',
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
    tickerAnnouncementArabic: 'توصيل فاخر ومؤمن مجاناً لجميع أنحاء الإمارات وحول العالم لجميع ساعات زد إس دبليو',
    isTickerActive: true,
    isBannerActive: true,
    freeShippingThreshold: 1000,
    isChilledTransitActive: false,
    chilledTransitFee: 0,
    chilledTransitDeductionAmount: 0,
    isComplimentaryGiftActive: true,
    complimentaryGiftThreshold: 5000,
    complimentaryGiftName: 'Handcrafted Alligator Travel Roll & Spring Bar Tool Set',
    complimentaryGiftNameArabic: 'حافظة جلدية فاخرة للسفر مع طقم أدوات الصيانة المصقولة',
    vipHotline: '+971 4 800 WATCHES',
    whatsappNumber: '+971 50 123 4567',
    conciergeEmail: 'concierge@zsw_watches.dev',
    flagshipAddress: 'Boulevard Plaza Tower 1, Downtown Dubai, UAE',
    flagshipAddressArabic: 'برج بوليفارد بلازا 1، وسط مدينة دبي، الإمارات العربية المتحدة',
    productShippingNotice: 'White-glove insured delivery across UAE • Worldwide express dispatch.',
    productShippingNoticeArabic: 'توصيل فاخر مؤمن داخل الإمارات • شحن دولي سريع.',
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
        nameAr: 'متجر دبي مول فاشن أفينيو',
        locationEn: 'Fashion Avenue, Level 1, Dubai Mall',
        locationAr: 'جناح الأزياء (فاشن أفينيو)، الطابق الأول، دبي مول',
        hoursEn: 'Daily: 10:00 AM – 12:00 AM',
        hoursAr: 'يومياً: 10:00 صباحاً – 12:00 منتصف الليل',
        phone: '+971 4 362 7500',
        isActive: true
      },
      {
        id: 'salon-2',
        nameEn: 'DIFC Private Horology Lounge',
        nameAr: 'صالة كبار الشخصيات — مركز دبي المالي العالمي',
        locationEn: 'Gate Village, Building 3, DIFC, Dubai',
        locationAr: 'قرية البوابة، المبنى 3، مركز دبي المالي العالمي',
        hoursEn: 'Sunday to Thursday: 10:00 AM – 09:00 PM',
        hoursAr: 'الأحد إلى الخميس: 10:00 صباحاً – 09:00 مساءً',
        phone: '+971 4 401 8800',
        isActive: true
      },
      {
        id: 'salon-3',
        nameEn: 'Mall of the Emirates Suite',
        nameAr: 'صالون مول الإمارات للساعات الفاخرة',
        locationEn: 'VIP Luxury Dome, Ground Level',
        locationAr: 'القبة الفاخرة للشخصيات الهامة، الطابق الأرضي',
        hoursEn: 'Daily: 10:00 AM – 11:00 PM',
        hoursAr: 'يومياً: 10:00 صباحاً – 11:00 مساءً',
        phone: '+971 4 409 9000',
        isActive: true
      }
    ],
    conciergePackages: [
      {
        id: 'pkg-1',
        nameEn: 'Private Horology Consultation',
        nameAr: 'استشارة الساعات الخاصة',
        descriptionEn: 'One-on-one session with our master horologist at our private DIFC salon or your private residence.',
        descriptionAr: 'جلسة خاصة فردية مع خبير الساعات في صالتنا بمركز دبي المالي أو في جناحكم الخاص.',
        duration: '90 Minutes',
        price: 'Complimentary for Patrons'
      },
      {
        id: 'pkg-2',
        nameEn: 'Bespoke Timepiece Commission',
        nameAr: 'تفصيل ساعة بمواصفات حصرية',
        descriptionEn: 'Custom engraved caseback, customized dial colors, and individualized complication finishing.',
        descriptionAr: 'نقش مخصص للغطاء الخلفي، ألوان ميناء حصرية وتشطيب فردي للحركات المعقدة.',
        duration: 'Custom Project',
        price: 'By Estimate'
      }
    ],
    homepageCategoryTiles: [
      {
        id: 'tile-1',
        titleEn: 'Tourbillon Complications',
        titleAr: 'ساعات التوربيون الملكية',
        subtitleEn: 'High Horology Masterpieces',
        subtitleAr: 'روائع صناعة الساعات الراقية',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
        link: '/collections?category=Tourbillons',
        badgeEn: 'Swiss Master Finish',
        badgeAr: 'تشطيب سويسري متقن',
        isActive: true
      },
      {
        id: 'tile-2',
        titleEn: 'Motorsport Chronographs',
        titleAr: 'كرونوغراف السباقات والملاحة',
        subtitleEn: 'Split-Second Precision Timing',
        subtitleAr: 'دقة فائقة وأداء استثنائي',
        image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80',
        link: '/collections?category=Chronographs',
        badgeEn: 'Titanium & Rose Gold',
        badgeAr: 'تيتانيوم وذهب وردي',
        isActive: true
      },
      {
        id: 'tile-3',
        titleEn: 'Numbered Limited Editions',
        titleAr: 'إصدارات محدودة مرقمة',
        subtitleEn: 'Sovereign Heritage Collections',
        subtitleAr: 'قطع اقتناء نادرة للمميزين',
        image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
        link: '/collections?category=Limited%20Edition',
        badgeEn: '1 of 50 Produced',
        badgeAr: 'إصدار 1 من 50',
        isActive: true
      },
      {
        id: 'tile-4',
        titleEn: 'Watch Boxes & Dual Winders',
        titleAr: 'صناديق ومحركات تدوير الساعات',
        subtitleEn: 'Piano Lacquer & Leatherette',
        subtitleAr: 'طلاء البيانو اللامع والجلد الفاخر',
        image: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=80',
        link: '/collections?category=Watch%20Accessories',
        badgeEn: 'Collector Grade',
        badgeAr: 'مستوى المقتنين',
        isActive: true
      }
    ],
    navigationBarItems: [
      {
        id: 'nav-1',
        titleEn: 'Tourbillons',
        titleAr: 'ساعات التوربيون',
        subtitleEn: 'High Complications',
        subtitleAr: 'حركات معقدة',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80',
        link: '/collections?category=Tourbillons',
        badge: 'ROYAL',
        isActive: true
      },
      {
        id: 'nav-2',
        titleEn: 'Chronographs',
        titleAr: 'كرونوغراف فاخر',
        subtitleEn: 'Precision Timing',
        subtitleAr: 'توقيت فائق الدقة',
        image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=400&q=80',
        link: '/collections?category=Chronographs',
        badge: '',
        isActive: true
      },
      {
        id: 'nav-3',
        titleEn: 'Automatic',
        titleAr: 'أوتوماتيك كلاسيكي',
        subtitleEn: 'Mechanical Calibres',
        subtitleAr: 'كاليبر ميكانيكي',
        image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=400&q=80',
        link: '/collections?category=Automatic',
        badge: '',
        isActive: true
      },
      {
        id: 'nav-4',
        titleEn: 'Limited Editions',
        titleAr: 'إصدارات نادرة',
        subtitleEn: 'Vault Masterpieces',
        subtitleAr: 'تحف المقتنين',
        image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=400&q=80',
        link: '/collections?category=Limited%20Edition',
        badge: 'LIMITED',
        isActive: true
      },
      {
        id: 'nav-5',
        titleEn: 'VIP Concierge',
        titleAr: 'الكونسيرج الخاص',
        subtitleEn: 'Private Appointments',
        subtitleAr: 'مواعيد خاصة',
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
        logoUrl: "/logo.png",
        faviconUrl: "/favicon.png",
        defaultCurrency: "AED",
        contactEmail: "concierge@zsw_watches.dev",
        contactPhone: "+971 4 800 WATCHES",
        whatsappNumber: "+971 50 123 4567",
        physicalAddress: "Boulevard Plaza Tower 1, Downtown Dubai, UAE",
        physicalAddressArabic: "برج بوليفارد بلازا 1، وسط مدينة دبي، الإمارات العربية المتحدة",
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
        shippingNoticeAr: "توصيل مؤمن مجاني في الإمارات • شحن سريع لجميع أنحاء العالم."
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

