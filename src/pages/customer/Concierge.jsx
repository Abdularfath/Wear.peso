import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useStorefrontSettings } from '../../hooks/useStorefrontSettings';
import { useConciergeInquiries } from '../../hooks/useConciergeInquiries';
import { useLocalization } from '../../context/LocalizationContext';
import { useStoreConfig } from '../../context/StoreConfigContext';
import toast from 'react-hot-toast';

const Concierge = () => {
  const { formatPrice, language, isRTL } = useLocalization();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { settings } = useStorefrontSettings();
  const { storeConfig } = useStoreConfig();
  const storeName = storeConfig?.identity?.name || 'ZSW_Watches';
  const storeCity = storeConfig?.identity?.originCity || 'Dubai';
  const { submitInquiry } = useConciergeInquiries();
  const navigate = useNavigate();

  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  // VIP Tasting Inquiry Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    serviceType: 'Private Villa Tasting Flight',
    guestCount: 2,
    preferredDate: '',
    locationType: 'villa',
    addressDetails: '',
    specialRequests: ''
  });

  const rawWa = settings?.whatsappNumber || '971500000000';
  const cleanWaNumber = rawWa.replace(/[^0-9]/g, '') || '971500000000';
  const sommelierName = settings?.sommelierName || 'H.E. Tareq Al-Husseini';
  const sommelierTitle = settings?.sommelierTitle || 'Grand Master Sommelier • Dubai Flagship';
  const sommelierAvatar = settings?.sommelierAvatarUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAfaHQI-1Yz5VYL6KvdHASYYnprHQJwiStZ_u1dLQehV_UqJAGIhw9NZr-h5CA3s5Y7zMpL0Zo_jxPJ7tUWDHi4C2sifNDPJyOx-z279lUT60LJZOATC10yEjULmNR_4RmsiBj3V-MXVrtiR6tGfi7tSEj4ETtboeWn5ezAKJNZrZiSpebyZwsxXmkNIFl_CqqU9eb9WsRnCEKHduz7JHutpaGbAhCmhQ6wDhg4VZqT1aYiFuJ7oI3z2A';

  // Dynamic Concierge Packages from Admin Storefront Settings
  const dynamicPackages = settings?.conciergePackages || [];
  const getPkg = (id, fallback) => {
    const found = dynamicPackages.find(p => p.id === id);
    if (!found) return { shippingCharge: 0, ...fallback };
    return {
      ...fallback,
      ...found,
      price: Number(found.price) >= 0 ? Number(found.price) : fallback.price,
      shippingCharge: found.shippingCharge !== undefined ? Number(found.shippingCharge) : (Number(fallback.shippingCharge) || 0)
    };
  };

  const tastingPkg = getPkg('concierge_tasting', {
    id: 'concierge_tasting',
    name: 'Private Honey Tasting Flight',
    nameAr: 'جلسة تذوق العسل الملكي الخاصة',
    price: 250,
    shippingCharge: 0,
    category: 'Concierge',
    badge: 'FLAGSHIP EXPERIENCE',
    locationEn: 'Dubai Mall Honeycomb Vitrine / VIP Villa',
    descriptionEn: "A multi-sensory guided flight of 5 rare, unpasteurized harvests led by Senior Sommelier. Includes Do'ani Reserve & Wild Mountain Samar. Booking fee is fully credited toward cellar purchases.",
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB3KBRbT2oUkXELwSwY9YjJZ-fIUizNBnTSIRaK3k6DB7K-BXZwwSKdyTkfrsfQ52g4NsAUun33HP9bEwRV21LdL1zwPbk69NoftCiPRyehhH4I-5aZQLFOI3DO2wQzLbBysK581ZDcWDbQMu5FVLp3l_SDsBsgotKQkXGUxROL0GIMUagCvfnWTl1qsP2nKdv4uMkVNrl0yd3eehEux9H-OvWNMWvTXzJ9OTnC1RQ6FOslS_0UHsP1Ww'
  });

  const calligraphyPkg = getPkg('concierge_calligraphy', {
    id: 'concierge_calligraphy',
    name: 'Bespoke Diwani Calligraphy & Wax Seal',
    nameAr: 'بطاقات الإهداء بالخط الديواني المذهب والختم الشمعي',
    price: 75,
    shippingCharge: 0,
    category: 'Concierge',
    badge: 'Complimentary with Trunks',
    subtitleEn: 'Imperial Stationery',
    descriptionEn: 'Inscribed by our Dubai resident Master of Arabic Calligraphy in 24-karat gold dust ink. Each missive is sealed with hot burgundy sealing wax stamped with the Sultanic emblem.',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCHJb4xfzPqtEVs6RQt4JkMF9-4PcEwqMuMJTQWeHJtPxfAa1LNriXY79upnEiViaWtBV9ZMlLC1JJzaukjo2Y8GLxePtoywt_ll2DrZbABHori_3zrUnDWDBA696EiUSSrFHYanhkycLUQzu0Qm8XKJgcQlj2vYrGeZakwGyC24K06SQTnlpNwn3ZNDERomwuOdHtNjFlHObnMyDlgVuVUHjCxxQegqBmcuFVj5iFpUO4qPNSJ0-RWow'
  });

  const diplomaticPkg = getPkg('concierge_diplomatic', {
    id: 'concierge_diplomatic',
    name: 'The Diplomatic Coffret',
    nameAr: 'صندوق المراسم الدبلوماسية',
    price: 1250,
    shippingCharge: 0,
    category: 'Concierge',
    badge: 'BESTSELLER PROTOCOL',
    descriptionEn: "Includes 500g Crystal Decanter Wadi Do'an Sidr, 24k Gold Honey Wand, Premier Stuffed Medjool Box (16pcs), Damascus Pistachio Baklava & Personalized Gold Diwani Card.",
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAREnQImJsNdn-dkjD4m22pYjPo7axdIEcK3mwCFD1leXrqZCMdxgC11CEZpa2GjNfEsG3JgxfM8k_CPZJBkx8mhRFUQu0D7iDB59qfCGBdJI_aH8WQc813J8dEEOI7tAtek8wy7H2iSZKfRnF6OmqDwFRnoA8aPvw8I0fFJdoxegIP87TQmjrAzN3uN68IL5CwfTJ_h52a8Z7YQVLVjs8BcEKryXEglKSmelwsCoMi6A59iA-_1Dq5yw'
  });

  const ramadanPkg = getPkg('concierge_ramadan', {
    id: 'concierge_ramadan',
    name: 'Royal Ramadan & Eid Majlis Hamper',
    nameAr: 'سلة المجلس الإمبراطوري لرمضان والعيد',
    price: 2100,
    shippingCharge: 50,
    category: 'Concierge',
    badge: 'IMPERIAL HAMPER',
    descriptionEn: '3 Royal Honeys (Sidr, Samar, White Acacia), Grand Cru Date Pralines, Silver-embossed serving tray.',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAvj-01afO3kMEBeghwc2tmn8iKS7VCc3RTTZ54i0BkGb5Y0niN3S4sR4tPXF7ZRLC09HfjXVbOBba4VKsgr6uZStwHxxAeVyDk0TNhzlZuKefPcyiZ42mj80aqXP6PfnkMkz4FeAzasf3OBMQ3d9eJfIkWTHMF406otNP7vsbPTpEjk_y9fHG9u5g8b8dxQ6H91mad6GcuGPz5dLgvkisKJw13SLso-xGuNO0bUE0kHl42QVSEW1d5MQ'
  });

  const sovereignPkg = getPkg('concierge_sovereign', {
    id: 'concierge_sovereign',
    name: 'The Sovereign Flight Trio',
    nameAr: 'ثلاثية العسل النادرة',
    price: 450,
    shippingCharge: 0,
    category: 'Concierge',
    badge: 'CELLAR VINTAGE',
    descriptionEn: "3 x 150g cellar vintages: Yemeni Sidr 2024, Hadhramaut Samar, and Kirghiz Alpine White Crest.",
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBUGDCsX0WM60YwOXZ0uNQJhOBHGJrngpYoT_3s-o1wzIQ884YWXuxUzRauOvZu3-CX49Au7-a5yVTGtygwBGSf7gjQxiQlUJW525jzmEYSLK09ZDVx3AXBjPuBvGLhtcvLeDrlPjLlzLBvW8NJAA8-RhfQRTxtbMGBnt9R5LX-8mZSlfSYjmlBtc0S7HnKbo5Sygh0GJ24V14TsS4wbukzaHRZc6Clqga-OvprzFv_z2VppJK9UuLxMA'
  });

  const knownPackageIds = ['concierge_tasting', 'concierge_calligraphy', 'concierge_diplomatic', 'concierge_ramadan', 'concierge_sovereign'];
  const additionalPackages = dynamicPackages.filter(p => !knownPackageIds.includes(p.id) && p.isActive !== false);

  const handleAddToCart = (product) => {
    addToCart({
      ...product,
      shippingCharge: Number(product.shippingCharge) || 0
    }, 1);
    setToastMessage(`Added ${product.name} to Bag`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleBuyNow = (product) => {
    addToCart({
      ...product,
      shippingCharge: Number(product.shippingCharge) || 0
    }, 1);
    navigate('/checkout');
  };

  const handleOpenBookingModal = (initialService = 'Private Villa Tasting Flight') => {
    setBookingForm(prev => ({
      ...prev,
      serviceType: initialService
    }));
    setSubmittedBooking(null);
    setIsModalOpen(true);
  };

  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    if (!bookingForm.fullName.trim() || !bookingForm.phone.trim()) {
      toast.error('Please provide your name and phone number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitInquiry(bookingForm);
      setSubmittedBooking(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div dir={isRTL ? 'rtl' : 'ltr'} className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-28 flex flex-col space-y-space-md">
        {/* Interactive Toast Notification Element */}
        <div className={`fixed top-24 left-1/2 -translate-x-1/2 z-50 pointer-events-none transition-all duration-300 transform bg-charcoal-noir text-cream-alabaster px-space-md py-space-xs rounded-[14px] shadow-2xl flex items-center gap-space-xs ${showToast ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`} id="concierge-toast">
          <span className="material-symbols-outlined text-gold-radiant text-[20px]">verified</span>
          <span className="font-body-sm text-body-sm tracking-wide" id="toast-message">{toastMessage}</span>
        </div>

        {/* Hero & Imperial Protocol Status Banner */}
        <section className="relative p-space-md md:p-space-lg rounded-[14px] bg-gradient-to-b from-cream-parchment to-surface shadow-xs">
          <div className="flex flex-col gap-space-xs">
            {/* Status Chip & Regency Monogram Line */}
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-space-2xs px-space-xs py-[2px] rounded-[10px] bg-burgundy-royal text-gold-antique">
                <span className="w-2 h-2 rounded-full bg-gold-radiant animate-pulse"></span>
                <span className="font-label-caps text-label-caps tracking-widest uppercase text-[10px]">Royal Protocol Active</span>
              </div>
              <span className="font-label-caps text-label-caps text-gold-burnished tracking-widest text-right">المكتب الملكي للإهداء</span>
            </div>

            {/* Editorial Title Block */}
            <div className="mt-space-2xs">
              <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-burgundy-royal tracking-tight uppercase">{storeName} Concierge</h1>
              <p className="font-title-editorial text-title-editorial text-charcoal-muted italic mt-0.5">VIP Horology &amp; Bespoke Consultation</p>
            </div>

            {/* Sommelier Availability Card with Honeycomb Warmth */}
            <div className="mt-space-xs p-space-sm rounded-[14px] bg-surface-container-lowest shadow-md flex items-center gap-space-sm">
              <div className="relative w-14 h-14 rounded-full overflow-hidden shrink-0 bg-cream-parchment flex items-center justify-center border border-gold-border/30">
                <img className="w-full h-full object-cover" src={sommelierAvatar} alt={sommelierName} />
                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-primary-container flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-pure-white"></span>
                </div>
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <div className="flex items-center gap-space-2xs">
                  <span className="font-body-sm text-body-sm font-semibold text-charcoal-noir truncate">{sommelierName}</span>
                  <span className="material-symbols-outlined text-gold-antique text-[16px]">stars</span>
                </div>
                <span className="font-label-caps text-label-caps text-charcoal-muted uppercase text-[9px] tracking-wider truncate">{sommelierTitle}</span>
                <span className="font-body-sm text-body-sm text-primary text-[11px] font-medium mt-0.5">Available for Private Consultation &amp; WhatsApp Line</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenBookingModal('Private Villa Tasting Consultation')}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[14px] bg-cream-parchment hover:bg-gold-antique/20 text-burgundy-royal border border-gold-border/30 font-label-caps text-[10px] font-bold tracking-wider uppercase transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">calendar_month</span>
                  <span>Reserve Session</span>
                </button>
                <a href={`https://wa.me/${cleanWaNumber}`} target="_blank" rel="noopener noreferrer" className="shrink-0 w-9 h-9 rounded-[14px] bg-burgundy-royal text-gold-radiant flex items-center justify-center hover:bg-burgundy-deep transition-colors" title="Private WhatsApp Line">
                  <span className="material-symbols-outlined text-[20px]">chat</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Section 1: Direct Sommelier & Protocol Services */}
        <section className="py-space-md flex flex-col gap-space-md">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="font-label-caps text-label-caps text-gold-burnished uppercase tracking-widest block">Signature Experiences</span>
              <h2 className="font-headline-sm text-headline-sm text-burgundy-royal">Sommelier &amp; Bespoke Services</h2>
            </div>
            <span className="font-label-caps text-label-caps text-charcoal-muted uppercase text-[10px]">خدمات خاصة</span>
          </div>

          {/* Service Card 1: Honey Tasting Flight Reservation */}
          {tastingPkg.isActive !== false && (
            <div className="bg-surface-container-lowest rounded-[14px] overflow-hidden shadow-sm flex flex-col border border-gold-border/25">
              <div className="relative aspect-[16/9] md:aspect-[21/9] lg:aspect-[2.4/1] max-h-[480px] w-full bg-charcoal-espresso overflow-hidden">
                <img className="w-full h-full object-cover object-center transform-gpu hover:scale-102 transition-transform duration-700" src={tastingPkg.imageUrl} alt={tastingPkg.name} />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-noir/80 via-transparent to-transparent"></div>
                <div className="absolute top-3 left-3 px-space-xs py-1 rounded-[10px] bg-burgundy-royal/90 text-gold-antique font-label-caps text-label-caps tracking-widest text-[10px]">
                  {tastingPkg.badge || 'FLAGSHIP EXPERIENCE'}
                </div>
                <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(tastingPkg); }} className={`absolute top-3 right-3 w-8 h-8 rounded-full bg-cream-alabaster/90 backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer ${isInWishlist(tastingPkg.id) ? 'text-burgundy-royal' : 'text-charcoal-noir hover:text-burgundy-royal'}`} type="button">
                  <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: isInWishlist(tastingPkg.id) ? "'FILL' 1" : "'FILL' 0" }}>
                    {isInWishlist(tastingPkg.id) ? 'favorite' : 'favorite_border'}
                  </span>
                </button>
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                  <span className="font-body-sm text-body-sm text-cream-alabaster font-semibold tracking-wide">{tastingPkg.locationEn || 'Dubai Mall Honeycomb Vitrine / VIP Villa'}</span>
                  <span className="px-space-xs py-0.5 rounded-[10px] bg-gold-burnished text-charcoal-noir font-label-caps text-label-caps tracking-wider text-[11px] font-bold">{formatPrice(tastingPkg.price)}</span>
                </div>
              </div>
              <div className="p-space-md flex flex-col gap-space-xs">
                <div className="flex items-start justify-between">
                  <h3 className="font-title-editorial text-title-editorial text-charcoal-noir">{tastingPkg.name}</h3>
                  {tastingPkg.nameAr && <span className="font-label-caps text-label-caps text-burgundy-royal font-semibold text-[11px]">{tastingPkg.nameAr}</span>}
                </div>
                <p className="font-body-sm text-body-sm text-charcoal-muted">
                  {tastingPkg.descriptionEn}
                </p>
                <div className="mt-space-2xs flex flex-wrap items-center gap-space-xs">
                  <button onClick={() => handleBuyNow(tastingPkg)} className="flex-1 py-space-xs px-space-sm bg-burgundy-royal text-cream-alabaster rounded-[14px] font-label-button text-label-button tracking-wider uppercase text-center hover:bg-burgundy-deep transition-colors shadow-sm" type="button">
                    Book &amp; Buy Now • {formatPrice(tastingPkg.price)}
                  </button>
                  <button onClick={() => handleOpenBookingModal(tastingPkg.name)} className="px-space-sm py-space-xs bg-gold-burnished text-charcoal-noir rounded-[14px] font-label-button text-label-button tracking-wider uppercase flex items-center justify-center gap-1 hover:bg-[#c5a059] transition-colors" type="button">
                    <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                    <span>Book Private Tasting</span>
                  </button>
                  <button onClick={() => handleAddToCart(tastingPkg)} className="px-space-sm py-space-xs bg-cream-parchment text-charcoal-noir rounded-[14px] font-label-button text-label-button tracking-wider uppercase flex items-center justify-center gap-1 hover:bg-surface-container transition-colors" type="button">
                    <span className="material-symbols-outlined text-[18px] text-burgundy-royal">add_shopping_cart</span>
                    <span>Add To Bag</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Service Card 2: Royal Diwani Calligraphy Gifting */}
          {calligraphyPkg.isActive !== false && (
            <div className="bg-surface-container-lowest rounded-[14px] p-space-md shadow-sm flex flex-col gap-space-xs border border-gold-border/20">
              <div className="flex items-center gap-space-sm">
                <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-[10px] overflow-hidden shrink-0 bg-cream-parchment border border-gold-border/30 shadow-xs">
                  <img className="w-full h-full object-cover object-center" src={calligraphyPkg.imageUrl} alt={calligraphyPkg.name} />
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-label-caps text-label-caps text-gold-burnished uppercase text-[10px]">{calligraphyPkg.subtitleEn || 'Imperial Stationery'}</span>
                    <span className="font-label-caps text-label-caps text-burgundy-royal text-[10px] font-bold">{calligraphyPkg.badge || 'Complimentary with Trunks'}</span>
                  </div>
                  <h3 className="font-title-editorial text-title-editorial text-charcoal-noir truncate">{calligraphyPkg.name}</h3>
                  {calligraphyPkg.nameAr && <span className="font-body-sm text-body-sm text-charcoal-muted text-[12px] truncate">{calligraphyPkg.nameAr}</span>}
                </div>
              </div>
              <p className="font-body-sm text-body-sm text-charcoal-muted">
                {calligraphyPkg.descriptionEn}
              </p>
              <div className="flex items-center justify-between pt-space-2xs">
                <span className="font-body-sm text-body-sm text-charcoal-noir font-semibold">Standalone Dedication: <span className="text-burgundy-royal font-bold">{formatPrice(calligraphyPkg.price)}</span></span>
                <button onClick={() => handleAddToCart(calligraphyPkg)} className="px-space-sm py-1.5 bg-burgundy-royal text-cream-alabaster rounded-[14px] font-label-button text-label-button tracking-wider uppercase hover:bg-burgundy-deep transition-colors" type="button">
                  Add To Order
                </button>
              </div>
            </div>
          )}

          {/* Service Card 3: Corporate & State Protocol Hampers */}
          <div className="bg-surface-container-lowest rounded-[14px] p-space-md shadow-sm flex flex-col gap-space-xs border border-gold-border/20">
            <div className="flex items-center gap-space-sm">
              <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-[10px] overflow-hidden shrink-0 bg-charcoal-espresso border border-gold-border/30 shadow-xs">
                <img className="w-full h-full object-cover object-center" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCZ8dw4n_vfSmrJSkUU0tEbV3FuqGKGQbeZyO1VPY3Zt4C0xLtb2mGDzxfgC_vQpF_byNec6BdnLykAX62YpM3D5Oow4yQeGIO50z2qMJb4TRbEXQLQ_wXfqzsIuqMt2AUvmaXQJ4P-F_FdxYF2UqXS1RZh6AwDfyl3tz3StHJj8mnHbp8FApGxwyebyqnz0UmzI56deUi7AM0K96qa6cZXYoGZdRwtLQf1YojmMP8qgZA3Q03CkRbtKw" alt="Corporate & State Protocol Hampers" />
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-label-caps text-label-caps text-gold-burnished uppercase text-[10px]">Diplomatic Fleet</span>
                  <span className="font-label-caps text-label-caps text-burgundy-royal text-[10px] font-bold">Tiered GCC Delivery</span>
                </div>
                <h3 className="font-title-editorial text-title-editorial text-charcoal-noir truncate">Corporate &amp; State Protocol Hampers</h3>
                <span className="font-body-sm text-body-sm text-charcoal-muted text-[12px] truncate">إهداء البروتوكول والشركات الكبرى</span>
              </div>
            </div>
            <p className="font-body-sm text-body-sm text-charcoal-muted">
              Tailored for royal ministries, diplomatic missions, and executive offices. Bespoke velvet trunks, personalized metallic plaques, and climate-controlled convoy delivery across UAE &amp; GCC.
            </p>
            <div className="flex items-center justify-between pt-space-2xs">
              <span className="font-body-sm text-body-sm text-charcoal-muted">Custom bulk quantities from 10+</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenBookingModal('Corporate & State Protocol Hampers (Bulk 10+)')}
                  className="px-space-sm py-1.5 bg-burgundy-royal text-white rounded-[14px] font-label-button text-label-button tracking-wider uppercase hover:bg-burgundy-deep transition-colors"
                >
                  Request Proposal
                </button>
                <a href={`https://wa.me/${cleanWaNumber}?text=I%20would%20like%20to%20inquire%20about%20Corporate%20Hampers`} target="_blank" rel="noopener noreferrer" className="px-space-sm py-1.5 bg-cream-parchment text-burgundy-royal rounded-[14px] font-label-button text-label-button tracking-wider uppercase hover:bg-surface-container transition-colors block text-center">
                  Consult Desk
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Preset Sommelier Curations with 1-Tap Purchase */}
        <section className="p-space-md md:p-space-lg rounded-[14px] bg-cream-parchment shadow-xs">
          <div className="flex flex-col gap-space-xs mb-space-md">
            <div className="flex items-center justify-between">
              <span className="font-label-caps text-label-caps text-gold-burnished uppercase tracking-widest">Atelier Curations</span>
              <span className="font-label-caps text-label-caps text-burgundy-royal font-bold">صناديق البروتوكول الفورية</span>
            </div>
            <h2 className="font-headline-sm text-headline-sm text-burgundy-royal">Sommelier Curated Protocol Hampers</h2>
            <p className="font-body-sm text-body-sm text-charcoal-muted">Masterfully assembled with authentic provenance seals, hand-selected seasonal harvests, and regal presentation coffrets.</p>
          </div>

          {/* Product 1: The Diplomatic Coffret */}
          {diplomaticPkg.isActive !== false && (
            <div className="bg-surface-container-lowest rounded-[14px] p-space-md shadow-sm mb-space-md flex flex-col gap-space-sm border border-gold-border/25">
              <div className="relative w-full aspect-[16/9] md:aspect-[21/9] lg:aspect-[2.4/1] max-h-[480px] rounded-[14px] overflow-hidden bg-charcoal-noir">
                <img className="w-full h-full object-cover object-center transform-gpu hover:scale-102 transition-transform duration-700" src={diplomaticPkg.imageUrl} alt={diplomaticPkg.name} />
                <div className="absolute top-2.5 left-2.5 px-space-xs py-0.5 rounded-[10px] bg-gold-burnished text-charcoal-noir font-label-caps text-label-caps tracking-widest text-[9px] font-bold">
                  {diplomaticPkg.badge || 'BESTSELLER PROTOCOL'}
                </div>
                <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(diplomaticPkg); }} className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-cream-alabaster/90 flex items-center justify-center transition-colors cursor-pointer ${isInWishlist(diplomaticPkg.id) ? 'text-burgundy-royal' : 'text-charcoal-noir hover:text-burgundy-royal'}`} type="button">
                  <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: isInWishlist(diplomaticPkg.id) ? "'FILL' 1" : "'FILL' 0" }}>
                    {isInWishlist(diplomaticPkg.id) ? 'favorite' : 'favorite_border'}
                  </span>
                </button>
                <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-[10px] bg-charcoal-noir/80 text-gold-radiant font-headline-sm text-headline-sm leading-none">
                  {formatPrice(diplomaticPkg.price)}
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-title-editorial text-title-editorial text-charcoal-noir">{diplomaticPkg.name}</h3>
                  {diplomaticPkg.nameAr && <span className="font-body-sm text-body-sm text-gold-burnished font-medium">{diplomaticPkg.nameAr}</span>}
                </div>
                <p className="font-body-sm text-body-sm text-charcoal-muted">
                  {diplomaticPkg.descriptionEn}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  {Number(diplomaticPkg.shippingCharge) > 0 ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-900 bg-amber-50 border border-amber-200/60 px-2 py-0.5 rounded-[10px]">
                      <span className="material-symbols-outlined text-[13px] text-amber-700">local_shipping</span>
                      + {formatPrice(diplomaticPkg.shippingCharge)} Climate-Controlled Dispatch
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-[10px]">
                      <span className="material-symbols-outlined text-[13px] text-emerald-700">verified</span>
                      Complimentary White-Glove Dispatch
                    </span>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-space-xs pt-1">
                <button onClick={() => handleAddToCart(diplomaticPkg)} className="py-space-xs px-space-xs bg-cream-parchment text-burgundy-royal rounded-[14px] font-label-button text-label-button tracking-wider uppercase text-center hover:bg-surface-container transition-colors flex items-center justify-center gap-1" type="button">
                  <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                  <span>Add To Bag</span>
                </button>
                <button onClick={() => handleBuyNow(diplomaticPkg)} className="py-space-xs px-space-xs bg-burgundy-royal text-cream-alabaster rounded-[14px] font-label-button text-label-button tracking-wider uppercase text-center hover:bg-burgundy-deep transition-colors shadow-sm" type="button">
                  Buy Now
                </button>
              </div>
            </div>
          )}

          {/* Product 2 & 3 in a 2-Column Responsive Layout */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
            {/* Product 2: Royal Ramadan & Eid Majlis Hamper */}
            {ramadanPkg.isActive !== false && (
              <div className="bg-surface-container-lowest rounded-[14px] p-space-sm shadow-sm flex flex-col justify-between">
                <div>
                  <div className="relative w-full aspect-[4/3] rounded-[10px] overflow-hidden bg-charcoal-espresso mb-space-xs flex items-center justify-center">
                    <img className="w-full h-full object-cover object-center" src={ramadanPkg.imageUrl} alt={ramadanPkg.name} />
                    <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(ramadanPkg); }} className={`absolute top-2 right-2 w-7 h-7 rounded-full bg-cream-alabaster/90 flex items-center justify-center cursor-pointer ${isInWishlist(ramadanPkg.id) ? 'text-burgundy-royal' : 'text-charcoal-noir hover:text-burgundy-royal'}`} type="button">
                      <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: isInWishlist(ramadanPkg.id) ? "'FILL' 1" : "'FILL' 0" }}>
                        {isInWishlist(ramadanPkg.id) ? 'favorite' : 'favorite_border'}
                      </span>
                    </button>
                    <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded-[10px] bg-burgundy-royal text-gold-radiant font-label-caps text-label-caps text-[10px] font-bold">
                      {formatPrice(ramadanPkg.price)}
                    </div>
                  </div>
                  <h4 className="font-title-editorial text-title-editorial text-charcoal-noir leading-snug">{ramadanPkg.name}</h4>
                  {ramadanPkg.nameAr && <span className="font-label-caps text-label-caps text-charcoal-muted uppercase text-[10px] block mt-0.5">{ramadanPkg.nameAr}</span>}
                  <p className="font-body-sm text-body-sm text-charcoal-muted mt-1 text-[12px] line-clamp-2">
                    {ramadanPkg.descriptionEn}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1 text-[11px]">
                    {Number(ramadanPkg.shippingCharge) > 0 ? (
                      <span className="inline-flex items-center gap-1 text-amber-900 bg-amber-50/80 border border-amber-200/50 px-1.5 py-0.5 rounded-[10px] font-mono">
                        <span className="material-symbols-outlined text-[12px] text-amber-700">local_shipping</span>
                        + {formatPrice(ramadanPkg.shippingCharge)} Dispatch
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-50/80 border border-emerald-200/50 px-1.5 py-0.5 rounded-[10px] font-mono">
                        <span className="material-symbols-outlined text-[12px] text-emerald-700">verified</span>
                        Free Dispatch
                      </span>
                    )}
                  </div>
                </div>
                <div className="pt-space-xs mt-space-2xs flex flex-col gap-1.5">
                  <button onClick={() => handleBuyNow(ramadanPkg)} className="w-full py-1.5 bg-burgundy-royal text-cream-alabaster rounded-[14px] font-label-button text-label-button text-[12px] tracking-wider uppercase text-center hover:bg-burgundy-deep transition-colors" type="button">
                    Buy Now • {formatPrice(ramadanPkg.price)}
                  </button>
                  <button onClick={() => handleAddToCart(ramadanPkg)} className="w-full py-1 bg-cream-parchment text-burgundy-royal rounded-[14px] font-label-caps text-label-caps text-[10px] tracking-wider uppercase text-center hover:bg-surface-container transition-colors" type="button">
                    + Add To Bag
                  </button>
                </div>
              </div>
            )}

            {/* Product 3: The Sovereign Honey Flight Trio */}
            {sovereignPkg.isActive !== false && (
              <div className="bg-surface-container-lowest rounded-[14px] p-space-sm shadow-sm flex flex-col justify-between">
                <div>
                  <div className="relative w-full aspect-[4/3] rounded-[10px] overflow-hidden bg-charcoal-noir mb-space-xs flex items-center justify-center">
                    <img className="w-full h-full object-cover object-center" src={sovereignPkg.imageUrl} alt={sovereignPkg.name} />
                    <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(sovereignPkg); }} className={`absolute top-2 right-2 w-7 h-7 rounded-full bg-cream-alabaster/90 flex items-center justify-center cursor-pointer ${isInWishlist(sovereignPkg.id) ? 'text-burgundy-royal' : 'text-charcoal-noir hover:text-burgundy-royal'}`} type="button">
                      <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: isInWishlist(sovereignPkg.id) ? "'FILL' 1" : "'FILL' 0" }}>
                        {isInWishlist(sovereignPkg.id) ? 'favorite' : 'favorite_border'}
                      </span>
                    </button>
                    <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded-[10px] bg-burgundy-royal text-gold-radiant font-label-caps text-label-caps text-[10px] font-bold">
                      {formatPrice(sovereignPkg.price)}
                    </div>
                  </div>
                  <h4 className="font-title-editorial text-title-editorial text-charcoal-noir leading-snug">{sovereignPkg.name}</h4>
                  {sovereignPkg.nameAr && <span className="font-label-caps text-label-caps text-charcoal-muted uppercase text-[10px] block mt-0.5">{sovereignPkg.nameAr}</span>}
                  <p className="font-body-sm text-body-sm text-charcoal-muted mt-1 text-[12px] line-clamp-2">
                    {sovereignPkg.descriptionEn}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1 text-[11px]">
                    {Number(sovereignPkg.shippingCharge) > 0 ? (
                      <span className="inline-flex items-center gap-1 text-amber-900 bg-amber-50/80 border border-amber-200/50 px-1.5 py-0.5 rounded-[10px] font-mono">
                        <span className="material-symbols-outlined text-[12px] text-amber-700">local_shipping</span>
                        + {formatPrice(sovereignPkg.shippingCharge)} Dispatch
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-50/80 border border-emerald-200/50 px-1.5 py-0.5 rounded-[10px] font-mono">
                        <span className="material-symbols-outlined text-[12px] text-emerald-700">verified</span>
                        Free Dispatch
                      </span>
                    )}
                  </div>
                </div>
                <div className="pt-space-xs mt-space-2xs flex flex-col gap-1.5">
                  <button onClick={() => handleBuyNow(sovereignPkg)} className="w-full py-1.5 bg-burgundy-royal text-cream-alabaster rounded-[14px] font-label-button text-label-button text-[12px] tracking-wider uppercase text-center hover:bg-burgundy-deep transition-colors" type="button">
                    Buy Now • {formatPrice(sovereignPkg.price)}
                  </button>
                  <button onClick={() => handleAddToCart(sovereignPkg)} className="w-full py-1 bg-cream-parchment text-burgundy-royal rounded-[14px] font-label-caps text-label-caps text-[10px] tracking-wider uppercase text-center hover:bg-surface-container transition-colors" type="button">
                    + Add To Bag
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Custom Dynamic Packages Configured from Admin */}
          {additionalPackages.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md mt-space-md">
              {additionalPackages.map((customPkg) => (
                <div key={customPkg.id} className="bg-surface-container-lowest rounded-[14px] p-space-sm shadow-sm flex flex-col justify-between border border-gold-border/20">
                  <div>
                    <div className="relative w-full aspect-[4/3] rounded-[10px] overflow-hidden bg-charcoal-noir mb-space-xs flex items-center justify-center">
                      <img className="w-full h-full object-cover object-center" src={customPkg.imageUrl} alt={customPkg.name} />
                      <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(customPkg); }} className={`absolute top-2 right-2 w-7 h-7 rounded-full bg-cream-alabaster/90 flex items-center justify-center cursor-pointer ${isInWishlist(customPkg.id) ? 'text-burgundy-royal' : 'text-charcoal-noir hover:text-burgundy-royal'}`} type="button">
                        <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: isInWishlist(customPkg.id) ? "'FILL' 1" : "'FILL' 0" }}>
                          {isInWishlist(customPkg.id) ? 'favorite' : 'favorite_border'}
                        </span>
                      </button>
                      <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded-[10px] bg-burgundy-royal text-gold-radiant font-label-caps text-label-caps text-[10px] font-bold">
                        {formatPrice(customPkg.price)}
                      </div>
                      {customPkg.badge && (
                        <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded-[10px] bg-gold-burnished text-charcoal-noir font-label-caps text-label-caps text-[9px] font-bold tracking-widest">
                          {customPkg.badge}
                        </div>
                      )}
                    </div>
                    <h4 className="font-title-editorial text-title-editorial text-charcoal-noir leading-snug">{customPkg.name}</h4>
                    {customPkg.nameAr && <span className="font-label-caps text-label-caps text-charcoal-muted uppercase text-[10px] block mt-0.5">{customPkg.nameAr}</span>}
                    <p className="font-body-sm text-body-sm text-charcoal-muted mt-1 text-[12px] line-clamp-2">
                      {customPkg.descriptionEn}
                    </p>
                    <div className="mt-1.5 flex items-center gap-1 text-[11px]">
                      {Number(customPkg.shippingCharge) > 0 ? (
                        <span className="inline-flex items-center gap-1 text-amber-900 bg-amber-50/80 border border-amber-200/50 px-1.5 py-0.5 rounded-[10px] font-mono">
                          <span className="material-symbols-outlined text-[12px] text-amber-700">local_shipping</span>
                          + {formatPrice(customPkg.shippingCharge)} Dispatch
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-50/80 border border-emerald-200/50 px-1.5 py-0.5 rounded-[10px] font-mono">
                          <span className="material-symbols-outlined text-[12px] text-emerald-700">verified</span>
                          Free Dispatch
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="pt-space-xs mt-space-2xs flex flex-col gap-1.5">
                    <button onClick={() => handleBuyNow(customPkg)} className="w-full py-1.5 bg-burgundy-royal text-cream-alabaster rounded-[14px] font-label-button text-label-button text-[12px] tracking-wider uppercase text-center hover:bg-burgundy-deep transition-colors" type="button">
                      Buy Now • {formatPrice(customPkg.price)}
                    </button>
                    <button onClick={() => handleAddToCart(customPkg)} className="w-full py-1 bg-cream-parchment text-burgundy-royal rounded-[14px] font-label-caps text-label-caps text-[10px] tracking-wider uppercase text-center hover:bg-surface-container transition-colors" type="button">
                      + Add To Bag
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 3: Instant VIP Direct Concierge Actions */}
        <section className="py-space-lg flex flex-col gap-space-sm">
          <div className="text-center mb-space-2xs">
            <span className="font-label-caps text-label-caps text-gold-burnished uppercase tracking-widest block">Immediate Protocol Access</span>
            <h2 className="font-headline-sm text-headline-sm text-burgundy-royal">Direct Concierge Channels</h2>
          </div>

          {/* WhatsApp Channel Button */}
          <a className="w-full p-space-md rounded-[14px] bg-surface-container-lowest shadow-sm flex items-center justify-between hover:bg-cream-parchment transition-colors group" href={`https://wa.me/${cleanWaNumber}?text=I%20would%20like%20to%20inquire%20with%20Al%20Sultan%20Private%20Concierge`} target="_blank" rel="noopener noreferrer">
            <div className="flex items-center gap-space-sm">
              <div className="w-11 h-11 rounded-full bg-cream-parchment flex items-center justify-center text-burgundy-royal group-hover:bg-burgundy-royal group-hover:text-gold-radiant transition-colors">
                <span className="material-symbols-outlined text-[24px]">chat</span>
              </div>
              <div className="flex flex-col text-left">
                <span className="font-title-editorial text-title-editorial text-charcoal-noir">Direct Sommelier WhatsApp Desk</span>
                <span className="font-body-sm text-body-sm text-charcoal-muted text-[12px]">Average reply time: under 3 minutes • 24/7 VIP desk</span>
              </div>
            </div>
            <span className="material-symbols-outlined text-gold-antique text-[20px] group-hover:translate-x-1 transition-transform">arrow_forward_ios</span>
          </a>

          {/* Villa Tasting Consultation (Opens Modal) */}
          <button
            type="button"
            onClick={() => handleOpenBookingModal('Private Villa Tasting Consultation')}
            className="w-full p-space-md rounded-[14px] bg-surface-container-lowest shadow-sm flex items-center justify-between hover:bg-cream-parchment transition-colors text-left group cursor-pointer border border-gold-border/20"
          >
            <div className="flex items-center gap-space-sm">
              <div className="w-11 h-11 rounded-full bg-cream-parchment flex items-center justify-center text-burgundy-royal group-hover:bg-burgundy-royal group-hover:text-gold-radiant transition-colors">
                <span className="material-symbols-outlined text-[24px]">home_pin</span>
              </div>
              <div className="flex flex-col">
                <span className="font-title-editorial text-title-editorial text-charcoal-noir">Request Private Villa Tasting</span>
                <span className="font-body-sm text-body-sm text-charcoal-muted text-[12px]">Sommelier &amp; service team brings the vitrine to your residence</span>
              </div>
            </div>
            <span className="material-symbols-outlined text-gold-antique text-[20px] group-hover:translate-x-1 transition-transform">arrow_forward_ios</span>
          </button>

          {/* Lookbook Download */}
          <button onClick={() => { setToastMessage('Lookbook downloading...'); setShowToast(true); setTimeout(() => setShowToast(false), 3000); }} className="w-full p-space-md rounded-[14px] bg-surface-container-lowest shadow-sm flex items-center justify-between hover:bg-cream-parchment transition-colors text-left group" type="button">
            <div className="flex items-center gap-space-sm">
              <div className="w-11 h-11 rounded-full bg-cream-parchment flex items-center justify-center text-burgundy-royal group-hover:bg-burgundy-royal group-hover:text-gold-radiant transition-colors">
                <span className="material-symbols-outlined text-[24px]">menu_book</span>
              </div>
              <div className="flex flex-col">
                <span className="font-title-editorial text-title-editorial text-charcoal-noir">Seasonal Gifting Lookbook (PDF)</span>
                <span className="font-body-sm text-body-sm text-charcoal-muted text-[12px]">Curated Eid &amp; Royal Protocol coffret catalog (42 MB)</span>
              </div>
            </div>
            <span className="material-symbols-outlined text-gold-antique text-[20px] group-hover:translate-x-1 transition-transform">download</span>
          </button>
        </section>

        {/* Section 4: Royal Standards & White-Glove Fleet */}
        <section className="p-space-md md:p-space-lg rounded-[14px] bg-charcoal-noir text-cream-alabaster shadow-md">
          <div className="flex flex-col gap-space-md">
            <div className="text-center">
              <span className="font-label-caps text-label-caps text-gold-radiant uppercase tracking-widest block">The Sovereign Seal</span>
              <h3 className="font-headline-sm text-headline-sm text-cream-alabaster">White-Glove Fleet &amp; Integrity</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm text-center">
              <div className="p-space-sm rounded-[10px] bg-charcoal-espresso/80 flex flex-col items-center gap-1">
                <span className="material-symbols-outlined text-gold-radiant text-[26px]">local_shipping</span>
                <h4 className="font-title-editorial text-title-editorial text-cream-alabaster text-[15px]">Climate-Controlled Fleet</h4>
                <p className="font-body-sm text-body-sm text-cream-alabaster/70 text-[11px]">Mercedes-Benz Sprinters chilled strictly at 18°C preserves live enzymes.</p>
              </div>
              <div className="p-space-sm rounded-[10px] bg-charcoal-espresso/80 flex flex-col items-center gap-1">
                <span className="material-symbols-outlined text-gold-radiant text-[26px]">verified_user</span>
                <h4 className="font-title-editorial text-title-editorial text-cream-alabaster text-[15px]">Intertek Germany Certified</h4>
                <p className="font-body-sm text-body-sm text-cream-alabaster/70 text-[11px]">Zero sucrose feeding, certified pure Sidr and wild flora authenticity.</p>
              </div>
              <div className="p-space-sm rounded-[10px] bg-charcoal-espresso/80 flex flex-col items-center gap-1">
                <span className="material-symbols-outlined text-gold-radiant text-[26px]">lock</span>
                <h4 className="font-title-editorial text-title-editorial text-cream-alabaster text-[15px]">Tamper-Evident Wax Seal</h4>
                <p className="font-body-sm text-body-sm text-cream-alabaster/70 text-[11px]">Every royal vessel is sealed at source with serialized protocol ribbons.</p>
              </div>
            </div>
            <div className="pt-space-xs text-center border-t border-cream-alabaster/10 flex flex-col items-center gap-1">
              <span className="font-headline-sm text-headline-sm text-gold-antique uppercase">{storeName}</span>
              <span className="font-label-caps text-label-caps text-cream-alabaster/50 text-[9px] uppercase tracking-widest">
                Boulevard Plaza Tower 1 Flagship • {storeCity} Vitrine
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* VIP Tasting & Private Villa Consultation Booking Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-noir/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg bg-surface-container-lowest rounded-[14px] border border-gold-border/40 shadow-2xl p-6 sm:p-8 overflow-y-auto max-h-[90vh]">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-cream-parchment hover:bg-surface-container flex items-center justify-center text-charcoal-muted hover:text-burgundy-royal transition-colors"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>

            {submittedBooking ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shadow-sm">
                  <span className="material-symbols-outlined text-3xl">verified</span>
                </div>
                <div className="space-y-1">
                  <span className="font-label-caps text-gold-burnished uppercase tracking-widest text-[11px]">Reservation Registered</span>
                  <h3 className="font-title-editorial text-2xl text-burgundy-royal font-bold">Shukran, {submittedBooking.fullName}</h3>
                  <p className="text-xs text-charcoal-muted max-w-sm mx-auto">
                    Your VIP Concierge reservation request for <span className="font-semibold text-charcoal-noir">{submittedBooking.serviceType}</span> has been logged directly in our protocol system.
                  </p>
                </div>

                <div className="bg-cream-parchment/60 p-4 rounded-[10px] border border-gold-border/20 text-left text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-charcoal-muted">Reference ID:</span>
                    <span className="font-mono font-bold text-burgundy-royal">{submittedBooking.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-charcoal-muted">Desired Date:</span>
                    <span className="font-semibold text-charcoal-noir">{submittedBooking.preferredDate || 'To be scheduled'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-charcoal-muted">Guest Count:</span>
                    <span className="font-semibold text-charcoal-noir">{submittedBooking.guestCount} Guests</span>
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-2">
                  <a
                    href={`https://wa.me/${cleanWaNumber}?text=Assalam%20Alaikum.%20I%20have%20submitted%20a%20VIP%20Concierge%20Reservation%20(Ref:%20${submittedBooking.id})%20for%20${submittedBooking.serviceType}.%20Name:%20${submittedBooking.fullName}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-[14px] font-label-button text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                  >
                    <span className="material-symbols-outlined text-base">chat</span>
                    <span>Confirm on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="py-2.5 px-4 bg-cream-parchment hover:bg-surface-container text-charcoal-noir rounded-[14px] font-label-button text-xs tracking-wider uppercase transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitBooking} className="space-y-4">
                <div className="border-b border-gold-border/20 pb-3">
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[10px] bg-burgundy-royal text-gold-antique font-label-caps text-[9px] uppercase tracking-widest mb-1">
                    <span>VIP Sommelier Desk</span>
                  </div>
                  <h3 className="font-title-editorial text-xl font-bold text-burgundy-royal">Request Private Tasting & Consultation</h3>
                  <p className="text-xs text-charcoal-muted mt-0.5">
                    Schedule an exclusive honey tasting flight at your private villa, estate, or our flagship vitrine.
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-charcoal-noir uppercase tracking-wider mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. H.E. Mohammed Al-Qasimi"
                      value={bookingForm.fullName}
                      onChange={(e) => setBookingForm(prev => ({ ...prev, fullName: e.target.value }))}
                      className="w-full px-3 py-2 text-xs bg-white border border-gold-border/30 rounded-[14px] focus:outline-none focus:border-burgundy-royal font-medium"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-charcoal-noir uppercase tracking-wider mb-1">
                        Mobile / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+971 50 000 0000"
                        value={bookingForm.phone}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-3 py-2 text-xs font-mono bg-white border border-gold-border/30 rounded-[14px] focus:outline-none focus:border-burgundy-royal"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-charcoal-noir uppercase tracking-wider mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        placeholder="vip@domain.ae"
                        value={bookingForm.email}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full px-3 py-2 text-xs bg-white border border-gold-border/30 rounded-[14px] focus:outline-none focus:border-burgundy-royal"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-charcoal-noir uppercase tracking-wider mb-1">
                      Service / Experience
                    </label>
                    <select
                      value={bookingForm.serviceType}
                      onChange={(e) => setBookingForm(prev => ({ ...prev, serviceType: e.target.value }))}
                      className="w-full px-3 py-2 text-xs bg-white border border-gold-border/30 rounded-[14px] focus:outline-none focus:border-burgundy-royal"
                    >
                      <option value={`Private Villa Tasting Flight (${formatPrice(250)})`}>Private Villa Tasting Flight ({formatPrice(250)})</option>
                      <option value="Corporate & State Protocol Hampers (Bulk 10+)">Corporate &amp; State Protocol Hampers (Bulk 10+)</option>
                      <option value={`Diwani Calligraphy Missive Dedication (${formatPrice(75)})`}>Diwani Calligraphy Missive Dedication ({formatPrice(75)})</option>
                      <option value={`Diplomatic Coffret Curation (${formatPrice(1250)})`}>Diplomatic Coffret Curation ({formatPrice(1250)})</option>
                      <option value="Royal Majlis Tasting Vitrine">Royal Majlis Tasting Vitrine</option>
                      {(dynamicPackages || [])
                        .filter(p => p.isActive !== false && !['concierge_tasting', 'concierge_calligraphy', 'concierge_diplomatic'].includes(p.id))
                        .map(p => (
                          <option key={p.id} value={`${p.name} (${formatPrice(p.price)})`}>
                            {p.name} ({formatPrice(p.price)})
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-charcoal-noir uppercase tracking-wider mb-1">
                        Preferred Date
                      </label>
                      <input
                        type="date"
                        value={bookingForm.preferredDate}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, preferredDate: e.target.value }))}
                        className="w-full px-3 py-2 text-xs bg-white border border-gold-border/30 rounded-[14px] focus:outline-none focus:border-burgundy-royal"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-charcoal-noir uppercase tracking-wider mb-1">
                        Guests Count
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={bookingForm.guestCount}
                        onChange={(e) => setBookingForm(prev => ({ ...prev, guestCount: e.target.value }))}
                        className="w-full px-3 py-2 text-xs font-mono bg-white border border-gold-border/30 rounded-[14px] focus:outline-none focus:border-burgundy-royal"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-charcoal-noir uppercase tracking-wider mb-1">
                      Residence / Villa Location (City &amp; Area)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Emirates Hills / Palm Jumeirah, Dubai"
                      value={bookingForm.addressDetails}
                      onChange={(e) => setBookingForm(prev => ({ ...prev, addressDetails: e.target.value }))}
                      className="w-full px-3 py-2 text-xs bg-white border border-gold-border/30 rounded-[14px] focus:outline-none focus:border-burgundy-royal"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-charcoal-noir uppercase tracking-wider mb-1">
                      Special Protocol or Dietary Requests
                    </label>
                    <textarea
                      rows="2"
                      placeholder="Any rare harvest preferences, allergies, or protocol guidelines..."
                      value={bookingForm.specialRequests}
                      onChange={(e) => setBookingForm(prev => ({ ...prev, specialRequests: e.target.value }))}
                      className="w-full px-3 py-2 text-xs bg-white border border-gold-border/30 rounded-[14px] focus:outline-none focus:border-burgundy-royal"
                    ></textarea>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2 border-t border-gold-border/20">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold uppercase text-charcoal-muted hover:text-charcoal-noir"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 bg-burgundy-royal text-gold-antique hover:bg-burgundy-deep rounded-[14px] text-xs font-bold uppercase tracking-wider shadow-sm transition-all flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-base">send</span>
                    <span>{isSubmitting ? 'Registering...' : 'Submit Reservation'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Concierge;
