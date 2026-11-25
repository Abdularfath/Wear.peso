import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { useCollections, slugify, defaultCollectionMeta } from '../../hooks/useCollections';
import { useLocalization } from '../../context/LocalizationContext';
import { useSiteContent } from '../../hooks/useSiteContent';
import ProductCard from '../../components/ProductCard';
import { get1916Asset } from '../../data/cloudinaryAssets';
import { getOptimizedImageUrl } from '../../services/cloudinary';
import { resolveShowcaseProducts } from '../../utils/productHelpers';

// =========================================================================
// 1. HERO SLIDES (From 1916 Reference HTML & Authentic Assets via Cloudinary)
// =========================================================================
const HERO_SLIDES = [
  {
    id: 'rolex-gmt',
    brand: 'Rolex',
    headline: 'GMT-Master II',
    subtitle: 'The Quintessential Cosmopolitan Watch',
    ctaText: 'DISCOVER',
    link: '/collections?search=Rolex',
    image: get1916Asset('202606_Desktop_Homepage_Hero_RCP_Ov2_b3fe1c84b9.png'),
    fallbackCdn: 'https://strapi-five.imgix.net/page-maker/202606_Desktop_Homepage_Hero_RCP_Ov2_b3fe1c84b9.png?dpr=2&w=1546&auto=format%2Ccompress'
  },
  {
    id: 'rolex-cpo',
    brand: 'Rolex',
    headline: 'Certified Pre-Owned',
    subtitle: 'Authenticated by Rolex. Guaranteed for two years.',
    ctaText: 'EXPLORE THE COLLECTION',
    link: '/collections?category=Rolex%20CPO',
    image: get1916Asset('202610_Desktop_Rolex_Homepage_Hero_WOM_3abd39542d.png'),
    fallbackCdn: 'https://strapi-five.imgix.net/page-maker/202610_Desktop_Rolex_Homepage_Hero_WOM_3abd39542d.png?dpr=2&w=1546&auto=format%2Ccompress'
  },
  {
    id: 'cartier-debut',
    brand: 'Cartier',
    headline: 'Now Available Online',
    subtitle: 'From the Roadster to the Santos, explore iconic shapes.',
    ctaText: 'EXPLORE CARTIER',
    link: '/collections?search=Cartier',
    image: get1916Asset('202605_Desktop_Homepage_Hero_Cartier_v5_b7557f4ffd.png'),
    fallbackCdn: 'https://strapi-five.imgix.net/page-maker/202605_Desktop_Homepage_Hero_Cartier_v5_b7557f4ffd.png?dpr=2&w=1546&auto=format%2Ccompress'
  }
];

// =========================================================================
// 2. CURATED CATEGORY TILES (From Section 3 in Reference HTML via Cloudinary)
// =========================================================================
const CATEGORY_TILES = [
  {
    id: 'watches',
    title: 'Watches',
    subtitle: 'Authorized & Curated',
    image: get1916Asset('Category_Tiles_New_Watches_1fa8a377b9.jpg'),
    link: '/collections?category=Watches'
  },
  {
    id: 'preowned',
    title: 'Pre-Owned Watches',
    subtitle: 'Certified & Inspected',
    image: get1916Asset('Category_Tiles_Pre_Owned_Watches_c37227bf50.jpg'),
    link: '/collections?filter=preowned'
  },
  {
    id: 'jewelry',
    title: 'Jewelry',
    subtitle: 'Roberto Coin & Maisons',
    image: get1916Asset('Category_Tiles_Jewelry_d8297b961c.jpg'),
    link: '/collections?category=Jewelry'
  },
  {
    id: 'handbags',
    title: 'Pre-Owned Handbags',
    subtitle: 'Chanel & Hermès',
    image: get1916Asset('Category_Tiles_Handbags_61fe17cf4c.jpg'),
    link: '/collections?category=Handbags'
  }
];

// =========================================================================
// 3. CARTIER SHOWCASE CAROUSEL (From Section 8 in Reference HTML via Cloudinary)
// =========================================================================
const CARTIER_WATCHES = [
  {
    name: 'Baignoire Mini Model',
    ref: 'WGBA0080',
    price: 17800,
    image: get1916Asset('20260213_010858_457_PM_WGBA0080.png'),
    cdn: get1916Asset('20260213_010858_457_PM_WGBA0080.png')
  },
  {
    name: 'Roadster Large Model',
    ref: 'WGRD0012',
    price: 57000,
    image: get1916Asset('20260616_105910_755_AM_WGRD0012_-01.png'),
    cdn: get1916Asset('20260616_105910_755_AM_WGRD0012_-01.png')
  },
  {
    name: 'Roadster Medium Model',
    ref: 'W2RD0009',
    price: 18300,
    image: get1916Asset('20260416_120028_552_PM_W2RD0009.png'),
    cdn: get1916Asset('20260416_120028_552_PM_W2RD0009.png')
  },
  {
    name: 'Panthère Small Model',
    ref: 'WSPN0013',
    price: 5300,
    image: get1916Asset('20251120_112404_983_AM_WSPN0013.png'),
    cdn: get1916Asset('20251120_112404_983_AM_WSPN0013.png')
  },
  {
    name: 'Tank Americaine Small Model',
    ref: 'WSTA0117',
    price: 4600,
    image: get1916Asset('20251208_051153_834_PM_WSTA0117.png'),
    cdn: get1916Asset('20251208_051153_834_PM_WSTA0117.png')
  },
  {
    name: 'Ballon Bleu',
    ref: 'WJBB0069',
    price: 39900,
    image: get1916Asset('CRWJBB0069_2.jpg'),
    cdn: get1916Asset('CRWJBB0069_2.jpg')
  },
  {
    name: 'Santos-Dumont Extra Large Model',
    ref: 'W2SA0034',
    price: 10700,
    image: get1916Asset('20251112_051250_296_PM_W2SA0034.png'),
    cdn: get1916Asset('20251112_051250_296_PM_W2SA0034.png')
  },
  {
    name: 'Santos Large Model',
    ref: 'WSSA0096',
    price: 9200,
    image: get1916Asset('20251119_044306_000_PM_WSSA0096.png'),
    cdn: get1916Asset('20251119_044306_000_PM_WSSA0096.png')
  },
  {
    name: 'Panthère Medium Model',
    ref: 'W3PN0015',
    price: 17000,
    image: get1916Asset('20251120_010044_957_PM_W3PN0015.png'),
    cdn: get1916Asset('20251120_010044_957_PM_W3PN0015.png')
  },
  {
    name: 'Tank Louis Small Model',
    ref: 'WGTA0342',
    price: 12400,
    image: get1916Asset('20251121_095058_357_AM_WGTA0342.png'),
    cdn: get1916Asset('20251121_095058_357_AM_WGTA0342.png')
  }
];

// =========================================================================
// 4. SEASONAL EDITORIAL STORIES (Sections 9, 10, 11 in Reference HTML via Cloudinary)
// =========================================================================
const SEASONAL_SHOWCASES = [
  {
    id: 'gold',
    tag: 'CURATED HOROLOGY',
    title: 'Wrapped in Gold',
    description: 'Rich in color and warm in a way only gold can be. Discover pre-owned gold watches from the most coveted names in watchmaking.',
    image: get1916Asset('Featured_Collection_Images_Gold_9131d48492.jpg'),
    ctaText: 'SHOP GOLD COLLECTION',
    link: '/collections?search=Gold',
    items: [
      { name: 'Cartier Ballon Bleu', ref: 'Ref. WE9002Z3 • 18k Gold', price: 18450, image: get1916Asset('CRWJBB0069_2.jpg'), link: '/collections?search=Cartier%20Ballon%20Bleu' },
      { name: 'Cartier Santos Dumont', ref: 'Ref. W2006951 • Rose Gold', price: 9950, image: get1916Asset('20251112_051250_296_PM_W2SA0034.png'), link: '/collections?search=Santos%20Dumont' },
      { name: 'Vacheron Constantin Overseas', ref: 'Ref. 4500V • 18k Pink Gold', price: 52500, image: get1916Asset('20260213_010858_457_PM_WGBA0080.png'), link: '/collections?search=Vacheron%20Constantin%20Overseas' }
    ]
  },
  {
    id: 'roberto-coin',
    tag: 'HAUTE JOAILLERIE',
    title: 'Roberto Coin for the Holidays',
    description: 'Italian craftsmanship with a secret: a ruby tucked inside every piece. Discover Roberto Coin for gifts worth unwrapping.',
    image: get1916Asset('Featured_Collection_Images_Roberto_Coin_e7682c9f7f.jpg'),
    ctaText: 'SHOP ROBERTO COIN',
    link: '/collections?category=Jewelry',
    items: [
      { name: 'Navarra Diamond Link Band', ref: '18k Gold • 0.85ct Diamonds', price: 9030, image: get1916Asset('20251120_010044_957_PM_W3PN0015.png'), link: '/collections?category=Jewelry&search=Navarra' },
      { name: 'Pois Moi Square Bangle', ref: 'Italian Gold • Secret Ruby', price: 8885, image: get1916Asset('20251121_095058_357_AM_WGTA0342.png'), link: '/collections?category=Jewelry&search=Pois%20Moi' },
      { name: 'Venetian Princess Bracelet', ref: 'Handmade in Vicenza, Italy', price: 7773, image: get1916Asset('20251208_051153_834_PM_WSTA0117.png'), link: '/collections?category=Jewelry&search=Venetian%20Princess' }
    ]
  },
  {
    id: 'chanel',
    tag: 'PRE-OWNED LUXURY',
    title: 'Chanel for the Season',
    description: 'A gift that never goes out of style. Discover pre-owned Chanel handbags in timeless silhouettes and rare finds.',
    image: get1916Asset('Featured_Collection_Images_Handbags_84cac033dc.jpg'),
    ctaText: 'SHOP CHANEL ARCHIVES',
    link: '/collections?category=Handbags',
    items: [
      { name: 'Boy Flap Bag Large', ref: 'Chevron Lambskin • Ruthenium', price: 4400, image: get1916Asset('Category_Tiles_Handbags_61fe17cf4c.jpg'), link: '/collections?category=Handbags&search=Boy%20Flap' },
      { name: 'Preppy Coco Vanity Case', ref: 'Shiny Caviar • Top Handle', price: 4950, image: get1916Asset('Category_Tiles_Handbags_61fe17cf4c.jpg'), link: '/collections?category=Handbags&search=Vanity%20Case' },
      { name: 'Classic Quilted Double Flap', ref: 'Medium • 24k Gold Hardware', price: 8900, image: get1916Asset('Category_Tiles_Handbags_61fe17cf4c.jpg'), link: '/collections?category=Handbags&search=Double%20Flap' }
    ]
  }
];

