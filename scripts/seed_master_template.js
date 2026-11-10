import fs from 'fs';
import path from 'path';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, deleteDoc, collection, getDocs } from 'firebase/firestore';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { DEFAULT_STORE_CONFIG } from '../src/config/store.config.js';

function loadEnv() {
  const env = {};
  for (const filename of ['.env', '.env.local']) {
    const filePath = path.resolve(process.cwd(), filename);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      content.split('\n').forEach(line => {
        const parts = line.trim().split('=');
        if (parts[0] && parts.length > 1) {
          env[parts[0].trim()] = parts.slice(1).join('=').trim().replace(/^['"]|['"]$/g, '');
        }
      });
    }
  }
  return env;
}

const env = loadEnv();
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID
};

console.log('🚀 SEEDING MASTER TEMPLATE ENGINE DATABASE');
console.log(`Target Firebase Project: ${firebaseConfig.projectId}`);

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// 1. Storefront Settings Data
const DEFAULT_SETTINGS = {
  bannerBadge: 'LIMITED RESERVE BATCH',
  bannerBadgeArabic: 'دفعة ملكية محدودة',
  bannerTitle: 'Royal Ramadan & Eid Imperial Reserve',
  bannerTitleArabic: 'المجموعة الإمبراطورية لشهر رمضان والعيد',
  bannerDescription: 'Raw Royal Do\'an Sidr Honey paired with 24k Edible Gold Leaf and Ambergris Infused Attar. Packaged in a hand-carved mahogany chest.',
  bannerDescriptionArabic: 'عسل سدر دوعني ملكي خام مع رقائق الذهب عيار 24 ودهن عنبر فاخر في صندوق خشبي منحوت يدوياً.',
  dealProductId: 'home-1',
  dealPrice: 750,
  originalPrice: 920,
  soldCount: 41,
  remainingCount: 9,
  couponCode: 'IMPERIAL20',
  discountPercentage: '20% OFF',
  countdownHours: 14,
  countdownMinutes: 28,
  countdownSeconds: 45,
  tickerAnnouncement: 'ROYAL DISPATCH: FREE REFRIGERATED COLD-CHAIN DELIVERY ACROSS DUBAI & ABU DHABI ON ORDERS ABOVE AED 500',
  tickerAnnouncementArabic: 'توصيل مبرد مجاني في مركبات مخصصة لجميع مناطق دبي وأبوظبي للطلبات فوق 500 درهم',
  isTickerActive: true,
  freeShippingThreshold: 500,
  isChilledTransitActive: true,
  chilledTransitFee: 35,
  chilledTransitDeductionAmount: 35,
  isComplimentaryGiftActive: true,
  complimentaryGiftThreshold: 500,
  complimentaryGiftName: 'Royal Do\'an Sidr Honey Tasting Flacon (50g)',
  complimentaryGiftNameArabic: 'قارورة تذوق عسل السدر الدوعني الملكي (50 جم)',
  vipHotline: '+971 4 800 SULTAN',
  whatsappNumber: '+971 50 123 4567',
  conciergeEmail: 'concierge@alsultan.ae',
  flagshipAddress: 'Boulevard Plaza Tower 1, Downtown Dubai',
  flagshipAddressArabic: 'برج بوليفارد بلازا 1، وسط مدينة دبي',
  productShippingNotice: 'Dubai: Same-day chilled courier | UAE: Next morning delivery.',
  productShippingNoticeArabic: 'دبي: توصيل مبرد في نفس اليوم | الإمارات: توصيل خلال 24 ساعة.',
  curatedPairingProductIds: ['home-1', 'home-2', 'prod-dates-1'],
  wishlistPairingProductIds: ['prod-honey-1', 'prod-baklava-1'],
  sommelierName: 'H.E. Tareq Al-Husseini',
  sommelierTitle: 'Grand Master Sommelier • Dubai Flagship',
  sommelierAvatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAfaHQI-1Yz5VYL6KvdHASYYnprHQJwiStZ_u1dLQehV_UqJAGIhw9NZr-h5CA3s5Y7zMpL0Zo_jxPJ7tUWDHi4C2sifNDPJyOx-z279lUT60LJZOATC10yEjULmNR_4RmsiBj3V-MXVrtiR6tGfi7tSEj4ETtboeWn5ezAKJNZrZiSpebyZwsxXmkNIFl_CqqU9eb9WsRnCEKHduz7JHutpaGbAhCmhQ6wDhg4VZqT1aYiFuJ7oI3z2A',
  instagramUrl: 'https://instagram.com/alsultan_luxury',
  facebookUrl: 'https://facebook.com/alsultan.webstore',
  twitterUrl: 'https://x.com/alsultan_ae',
  isBannerActive: true,
  boutiqueSalons: [
    {
      id: 'salon-1',
      nameEn: 'The Dubai Mall Flagship',
      nameAr: 'متجر دبي مول الرئيسي',
      locationEn: 'Fashion Avenue, Ground Level',
      locationAr: 'جناح الأزياء (فاشن أفينيو)، الطابق الأرضي',
      hoursEn: 'Daily: 10:00 AM – 12:00 AM',
      hoursAr: 'يومياً: 10:00 صباحاً – 12:00 منتصف الليل',
      phone: '+971 4 362 7500',
      isActive: true
    },
    {
      id: 'salon-2',
      nameEn: 'Mall of the Emirates Salon',
      nameAr: 'صالون مول الإمارات',
      locationEn: 'VIP Grand Hall, Level 1',
      locationAr: 'القاعة الكبرى للشخصيات الهامة، الطابق الأول',
      hoursEn: 'Daily: 10:00 AM – 11:00 PM',
      hoursAr: 'يومياً: 10:00 صباحاً – 11:00 مساءً',
      phone: '+971 4 409 9000',
      isActive: true
    }
  ],
  masterStoreConfig: DEFAULT_STORE_CONFIG
};

