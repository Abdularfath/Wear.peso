import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';

const DEFAULT_SETTINGS = {
  bannerBadge: 'LIMITED RESERVE BATCH',
  bannerBadgeArabic: 'دفعة ملكية محدودة',
  bannerTitle: 'Royal Ramadan & Eid Imperial Reserve',
  bannerTitleArabic: 'المجموعة الإمبراطورية لشهر رمضان والعيد',
  bannerDescription: 'Raw Royal Do\'an Sidr Honey paired with 24k Edible Gold Leaf and Ambergris Infused Attar. Packaged in a hand-carved mahogany chest.',
  bannerDescriptionArabic: 'عسل سدر دوعني ملكي خام مع رقائق الذهب عيار 24 ودهن عنبر فاخر في صندوق خشبي منحوت يدوياً.',
  dealProductId: '',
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
  curatedPairingProductIds: [],
  wishlistPairingProductIds: [],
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
  // Dynamic Concierge Experiences & Curations
  conciergePackages: [
    {
      id: 'concierge_tasting',
      name: 'Private Honey Tasting Flight',
      nameAr: 'جلسة تذوق العسل الملكي الخاصة',
      price: 250,
      shippingCharge: 0,
      category: 'Concierge',
      badge: 'FLAGSHIP EXPERIENCE',
      locationEn: 'Dubai Mall Honeycomb Vitrine / VIP Villa',
      locationAr: 'واجهة دبي مول أو القصور الخاصة',
      descriptionEn: "A multi-sensory guided flight of 5 rare, unpasteurized harvests led by Senior Sommelier. Includes Do'ani Reserve & Wild Mountain Samar. Booking fee is fully credited toward cellar purchases.",
      descriptionAr: "رحلة حسية فاخرة لتذوق 5 من أندر محاصيل العسل الخام بإشراف كبير السقاة. يشمل سدر دوعني ملكي وسمر جبلي بري.",
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB3KBRbT2oUkXELwSwY9YjJZ-fIUizNBnTSIRaK3k6DB7K-BXZwwSKdyTkfrsfQ52g4NsAUun33HP9bEwRV21LdL1zwPbk69NoftCiPRyehhH4I-5aZQLFOI3DO2wQzLbBysK581ZDcWDbQMu5FVLp3l_SDsBsgotKQkXGUxROL0GIMUagCvfnWTl1qsP2nKdv4uMkVNrl0yd3eehEux9H-OvWNMWvTXzJ9OTnC1RQ6FOslS_0UHsP1Ww',
      isActive: true
    },
    {
      id: 'concierge_calligraphy',
      name: 'Bespoke Diwani Calligraphy & Wax Seal',
      nameAr: 'بطاقات الإهداء بالخط الديواني المذهب والختم الشمعي',
      price: 75,
      shippingCharge: 0,
      category: 'Concierge',
      badge: 'Complimentary with Trunks',
      subtitleEn: 'Imperial Stationery',
      subtitleAr: 'بطاقات الإهداء بالخط الديواني المذهب',
      descriptionEn: 'Inscribed by our Dubai resident Master of Arabic Calligraphy in 24-karat gold dust ink. Each missive is sealed with hot burgundy sealing wax stamped with the Sultanic emblem.',
      descriptionAr: 'مخطوطة بيد خطاط البلاط في دبي بحبر مذهب عيار 24 قيراطاً ومختومة بالشمع العنابي الساخن بشعار السلطان.',
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCHJb4xfzPqtEVs6RQt4JkMF9-4PcEwqMuMJTQWeHJtPxfAa1LNriXY79upnEiViaWtBV9ZMlLC1JJzaukjo2Y8GLxePtoywt_ll2DrZbABHori_3zrUnDWDBA696EiUSSrFHYanhkycLUQzu0Qm8XKJgcQlj2vYrGeZakwGyC24K06SQTnlpNwn3ZNDERomwuOdHtNjFlHObnMyDlgVuVUHjCxxQegqBmcuFVj5iFpUO4qPNSJ0-RWow',
      isActive: true
    },
    {
      id: 'concierge_diplomatic',
      name: 'The Diplomatic Coffret',
      nameAr: 'صندوق المراسم الدبلوماسية',
      price: 1250,
      shippingCharge: 0,
      category: 'Concierge',
      badge: 'BESTSELLER PROTOCOL',
      descriptionEn: "Includes 500g Crystal Decanter Wadi Do'an Sidr, 24k Gold Honey Wand, Premier Stuffed Medjool Box (16pcs), Damascus Pistachio Baklava & Personalized Gold Diwani Card.",
      descriptionAr: "دورق كريستالي 500 جم من عسل سدر دوعن، ملعقة غرف مذهبة عيار 24، علبة تمر مجدول محشو (16 حبة)، بقلاوة فستق دمشقية، وبطاقة ديوانية مذهبة.",
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAREnQImJsNdn-dkjD4m22pYjPo7axdIEcK3mwCFD1leXrqZCMdxgC11CEZpa2GjNfEsG3JgxfM8k_CPZJBkx8mhRFUQu0D7iDB59qfCGBdJI_aH8WQc813J8dEEOI7tAtek8wy7H2iSZKfRnF6OmqDwFRnoA8aPvw8I0fFJdoxegIP87TQmjrAzN3uN68IL5CwfTJ_h52a8Z7YQVLVjs8BcEKryXEglKSmelwsCoMi6A59iA-_1Dq5yw',
      isActive: true
    },
    {
      id: 'concierge_ramadan',
      name: 'Royal Ramadan & Eid Majlis Hamper',
      nameAr: 'سلة المجلس الإمبراطوري لرمضان والعيد',
      price: 2100,
      shippingCharge: 50,
      category: 'Concierge',
      badge: 'IMPERIAL HAMPER',
      descriptionEn: '3 Royal Honeys (Sidr, Samar, White Acacia), Grand Cru Date Pralines, Silver-embossed serving tray.',
      descriptionAr: '3 أنواع عسل ملكي (سدر، سمر، أكاسيا بيضاء)، برالين تمر فاخر، وصينية تقديم فضية منقوشة.',
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAvj-01afO3kMEBeghwc2tmn8iKS7VCc3RTTZ54i0BkGb5Y0niN3S4sR4tPXF7ZRLC09HfjXVbOBba4VKsgr6uZStwHxxAeVyDk0TNhzlZuKefPcyiZ42mj80aqXP6PfnkMkz4FeAzasf3OBMQ3d9eJfIkWTHMF406otNP7vsbPTpEjk_y9fHG9u5g8b8dxQ6H91mad6GcuGPz5dLgvkisKJw13SLso-xGuNO0bUE0kHl42QVSEW1d5MQ',
      isActive: true
    },
    {
      id: 'concierge_sovereign',
      name: 'The Sovereign Flight Trio',
      nameAr: 'ثلاثية العسل النادرة',
      price: 450,
      shippingCharge: 0,
      category: 'Concierge',
      badge: 'CELLAR VINTAGE',
      descriptionEn: "3 x 150g cellar vintages: Yemeni Sidr 2024, Hadhramaut Samar, and Kirghiz Alpine White Crest.",
      descriptionAr: "3 قوارير عسل معتق (150 جم): سدر يمني 2024، سمر حضرمي، وعسل الزهور الجبلية البيضاء.",
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBUGDCsX0WM60YwOXZ0uNQJhOBHGJrngpYoT_3s-o1wzIQ884YWXuxUzRauOvZu3-CX49Au7-a5yVTGtygwBGSf7gjQxiQlUJW525jzmEYSLK09ZDVx3AXBjPuBvGLhtcvLeDrlPjLlzLBvW8NJAA8-RhfQRTxtbMGBnt9R5LX-8mZSlfSYjmlBtc0S7HnKbo5Sygh0GJ24V14TsS4wbukzaHRZc6Clqga-OvprzFv_z2VppJK9UuLxMA',
      isActive: true
    }
  ],
  // Dynamic Bespoke Gift Box Configuration
  giftBoxWaxSealPrice: 40,
  giftBoxCoffrets: [
    {
      id: 'burgundy',
      name: 'The Royal Burgundy Leatherette',
      nameAr: 'صندوق المخمل الملكي العنابي',
      price: 210,
      capacity: 4,
      shippingCharge: 0,
      img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuASNfegKIbMI80YIWPses4xVaUD16A5nCXGoHgEqYIHX0jirxFQd1ap0v0OPosEXprgQ-XcaB-82vv_0Gs_sTEDYfimGvNoTYyXQdaZ5cqrDsOE9m9GlmyhH6SdviOrDDnTpkaAjXiuP4kwCGFhZvESlMjaPqHHs4zGGSX0BQjXpFibIB5L2Z3Iy2wfDduI7VewpYb9oHE3l0rxKo1Jzkg5OwziIly46dUUoWEzNkN3UI4q3-R2LnDS7A',
      isActive: true
    },
    {
      id: 'emerald',
      name: 'Imperial Emerald Coffret',
      nameAr: 'صندوق الزمرد الإمبراطوري',
      price: 255,
      capacity: 3,
      shippingCharge: 0,
      img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC1XWixS1hLNJcHRivh1f0Ag9gj8Q7HoO94HP64LD1ThcvcL39VK51hpd5DH3dCzLdmq8X_oAFk1zPxONvK3c-LkFVfNlxbHrZiKEMkKMNdO8Ou9_rdXzLWHQll_EyxOlQh3i1-AUlKu-igVht4426ueV_fAL-oDtlClWYph1vPyPjiq3CsXYI6RXGeR6zXSgkIP2wLyP-89ipjaHvnPyOW_kE93sy5B0YIt678Shdg0yGMhRzjmDHopw',
      isActive: true
    },
    {
      id: 'heritage',
      name: 'Heritage Mother-of-Pearl Chest',
      nameAr: 'صندوق الصدف التراثي الفاخر',
      price: 420,
      capacity: 5,
      shippingCharge: 50,
      img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAuFalZbi_KeFaHELj1WOJsLRLt7-u96aAl3Zqsoa7GIg0da-oWeBrHmEbLgdmE-uyrxyTnZbzeKv6qa7lq9c6rVD7jKrxGJE2sg3AqUrb5J5jlXkMAgbJvtMyZvZ9wadiH3C44CBqiaZ2Edlr15HfUpLGsU8H5xpUBbRSVxYd0V_32cWe8wSNEkIthy63_jT23W5pliw1GHLJRPWMRpv8Hn8IuxviKhat29gZ9TwFHXM-EQqORQ4ZT-A',
      isActive: true
    }
  ],
  giftBoxConfections: [
    {
      id: 'c1',
      name: "Sidr Do'ani Honey (250g)",
      nameAr: "عسل سدر دوعني فاخر (250 جم)",
      price: 140,
      type: "Berth 01 • Pure Nectar",
      portionSize: "250g Glass Flacon",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCe5BXbIZDT08mtxh_Rco5Wjd_m_RpIzdqlY_IxVdd0G2FH2IzlGPkB_6P9l2fiUFvYHAhDdN2ah6Uqj8F-KbFajiPP6oWumggL-Mfsg9gKDLkod1Ar2o3VDEDfze-IfqW71AOAKv8KwSvmuK-nxYuBAcTB-WBxOCsrHIOVKWTanu8gS5nToaow4f7R5XKNnftjNJoG_8FdvBfFq94qmKBxUsl0gpsA0E8FCTZ4zlZE5r5gjSPbvZ3Saw",
      isActive: true
    },
    {
      id: 'c2',
      name: "Medjool Pistachio & Orange",
      nameAr: "تمر مجدول بالفستق وقشر البرتقال",
      price: 135,
      type: "Berth 02 • Dates",
      portionSize: "12-pc Medjool Tray",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAxn6Pols_wtsTy3R_o4Zgv1hIT0mbCtAgxiShV3KzNI8vv8VO2cUWZfAU6hU5eOYa0MzypWb_5cLYBKTu7kvupAfMhGSNrkIVjfoYCCOkQNnAzic0WND-UqgGhWhl-pnp73nnr8pAtJPtZoPeStHF6Kx0jxc7T3fwa90RzgnAZ53j_53R1j38V-5kLVqnr6BexH6O3cWj4j-DI1gDWDj_ruqCA3m07BYNWQvxRbK1Jl80k01qn7oUSEw",
      isActive: true
    },
    {
      id: 'c3',
      name: "Damascus Walnut Baklava",
      nameAr: "بقلاوة دمشقية فاخرة بالجوز",
      price: 135,
      type: "Berth 03 • Pastry",
      portionSize: "8-pc Damascus Box",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAEqYR71uUnG4WifSxePXYmE49dPhuI1-WGI8tpe2gtk-QDFgub4qFDebIE8HioT33DCC6_mbQ_xIyBGexF2CxX1cy9vNaftmASFlrrvYA_jLTlL1hsQJ0MiwkWg6e_o8pRopzEdR734_BFNPBjrEUo1E8hDNwZ0Hr0kBq5qSvj-bYiBu8TRYLwILK_JeeBnaBclVrhyhVQ1l3TolFxKVHciAhHZeLrirEgKzdTCkhiFFK6taNUgIirdQ",
      isActive: true
    },
    {
      id: 'c4',
      name: "Grand Cru Date Pralines (8pcs)",
      nameAr: "برالين التمر الفاخر (8 قطع)",
      price: 150,
      type: "Berth 04 • Pralines",
      portionSize: "8-pc Praline Box",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuC7PovihDlpz4unSJiRBuMC9F3dk_H7zgjZcnvSfARzHEFucCt72ATIOXMovaN75Bre9y5rqqurUwj_yul3SpYyovZ7uHUwQXrDEPJ6ZRIaIo49Arx1C_YX_3hBvILJJcx281mvhzgRZvQnDxI8ssy2p4Wvdz4ve9L2UxwuPVKKBXTOKoiZx7EYsY1c2OXzSkr0B0Mdvx4hssZcjXtrNczSEYatApAjgm4alo-SdOQI0tTlGgpVALzZww",
      isActive: true
    },
    {
      id: 'c5',
      name: "Wild Mountain Samar Reserve (250g)",
      nameAr: "عسل السمر الجبلي النادر (250 جم)",
      price: 165,
      type: "Berth 05 • Rare Nectar",
      portionSize: "250g Glass Flacon",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBUGDCsX0WM60YwOXZ0uNQJhOBHGJrngpYoT_3s-o1wzIQ884YWXuxUzRauOvZu3-CX49Au7-a5yVTGtygwBGSf7gjQxiQlUJW525jzmEYSLK09ZDVx3AXBjPuBvGLhtcvLeDrlPjLlzLBvW8NJAA8-RhfQRTxtbMGBnt9R5LX-8mZSlfSYjmlBtc0S7HnKbo5Sygh0GJ24V14TsS4wbukzaHRZc6Clqga-OvprzFv_z2VppJK9UuLxMA",
      isActive: true
    },
    {
      id: 'c6',
      name: "Royal Almond & Cardamom Stuffed Medjool",
      nameAr: "مجدول ملكي محشو باللوز والهيل",
      price: 140,
      type: "Berth 06 • Stuffed Medjool",
      portionSize: "12-pc Medjool Tray",
      img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAxn6Pols_wtsTy3R_o4Zgv1hIT0mbCtAgxiShV3KzNI8vv8VO2cUWZfAU6hU5eOYa0MzypWb_5cLYBKTu7kvupAfMhGSNrkIVjfoYCCOkQNnAzic0WND-UqgGhWhl-pnp73nnr8pAtJPtZoPeStHF6Kx0jxc7T3fwa90RzgnAZ53j_53R1j38V-5kLVqnr6BexH6O3cWj4j-DI1gDWDj_ruqCA3m07BYNWQvxRbK1Jl80k01qn7oUSEw",
      isActive: true
    }
  ],
  // Dynamic Homepage Editorial Category Cards
  homepageCategoryTiles: [
    {
      id: 'tile-1',
      titleEn: "Royal Sidr Honey",
      titleAr: "عسل السدر الملكي",
      subtitleEn: "Wadi Do'an & Hajar Mountains",
      subtitleAr: "وادي دوعن وجبال الحجر",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg",
      link: "/collections?category=Honey",
      badgeEn: "100% Raw Reserve",
      badgeAr: "محصول خام 100%",
      isActive: true
    },
    {
      id: 'tile-2',
      titleEn: "Gourmet Dates & Baklava",
      titleAr: "تمور محشوة وبقلاوة",
      subtitleEn: "Stuffed Medjool & Turkish Pistachio",
      subtitleAr: "مجدول فاخر وفستق حلبي",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDBOIypwyyq-CAJ339_MyE9NL1bEw8NFJEXmAdZiLOyiCmLTQg5hbhEw6opf7vrO54wbqoew2FFfjW-hXGyOSQGHZAJbf6gNx0kSyjbhmMiu1T1DTDqlYd0UqyhqOk9yBin6faN6Y3J3MoTUtBo3re198nyMS414FdYiZhbdjBdC-JvinIcjN6KHQKbpy5vW6pRj3Gm9Yo3W8enY0RIXlzKTB-fvp5QvoaqWn3ltWbT0c1FHeH36SbSQg",
      link: "/collections?category=Dates%20%26%20Sweets",
      badgeEn: "Fresh Baked Daily",
      badgeAr: "طازج يومياً",
      isActive: true
    },
    {
      id: 'tile-3',
      titleEn: "Bespoke Gift Coffrets",
      titleAr: "صناديق هدايا ملكية",
      subtitleEn: "Velvet Interiors & Gold Monograms",
      subtitleAr: "مخمل فاخر وحروف ذهبية",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCIJ-xkHU13iTXAL7EmS_a58SsLjws2xFav1QXQaS2YWu_STlAzuGmytrKOTuTZPXMLwdIGC-RyGgoOo_y8QM5Ge00owAF_JRCU89fXwem0ROyIg7pBXvATvWBogj8syPYY9x1JOW0f41kNB1fiiIHu2vgqVbpu9crhvDtNun4StFpZFaN_cmXzS_4CkSV-A7tu72GPJrYO0uNjTc21qZ4bc-fyIhCyF9f72EeJ93SDqNb1sTYe3573Ug",
      link: "/gift-box",
      badgeEn: "Custom Calligraphy",
      badgeAr: "خط عربي مذهب",
      isActive: true
    },
    {
      id: 'tile-4',
      titleEn: "Grand Cru Chocolates",
      titleAr: "شوكولاتة جراند كرو",
      subtitleEn: "Artisan Dubai Pralines & Truffles",
      subtitleAr: "برالين وترافل يدوي في دبي",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCi1uqtzLkhzEXLTYTaBNJFTazDqmSy9gO7K4ahIAHd1bgqqJeMLoLsvoGUJUhhgQkqQKOkFw8GUM98kS9SZ4h20lF2Xg3eTy3TJymrj8aGTp9yCQZO7eQzl5_tqPvkO6auIFwcje7gF86j8P29p0d3RnyQwRRSNwCFOxwPXjgrtZT1fTqzM_eWmx_B9ZNUF8lsM0sqqh6UR0Jftg0BPzKLpSECZYpNVSZyRdRshcgmfVmtfP1QSvOmfw",
      link: "/collections?category=Dates%20%26%20Sweets&search=Chocolate",
      badgeEn: "Pure Cacao",
      badgeAr: "كاكاو نقي",
      isActive: true
    }
  ],
  // Visual Top Navigation Bar Items (Square Icon + Serif Typography)
  navigationBarItems: [
    {
      id: 'nav-1',
      titleEn: 'Royal Sidr',
      titleAr: 'عسل سدر دوعني',
      subtitleEn: "Do'ani",
      subtitleAr: 'دوعني ملكي',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg',
      link: '/collections?category=Honey',
      badge: '',
      isActive: true
    },
    {
      id: 'nav-2',
      titleEn: 'Stuffed Dates',
      titleAr: 'تمور محشوة فاخرة',
      subtitleEn: 'Medjool Reserve',
      subtitleAr: 'مجدول ملكي',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAREnQImJsNdn-dkjD4m22pYjPo7axdIEcK3mwCFD1leXrqZCMdxgC11CEZpa2GjNfEsG3JgxfM8k_CPZJBkx8mhRFUQu0D7iDB59qfCGBdJI_aH8WQc813J8dEEOI7tAtek8wy7H2iSZKfRnF6OmqDwFRnoA8aPvw8I0fFJdoxegIP87TQmjrAzN3uN68IL5CwfTJ_h52a8Z7YQVLVjs8BcEKryXEglKSmelwsCoMi6A59iA-_1Dq5yw',
      link: '/collections?category=Dates%20%26%20Sweets',
      badge: '',
      isActive: true
    },
    {
      id: 'nav-3',
      titleEn: 'Baklava',
      titleAr: 'بقلاوة تركية',
      subtitleEn: 'Hand-Rolled',
      subtitleAr: 'صناعة يدوية',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAvj-01afO3kMEBeghwc2tmn8iKS7VCc3RTTZ54i0BkGb5Y0niN3S4sR4tPXF7ZRLC09HfjXVbOBba4VKsgr6uZStwHxxAeVyDk0TNhzlZuKefPcyiZ42mj80aqXP6PfnkMkz4FeAzasf3OBMQ3d9eJfIkWTHMF406otNP7vsbPTpEjk_y9fHG9u5g8b8dxQ6H91mad6GcuGPz5dLgvkisKJw13SLso-xGuNO0bUE0kHl42QVSEW1d5MQ',
      link: '/collections?category=Dates%20%26%20Sweets',
      badge: '',
      isActive: true
    },
    {
      id: 'nav-4',
      titleEn: 'Prestige Box',
      titleAr: 'صندوق الهدايا الملكي',
      subtitleEn: 'Atelier Gifting',
      subtitleAr: 'أتيليه الإهداء',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCIJ-xkHU13iTXAL7EmS_a58SsLjws2xFav1QXQaS2YWu_STlAzuGmytrKOTuTZPXMLwdIGC-RyGgoOo_y8QM5Ge00owAF_JRCU89fXwem0ROyIg7pBXvATvWBogj8syPYY9x1JOW0f41kNB1fiiIHu2vgqVbpu9crhvDtNun4StFpZFaN_cmXzS_4CkSV-A7tu72GPJrYO0uNjTc21qZ4bc-fyIhCyF9f72EeJ93SDqNb1sTYe3573Ug',
      link: '/gift-box',
      badge: 'HOT',
      isActive: true
    },
    {
      id: 'nav-5',
      titleEn: 'VIP Concierge',
      titleAr: 'الكونسيرج الخاص',
      subtitleEn: 'Royal Protocol',
      subtitleAr: 'بروتوكول دبلوماسي',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB3KBRbT2oUkXELwSwY9YjJZ-fIUizNBnTSIRaK3k6DB7K-BXZwwSKdyTkfrsfQ52g4NsAUun33HP9bEwRV21LdL1zwPbk69NoftCiPRyehhH4I-5aZQLFOI3DO2wQzLbBysK581ZDcWDbQMu5FVLp3l_SDsBsgotKQkXGUxROL0GIMUagCvfnWTl1qsP2nKdv4uMkVNrl0yd3eehEux9H-OvWNMWvTXzJ9OTnC1RQ6FOslS_0UHsP1Ww',
      link: '/concierge',
      badge: '',
      isActive: true
    },
    {
      id: 'nav-6',
      titleEn: 'Limited Reserve',
      titleAr: 'المحاصيل النادرة',
      subtitleEn: 'Imperial Cellar',
      subtitleAr: 'مختارات ملكية',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBUGDCsX0WM60YwOXZ0uNQJhOBHGJrngpYoT_3s-o1wzIQ884YWXuxUzRauOvZu3-CX49Au7-a5yVTGtygwBGSf7gjQxiQlUJW525jzmEYSLK09ZDVx3AXBjPuBvGLhtcvLeDrlPjLlzLBvW8NJAA8-RhfQRTxtbMGBnt9R5LX-8mZSlfSYjmlBtc0S7HnKbo5Sygh0GJ24V14TsS4wbukzaHRZc6Clqga-OvprzFv_z2VppJK9UuLxMA',
      link: '/collections',
      badge: 'SALE',
      isActive: true
    }
  ]
};