// =========================================================================
// 6. GLOBAL PHYSICAL SALONS & LOUNGES (From Section 30 in Reference HTML)
// =========================================================================
const SALON_LOCATIONS = [
  {
    city: 'Philadelphia',
    country: 'United States',
    name: 'Philadelphia Flagship Salon',
    address: '1528 Walnut Street, Philadelphia, PA 19102',
    phone: '+1 (866) 853-5388',
    hours: 'Mon – Sat: 10:00 AM – 6:00 PM EST',
    image: get1916Asset('202506_Walnut_5_3d4ebfef5a.png'),
    tag: 'GLOBAL FLAGSHIP SHOWROOM'
  },
  {
    city: 'New York',
    country: 'United States',
    name: 'New York Collector Penthouse',
    address: '535 Madison Avenue, 11th Floor, New York, NY 10022',
    phone: '+1 (212) 465-2255',
    hours: 'By Appointment Only: Mon – Fri',
    image: 'https://images.unsplash.com/photo-1541123437800-1bb1317badc2?q=80&w=1200&auto=format&fit=crop',
    tag: 'PRIVATE COLLECTOR LOUNGE'
  },
  {
    city: 'Geneva',
    country: 'Switzerland',
    name: 'Geneva Salon de Haute Horlogerie',
    address: 'Rue du Rhône 42, 1204 Genève, Switzerland',
    phone: '+41 22 819 94 00',
    hours: 'Mon – Fri: 9:30 AM – 6:30 PM CET',
    image: 'https://images.unsplash.com/photo-1509356843151-3e7d96241e11?q=80&w=1200&auto=format&fit=crop',
    tag: 'SWISS HERITAGE ATELIER'
  },
  {
    city: 'Zurich',
    country: 'Switzerland',
    name: 'Zurich Bahnhofstrasse Boutique',
    address: 'Bahnhofstrasse 28, 8001 Zürich, Switzerland',
    phone: '+41 44 214 60 00',
    hours: 'Mon – Sat: 10:00 AM – 6:30 PM CET',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=1200&auto=format&fit=crop',
    tag: 'ALPINE COLLECTOR VAULT'
  },
  {
    city: 'Dubai',
    country: 'United Arab Emirates',
    name: 'Dubai DIFC Gate Village Salon',
    address: 'Building 3, Podium Level, DIFC, Dubai, UAE',
    phone: '+971 4 800 92824',
    hours: 'Sun – Thu: 10:00 AM – 8:00 PM GST',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1200&auto=format&fit=crop',
    tag: 'MIDDLE EAST COLLECTORS LOUNGE'
  },
  {
    city: 'Hong Kong',
    country: 'Hong Kong SAR',
    name: 'Hong Kong Central Penthouse',
    address: 'Two International Finance Centre, Central, HK',
    phone: '+852 3018 3045',
    hours: 'Mon – Fri: 10:00 AM – 7:00 PM HKT',
    image: 'https://images.unsplash.com/photo-1506970845346-27bfa7c584ee?q=80&w=1200&auto=format&fit=crop',
    tag: 'ASIA-PACIFIC ADVISORY HUB'
  }
];