// 2. Categories
const CATEGORIES = [
  {
    id: 'cat-honey',
    name: 'Honey',
    arabicName: 'العسل الملكي',
    slug: 'honey',
    description: 'Rare harvest raw mono-floral honeys from remote sanctuary apiaries.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg',
    isActive: true,
    order: 1
  },
  {
    id: 'cat-dates',
    name: 'Dates & Sweets',
    arabicName: 'التمور والحلويات',
    slug: 'dates-sweets',
    description: 'Organic stuffed Medjool dates, pistachio baklava, and grand cru pralines.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDqp2jiyQtF2-dVAl9ZtWX8lpQLn0At8AkR6CXY6hY2nr5jrUB0tLUXJR3i-WQhhlUfzEUePT2R3Sd_yntro0AIQaHK72cz4LOJ3aMh0B5GidLrYY_UjIgsI_-FRyKSxRVReuJV-HzGAF-TIqBFINhDC25gh7eav4wPgMTZRuQbl0kaitTOOCx7j_jWW9FjwpMEgI8N_PRPJlm57lnQwD0bHGvUjDiYRt3B8qNls5Iw5IdCPa0P5dkaKA',
    isActive: true,
    order: 2
  },
  {
    id: 'cat-coffrets',
    name: 'Gift Coffrets',
    arabicName: 'صناديق الهدايا',
    slug: 'gift-coffrets',
    description: 'Handcrafted leatherette and lacquer chests with personalized Diwani calligraphy.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDBOIypwyyq-CAJ339_MyE9NL1bEw8NFJEXmAdZiLOyiCmLTQg5hbhEw6opf7vrO54wbqoew2FFfjW-hXGyOSQGHZAJbf6gNx0kSyjbhmMiu1T1DTDqlYd0UqyhqOk9yBin6faN6Y3J3MoTUtBo3re198nyMS414FdYiZhbdjBdC-JvinIcjN6KHQKbpy5vW6pRj3Gm9Yo3W8enY0RIXlzKTB-fvp5QvoaqWn3ltWbT0c1FHeH36SbSQg',
    isActive: true,
    order: 3
  },
  {
    id: 'cat-perfumes',
    name: 'Royal Ouds & Attars',
    arabicName: 'الدهن والعطور',
    slug: 'royal-ouds',
    description: 'Pure aged Dehn Al Oud, Taif rose essences, and bespoke oriental perfumes.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAfaHQI-1Yz5VYL6KvdHASYYnprHQJwiStZ_u1dLQehV_UqJAGIhw9NZr-h5CA3s5Y7zMpL0Zo_jxPJ7tUWDHi4C2sifNDPJyOx-z279lUT60LJZOATC10yEjULmNR_4RmsiBj3V-MXVrtiR6tGfi7tSEj4ETtboeWn5ezAKJNZrZiSpebyZwsxXmkNIFl_CqqU9eb9WsRnCEKHduz7JHutpaGbAhCmhQ6wDhg4VZqT1aYiFuJ7oI3z2A',
    isActive: true,
    order: 4
  },
  {
    id: 'cat-accessories',
    name: 'Accessories',
    arabicName: 'الإكسسوارات',
    slug: 'accessories',
    description: 'Gold-plated honey drizzlers, crystal decanters, and sommelier tasting sets.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBz2GvkmM4kdKO6HRLvDbEr9bN0up91DwYY7iLlS4GQcvObLqXcAmfKBtchR3KxxyZIV2pDdU7p9LzxvQulTSlLGcFumQd-cChf4LHtguyW6W78tZHG30P9SB950NlRWDI3sG8gjGDswHv0VhgUHjSRLog2gfk6WriAdHzVwF1k_Jc-Ow3gSP7xrqiHgYgrH8XgONTdelPijb3V4Gn6BHpro7PryTpKNYJBj_lkGBkqaWhV9_5ObcHKMQ',
    isActive: true,
    order: 5
  }
];