export const useStorefrontSettings = () => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const docRef = doc(db, 'settings', 'storefront');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setSettings({
          ...DEFAULT_SETTINGS,
          ...data,
          boutiqueSalons: Array.isArray(data.boutiqueSalons) && data.boutiqueSalons.length > 0
            ? data.boutiqueSalons
            : DEFAULT_SETTINGS.boutiqueSalons,
          conciergePackages: Array.isArray(data.conciergePackages) && data.conciergePackages.length > 0
            ? data.conciergePackages
            : DEFAULT_SETTINGS.conciergePackages,
          giftBoxCoffrets: Array.isArray(data.giftBoxCoffrets) && data.giftBoxCoffrets.length > 0
            ? data.giftBoxCoffrets
            : DEFAULT_SETTINGS.giftBoxCoffrets,
          giftBoxConfections: Array.isArray(data.giftBoxConfections) && data.giftBoxConfections.length > 0
            ? data.giftBoxConfections
            : DEFAULT_SETTINGS.giftBoxConfections,
          homepageCategoryTiles: Array.isArray(data.homepageCategoryTiles) && data.homepageCategoryTiles.length > 0
            ? data.homepageCategoryTiles
            : DEFAULT_SETTINGS.homepageCategoryTiles,
          navigationBarItems: Array.isArray(data.navigationBarItems) && data.navigationBarItems.length > 0
            ? data.navigationBarItems
            : DEFAULT_SETTINGS.navigationBarItems
        });
      } else {
        setSettings(DEFAULT_SETTINGS);
      }
    } catch (err) {
      console.warn('Using default storefront settings:', err.message);
      setSettings(DEFAULT_SETTINGS);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings) => {
    try {
      setSaving(true);
      const docRef = doc(db, 'settings', 'storefront');
      const merged = { ...settings, ...newSettings, updatedAt: new Date().toISOString() };
      await setDoc(docRef, merged, { merge: true });
      setSettings(merged);
      toast.success('Storefront settings updated successfully');
      return true;
    } catch (err) {
      console.error('Error updating storefront settings:', err);
      toast.error('Failed to update storefront settings: ' + err.message);
      throw err;
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return {
    settings,
    loading,
    saving,
    fetchSettings,
    updateSettings
  };
};