const ShowcaseProductCarousel = ({
  items,
  activeIndex,
  onPrev,
  onNext,
  onSelect,
  formatPrice,
  trackPaddingClass = 'py-4 sm:py-6',
  cardBodyMinHeight = 'min-h-[5.5rem] sm:min-h-[6rem]',
  prevLabel = 'Previous Slide',
  nextLabel = 'Next Slide'
}) => {
  if (!items || items.length === 0) return null;

  const total = items.length;
  const safeIndex = ((activeIndex % total) + total) % total;
  const hasCarouselControls = total > 3;

  const visibleEntries = hasCarouselControls
    ? [-1, 0, 1].map((offset) => {
        const idx = (safeIndex + offset + total) % total;
        return { item: items[idx], idx, isCenter: offset === 0 };
      })
    : items.map((item, idx) => ({
        item,
        idx,
        isCenter: total === 3 ? idx === 1 : total === 1
      }));

  const gridClass =
    total === 1
      ? 'grid grid-cols-1 max-w-[240px] mx-auto items-center'
      : total === 2
      ? 'grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-[460px] mx-auto items-center'
      : 'grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 items-center';

  return (
    <div className="relative">
      <div className={`${gridClass} ${trackPaddingClass}`}>
        {visibleEntries.map(({ item, idx, isCenter }) => (
          <Link
            key={item.key || item.id || `${item.name}-${idx}`}
            to={item.link}
            className={`flex flex-col justify-between bg-white transition-all duration-300 rounded-lg group overflow-hidden ${
              isCenter
                ? 'scale-105 sm:scale-110 shadow-[0_12px_28px_rgba(0,0,0,0.12)] border border-[#E5E5E5] z-20 hover:scale-[1.08] sm:hover:scale-[1.14] hover:shadow-[0_20px_40px_rgba(0,0,0,0.18)] hover:-translate-y-1'
                : 'scale-95 sm:scale-100 border border-[#EEEEEE] shadow-[0_2px_8px_rgba(0,0,0,0.06)] opacity-95 hover:opacity-100 hover:scale-[1.02] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(0,0,0,0.14)] z-10'
            }`}
          >
            <div className="w-full aspect-square bg-[#F4F4F4] rounded-t-lg flex items-center justify-center p-3 sm:p-4 overflow-hidden relative">
              <img
                src={getOptimizedImageUrl(item.image || item.fallbackImage)}
                onError={(e) => {
                  if (item.fallbackImage && e.currentTarget.src !== item.fallbackImage) {
                    e.currentTarget.src = getOptimizedImageUrl(item.fallbackImage);
                  }
                }}
                alt={item.name}
                style={{ imageRendering: '-webkit-optimize-contrast' }}
                className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-110 filter group-hover:drop-shadow-md"
                loading="lazy"
              />
            </div>

            <div className={`flex flex-col justify-between p-3.5 sm:p-4 ${cardBodyMinHeight} bg-white rounded-b-lg`}>
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] font-blanka uppercase tracking-[0.06em] text-[#111111] font-normal">
                  {item.brandLabel}
                </span>
                <h4 className="font-caslon text-[14px] sm:text-[15px] font-normal text-[#111111] line-clamp-2 leading-snug group-hover:text-[#8B5A2B] transition-colors">
                  {item.name}
                </h4>
                <span className="text-[11px] font-blanka text-[#777777] truncate">
                  {item.refLabel}
                </span>
              </div>
              <span className="text-sm sm:text-base font-blanka font-light text-[#111111] mt-2.5 sm:mt-3">
                {formatPrice(item.price)}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {hasCarouselControls && (
        <>
          <button
            type="button"
            onClick={onPrev}
            className="absolute left-0 sm:-left-3 top-[44%] -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-[#E0E0E0] hover:border-black flex items-center justify-center shadow-md text-[#111111] transition-all cursor-pointer z-30 hover:scale-105"
            aria-label={prevLabel}
          >
            <span className="material-symbols-outlined text-lg sm:text-xl">chevron_left</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            className="absolute right-0 sm:-right-3 top-[44%] -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-[#E0E0E0] hover:border-black flex items-center justify-center shadow-md text-[#111111] transition-all cursor-pointer z-30 hover:scale-105"
            aria-label={nextLabel}
          >
            <span className="material-symbols-outlined text-lg sm:text-xl">chevron_right</span>
          </button>

          <div className="flex items-center justify-center gap-2.5 mt-4 sm:mt-6 flex-wrap">
            {items.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onSelect(idx)}
                className={`transition-all rounded-full cursor-pointer ${
                  safeIndex === idx
                    ? 'w-2 h-2 bg-black border-2 border-black'
                    : 'w-2 h-2 bg-white border-2 border-[#9D9D9D] hover:border-black'
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const Home = () => {
  const { products } = useProducts();
  const { collections: firestoreCollections } = useCollections();
  const { formatPrice, language } = useLocalization();
  const { content } = useSiteContent();
  const navigate = useNavigate();

  // Curated collections mapped with live product count
  const curatedCollectionsList = useMemo(() => {
    if (!firestoreCollections || firestoreCollections.length === 0) return [];
    const safeProducts = Array.isArray(products) ? products : [];

    return firestoreCollections.map(col => {
      const colSlug = col.slug || slugify(col.name);
      const isAvailableNow = colSlug === 'available-now' || col.name?.toLowerCase() === 'available now';
      const hasExplicit = Array.isArray(col.productIds) && col.productIds.length > 0;
      const explicitSet = hasExplicit ? new Set(col.productIds) : null;

      const count = safeProducts.filter(p => {
        if (explicitSet) return explicitSet.has(p.id);
        if (isAvailableNow) {
          const hasCollectionTags = (Array.isArray(p.collections) && p.collections.length > 0) || Boolean(p.collection);
          if (hasCollectionTags) {
            return p.collection?.toLowerCase() === 'available now' ||
              (Array.isArray(p.collections) && p.collections.some(c => c && c.toLowerCase() === 'available now'));
          }
          return !p.stockStatus || p.stockStatus === 'instock' || Number(p.stock) > 0;
        }
        return (p.category && p.category.toLowerCase() === col.name.toLowerCase()) ||
          (p.collection && (p.collection.toLowerCase() === col.name.toLowerCase() || slugify(p.collection) === colSlug)) ||
          (Array.isArray(p.collections) && p.collections.some(c => c && (c.toLowerCase() === col.name.toLowerCase() || slugify(c) === colSlug))) ||
          (p.name && p.name.toLowerCase().includes(col.name.toLowerCase()));
      }).length;

      return {
        ...col,
        count
      };
    });
  }, [firestoreCollections, products]);

  // Active Available Now Curated Document from Firestore
  const availableNowDoc = useMemo(() => {
    if (!firestoreCollections || firestoreCollections.length === 0) return null;
    return firestoreCollections.find(c => c.slug === 'available-now' || c.name === 'Available Now') || null;
  }, [firestoreCollections]);

  // Dynamic hero slides list with safe fallback and master CDN resolution
  const heroSlidesList = useMemo(() => {
    if (content?.hero?.slides && content.hero.slides.length > 0) {
      const active = content.hero.slides.filter(s => s.isActive !== false);
      if (active.length > 0) {
        return active.map(s => {
          let resolvedImg = s.imageUrl || s.image || '';
          if (resolvedImg.includes('xhepttfruyd1l6ppvx5v') || (s.title && s.title.includes('Haute Horology'))) {
            resolvedImg = 'https://strapi-five.imgix.net/page-maker/202605_Desktop_Homepage_Hero_Cartier_v5_b7557f4ffd.png?dpr=2&w=1546&auto=format%2Ccompress';
          } else if (resolvedImg.includes('odqskx3aggwc1vnuitz3') || (s.title && s.title.includes('Certified Pre-Owned'))) {
            resolvedImg = 'https://strapi-five.imgix.net/page-maker/202610_Desktop_Rolex_Homepage_Hero_WOM_3abd39542d.png?dpr=2&w=1546&auto=format%2Ccompress';
          } else if (resolvedImg.includes('dupyomt9gdhl2figuyqs') || (s.title && s.title.includes('Grand Complications'))) {
            resolvedImg = 'https://strapi-five.imgix.net/page-maker/TOCC_FESTIVE_banner_5000x2500px_01_5000x2500_1_0fbb7abfd6.jpg?dpr=2&w=2500&auto=format%2Ccompress';
          } else if (resolvedImg.includes('res.cloudinary.com')) {
            resolvedImg = getOptimizedImageUrl(resolvedImg);
          }
          return {
            id: s.id,
            brand: s.badge || 'Certified Authenticated',
            headline: s.title,
            subtitle: s.subtitle,
            ctaText: s.ctaText || 'EXPLORE',
            link: s.ctaLink || '/collections',
            image: resolvedImg,
            fallbackCdn: s.fallbackCdn || resolvedImg
          };
        });
      }
    }
    return HERO_SLIDES;
  }, [content?.hero?.slides]);

  // Dynamic salons list with safe fallback
  const salonsList = useMemo(() => {
    if (content?.contact?.lounges && content.contact.lounges.length > 0) {
      const active = content.contact.lounges.filter(l => l.isActive !== false);
      if (active.length > 0) {
        return active.map((l, i) => ({
          city: l.city,
          country: l.address?.includes('UAE') ? 'UAE' : l.address?.includes('Switzerland') ? 'Switzerland' : 'United States',
          name: `${l.city} Boutique`,
          address: l.address,
          phone: l.phone,
          hours: l.hours,
          image: SALON_LOCATIONS[i % SALON_LOCATIONS.length]?.image || get1916Asset('202506_Walnut_5_3d4ebfef5a.png'),
          tag: 'COLLECTOR LOUNGE'
        }));
      }
    }
    return SALON_LOCATIONS;
  }, [content?.contact?.lounges]);

  // Dynamic authorized luxury brands list retrieved from CMS
  const brandsList = useMemo(() => {
    if (Array.isArray(content?.brands) && content.brands.length > 0) {
      const active = content.brands.filter(b => b && b.isActive !== false);
      return active.slice(0, 16).map((b) => ({
        id: b.id || b.name,
        name: b.name,
        badge: b.origin ? `${b.origin} Atelier` : 'Authorized Retailer',
        tagline: b.website ? b.website.replace(/^https?:\/\/(www\.)?/, '') : 'Haute Horlogerie',
        link: b.link || `/collections?search=${encodeURIComponent(b.name)}`,
        initial: b.initial || (b.name ? b.name.charAt(0).toUpperCase() : '★')
      }));
    }
    return [];
  }, [content?.brands]);

  // Hero carousel state
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroAutoplay, setHeroAutoplay] = useState(true);

  // Discover Something Extraordinary tab filter & carousel track state
  const [activeTab, setActiveTab] = useState('ALL');
  const [extraordinaryIndex, setExtraordinaryIndex] = useState(0);

  // Selected Global Salon Location State
  const [selectedSalonIndex, setSelectedSalonIndex] = useState(0);

  // Cartier & Seasonal Showcase Carousel States
  const [cartierIndex, setCartierIndex] = useState(3);
  const [seasonalIndices, setSeasonalIndices] = useState({
    gold: 0,
    'roberto-coin': 0,
    chanel: 0
  });

  // Live Cartier Showcase Items (explicit collection OR auto-matched Cartier products, fallback to CARTIER_WATCHES)
  const cartierShowcaseItems = useMemo(() => {
    const liveCartier = resolveShowcaseProducts('cartier', products, firestoreCollections);
    if (liveCartier.length > 0) {
      return liveCartier.map(p => ({
        key: p.id,
        id: p.id,
        brandLabel: (p.brand || 'CARTIER').toUpperCase(),
        name: p.name,
        refLabel: p.referenceNumber || p.sku || 'Cartier Collection',
        price: p.discountPrice || p.price,
        image: p.imageUrl,
        fallbackImage: get1916Asset('20251120_112404_983_AM_WSPN0013.png'),
        link: `/products/${p.id}`,
        isFallback: false
      }));
    }
    return CARTIER_WATCHES.map((w, idx) => ({
      key: w.ref || idx,
      brandLabel: 'CARTIER',
      name: w.name,
      refLabel: w.ref,
      price: w.price,
      image: w.image || w.cdn,
      fallbackImage: w.cdn,
      link: `/collections?search=${encodeURIComponent(w.name)}`,
      isFallback: true
    }));
  }, [products, firestoreCollections]);

  // Live Seasonal Showcase Panels (Wrapped in Gold, Roberto Coin, Chanel) supporting > 3 real products
  const seasonalShowcasesList = useMemo(() => {
    const defaultBrandMap = {
      gold: 'CURATED HOROLOGY',
      'roberto-coin': 'ROBERTO COIN',
      chanel: 'CHANEL'
    };

    const collectionSlugsByPanel = {
      gold: ['wrapped-in-gold', 'gold', 'gold-collection'],
      'roberto-coin': ['roberto-coin', 'roberto-coin-for-the-holidays', 'jewelry'],
      chanel: ['chanel', 'chanel-for-the-season', 'chanel-archives', 'handbags']
    };

    return SEASONAL_SHOWCASES.map((showcase) => {
      const liveItems = resolveShowcaseProducts(showcase.id, products, firestoreCollections);
      const matchedCol = (firestoreCollections || []).find(col => {
        const s = col.slug || slugify(col.name);
        return (collectionSlugsByPanel[showcase.id] || []).includes(s);
      });

      const resolvedItems = liveItems.length > 0
        ? liveItems.map(p => ({
            key: p.id,
            id: p.id,
            brandLabel: (p.brand || defaultBrandMap[showcase.id] || 'ATELIER').toUpperCase(),
            name: p.name,
            refLabel: p.referenceNumber
              ? `Ref. ${p.referenceNumber}${p.caseMaterial ? ` • ${p.caseMaterial}` : ''}`
              : (p.caseMaterial || p.sku || showcase.tag),
            price: p.discountPrice || p.price,
            image: p.imageUrl,
            fallbackImage: showcase.items?.[0]?.image || showcase.image,
            link: `/products/${p.id}`,
            isFallback: false
          }))
        : showcase.items.map((it, idx) => ({
            key: `${showcase.id}-fallback-${idx}`,
            brandLabel:
              showcase.id === 'gold'
                ? (it.name.includes('Cartier') ? 'CARTIER' : 'VACHERON CONSTANTIN')
                : (showcase.id === 'roberto-coin' ? 'ROBERTO COIN' : 'CHANEL'),
            name: it.name,
            refLabel: it.ref,
            price: it.price,
            image: it.image,
            fallbackImage: it.image,
            link: it.link || showcase.link,
            isFallback: true
          }));

      return {
        ...showcase,
        link: matchedCol ? `/collections?collection=${matchedCol.slug || slugify(matchedCol.name)}` : showcase.link,
        liveCount: liveItems.length,
        resolvedItems
      };
    });
  }, [products, firestoreCollections]);

  const cartierCollectionLink = useMemo(() => {
    const matchedCol = (firestoreCollections || []).find(col => {
      const s = col.slug || slugify(col.name);
      return ['cartier', 'cartier-collection', 'now-available-online'].includes(s);
    });
    return matchedCol ? `/collections?collection=${matchedCol.slug || slugify(matchedCol.name)}` : '/collections?search=Cartier';
  }, [firestoreCollections]);

  // Available Now Carousel State
  const [availableIndex, setAvailableIndex] = useState(0);

  // Cookie Consent banner
  const [cookieConsentDismissed, setCookieConsentDismissed] = useState(() => {
    return localStorage.getItem('1916_cookie_consent') === 'true';
  });

  // Hero auto-advance every 7 seconds
  useEffect(() => {
    if (!heroAutoplay) return;
    const interval = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlidesList.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [heroAutoplay, heroSlidesList.length]);

  const handleAcceptCookies = () => {
    localStorage.setItem('1916_cookie_consent', 'true');
    setCookieConsentDismissed(true);
  };

  const handleNextCartier = () => {
    if (cartierShowcaseItems.length === 0) return;
    setCartierIndex((prev) => (prev + 1) % cartierShowcaseItems.length);
  };

  const handlePrevCartier = () => {
    if (cartierShowcaseItems.length === 0) return;
    setCartierIndex((prev) => (prev - 1 + cartierShowcaseItems.length) % cartierShowcaseItems.length);
  };

  const handleNextSeasonal = (panelId, totalLen) => {
    if (!totalLen) return;
    setSeasonalIndices(prev => ({
      ...prev,
      [panelId]: (((prev[panelId] || 0) + 1) % totalLen)
    }));
  };

  const handlePrevSeasonal = (panelId, totalLen) => {
    if (!totalLen) return;
    setSeasonalIndices(prev => ({
      ...prev,
      [panelId]: (((prev[panelId] || 0) - 1 + totalLen) % totalLen)
    }));
  };

  const handleSelectSeasonal = (panelId, idx) => {
    setSeasonalIndices(prev => ({
      ...prev,
      [panelId]: idx
    }));
  };

  const handleNextAvailable = () => {
    if (!availableSeries || availableSeries.length === 0) return;
    setAvailableIndex((prev) => (prev + 1) % availableSeries.length);
  };

  const handlePrevAvailable = () => {
    if (!availableSeries || availableSeries.length === 0) return;
    setAvailableIndex((prev) => (prev - 1 + availableSeries.length) % availableSeries.length);
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setExtraordinaryIndex(0);
  };

  const handleNextExtraordinary = () => {
    const maxIdx = Math.max(0, displayedWatches.length - 4);
    if (maxIdx === 0) return;
    setExtraordinaryIndex((prev) => (prev >= maxIdx ? 0 : prev + 1));
  };

  const handlePrevExtraordinary = () => {
    const maxIdx = Math.max(0, displayedWatches.length - 4);
    if (maxIdx === 0) return;
    setExtraordinaryIndex((prev) => (prev <= 0 ? maxIdx : prev - 1));
  };

  // Curated series of available timepieces for the 50/50 section: Authoritatively pulled from Available Now curated doc
  const availableSeries = useMemo(() => {
    if (!products || products.length === 0) return [];
    const explicitIds = availableNowDoc?.productIds;
    if (Array.isArray(explicitIds) && explicitIds.length > 0) {
      const matched = products.filter(p => explicitIds.includes(p.id));
      if (matched.length >= 3) return matched.slice(0, 10);
      if (matched.length > 0) {
        const inStockRemaining = products.filter(p => (!p.stockStatus || p.stockStatus === 'instock' || Number(p.stock) > 0) && !matched.some(m => m.id === p.id));
        return [...matched, ...inStockRemaining].slice(0, 10);
      }
    }
    // Fallback if not explicitly configured in Firestore
    const tagged = products.filter(p => p.category?.toLowerCase() === 'available now' || p.collection?.toLowerCase() === 'available now');
    const inStock = products.filter(p => !p.stockStatus || p.stockStatus === 'instock' || (Number(p.stock) > 0));
    const combined = [...tagged, ...inStock.filter(p => !tagged.some(t => t.id === p.id))];
    return combined.slice(0, 10);
  }, [products, availableNowDoc]);

  // Deep-link smooth scroll support for #section-available-now
  useEffect(() => {
    if (window.location.hash) {
      const targetId = window.location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 150);
      }
    }
  }, []);

  // Parallax Overlapping Stacking State & Bidirectional Scroll Observer (4 Panels: Cartier + 3 Curations)
  const cardRefs = useRef([]);
  const [scrollProgresses, setScrollProgresses] = useState([0, 0, 0, 0]);

  useEffect(() => {
    let ticking = false;
    const handleParallaxScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const newProgresses = [0, 0, 0, 0];
          const vh = window.innerHeight;
          const headerOffset = 48;

          cardRefs.current.forEach((el, i) => {
            if (!el) return;
            if (i < 3 && cardRefs.current[i + 1]) {
              const nextRect = cardRefs.current[i + 1].getBoundingClientRect();
              const distanceCovered = vh - nextRect.top;
              const totalDistance = vh - headerOffset;
              const p = Math.max(0, Math.min(1, distanceCovered / totalDistance));
              newProgresses[i] = p;
            }
          });

          setScrollProgresses(newProgresses);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleParallaxScroll, { passive: true });
    handleParallaxScroll();
    return () => window.removeEventListener('scroll', handleParallaxScroll);
  }, []);

  // Collections selected by admin in /admin/collections for Home Page display
  const homeSelectedCollections = useMemo(() => {
    if (!curatedCollectionsList || curatedCollectionsList.length === 0) return [];
    const active = curatedCollectionsList.filter(c => c.showOnHome);
    if (active.length > 0) {
      return active.slice(0, 4);
    }
    return curatedCollectionsList.slice(0, 4);
  }, [curatedCollectionsList]);

  // Dynamic Tabs for "Discover Something Extraordinary"
  const showcaseTabs = useMemo(() => {
    const base = [{ id: 'ALL', label: 'All Curated' }];
    if (curatedCollectionsList && curatedCollectionsList.length > 0) {
      curatedCollectionsList
        .filter(c => c.slug !== 'available-now')
        .slice(0, 4)
        .forEach(c => {
          base.push({ id: c.slug, label: c.name });
        });
    } else {
      base.push(
        { id: 'ROLEX', label: 'Rolex CPO' },
        { id: 'CARTIER', label: 'Cartier' },
        { id: 'COMPLICATIONS', label: 'Complications' },
        { id: 'INDEPENDENTS', label: 'Independents' }
      );
    }
    return base;
  }, [curatedCollectionsList]);

  const getFilteredProducts = () => {
    if (!products || products.length === 0) return [];
    if (activeTab === 'ALL') return products.slice(0, 8);

    // Check if activeTab matches a curated collection
    const matchedCol = curatedCollectionsList.find(c => c.slug === activeTab || slugify(c.name) === activeTab);
    if (matchedCol) {
      const explicitIds = matchedCol.productIds;
      if (Array.isArray(explicitIds) && explicitIds.length > 0) {
        const filtered = products.filter(p => explicitIds.includes(p.id));
        if (filtered.length > 0) return filtered.slice(0, 8);
      }
      return products.filter(p =>
        (p.category && p.category.toLowerCase() === matchedCol.name.toLowerCase()) ||
        (p.collection && (p.collection.toLowerCase() === matchedCol.name.toLowerCase() || slugify(p.collection) === matchedCol.slug)) ||
        (Array.isArray(p.collections) && p.collections.some(c => c && (c.toLowerCase() === matchedCol.name.toLowerCase() || slugify(c) === matchedCol.slug))) ||
        (p.name && p.name.toLowerCase().includes(matchedCol.name.toLowerCase()))
      ).slice(0, 8);
    }

    // Classic fallback matching
    switch (activeTab) {
      case 'ROLEX':
        return products.filter(p => p.brand === 'ROLEX' || p.category === 'Rolex CPO').slice(0, 8);
      case 'INDEPENDENTS':
        return products.filter(p => p.category === 'Modern Independents' || p.brand === 'F.P. JOURNE' || p.brand === 'DE BETHUNE').slice(0, 8);
      case 'COMPLICATIONS':
        return products.filter(p => p.category === 'Grand Complications' || p.category === 'Tourbillons' || p.category === 'Chronographs').slice(0, 8);
      case 'CARTIER':
        return products.filter(p => (p.brand || '').toLowerCase().includes('cartier')).slice(0, 8);
      default:
        return products.slice(0, 8);
    }
  };

  const displayedWatches = getFilteredProducts();
  const currentHero = heroSlidesList[heroIndex % heroSlidesList.length] || heroSlidesList[0];

  return (
    <div className="flex flex-col w-full bg-white text-[#111111] font-sans" data-testid="storefront-home-page">

      {/* ============================================================== */}
      {/* 1. HERO SLIDER (Interactive Editorial from Reference)          */}
      {/* ============================================================== */}
      <section
        className="relative w-full min-h-[75vh] lg:min-h-[85vh] flex items-center bg-[#F4F2EE] border-b border-[#e9e9e9] overflow-hidden"
        onMouseEnter={() => setHeroAutoplay(false)}
        onMouseLeave={() => setHeroAutoplay(true)}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-16 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

          {/* Left Editorial Text & CTA Button */}
          <div className="lg:col-span-5 flex flex-col items-start z-10 pl-2 sm:pl-8">
            <span className="font-caslon text-2xl sm:text-3xl text-[#000000] leading-none mb-1">
              {currentHero.brand}
            </span>
            <h1 className="font-caslon font-normal text-4xl sm:text-5xl lg:text-6xl text-[#000000] leading-[1.04] tracking-tight mb-4">
              {currentHero.headline}
            </h1>
            <p className="font-blanka text-xs sm:text-sm text-[#555555] max-w-md mb-8 leading-relaxed">
              {currentHero.subtitle}
            </p>

            <Link
              to={currentHero.link}
              className="py-3.5 px-8 bg-[#111827] hover:bg-black text-white font-blanka font-medium text-xs uppercase tracking-[0.16em] transition-all rounded-[4px] shadow-sm hover:shadow-md cursor-pointer"
            >
              {currentHero.ctaText}
            </Link>

            {/* Numerical Slide Indicators (01 | 02 | 03) */}
            <div className="flex items-center gap-6 mt-10 pt-4 border-t border-[#E0DCD5]">
              {heroSlidesList.map((slide, idx) => (
                <button
                  key={slide.id || idx}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  className={`text-xs font-blanka font-medium tracking-widest transition-all cursor-pointer flex items-center gap-2 ${heroIndex === idx ? 'text-[#000000] font-bold' : 'text-[#888888] hover:text-black'
                    }`}
                >
                  <span className={heroIndex === idx ? 'border-b-2 border-[#000000] pb-0.5' : ''}>
                    0{idx + 1}
                  </span>
                  {heroIndex === idx && (
                    <span className="text-[10px] uppercase text-[#8B5A2B] hidden sm:inline">
                      {slide.brand}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Right Hero Image (Authentic Strapi Assets) */}
          <div className="lg:col-span-7 relative flex items-center justify-center">
            <div className="relative w-full max-w-[720px] aspect-[4/3] flex items-center justify-center">
              <img
                src={currentHero.image}
                onError={(e) => {
                  if (currentHero.fallbackCdn && e.currentTarget.src !== currentHero.fallbackCdn) {
                    e.currentTarget.src = currentHero.fallbackCdn;
                  }
                }}
                alt={currentHero.headline}
                className="w-full h-full object-contain filter drop-shadow-xl transition-all duration-700"
                style={{ imageRendering: '-webkit-optimize-contrast' }}
                loading="eager"
                fetchPriority="high"
              />
            </div>
          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 2. EXPLORE CURATED SELECTIONS (Live Curated Collections Cards)  */}
      {/* ============================================================== */}
      <section className="w-full bg-[#FFFFFF] border-b border-[#EAEAEA] py-16 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-8">
          <div className="text-center">
            <h2 className="font-caslon text-3xl sm:text-4xl text-[#111111] font-normal tracking-tight">
              Explore Curated Selections
            </h2>
            <p className="font-blanka text-xs sm:text-sm text-[#777777] mt-1 uppercase tracking-[0.14em]">
              Timepieces, Fine Jewelry &amp; Collectible Luxury
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(homeSelectedCollections.length > 0 ? homeSelectedCollections : CATEGORY_TILES).map((item) => {
              const isCol = Boolean(item.slug);
              const link = isCol ? `/collections?collection=${item.slug}` : item.link;
              const title = item.name || item.title;
              const subtitle = item.subtitle || defaultCollectionMeta[title]?.subtitle || defaultCollectionMeta[item.slug]?.subtitle || 'Curated luxury timepiece collection';
              let image = item.image || defaultCollectionMeta[title]?.image || defaultCollectionMeta[item.slug]?.image || get1916Asset('Category_Tiles_New_Watches_1fa8a377b9.jpg');
              if (image.includes('sw25i7ylzcsasd3zgd2b') || (title && title.toLowerCase().includes('grand complications')) || (item.slug === 'grand-complications')) {
                image = 'https://watchbox-blog.imgix.net/wp-content/uploads/2022/05/Calatrava-Blog-Header-Image.jpg?w=1600&auto=format%2Ccompress';
              } else if (image.includes('WOM_3abd39542d') || (title && title.toLowerCase().includes('rolex cpo')) || (item.slug === 'rolex-cpo')) {
                image = 'https://the1916company.imgix.net/CPOV7/landing/rolex-cpo-datejust-cover-m16220_2403ac_006-portrait.jpg?auto=format,compress&w=1200';
              }
              const count = item.count;

              return (
                <Link
                  key={item.id || item.slug || title}
                  to={link}
                  className="group relative aspect-[3/4] overflow-hidden bg-[#F8F8F7] border border-[#EAEAEA] hover:border-[#111111] transition-all duration-500 ease-out flex flex-col justify-end p-6 shadow-sm hover:shadow-[0_20px_45px_rgba(0,0,0,0.25)] hover:-translate-y-1.5 rounded-[2px]"
                  style={{ overflow: 'hidden' }}
                >
                  <img
                    src={image}
                    alt={title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.05] filter group-hover:drop-shadow-xl"
                    style={{
                      transition: 'transform 0.5s ease',
                      transformOrigin: 'center center',
                      imageRendering: '-webkit-optimize-contrast'
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent transition-opacity duration-500 group-hover:opacity-50"></div>

                  <div className="relative z-10 text-white flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-blanka uppercase tracking-[0.2em] text-[#EFE8DC] font-semibold">
                        {subtitle}
                      </span>
                      {typeof count === 'number' && count > 0 && (
                        <span className="text-[9px] font-blanka uppercase tracking-wider bg-white/20 backdrop-blur-xs px-2 py-0.5 rounded-[2px] text-white">
                          {count} Pieces
                        </span>
                      )}
                    </div>
                    <h3 className="font-caslon text-2xl font-normal text-white">
                      {title}
                    </h3>
                    <span className="text-[11px] font-blanka tracking-wider uppercase underline underline-offset-4 mt-2 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform text-[#EFE8DC]">
                      <span>EXPLORE COLLECTION</span>
                      <span className="material-symbols-outlined text-xs">arrow_forward</span>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="text-center mt-2">
            <Link
              to="/collections"
              className="inline-flex items-center gap-2 text-xs font-blanka font-semibold uppercase tracking-[0.16em] text-[#111111] hover:text-[#8B5A2B] underline underline-offset-8 transition-colors cursor-pointer"
            >
              <span>DISCOVER ALL CURATED ATELIER COLLECTIONS</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 3. 50/50 SHOWCASE: PERMANENT "AVAILABLE NOW" COLLECTION SECTION */}
      {/* ============================================================== */}
      <section
        id="section-available-now"
        data-section-id="section-available-now"
        data-collection-id="available-now"
        data-section-type="collection-split-showcase"
        aria-labelledby="available-now-heading"
        className="w-full bg-[#FFFFFF] border-b border-[#EAEAEA] overflow-hidden"
      >
        <div className="w-full min-h-[85vh] lg:min-h-[90vh] grid grid-cols-1 lg:grid-cols-2 items-stretch">

          {/* Left Column (50% Width): Collection Banner Full-Bleed Edge-to-Edge */}
          <div className="w-full h-full min-h-[480px] lg:min-h-full relative overflow-hidden bg-[#111111] flex flex-col justify-between p-8 sm:p-12 lg:p-16 text-white group">

            {/* Authentic 1916 Collection Banner Image Background via Cloudinary */}
            <img
              src={get1916Asset('TOCC_FESTIVE_banner_5000x2500px_01_5000x2500_1_0fbb7abfd6.jpg')}
              onError={(e) => {
                e.currentTarget.src = get1916Asset('hero_B02_B09_Breitling-scaled.jpg');
              }}
              alt="Available Now Permanent Collection"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/35 pointer-events-none"></div>

            {/* Banner Top Row: Category Meta + System Identifier */}
            <div className="relative z-10 flex items-center justify-between w-full">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-black/70 backdrop-blur-md rounded-[2px] border border-white/20">
                <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></span>
                <span className="font-blanka text-[10px] uppercase tracking-[0.2em] font-semibold text-white">
                  PERMANENT LUXURY COLLECTION
                </span>
              </div>
              <div className="px-2.5 py-1 bg-white/10 backdrop-blur-md rounded-[2px] border border-white/20 text-[10px] font-blanka uppercase tracking-wider text-[#EAEAEA]">
                COLLECTION ID: AVAILABLE-NOW
              </div>
            </div>

            {/* Banner Bottom Content: Title, Tagline, Guarantees & CTA */}
            <div className="relative z-10 flex flex-col items-start gap-4 mt-auto pt-16">
              <div className="flex items-center gap-2">
                <span className="text-[#D4AF37] text-lg leading-none">✦</span>
                <span className="font-blanka text-xs uppercase tracking-[0.24em] text-[#E5E5E5] font-semibold">
                  {content?.identity?.name ? `${content.identity.name.toUpperCase()} VAULT` : '[YOUR STORE VAULT]'}
                </span>
              </div>

              <h2
                id="available-now-heading"
                className="font-caslon text-4xl sm:text-5xl lg:text-6xl font-normal text-white leading-[1.05] tracking-tight"
              >
                Available Now
              </h2>

              <p className="font-blanka text-xs sm:text-sm text-[#DDDDDD] leading-relaxed max-w-xl">
                {availableNowDoc?.subtitle || 'Curated horological masterpieces authenticated, mechanically inspected, and ready for complimentary armored overnight delivery. Every timepiece is backed by our 2-Year Global Mechanical Warranty and complete documentation.'}
              </p>

              {/* Provenance Key Points */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-3 w-full border-t border-b border-white/15 my-1">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#10B981] text-base">verified</span>
                  <span className="font-blanka text-[11px] text-white uppercase tracking-wider">100% Certified</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#10B981] text-base">local_shipping</span>
                  <span className="font-blanka text-[11px] text-white uppercase tracking-wider">Overnight Dispatch</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#10B981] text-base">shield</span>
                  <span className="font-blanka text-[11px] text-white uppercase tracking-wider">2-Year Warranty</span>
                </div>
              </div>

              <Link
                to="/collections?collection=available-now"
                className="mt-2 py-3.5 px-8 bg-[#111827] hover:bg-black text-white font-blanka font-semibold text-xs uppercase tracking-[0.16em] transition-all rounded-[2px] shadow-md hover:shadow-lg cursor-pointer inline-flex items-center gap-2 group/btn"
              >
                <span>EXPLORE AVAILABLE NOW COLLECTION</span>
                <span className="material-symbols-outlined text-[16px] group-hover/btn:translate-x-1 transition-transform">arrow_forward</span>
              </Link>
            </div>

          </div>

          {/* Right Column (50% Width): Centered Editorial Text + 3-Watch Scaled Carousel + CTA */}
          <div className="w-full flex flex-col justify-center px-6 sm:px-12 lg:px-14 xl:px-20 py-8 lg:py-12 bg-white">
            <div className="max-w-[620px] mx-auto w-full flex flex-col justify-between h-full py-2">

              {/* Centered Editorial Heading & Subtitle */}
              <div className="text-center mb-6 sm:mb-8 px-2">
                <span className="text-[11px] font-blanka uppercase tracking-[0.2em] text-[#8B5A2B] font-bold block mb-1">
                  COLLECTION SERIES • IMMEDIATE ACQUISITION
                </span>
                <h2 className="font-caslon text-3xl sm:text-4xl lg:text-[42px] font-normal text-[#111111] leading-tight">
                  Available for Immediate Acquisition
                </h2>
                <p className="font-blanka text-xs sm:text-sm text-[#444444] max-w-[540px] mx-auto mt-3 leading-relaxed">
                  From Rolex and Patek Philippe to Cartier and Audemars Piguet, discover certified timepieces ready for overnight dispatch with worldwide insurance.
                </p>
              </div>

              {/* Interactive Carousel Cards with Controls */}
              {availableSeries && availableSeries.length > 0 && (
                <div className="relative">

                  {/* Carousel Track: 3 Visible Cards with Center Scaled, Elevated, and 1.1 Zoom + Soft Shadow Lift */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 items-center py-6 sm:py-8">
                    {[-1, 0, 1].map((offset) => {
                      const itemIndex = (availableIndex + offset + availableSeries.length) % availableSeries.length;
                      const watch = availableSeries[itemIndex];
                      const isCenter = offset === 0;

                      return (
                        <Link
                          key={watch.id || itemIndex}
                          to={`/products/${watch.id}`}
                          className={`flex flex-col justify-between bg-white transition-all duration-300 rounded-lg group overflow-hidden ${isCenter
                              ? 'scale-105 sm:scale-110 shadow-[0_12px_28px_rgba(0,0,0,0.12)] border border-[#E5E5E5] z-20 hover:scale-[1.08] sm:hover:scale-[1.14] hover:shadow-[0_20px_40px_rgba(0,0,0,0.18)] hover:-translate-y-1'
                              : 'scale-95 sm:scale-100 border border-[#EEEEEE] shadow-[0_2px_8px_rgba(0,0,0,0.06)] opacity-95 hover:opacity-100 hover:scale-[1.02] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(0,0,0,0.14)] z-10'
                            }`}
                        >
                          {/* Image Box on clean soft-gray background matching reference (#F4F4F4) with 1.1 Zoom + Soft Shadow */}
                          <div className="w-full aspect-square bg-[#F4F4F4] rounded-t-lg flex items-center justify-center p-3 sm:p-4 overflow-hidden relative">
                            <img
                              src={getOptimizedImageUrl(watch.imageUrl)}
                              alt={watch.name}
                              className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-110 filter group-hover:drop-shadow-md"
                              style={{ imageRendering: '-webkit-optimize-contrast' }}
                              loading="lazy"
                            />
                            {isCenter && (
                              <span className="absolute top-2 right-2 inline-flex items-center gap-1 text-[8px] font-blanka font-semibold text-[#8B5A2B] bg-white/90 backdrop-blur-xs px-1.5 py-0.5 rounded-[2px] shadow-2xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#111827] animate-pulse"></span>
                                READY TO SHIP
                              </span>
                            )}
                          </div>

                          {/* Watch Specs matching reference typographic hierarchy */}
                          <div className="flex flex-col justify-between p-3.5 sm:p-4 min-h-[5.5rem] sm:min-h-[6rem] bg-white rounded-b-lg">
                            <div className="flex flex-col gap-0.5">
                              <span className="text-[10px] font-blanka uppercase tracking-[0.06em] text-[#111111] font-normal">
                                {watch.brand}
                              </span>
                              <h4 className="font-caslon text-[14px] sm:text-[15px] font-normal text-[#111111] line-clamp-2 leading-snug group-hover:text-[#8B5A2B] transition-colors">
                                {watch.name}
                              </h4>
                              <span className="text-[11px] font-blanka text-[#777777]">
                                {watch.referenceNumber ? `Ref. ${watch.referenceNumber}` : (watch.sku || 'Vault Series')}
                              </span>
                            </div>
                            <span className="text-sm sm:text-base font-blanka font-light text-[#111111] mt-3 sm:mt-4">
                              {formatPrice(watch.price)}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>

                  {/* Prev & Next Floating Circular Navigation Arrows */}
                  <button
                    type="button"
                    onClick={handlePrevAvailable}
                    className="absolute left-0 sm:-left-3 top-[44%] -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-[#E0E0E0] hover:border-black flex items-center justify-center shadow-md text-[#111111] transition-all cursor-pointer z-30 hover:scale-105"
                    aria-label="Previous Timepiece"
                  >
                    <span className="material-symbols-outlined text-lg sm:text-xl">chevron_left</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextAvailable}
                    className="absolute right-0 sm:-right-3 top-[44%] -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white border border-[#E0E0E0] hover:border-black flex items-center justify-center shadow-md text-[#111111] transition-all cursor-pointer z-30 hover:scale-105"
                    aria-label="Next Timepiece"
                  >
                    <span className="material-symbols-outlined text-lg sm:text-xl">chevron_right</span>
                  </button>

                  {/* Pagination Dots */}
                  <div className="flex items-center justify-center gap-2.5 mt-6 sm:mt-8">
                    {availableSeries.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setAvailableIndex(idx)}
                        className={`transition-all rounded-full cursor-pointer ${availableIndex === idx
                            ? 'w-2 h-2 bg-black border-2 border-black'
                            : 'w-2 h-2 bg-white border-2 border-[#9D9D9D] hover:border-black'
                          }`}
                        aria-label={`Slide ${idx + 1}`}
                      />
                    ))}
                  </div>

                </div>
              )}

              {/* Bottom CTA Button matching reference layout and alignment */}
              <div className="mt-8 flex justify-center sm:justify-end">
                <Link
                  to="/collections?collection=available-now"
                  className="py-3 px-8 sm:px-10 bg-[#000000] hover:bg-[#262626] text-white font-blanka font-medium text-xs uppercase tracking-[0.16em] transition-all rounded-[2px] shadow-sm hover:shadow-md cursor-pointer"
                >
                  SHOP THE AVAILABLE NOW COLLECTION
                </Link>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 4. PATEK PHILIPPE BRAND SPOTLIGHT                              */}
      {/* ============================================================== */}
      <section className="w-full bg-[#F4F2EE] border-b border-[#E5E5E5] py-16 sm:py-20 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

          <div className="lg:col-span-6 flex flex-col items-start pl-2 sm:pl-8">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[#8B5A2B] text-base leading-none">✤</span>
              <span className="font-caslon text-xs uppercase tracking-[0.2em] text-[#8B5A2B] font-semibold">
                AUTHORIZED RETAILER
              </span>
            </div>

            <h2 className="font-caslon text-3xl sm:text-5xl font-normal text-[#111111] leading-tight mb-4">
              Patek Philippe
            </h2>
            <p className="font-caslon italic text-lg sm:text-xl text-[#444444] mb-3 leading-snug">
              "You never actually own a Patek Philippe. You merely look after it for the next generation."
            </p>
            <p className="font-blanka text-xs sm:text-sm text-[#666666] leading-relaxed max-w-lg mb-8">
              Explore legendary references from the Calatrava, Aquanaut, and Grand Complications. Masterfully finished by Swiss horologists with Geneva Seal pedigree.
            </p>

            <Link
              to="/collections?search=Patek"
              className="py-3 px-8 bg-[#111111] hover:bg-[#333333] text-white font-blanka font-semibold text-xs uppercase tracking-[0.16em] transition-all rounded-[2px]"
            >
              DISCOVER PATEK PHILIPPE
            </Link>
          </div>

          <div className="lg:col-span-6 relative flex items-center justify-center">
            <div className="relative aspect-[16/11] w-full overflow-hidden bg-white border border-[#E5E5E5] shadow-md group">
              <img
                src={get1916Asset('Calatrava-Blog-Header-Image.jpg')}
                alt="Patek Philippe Masterpiece"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                style={{ imageRendering: '-webkit-optimize-contrast' }}
                loading="eager"
              />
              <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md px-4 py-2 border border-[#EAEAEA] shadow-sm flex items-center gap-3">
                <img
                  src={get1916Asset('PatekPhilippe_authorized_retailer_Large_500pxl.webp')}
                  alt="Patek Authorized Retailer"
                  className="h-7 w-auto object-contain"
                />
                <span className="font-caslon text-xs font-semibold text-[#111111]">
                  Official House Partner
                </span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 4. DISCOVER SOMETHING EXTRAORDINARY (Multi-Tab Showcase)       */}
      {/* ============================================================== */}
      <section className="w-full py-16 px-4 sm:px-8 max-w-[1440px] mx-auto bg-white">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pb-4 border-b border-[#EAEAEA]">
          <div>
            <span className="text-xs font-blanka uppercase tracking-[0.2em] text-[#8B5A2B] font-bold block mb-1">
              {content?.identity?.name ? `${content.identity.name.toUpperCase()} INVENTORY` : '[YOUR STORE INVENTORY]'}
            </span>
            <h2 className="font-caslon text-3xl sm:text-4xl font-normal text-[#111111]">
              Discover Something Extraordinary
            </h2>
          </div>

          {/* Tab Filter Controls */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {showcaseTabs.map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`py-2 px-4 text-xs font-blanka font-semibold uppercase tracking-wider transition-all cursor-pointer rounded-[2px] ${activeTab === tab.id
                    ? 'bg-[#111111] text-white'
                    : 'bg-[#F8F8F7] text-[#555555] hover:text-black border border-[#EAEAEA]'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Horizontal Multi-Item Swiper Track with Floating Navigation Buttons */}
        <div className="relative group/swiper">
          <div className="overflow-hidden py-2 px-1">
            <div
              className="flex gap-6 transition-transform duration-500 ease-out"
              style={{
                transform: `translateX(-${extraordinaryIndex * 25}%)`
              }}
            >
              {displayedWatches.map((product) => (
                <div key={product.id} className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] shrink-0">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>

          {/* Floating Left and Right Navigation Buttons */}
          {displayedWatches.length > 4 && (
            <>
              <button
                type="button"
                onClick={handlePrevExtraordinary}
                className="absolute -left-3 sm:-left-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white border border-[#E0E0E0] hover:border-black flex items-center justify-center shadow-md text-[#111111] transition-all cursor-pointer z-20 hover:scale-105"
                aria-label="Previous Timepieces"
              >
                <span className="material-symbols-outlined text-xl">chevron_left</span>
              </button>
              <button
                type="button"
                onClick={handleNextExtraordinary}
                className="absolute -right-3 sm:-right-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white border border-[#E0E0E0] hover:border-black flex items-center justify-center shadow-md text-[#111111] transition-all cursor-pointer z-20 hover:scale-105"
                aria-label="Next Timepieces"
              >
                <span className="material-symbols-outlined text-xl">chevron_right</span>
              </button>
            </>
          )}

          {/* Swiper Pagination Dots */}
          {displayedWatches.length > 4 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              {Array.from({ length: Math.max(1, displayedWatches.length - 3) }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setExtraordinaryIndex(idx)}
                  className={`transition-all rounded-full cursor-pointer ${extraordinaryIndex === idx
                      ? 'w-2 h-2 bg-black border-2 border-black'
                      : 'w-2 h-2 bg-white border-2 border-[#9D9D9D] hover:border-black'
                    }`}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="text-center mt-12">
          <Link
            to="/collections"
            className="inline-block py-3.5 px-8 bg-transparent hover:bg-[#111111] hover:text-white border border-[#111111] text-[#111111] font-blanka font-bold text-xs uppercase tracking-[0.16em] transition-all rounded-[2px]"
          >
            DISCOVER ALL {products?.length || 'AVAILABLE'} TIMEPIECES →
          </Link>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 5. HERITAGE INTERSTITIAL (Wrapped in Heritage • Celebrating 1916) */}
      {/* ============================================================== */}
      <section className="w-full bg-[#111111] text-white py-14 px-4 sm:px-8 border-t border-b border-[#222222]">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col gap-1 text-center md:text-left">
            <span className="font-caslon italic text-xl text-[#B89D6A]">
              {content?.editorial?.heritageSection?.subtitle || `Celebrating Since ${content?.identity?.establishedYear || '2026'}`}
            </span>
            <h2 className="font-caslon text-3xl sm:text-4xl font-normal text-white">
              {content?.editorial?.heritageSection?.title || 'Wrapped in Heritage'}
            </h2>
            <p className="font-blanka text-xs sm:text-sm text-[#A1A1A6] max-w-xl mt-1">
              {content?.editorial?.heritageSection?.description || `${content?.identity?.name || 'Your Store'} delivers peerless authentication, rare provenance, and personal advisory across private collector vaults worldwide.`}
            </p>
          </div>

          <Link
            to="/collections"
            className="py-3 px-8 bg-[#B89D6A] hover:bg-[#A3834C] text-black font-blanka font-bold text-xs uppercase tracking-widest transition-colors rounded-[2px] shrink-0"
          >
            DISCOVER THE HOLIDAY SELECTION
          </Link>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 6. CONTINUOUS 4-PANEL OVERLAPPING PARALLAX STACK                */}
      {/* Panel 0: Cartier "Now Available Online" (50/50 Split)          */}
      {/* Panel 1: "Wrapped in Gold" (50/50 Split, Slides Over Panel 0)   */}
      {/* Panel 2: "Roberto Coin for the Holidays" (50/50 Split Reversed) */}
      {/* Panel 3: "Chanel for the Season" (50/50 Split, Slides Over 2)  */}
      {/* ============================================================== */}
      <section className="relative w-full bg-white">

        {/* ------------------------------------------------------------ */}
        {/* PANEL 0: NOW AVAILABLE ONLINE (CARTIER SPOTLIGHT)            */}
        {/* ------------------------------------------------------------ */}
        {(() => {
          const progress0 = scrollProgresses[0] || 0;
          const scale0 = 1 - progress0 * 0.05;
          const translateY0 = progress0 * -18;
          const overlayOpacity0 = progress0 * 0.35;

          return (
            <div
              key="panel-cartier"
              ref={(el) => { cardRefs.current[0] = el; }}
              style={{ zIndex: 10, top: '48px' }}
              className="sticky w-full min-h-[85vh] lg:h-[calc(100vh-48px)] bg-white flex flex-col justify-center overflow-hidden will-change-transform border-b border-[#EAEAEA]"
            >
              <div
                style={{
                  transform: `scale(${scale0}) translateY(${translateY0}px)`,
                  transformOrigin: 'center top',
                  transition: 'transform 0.08s ease-out',
                }}
                className="relative w-full h-full grid grid-cols-1 lg:grid-cols-2 items-stretch"
              >
                {/* Dimming overlay when Panel 1 slides over */}
                <div
                  style={{ opacity: overlayOpacity0 }}
                  className="absolute inset-0 bg-black pointer-events-none z-30 transition-opacity duration-100 ease-out"
                />

                {/* Left Column (50% Split): Featured Panther & Roadster Visual with full cursive Cartier logo (Image 1 Parity) */}
                <div className="w-full h-full min-h-[380px] lg:min-h-full flex items-center justify-center p-4 sm:p-8 lg:p-10 bg-white order-1 lg:order-1">
                  <div className="relative w-full max-w-[540px] aspect-square flex flex-col items-center justify-center group">
                    <img
                      src={get1916Asset('Brand_Feature_Blocks_1546_x_1546_d17a568fb0.png')}
                      onError={(e) => {
                        e.currentTarget.src = 'https://strapi-five.imgix.net/page-maker/Brand_Feature_Blocks_1546_x_1546_d17a568fb0.png?dpr=2&w=1024&auto=format%2Ccompress';
                      }}
                      alt="Cartier Panther, Roadster & Cursive Logo"
                      className="w-full h-full object-contain transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                </div>

                {/* Right Column (50% Split): Editorial Text + 3-Watch Scaled Carousel + CTA (Image 1 Parity) */}
                <div className="w-full flex flex-col justify-center px-6 sm:px-10 lg:px-12 xl:px-16 py-6 lg:py-8 bg-white order-2 lg:order-2">
                  <div className="max-w-[620px] mx-auto w-full flex flex-col justify-between py-1">

                    {/* Editorial Heading & Subtitle */}
                    <div className="text-center sm:text-left mb-4 sm:mb-6">
                      <h2 className="font-caslon text-3xl sm:text-4xl lg:text-[40px] font-normal text-[#111111] leading-tight">
                        Now Available Online
                      </h2>
                      <p className="font-blanka text-xs sm:text-sm text-[#444444] max-w-[540px] mt-2.5 leading-relaxed">
                        From the Roadster to the Santos, Cartier watches are now available for purchase through our website. Browse the collection and complete your purchase directly online.
                      </p>
                    </div>

                    {/* Interactive Carousel Cards with Controls */}
                    <ShowcaseProductCarousel
                      items={cartierShowcaseItems}
                      activeIndex={cartierIndex}
                      onPrev={handlePrevCartier}
                      onNext={handleNextCartier}
                      onSelect={setCartierIndex}
                      formatPrice={formatPrice}
                      trackPaddingClass="py-4 sm:py-6"
                      cardBodyMinHeight="min-h-[5.25rem] sm:min-h-[5.5rem]"
                      prevLabel="Previous Cartier Slide"
                      nextLabel="Next Cartier Slide"
                    />

                    {/* Bottom CTA Button matching Image 1 */}
                    <div className="mt-6 flex justify-center sm:justify-end">
                      <Link
                        to={cartierCollectionLink}
                        className="py-3 px-8 sm:px-10 bg-[#000000] hover:bg-[#262626] text-white font-blanka font-medium text-xs uppercase tracking-[0.16em] transition-all rounded-[2px] shadow-sm hover:shadow-md cursor-pointer"
                      >
                        SHOP THE CARTIER COLLECTION
                      </Link>
                    </div>

                  </div>
                </div>

              </div>
            </div>
          );
        })()}

        {/* ------------------------------------------------------------ */}
        {/* PANELS 1, 2, 3: THREE DISTINCTIVE 50/50 SPLIT-SCREEN SECTIONS */}
        {/* ------------------------------------------------------------ */}
        {seasonalShowcasesList.map((showcase, index) => {
          const panelIndex = index + 1; // Panels 1, 2, 3
          const isEven = panelIndex % 2 === 1; // Panel 1 (isEven=true): Image Left / Details Right; Panel 2 (false): Details Left / Image Right; Panel 3 (true): Image Left / Details Right
          const zIndex = (panelIndex + 1) * 10; // Stacking z-indices: 20, 30, 40
          const progress = scrollProgresses[panelIndex] || 0;

          // Parallax dynamics: as next card overlaps, current card scales gently and shifts up
          const scale = 1 - progress * 0.05;
          const translateY = progress * -18;
          const overlayOpacity = progress * 0.35;

          return (
            <div
              key={showcase.id}
              ref={(el) => { cardRefs.current[panelIndex] = el; }}
              style={{
                zIndex,
                top: '48px',
              }}
              className="sticky w-full min-h-[90vh] lg:h-[calc(100vh-48px)] bg-white flex flex-col justify-center overflow-hidden will-change-transform shadow-[0_-30px_70px_rgba(0,0,0,0.22)] border-t border-[#EAEAEA]"
            >
              <div
                style={{
                  transform: `scale(${scale}) translateY(${translateY}px)`,
                  transformOrigin: 'center top',
                  transition: 'transform 0.08s ease-out',
                }}
                className="relative w-full h-full grid grid-cols-1 lg:grid-cols-2 items-stretch"
              >
                {/* Parallax Depth Dimming Overlay (fades out as user scrolls up) */}
                {panelIndex < 3 && (
                  <div
                    style={{ opacity: overlayOpacity }}
                    className="absolute inset-0 bg-black pointer-events-none z-30 transition-opacity duration-100 ease-out"
                  />
                )}

                {/* Column A: Large Brand Editorial Imagery (50% Split) */}
                <div
                  className={`w-full h-[45vh] lg:h-auto min-h-[360px] lg:min-h-full relative overflow-hidden group ${isEven ? 'order-1' : 'order-1 lg:order-2'
                    }`}
                >
                  <img
                    src={showcase.image}
                    alt={showcase.title}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent pointer-events-none"></div>

                  {/* Floating Atelier Badge Overlay */}
                  <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-white pointer-events-none z-10">
                    <span className="font-blanka text-[11px] uppercase tracking-[0.22em] font-semibold bg-black/70 backdrop-blur-md px-3.5 py-1.5 rounded-[2px] border border-white/20">
                      {showcase.tag}
                    </span>
                    <span className="font-caslon text-xs italic tracking-wider text-white/80 hidden sm:inline">
                      The 1916 Company Archives
                    </span>
                  </div>
                </div>

                {/* Column B: Editorial Narrative & 3-Product Curated Showcase (50% Split) */}
                <div
                  className={`w-full flex flex-col justify-center px-6 sm:px-12 lg:px-14 xl:px-20 py-8 lg:py-12 bg-[#FAF9F8] ${isEven ? 'order-2' : 'order-2 lg:order-1'
                    }`}
                >
                  <div className="max-w-[620px] mx-auto w-full flex flex-col justify-between h-full py-2">

                    {/* Header: Tag, Caslon Title, and Description */}
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[#8B5A2B] text-sm leading-none">✦</span>
                        <span className="text-[11px] font-blanka uppercase tracking-[0.24em] text-[#8B5A2B] font-bold">
                          {showcase.tag}
                        </span>
                      </div>

                      <h2 className="font-caslon text-3xl sm:text-4xl lg:text-5xl font-normal text-[#111111] leading-tight mb-2.5">
                        {showcase.title}
                      </h2>

                      <p className="font-blanka text-xs sm:text-sm text-[#555555] leading-relaxed max-w-xl">
                        {showcase.description}
                      </p>
                    </div>

                    {/* Curated Product Showcase Carousel (Supports > 3 Live Products) */}
                    <div className="my-5">
                      <div className="flex items-center justify-between pb-1.5 mb-3 border-b border-[#EAEAEA]">
                        <span className="text-[10px] font-blanka uppercase tracking-widest text-[#888888] font-semibold">
                          FEATURED TIMEPIECES &amp; RARITIES{showcase.liveCount > 0 ? ` (${showcase.liveCount})` : ''}
                        </span>
                        <span className="text-[10px] font-blanka uppercase tracking-widest text-[#10B981] font-semibold flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse"></span>
                          AUTHENTICATED
                        </span>
                      </div>

                      <ShowcaseProductCarousel
                        items={showcase.resolvedItems}
                        activeIndex={seasonalIndices[showcase.id] || 0}
                        onPrev={() => handlePrevSeasonal(showcase.id, showcase.resolvedItems.length)}
                        onNext={() => handleNextSeasonal(showcase.id, showcase.resolvedItems.length)}
                        onSelect={(idx) => handleSelectSeasonal(showcase.id, idx)}
                        formatPrice={formatPrice}
                        trackPaddingClass="py-3 sm:py-4"
                        cardBodyMinHeight="min-h-[5.5rem] sm:min-h-[6rem]"
                        prevLabel={`Previous ${showcase.title} Item`}
                        nextLabel={`Next ${showcase.title} Item`}
                      />
                    </div>

                    {/* Call to Action Button */}
                    <div className="pt-2 flex items-center">
                      <Link
                        to={showcase.link}
                        className="inline-flex items-center gap-2.5 py-3.5 px-8 sm:px-10 bg-[#111111] hover:bg-black text-white font-blanka font-semibold text-xs uppercase tracking-[0.16em] transition-all rounded-[2px] shadow-sm hover:shadow-md group/btn cursor-pointer"
                      >
                        <span>{showcase.ctaText}</span>
                        <span className="material-symbols-outlined text-[16px] group-hover/btn:translate-x-1.5 transition-transform duration-300">arrow_forward</span>
                      </Link>
                    </div>

                  </div>
                </div>

              </div>
            </div>
          );
        })}
      </section>

      {/* ============================================================== */}
      {/* 8. MOVEMENTS MOVE US: GOLF (House Ambassadors Spotlight)       */}
      {/* ============================================================== */}
      <section className="w-full bg-[#111111] text-white py-16 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

          <div className="lg:col-span-7 flex flex-col gap-3">
            <span className="text-xs font-blanka uppercase tracking-[0.2em] text-[#B89D6A] font-bold">
              FRIENDS OF THE HOUSE
            </span>
            <h2 className="font-caslon text-3xl sm:text-5xl font-normal text-white leading-tight">
              Movements Move Us: Golf
            </h2>
            <p className="font-blanka text-xs sm:text-sm text-[#A1A1A6] max-w-xl leading-relaxed mt-2">
              {content?.editorial?.friendsOfTheHouse || `${content?.identity?.name || 'Our Atelier'}'s Friends of the House share a commitment to precision and excellence that mirrors the world's finest watchmakers, choosing timepieces that represent distinction and artistry.`}
            </p>
            <div className="pt-4">
              <Link
                to="/collections"
                className="py-3 px-8 bg-[#B89D6A] hover:bg-[#A3834C] text-black font-blanka font-bold text-xs uppercase tracking-widest transition-colors rounded-[2px] inline-block"
              >
                LEARN MORE
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="aspect-[16/10] bg-[#222222] border border-white/10 overflow-hidden rounded-[2px] shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1535131749006-b7f58c99034b?q=80&w=1200&auto=format&fit=crop"
                alt="Precision Golf Horology"
                className="w-full h-full object-cover filter brightness-95"
              />
            </div>
          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 9. FROM THE JOURNAL (Jack Forster & Horological Editorial)     */}
      {/* ============================================================== */}
      <section className="w-full bg-white py-16 sm:py-20 px-4 sm:px-8 border-b border-[#EAEAEA]">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-10">

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#EAEAEA]">
            <div>
              <span className="text-xs font-blanka uppercase tracking-[0.2em] text-[#8B5A2B] font-bold block mb-1">
                COLLECTOR PERSPECTIVES
              </span>
              <h2 className="font-caslon text-3xl sm:text-4xl font-normal text-[#111111]">
                From the Journal
              </h2>
            </div>
            <Link
              to="/collections"
              className="text-xs font-blanka font-semibold text-[#111111] hover:text-[#8B5A2B] uppercase tracking-wider underline underline-offset-4"
            >
              VIEW ALL ARTICLES →
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Featured Article (Col 1-7) */}
            <div className="lg:col-span-7 flex flex-col group">
              <div className="aspect-[16/10] overflow-hidden bg-[#F8F8F7] border border-[#EAEAEA] mb-4">
                <img
                  src={get1916Asset('Calatrava-Blog-Header-Image.jpg')}
                  alt="The Strange History of the Word Calatrava"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <span className="text-[10px] font-blanka uppercase tracking-widest text-[#8B5A2B] font-bold">
                FEATURED ARTICLE • JACK FORSTER
              </span>
              <h3 className="font-caslon text-2xl sm:text-3xl font-normal text-[#111111] group-hover:text-[#8B5A2B] transition-colors mt-1">
                The Strange History of the Word ‘Calatrava’
              </h3>
              <p className="font-blanka text-xs sm:text-sm text-[#666666] leading-relaxed mt-2">
                From an eighth-century Islamic fortress to Patek Philippe, this is how one word traveled 1,200 years to become watch-collecting’s most revered emblem of classicism.
              </p>
            </div>

            {/* Secondary Articles (Col 8-12) */}
            <div className="lg:col-span-5 flex flex-col gap-6">

              <div className="p-5 bg-[#F8F8F7] border border-[#EAEAEA] hover:border-[#111111] transition-all flex flex-col gap-2 rounded-[2px]">
                <span className="text-[10px] font-blanka uppercase tracking-wider text-[#777777] font-semibold">
                  HANDBAG ARCHIVES • 5 MIN READ
                </span>
                <h4 className="font-caslon text-lg font-normal text-[#111111]">
                  The Best Black Handbags: Hermès, Chanel, and Louis Vuitton’s Most Iconic Styles
                </h4>
                <p className="text-xs font-blanka text-[#666666]">
                  A curator's guide to the timeless silhouettes that appreciate in value across seasons.
                </p>
              </div>

              <div className="p-5 bg-[#F8F8F7] border border-[#EAEAEA] hover:border-[#111111] transition-all flex flex-col gap-2 rounded-[2px]">
                <span className="text-[10px] font-blanka uppercase tracking-wider text-[#777777] font-semibold">
                  CHRONOGRAPHS &amp; SPEED • 7 MIN READ
                </span>
                <h4 className="font-caslon text-lg font-normal text-[#111111]">
                  Breitling Introduces Two New Hand-Wound Chronographs To Permanent Vault
                </h4>
                <p className="text-xs font-blanka text-[#666666]">
                  Celebrating the dual-register heritage of the Premier B09 and vintage Navitimer movements.
                </p>
              </div>

              <div className="p-5 bg-[#F8F8F7] border border-[#EAEAEA] hover:border-[#111111] transition-all flex flex-col gap-2 rounded-[2px]">
                <span className="text-[10px] font-blanka uppercase tracking-wider text-[#777777] font-semibold">
                  HAUTE JOAILLERIE • 4 MIN READ
                </span>
                <h4 className="font-caslon text-lg font-normal text-[#111111]">
                  My Fall Jewelry Wishlist: 5 Pieces I Can’t Stop Thinking About
                </h4>
                <p className="text-xs font-blanka text-[#666666]">
                  Editorial highlights in 18k yellow gold, hand-set diamonds, and secret Italian rubies.
                </p>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 10. AUTHORIZED BRAND HOUSES PORTFOLIO GRID (__brands in Ref)    */}
      {/* ============================================================== */}
      <section className="w-full bg-[#FFFFFF] border-b border-[#EAEAEA] py-16 sm:py-20 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-10">

          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-blanka uppercase tracking-[0.2em] text-[#8B5A2B] font-bold block mb-2">
              AUTHORIZED HOUSE PARTNERS
            </span>
            <h2 className="font-caslon text-3xl sm:text-4xl lg:text-5xl font-normal text-[#111111] leading-tight">
              {content?.identity?.name || 'Your Store'}
            </h2>
            <p className="font-blanka text-xs sm:text-sm text-[#444444] mt-2 leading-relaxed font-medium">
              Authorized New Watches from the World's Most Respected Watchmakers
            </p>
            <p className="font-blanka text-xs text-[#777777] mt-1 leading-relaxed">
              Shop directly from the brands you trust, with personalized guidance and certified mechanical guarantee from our horological team.
            </p>
          </div>

          {/* 12-Brand Grid (6 columns desktop, 3 tablet, 2 mobile) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
            {brandsList.map((brand) => (
              <Link
                key={brand.id}
                to={brand.link}
                className="group aspect-square p-5 bg-[#FFFFFF] hover:bg-[#FDFDFD] border border-[#EAEAEA] hover:border-black rounded-[4px] flex flex-col items-center justify-center text-center transition-all duration-300 shadow-2xs hover:shadow-md cursor-pointer"
              >
                <div className="w-12 h-12 rounded-full bg-[#F8F8F7] group-hover:bg-[#111111] group-hover:text-white text-[#111111] flex items-center justify-center font-serif text-lg font-bold mb-3 transition-colors shadow-2xs">
                  {brand.initial}
                </div>
                <h3 className="font-caslon text-base sm:text-lg font-normal text-[#111111] group-hover:text-[#8B5A2B] transition-colors leading-tight">
                  {brand.name}
                </h3>
                <span className="text-[9px] font-blanka uppercase tracking-wider text-[#888888] group-hover:text-[#444444] mt-1 font-semibold">
                  {brand.badge}
                </span>
                <span className="text-[10px] font-blanka text-[#AAAAAA] line-clamp-1 mt-0.5">
                  {brand.tagline}
                </span>
              </Link>
            ))}
          </div>

          <div className="text-center pt-2">
            <Link
              to="/collections"
              className="inline-block py-3 px-8 bg-[#111111] hover:bg-[#333333] text-white font-blanka font-semibold text-xs uppercase tracking-[0.16em] transition-all rounded-[2px] cursor-pointer"
            >
              EXPLORE ALL 14+ AUTHORIZED BRANDS →
            </Link>
          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 11. EXPERIENCE THE 1916 COMPANY IN PERSON (City Tab Switcher)   */}
      {/* ============================================================== */}
      <section className="w-full bg-[#F4F2EE] border-b border-[#E5E5E5] py-16 sm:py-20 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-10">

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#D8D4CC]">
            <div>
              <span className="text-xs font-blanka uppercase tracking-[0.2em] text-[#8B5A2B] font-bold block mb-1">
                {content?.editorial?.experienceSection?.title || `EXPERIENCE ${content?.identity?.name ? content.identity.name.toUpperCase() : 'YOUR STORE'} IN PERSON`}
              </span>
              <h2 className="font-caslon text-3xl sm:text-4xl lg:text-5xl font-normal text-[#111111]">
                Find a Store Near You
              </h2>
              <p className="font-blanka text-xs sm:text-sm text-[#555555] max-w-xl mt-2 leading-relaxed">
                From our flagship showrooms to our brand boutiques across the United States, Europe, Asia, and the Middle East, explore our collections in person or meet with a dedicated Client Advisor.
              </p>
            </div>

            {/* City Selector Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {salonsList.map((salon, idx) => (
                <button
                  key={salon.city || idx}
                  type="button"
                  onClick={() => setSelectedSalonIndex(idx)}
                  className={`py-2 px-3.5 text-xs font-blanka font-semibold uppercase tracking-wider rounded-[2px] transition-all cursor-pointer ${selectedSalonIndex === idx
                      ? 'bg-[#111111] text-white shadow-sm'
                      : 'bg-white hover:bg-[#EAE6DF] text-[#444444] border border-[#D5D0C6]'
                    }`}
                >
                  {salon.city}
                </button>
              ))}
            </div>
          </div>

          {/* Active Salon Spotlight (50/50 Layout) */}
          {(() => {
            const currentSalon = salonsList[selectedSalonIndex % salonsList.length] || salonsList[0];
            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

                {/* Left Column: Salon Specs & Appointment CTA */}
                <div className="lg:col-span-5 flex flex-col gap-4 pl-2 sm:pl-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-[#D5D0C6] rounded-[2px] w-fit">
                    <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></span>
                    <span className="text-[10px] font-blanka uppercase tracking-widest text-[#111111] font-semibold">
                      {currentSalon.tag}
                    </span>
                  </div>

                  <h3 className="font-caslon text-3xl sm:text-4xl font-normal text-[#111111] leading-tight">
                    {currentSalon.name}
                  </h3>

                  <div className="space-y-3 py-3 border-t border-b border-[#D8D4CC] text-xs font-blanka text-[#444444]">
                    <div className="flex items-start gap-2.5">
                      <span className="material-symbols-outlined text-base text-[#111111] shrink-0 mt-0.5">location_on</span>
                      <span>{currentSalon.address}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="material-symbols-outlined text-base text-[#111111] shrink-0">call</span>
                      <a href={`tel:${currentSalon.phone}`} className="hover:text-black font-semibold">{currentSalon.phone}</a>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="material-symbols-outlined text-base text-[#111111] shrink-0">schedule</span>
                      <span>{currentSalon.hours}</span>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <Link
                      to="/collections"
                      className="py-3 px-8 bg-[#111111] hover:bg-[#333333] text-white font-blanka font-semibold text-xs uppercase tracking-[0.16em] transition-all rounded-[2px] shadow-sm cursor-pointer"
                    >
                      SCHEDULE PRIVATE ADVISORY
                    </Link>
                    <Link
                      to="/collections"
                      className="py-3 px-8 border border-[#111111] hover:bg-white text-[#111111] font-blanka font-semibold text-xs uppercase tracking-[0.16em] transition-all rounded-[2px] cursor-pointer"
                    >
                      EXPLORE ALL SALONS
                    </Link>
                  </div>
                </div>

                {/* Right Column: Showroom Image with Prestige Overlay */}
                <div className="lg:col-span-7 relative">
                  <div className="aspect-[16/10] overflow-hidden bg-white border border-[#D5D0C6] shadow-md rounded-[4px] relative group">
                    <img
                      src={currentSalon.image}
                      alt={currentSalon.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md px-4 py-2 border border-[#EAEAEA] shadow-sm flex items-center gap-2.5">
                      <span className="font-caslon text-xs font-semibold text-[#111111]">
                        {currentSalon.city}, {currentSalon.country}
                      </span>
                      <span className="text-[#888888]">•</span>
                      <span className="text-[10px] font-blanka uppercase text-[#8B5A2B] font-bold">
                        OPEN FOR APPOINTMENTS
                      </span>
                    </div>
                  </div>
                </div>

              </div>
            );
          })()}

        </div>
      </section>

      {/* ============================================================== */}
      {/* 11. MERGER STATEMENT STRIP                                     */}
      {/* ============================================================== */}
      <section className="w-full bg-white py-12 px-4 sm:px-8 border-b border-[#EAEAEA] text-center">
        <div className="max-w-[1000px] mx-auto">
          <p className="font-caslon text-lg sm:text-2xl text-[#111111] font-normal leading-relaxed">
            {content?.editorial?.experienceSection?.description || content?.footer?.mergerBanner || `${content?.identity?.name || 'Your Store'} merges world-class horology and authenticated luxury watchmaking for a new era in fine timepieces.`}
          </p>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 12. COOKIE CONSENT BANNER (OneTrust Match in Ecru #dfddd2)     */}
      {/* ============================================================== */}
      {!cookieConsentDismissed && (
        <div className="fixed bottom-0 left-0 w-full bg-[#dfddd2] border-t border-[#d5d3ce] py-3.5 px-4 sm:px-8 z-50 shadow-2xl animate-in slide-in-from-bottom duration-300">
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#000000] font-blanka">
            <p className="text-center sm:text-left leading-relaxed max-w-4xl font-light">
              By clicking "Accept All Cookies", you agree to the storing of cookies on your device to enhance site navigation, analyze site usage, and assist in our marketing efforts.
            </p>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleAcceptCookies}
                className="px-5 py-2.5 bg-white border border-[#000000] text-[#000000] font-medium text-xs rounded-[4px] hover:bg-[#eae8e3] transition-colors cursor-pointer"
              >
                Cookie Settings
              </button>
              <button
                type="button"
                onClick={handleAcceptCookies}
                className="px-6 py-2.5 bg-[#000000] hover:bg-[#262626] text-white font-medium text-xs rounded-[4px] transition-colors cursor-pointer"
              >
                Accept Cookies
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Home;