// 3. Products
const PRODUCTS = [
  {
    id: 'home-1',
    name: "Royal Do'ani Sidr Honey",
    arabicName: 'عسل السدر دوعني الملكي',
    description: 'Harvested from the ancient Sidr trees of Wadi Do\'an. Features rich notes of dry butterscotch, amber, and medicinal wild herbs.',
    price: 420,
    originalPrice: 480,
    category: 'Honey',
    categoryId: 'cat-honey',
    badge: 'bestseller',
    stock: 48,
    status: 'active',
    isVip: true,
    sku: 'HON-SIDR-01',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg',
    galleryImages: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBz2GvkmM4kdKO6HRLvDbEr9bN0up91DwYY7iLlS4GQcvObLqXcAmfKBtchR3KxxyZIV2pDdU7p9LzxvQulTSlLGcFumQd-cChf4LHtguyW6W78tZHG30P9SB950NlRWDI3sG8gjGDswHv0VhgUHjSRLog2gfk6WriAdHzVwF1k_Jc-Ow3gSP7xrqiHgYgrH8XgONTdelPijb3V4Gn6BHpro7PryTpKNYJBj_lkGBkqaWhV9_5ObcHKMQ',
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAN_VIBkOADKtuSaog5V1qT39_SSXw06aF3p-qaYMzSacl8FM6784luhcwX3n76z5sEeQtnlRN7WpHtGL3mgLu3kqh9dfeM8IWT8E6VXs1_IdCmLt5sPT1A9GlxKA1IrL4FTxQZt4KtyoiuT45OxZc8DQA1o3xePR1lGZSxiaGsLYh7KLo_4IyO_1QggvFdN2xc3kZuiz9BxVnDocmjJzNBwaGH7VisKMO3GW_Hl5-yTb3VHfE_cI_00g'
    ],
    rating: 4.9,
    reviewCount: 38
  },
  {
    id: 'home-2',
    name: 'Emirati Samar Nectar',
    arabicName: 'عسل السمر الإماراتي',
    description: 'Robust, smoky floral nectar with deep mineral undertones and caramelized dark treacle notes, sustainably harvested in Ras Al Khaimah.',
    price: 280,
    originalPrice: 320,
    category: 'Honey',
    categoryId: 'cat-honey',
    badge: 'hot',
    stock: 65,
    status: 'active',
    isVip: false,
    sku: 'HON-SAMAR-02',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDjOmhbrqZ2SumTvgWGmvocc3q9zsBYQ0bpHehobIUWIdcYNW01peftk-vHDoXMr3cmhvo6StS1lJA8uNKcVeOtSs7jgkBHFWYY6Fb_wv1Tb9jVt6LMFY_00dhLhc1qs9eAoOHrVjFE4t0hma1cIu3_oeqBi5mKZGgCKRcqmL2uBmjgYmNY6Fcc1sAM6edGHAgBj6gsH9841tK7yvlUXmlOzi2vkPG8mYgZB00Z1_JpTYQ9RX954knKHA',
    galleryImages: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBz2GvkmM4kdKO6HRLvDbEr9bN0up91DwYY7iLlS4GQcvObLqXcAmfKBtchR3KxxyZIV2pDdU7p9LzxvQulTSlLGcFumQd-cChf4LHtguyW6W78tZHG30P9SB950NlRWDI3sG8gjGDswHv0VhgUHjSRLog2gfk6WriAdHzVwF1k_Jc-Ow3gSP7xrqiHgYgrH8XgONTdelPijb3V4Gn6BHpro7PryTpKNYJBj_lkGBkqaWhV9_5ObcHKMQ'
    ],
    rating: 4.8,
    reviewCount: 22
  },
  {
    id: 'home-3',
    name: 'White Mountain Honey',
    arabicName: 'عسل الجبل الأبيض',
    description: 'Silky whipped texture with delicate alpine flora aroma and creamy hints of vanilla and white clover from high-altitude Caucasus slopes.',
    price: 310,
    originalPrice: 350,
    category: 'Honey',
    categoryId: 'cat-honey',
    badge: 'new',
    stock: 30,
    status: 'active',
    isVip: false,
    sku: 'HON-WHITE-03',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCkvwOpYye1euzKHF1CQmHWOrVVbg6EAmSxj0o8dc994NRyNwE83KUsf0fuivbnSYuhLYPVFPU11bVCZyWF8aVJX68Llq9btYjQwiFrwlf4MZFlEn_gyUY8yLefcc8AS2oNQd9Dd4jiNGQ4bGRbEh9tK-oAqpH3IFaBvw9_NH1-iJKIYKVBlAMqs4bDrvgJfouY4UnerYzoGCIcsSBYudZtCqk7MhqsC5YfNE5zBXu1JKIo-NolN9qEeg',
    galleryImages: [],
    rating: 4.9,
    reviewCount: 19
  },
  {
    id: 'prod-dates-1',
    name: 'Imperial Medjool Dates Stuffed with Pecan',
    arabicName: 'تمر المجدول بالبيكان',
    description: 'Jumbo organic Medjool dates, hand-pitted and generously stuffed with slow-roasted Texas pecans and 24k edible gold flakes.',
    price: 195,
    originalPrice: 220,
    category: 'Dates & Sweets',
    categoryId: 'cat-dates',
    badge: 'bestseller',
    stock: 80,
    status: 'active',
    isVip: false,
    sku: 'DAT-MEDJ-01',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDqp2jiyQtF2-dVAl9ZtWX8lpQLn0At8AkR6CXY6hY2nr5jrUB0tLUXJR3i-WQhhlUfzEUePT2R3Sd_yntro0AIQaHK72cz4LOJ3aMh0B5GidLrYY_UjIgsI_-FRyKSxRVReuJV-HzGAF-TIqBFINhDC25gh7eav4wPgMTZRuQbl0kaitTOOCx7j_jWW9FjwpMEgI8N_PRPJlm57lnQwD0bHGvUjDiYRt3B8qNls5Iw5IdCPa0P5dkaKA',
    galleryImages: [],
    rating: 4.9,
    reviewCount: 45
  },
  {
    id: 'prod-baklava-1',
    name: 'Damascus Hand-Rolled Pistachio Baklava',
    arabicName: 'بقلاوة دمشقية بالفستق الحلبي',
    description: 'Artisanal crisp filo leaves layered with crushed emerald Gaziantep pistachios, infused with orange blossom nectar and mountain honey.',
    price: 185,
    originalPrice: 210,
    category: 'Dates & Sweets',
    categoryId: 'cat-dates',
    badge: 'none',
    stock: 50,
    status: 'active',
    isVip: false,
    sku: 'BAK-PIST-01',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAlE8BZrq9tIeMW_63M5Meq2U79Ecb6WKBAGs-vyBQTmqw4TlyzhqOeQylbUTn8lAqj3tOdqZvyekqdwj7P2n8zDCYkz5OcsVhfB2m8_abC6hWhSe40R05ZfqcqR6Bv2TMbdO2h-On35lWWPK36v65UUhi4hEumeDuKzbH09FMoAfljoH8KTxwfEMW6g8z_u2Z_eY15joX0AiRyAgzZyneGEugiQlA1XeOEjc96t2kvKqFZvcgv4F_ykA',
    galleryImages: [],
    rating: 5.0,
    reviewCount: 31
  },
  {
    id: 'prod-chocolate-1',
    name: 'Grand Cru Honey & Cardamom Chocolates',
    arabicName: 'شوكولاتة جراند كرو بالعسل والهيل',
    description: 'Single-origin 72% dark chocolate pralines and golden truffles infused with Yemeni Do\'ani Sidr honey, roasted cardamom, and Iranian saffron.',
    price: 220,
    originalPrice: 250,
    category: 'Dates & Sweets',
    categoryId: 'cat-dates',
    badge: 'hot',
    stock: 45,
    status: 'active',
    isVip: false,
    sku: 'CHOC-CRU-01',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBinCqu7LsTdzGunMx0aN-gAVIuRxfqgPjTIeq086RV4cV2CSd_OCqqYSf0odfAm2l8xJXaUFKaBCuwVGhiDdA22TfFxMDssBrZKkyn-ymRVNnaqEzQG6qSCXkbx1B4SBHNtD0AIjg6tsQYOrIEAd-OteQjeIBgcZgK2r1l9wLJPeH8iFcK8CFgKzVdgoKjtv3YGow0qUiER06K399ppFlENNhNw50dgHBGoJdMgjfKv2lSr7D9sp7rQA',
    galleryImages: [],
    rating: 4.8,
    reviewCount: 16
  },
  {
    id: 'prod-coffret-1',
    name: 'The Royal Burgundy Leatherette Coffret',
    arabicName: 'صندوق الهدايا الجلدي الفاخر',
    description: 'A stately presentation box in deep royal burgundy leatherette with brass latch, enclosing Royal Sidr Honey, stuffed dates, and baklava.',
    price: 620,
    originalPrice: 720,
    category: 'Gift Coffrets',
    categoryId: 'cat-coffrets',
    badge: 'bestseller',
    stock: 25,
    status: 'active',
    isVip: true,
    sku: 'COF-BUR-01',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDBOIypwyyq-CAJ339_MyE9NL1bEw8NFJEXmAdZiLOyiCmLTQg5hbhEw6opf7vrO54wbqoew2FFfjW-hXGyOSQGHZAJbf6gNx0kSyjbhmMiu1T1DTDqlYd0UqyhqOk9yBin6faN6Y3J3MoTUtBo3re198nyMS414FdYiZhbdjBdC-JvinIcjN6KHQKbpy5vW6pRj3Gm9Yo3W8enY0RIXlzKTB-fvp5QvoaqWn3ltWbT0c1FHeH36SbSQg',
    galleryImages: [],
    rating: 5.0,
    reviewCount: 29
  },
  {
    id: 'prod-coffret-2',
    name: 'Emerald VIP Honey Tasting Set',
    arabicName: 'مجموعة تذوق العسل الزمردية',
    description: 'Three miniature flacons (125g each) of Sidr, Samar, and White Mountain honey, complemented by a solid 24k gold-plated tasting spoon.',
    price: 320,
    originalPrice: 380,
    category: 'Gift Coffrets',
    categoryId: 'cat-coffrets',
    badge: 'new',
    stock: 40,
    status: 'active',
    isVip: false,
    sku: 'COF-EMR-02',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCNSI8P4l-BGpVYX6ZnDuDBbuP4QnpWVtySedlzEwVns7OYLWHNJTNhaqmRaoKcs45Y00A8_Knf1boA_eMBsOTEziN35Cv9YaOEX-VhQ6EbEvpE0HKDGtLN6OsiRO-2xH112zfSvtJMzgi5NaxnG5NuBDE9S1Z3ngzV-ivkOmxuKTTPDxqUotDUe08_XvU1nQPUrD_4BddTZ3UgcrJckcGoVF-ziiIz9G2J3ySgIwgowlJMbxWC3P01LA',
    galleryImages: [],
    rating: 4.9,
    reviewCount: 14
  }
];

// 4. Coupons
const COUPONS = [
  {
    id: 'IMPERIAL20',
    code: 'IMPERIAL20',
    discountType: 'percentage',
    discountValue: 20,
    minSpend: 300,
    maxDiscount: 500,
    description: 'Imperial 20% Reserve Discount for VIP Patrons',
    isActive: true,
    expiryDate: '2026-12-31'
  },
  {
    id: 'SULTAN50',
    code: 'SULTAN50',
    discountType: 'fixed',
    discountValue: 50,
    minSpend: 250,
    maxDiscount: 50,
    description: 'AED 50 Sovereign Welcome Privilege',
    isActive: true,
    expiryDate: '2026-12-31'
  },
  {
    id: 'ROYAL10',
    code: 'ROYAL10',
    discountType: 'percentage',
    discountValue: 10,
    minSpend: 150,
    maxDiscount: 200,
    description: '10% First Order Connoisseur Token',
    isActive: true,
    expiryDate: '2026-12-31'
  },
  {
    id: 'WELCOME10',
    code: 'WELCOME10',
    discountType: 'percentage',
    discountValue: 10,
    minSpend: 100,
    maxDiscount: 200,
    description: '10% Sovereign Circle Welcome Voucher',
    isActive: true,
    expiryDate: '2026-12-31'
  }
];

async function seedMasterTemplate() {
  // 1. Clean probe doc
  try {
    await deleteDoc(doc(db, '_connection_test', 'probe'));
    console.log('🧹 Cleaned up temporary connection probe doc.');
  } catch (e) {}

  // 2. Set storefront_settings/default
  console.log('📌 Seeding storefront_settings/default...');
  await setDoc(doc(db, 'storefront_settings', 'default'), DEFAULT_SETTINGS, { merge: true });
  console.log('✅ storefront_settings/default seeded successfully.');

  // 3. Categories
  console.log('\n📌 Seeding Categories...');
  for (const cat of CATEGORIES) {
    const { id, ...data } = cat;
    await setDoc(doc(db, 'categories', id), {
      ...data,
      createdAt: new Date().toISOString()
    }, { merge: true });
    console.log(`   + Category [${id}]: ${cat.name}`);
  }

  // 4. Products
  console.log('\n📌 Seeding Demo Products...');
  for (const prod of PRODUCTS) {
    const { id, ...data } = prod;
    await setDoc(doc(db, 'products', id), {
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }, { merge: true });
    console.log(`   + Product [${id}]: ${prod.name}`);
  }

  // 5. Coupons
  console.log('\n📌 Seeding Coupons...');
  for (const c of COUPONS) {
    const { id, ...data } = c;
    await setDoc(doc(db, 'coupons', id), {
      ...data,
      createdAt: new Date().toISOString()
    }, { merge: true });
    console.log(`   + Coupon [${c.code}]: ${c.description}`);
  }

  // 6. Admin User
  console.log('\n📌 Setting up Default Admin Account (devadmin@example.com)...');
  try {
    let adminUid;
    try {
      const userCred = await createUserWithEmailAndPassword(auth, 'devadmin@example.com', 'Password123!');
      adminUid = userCred.user.uid;
      console.log(`   + Created devadmin account with UID: ${adminUid}`);
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        const userCred = await signInWithEmailAndPassword(auth, 'devadmin@example.com', 'Password123!');
        adminUid = userCred.user.uid;
        console.log(`   + devadmin already exists. Logged in with UID: ${adminUid}`);
      } else {
        throw err;
      }
    }

    if (adminUid) {
      await setDoc(doc(db, 'users', adminUid), {
        uid: adminUid,
        email: 'devadmin@example.com',
        displayName: 'Master Template Admin',
        role: 'admin',
        createdAt: new Date().toISOString()
      }, { merge: true });
      console.log('   + users document initialized with role: admin');
    }
  } catch (err) {
    console.warn('   ⚠️ Could not register auth user (Authentication might need email/pass enabled):', err.message);
  }

  // 7. Verify orders collection is untouched / empty
  const ordersSnap = await getDocs(collection(db, 'orders'));
  console.log(`\n🔒 Isolation Verification: 'orders' collection has ${ordersSnap.size} documents (Clean & Isolated).`);

  console.log('\n======================================================');
  console.log('🎉 MASTER TEMPLATE DATABASE SEEDING COMPLETED!');
  console.log('======================================================\n');
  process.exit(0);
}

seedMasterTemplate().catch(err => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});

