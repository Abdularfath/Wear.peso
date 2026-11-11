import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useProfile } from '../../hooks/useProfile';
import { useStorefrontSettings } from '../../hooks/useStorefrontSettings';
import { useStoreConfig } from '../../context/StoreConfigContext';
import { useLocalization } from '../../context/LocalizationContext';

const FALLBACK_BOXES = {
  'burgundy': { id: 'burgundy', name: 'The Royal Burgundy Leatherette', price: 210, capacity: 4, img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuASNfegKIbMI80YIWPses4xVaUD16A5nCXGoHgEqYIHX0jirxFQd1ap0v0OPosEXprgQ-XcaB-82vv_0Gs_sTEDYfimGvNoTYyXQdaZ5cqrDsOE9m9GlmyhH6SdviOrDDnTpkaAjXiuP4kwCGFhZvESlMjaPqHHs4zGGSX0BQjXpFibIB5L2Z3Iy2wfDduI7VewpYb9oHE3l0rxKo1Jzkg5OwziIly46dUUoWEzNkN3UI4q3-R2LnDS7A', subtitle: 'Handcrafted vegan leather, heavy gold-foil crest, four partitioned velvet berths.' },
  'emerald': { id: 'emerald', name: 'Imperial Emerald Coffret', price: 255, capacity: 3, img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC1XWixS1hLNJcHRivh1f0Ag9gj8Q7HoO94HP64LD1ThcvcL39VK51hpd5DH3dCzLdmq8X_oAFk1zPxONvK3c-LkFVfNlxbHrZiKEMkKMNdO8Ou9_rdXzLWHQll_EyxOlQh3i1-AUlKu-igVht4426ueV_fAL-oDtlClWYph1vPyPjiq3CsXYI6RXGeR6zXSgkIP2wLyP-89ipjaHvnPyOW_kE93sy5B0YIt678Shdg0yGMhRzjmDHopw', subtitle: 'Forest green textured paperboard with brass latch closure and silk lining.' },
  'heritage': { id: 'heritage', name: 'Heritage Mother-of-Pearl Chest', price: 420, capacity: 5, img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAuFalZbi_KeFaHELj1WOJsLRLt7-u96aAl3Zqsoa7GIg0da-oWeBrHmEbLgdmE-uyrxyTnZbzeKv6qa7lq9c6rVD7jKrxGJE2sg3AqUrb5J5jlXkMAgbJvtMyZvZ9wadiH3C44CBqiaZ2Edlr15HfUpLGsU8H5xpUBbRSVxYd0V_32cWe8wSNEkIthy63_jT23W5pliw1GHLJRPWMRpv8Hn8IuxviKhat29gZ9TwFHXM-EQqORQ4ZT-A', subtitle: 'Authentic Damascus woodcarving inlaid with polished natural shell medallions.' }
};

const GiftBox = () => {
  const { formatPrice, isRTL } = useLocalization();
  const { addToCart } = useCart();
  const { profile } = useProfile();
  const { settings } = useStorefrontSettings();
  const { storeConfig } = useStoreConfig();
  const storeName = storeConfig?.identity?.name || 'ZSW_Watches';
  const navigate = useNavigate();

  // Dynamic Coffret Boxes from Admin Settings
  const dynamicCoffretsList = (settings?.giftBoxCoffrets && settings.giftBoxCoffrets.length > 0)
    ? settings.giftBoxCoffrets
    : Object.values(FALLBACK_BOXES);

  const boxes = dynamicCoffretsList.reduce((acc, b) => {
    acc[b.id] = {
      id: b.id,
      name: b.name || b.nameEn || 'Luxury Coffret',
      nameAr: b.nameAr || '',
      price: Number(b.price) || 210,
      capacity: Number(b.capacity) || (b.id === 'emerald' ? 3 : b.id === 'heritage' ? 5 : 4),
      shippingCharge: Number(b.shippingCharge) || 0,
      img: b.img || b.imageUrl || FALLBACK_BOXES.burgundy.img,
      subtitle: b.subtitle || 'Bespoke velvet partition coffret with royal monogram.'
    };
    return acc;
  }, {});

  const [selectedBoxId, setSelectedBoxId] = useState(() => {
    return dynamicCoffretsList[0]?.id || 'burgundy';
  });

  const offeringsScrollRef = useRef(null);

  const scrollOfferings = (direction) => {
    if (offeringsScrollRef.current) {
      const scrollAmount = 300;
      const scrollOffset = direction === 'left' ? -scrollAmount : scrollAmount;
      offeringsScrollRef.current.scrollBy({ left: scrollOffset, behavior: 'smooth' });
    }
  };

  const selectedBox = boxes[selectedBoxId] || Object.values(boxes)[0] || FALLBACK_BOXES.burgundy;
  const boxCapacity = Number(selectedBox?.capacity) || 4;

  // Dynamic Confections from Admin Settings
  const dynamicConfections = (settings?.giftBoxConfections && settings.giftBoxConfections.length > 0)
    ? settings.giftBoxConfections
    : [
        { id: 'c1', name: "Sidr Do'ani Honey (250g)", price: 140, type: "Berth 01 • Pure Nectar", portionSize: "250g Glass Flacon", img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCe5BXbIZDT08mtxh_Rco5Wjd_m_RpIzdqlY_IxVdd0G2FH2IzlGPkB_6P9l2fiUFvYHAhDdN2ah6Uqj8F-KbFajiPP6oWumggL-Mfsg9gKDLkod1Ar2o3VDEDfze-IfqW71AOAKv8KwSvmuK-nxYuBAcTB-WBxOCsrHIOVKWTanu8gS5nToaow4f7R5XKNnftjNJoG_8FdvBfFq94qmKBxUsl0gpsA0E8FCTZ4zlZE5r5gjSPbvZ3Saw" },
        { id: 'c2', name: "Medjool Pistachio & Orange", price: 135, type: "Berth 02 • Dates", portionSize: "12-pc Medjool Tray", img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAxn6Pols_wtsTy3R_o4Zgv1hIT0mbCtAgxiShV3KzNI8vv8VO2cUWZfAU6hU5eOYa0MzypWb_5cLYBKTu7kvupAfMhGSNrkIVjfoYCCOkQNnAzic0WND-UqgGhWhl-pnp73nnr8pAtJPtZoPeStHF6Kx0jxc7T3fwa90RzgnAZ53j_53R1j38V-5kLVqnr6BexH6O3cWj4j-DI1gDWDj_ruqCA3m07BYNWQvxRbK1Jl80k01qn7oUSEw" },
        { id: 'c3', name: "Damascus Walnut Baklava", price: 135, type: "Berth 03 • Pastry", portionSize: "8-pc Damascus Box", img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAEqYR71uUnG4WifSxePXYmE49dPhuI1-WGI8tpe2gtk-QDFgub4qFDebIE8HioT33DCC6_mbQ_xIyBGexF2CxX1cy9vNaftmASFlrrvYA_jLTlL1hsQJ0MiwkWg6e_o8pRopzEdR734_BFNPBjrEUo1E8hDNwZ0Hr0kBq5qSvj-bYiBu8TRYLwILK_JeeBnaBclVrhyhVQ1l3TolFxKVHciAhHZeLrirEgKzdTCkhiFFK6taNUgIirdQ" }
      ];

  const [compartments, setCompartments] = useState(() => {
    const initialCap = Number(selectedBox?.capacity) || 4;
    const arr = Array(initialCap).fill(null);
    for (let i = 0; i < Math.min(initialCap, dynamicConfections.length); i++) {
      arr[i] = dynamicConfections[i];
    }
    return arr;
  });

  // Dynamically resize compartments when selected coffret box capacity changes
  useEffect(() => {
    setCompartments(prev => {
      const newArr = Array(boxCapacity).fill(null);
      for (let i = 0; i < boxCapacity; i++) {
        if (prev[i] !== undefined) {
          newArr[i] = prev[i];
        }
      }
      return newArr;
    });
  }, [boxCapacity]);

  // Synchronize existing compartments with latest dynamic confections when settings update
  useEffect(() => {
    if (!dynamicConfections || dynamicConfections.length === 0) return;
    setCompartments(prev => {
      let hasChanges = false;
      const updated = prev.map(comp => {
        if (!comp) return null;
        const fresh = dynamicConfections.find(c => c.id === comp.id);
        if (fresh && (
          Number(fresh.price) !== Number(comp.price) || 
          fresh.name !== comp.name || 
          fresh.portionSize !== comp.portionSize || 
          fresh.img !== comp.img
        )) {
          hasChanges = true;
          return { ...comp, ...fresh, price: Number(fresh.price) || 0 };
        }
        return comp;
      });
      return hasChanges ? updated : prev;
    });
  }, [dynamicConfections]);

  const getTrayGridClass = (cap) => {
    if (cap === 3) return 'grid grid-cols-1 sm:grid-cols-3 gap-space-sm';
    if (cap === 4) return 'grid grid-cols-2 md:grid-cols-4 gap-space-sm';
    if (cap === 5) return 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-space-sm';
    if (cap === 6) return 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-space-sm';
    if (cap === 7) return 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-space-sm';
    if (cap === 9) return 'grid grid-cols-3 sm:grid-cols-3 gap-space-sm';
    return 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-space-sm';
  };

  const PRESET_MESSAGES = {
    ar: {
      recipient: "سعادة الدكتور طارق المنصوري",
      message: "نتمنى لكم دوام الصحة والعافية والبركة في هذا الموسم المبارك، مع أطيب التحيات والتقدير.",
    },
    en: {
      recipient: "H.E. Dr. Tariq Al Mansoori",
      message: "Wishing you abundance, robust health, and the sweet warmth of shared traditions this joyous season.",
    }
  };

  const waxSealPrice = settings?.giftBoxWaxSealPrice !== undefined ? Number(settings.giftBoxWaxSealPrice) : 40;
  const [stationerySeal, setStationerySeal] = useState('free');
  const [language, setLanguage] = useState('ar');
  const [recipientName, setRecipientName] = useState(PRESET_MESSAGES.ar.recipient);
  const [message, setMessage] = useState(PRESET_MESSAGES.ar.message);
  const [ribbon, setRibbon] = useState('burgundy');

  const handleLanguageChange = (newLang) => {
    if (newLang === language) return;
    const oldLang = language;
    setLanguage(newLang);
    if (recipientName === PRESET_MESSAGES[oldLang].recipient || !recipientName.trim()) {
      setRecipientName(PRESET_MESSAGES[newLang].recipient);
    }
    if (message === PRESET_MESSAGES[oldLang].message || !message.trim()) {
      setMessage(PRESET_MESSAGES[newLang].message);
    }
  };

  const LABELS = {
    ar: {
      stageBadge: "المرحلة 03 • القرطاسية الفاخرة",
      sectionHeading: "الخط الملكي وتقديم الإهداء",
      sealType: "نوع ختم القرطاسية الملكي",
      goldCardTitle: "Gold Foiled Royal Card",
      goldCardCost: "مجاناً • Complimentary",
      waxLetterTitle: "Hand Wax-Sealed Letter",
      waxLetterCost: `+ ${formatPrice(waxSealPrice)}`,
      calligraphyHand: "أسلوب الخط الملكي (Calligraphy Hand)",
      calligraphyStyle: profile?.calligraphy || "خط الديواني الجلي الملكي (Royal Diwani Jali)",
      recipientLabel: "لقب واسم المستلم الموقر (Recipient Title & Name)",
      messageLabel: "الرسالة المخصصة (Bespoke Message)",
      charLimit: "حرفاً",
      cardSimulation: "معاينة بطاقة الإهداء الملكية",
      calligrapherSeal: "خطاط السلطان المعتمد • دبي • Master Calligrapher",
      ribbonLabel: "شريط الساتان الحريري (Satin Ribbon)",
      ribbonBurgundy: "بورغندي إمبراطوري • Imperial Burgundy",
      ribbonGold: "ذهب صحراوي ساتان • Desert Gold Satin",
      priceBreakdownTitle: "تفصيل استثمار وتجهيز الهدية الملكية",
      priceBreakdownSubtitle: "بيان شفاف ودقيق لكافة أجزاء الصندوق والمقصورات ورسوم الشحن والتوصيل.",
      boxVessel: "هيكل الصندوق الملكي",
      berthDelicacies: "حلويات المقصورات المخملية",
      stationeryCalligraphy: "الخط الملكي والقرطاسية",
      finishingRibbon: "شريط الساتان الحريري الفاخر",
      dispatchPreservation: "الحفظ والتوصيل المبرد المخصص",
      complimentary: "مجاناً • مشمول",
      grandTotal: "إجمالي الاستثمار الملكي"
    },
    en: {
      stageBadge: "Stage 03 • Bespoke Stationery",
      sectionHeading: "Calligraphy & Presentation",
      sealType: "Stationery Seal Type",
      goldCardTitle: "Gold Foiled Royal Card",
      goldCardCost: "Complimentary",
      waxLetterTitle: "Hand Wax-Sealed Letter",
      waxLetterCost: `+ ${formatPrice(waxSealPrice)}`,
      calligraphyHand: "Calligraphy Hand",
      calligraphyStyle: "English Copperplate",
      recipientLabel: "Distinguished Recipient Title & Name",
      messageLabel: "Bespoke Message",
      charLimit: "characters",
      cardSimulation: "Imperial Dedication Card Simulation",
      calligrapherSeal: `${storeName} Master Atelier • Dubai Vitrine`,
      ribbonLabel: "Silk Satin Presentation Ribbon",
      ribbonBurgundy: "Imperial Burgundy",
      ribbonGold: "Desert Gold Satin",
      priceBreakdownTitle: "Atelier Investment & Presentation Breakdown",
      priceBreakdownSubtitle: "Transparent itemized calculation of your bespoke coffret and selected inclusions.",
      boxVessel: "Imperial Coffret Vessel",
      berthDelicacies: "Velvet Berth Confections",
      stationeryCalligraphy: "Calligraphy & Bespoke Stationery",
      finishingRibbon: "Silk Satin Hand-Tied Ribbon",
      dispatchPreservation: "Preservation & White-Glove Dispatch",
      complimentary: "Complimentary",
      grandTotal: "Total Bespoke Investment"
    }
  };

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const removeCompartment = (index) => {
    const newComp = [...compartments];
    newComp[index] = null;
    setCompartments(newComp);
  };
  
  const addCompartment = (item) => {
    const emptyIndex = compartments.findIndex(c => c === null);
    if (emptyIndex !== -1) {
      const newComp = [...compartments];
      newComp[emptyIndex] = item;
      setCompartments(newComp);
    }
  };

  // Always resolve compartments against latest dynamicConfections so rate/name/portion changes in admin reflect immediately
  const resolvedCompartments = useMemo(() => {
    return compartments.map(comp => {
      if (!comp) return null;
      const fresh = dynamicConfections.find(c => c.id === comp.id);
      return fresh ? { ...comp, ...fresh, price: Number(fresh.price) || 0 } : { ...comp, price: Number(comp.price) || 0 };
    });
  }, [compartments, dynamicConfections]);

  const itemsTotal = resolvedCompartments.reduce((sum, item) => sum + (item ? (Number(item.price) || 0) : 0), 0);
  const sealPrice = stationerySeal === 'wax' ? waxSealPrice : 0;
  const boxShipping = Number(selectedBox.shippingCharge) || 0;
  const totalPrice = selectedBox.price + itemsTotal + sealPrice + boxShipping;
  const numChosen = resolvedCompartments.filter(c => c !== null).length;

  const handleAddToCart = () => {
    const product = {
      id: `gift-box-${Date.now()}`,
      name: `Bespoke: ${selectedBox.name}`,
      price: totalPrice,
      shippingCharge: boxShipping,
      category: 'Gift Box',
      imageUrl: selectedBox.img,
      description: `Custom luxury coffret for ${recipientName} (${numChosen} delicacies included)${boxShipping > 0 ? ` • ${formatPrice(boxShipping)} Dispatch` : ' • Complimentary Dispatch'}`
    };
    addToCart(product, 1);
    navigate('/cart');
  };

  return (
    <>
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-28 text-on-surface flex flex-col space-y-space-md">
        {/* Concierge Editorial Header */}
        <section className="p-space-md md:p-space-lg rounded-[14px] bg-surface-container-low shadow-xs">
          <div className="flex items-center justify-between mb-space-xs">
            <span className="inline-flex items-center gap-space-2xs px-space-xs py-1 rounded-[10px] bg-burgundy-royal text-gold-radiant font-label-caps text-label-caps tracking-widest uppercase">
              <span className="material-symbols-outlined text-[14px]" style={{fontVariationSettings: "'FILL' 1"}}>stars</span>
              Bespoke Atelier
            </span>
            <span className="font-headline-sm text-headline-sm text-burgundy-royal font-normal">خدمة الإهداء الملكي</span>
          </div>
          <h1 className="font-headline-md text-headline-md text-charcoal-noir leading-tight">The Sultan Gifting Concierge</h1>
          <p className="font-body-sm text-body-sm text-charcoal-muted mt-space-2xs">
            Curate an unforgettable royal gift box tailored with rare Yemeni honeys, hand-stuffed organic dates, and artisanal confections.
          </p>
        </section>

        {/* Stepper Progress Ribbon */}
        <div className="sticky top-20 z-30 bg-cream-alabaster/95 backdrop-blur-md rounded-[14px] shadow-sm px-4 py-space-xs">
          <div className="flex items-center justify-between gap-space-xs">
            <button onClick={() => scrollTo('step-1')} className="flex-1 flex flex-col items-center gap-1 group" type="button">
              <div className="flex items-center justify-center w-7 h-7 rounded-full bg-burgundy-royal text-pure-white font-label-caps text-label-caps shadow-sm">
                1
              </div>
              <span className="font-label-caps text-label-caps text-burgundy-royal font-semibold text-[9px] uppercase tracking-wider">Coffret</span>
            </button>
            <div className="h-[1px] flex-1 bg-surface-variant max-w-[40px]"></div>
            <button onClick={() => scrollTo('step-2')} className="flex-1 flex flex-col items-center gap-1 group" type="button">
              <div className="flex items-center justify-center w-7 h-7 rounded-full bg-surface-container-high text-charcoal-muted font-label-caps text-label-caps group-hover:bg-burgundy-royal group-hover:text-pure-white transition-colors">
                2
              </div>
              <span className="font-label-caps text-label-caps text-charcoal-muted group-hover:text-charcoal-noir text-[9px] uppercase tracking-wider transition-colors">Berths</span>
            </button>
            <div className="h-[1px] flex-1 bg-surface-variant max-w-[40px]"></div>
            <button onClick={() => scrollTo('step-3')} className="flex-1 flex flex-col items-center gap-1 group" type="button">
              <div className="flex items-center justify-center w-7 h-7 rounded-full bg-surface-container-high text-charcoal-muted font-label-caps text-label-caps group-hover:bg-burgundy-royal group-hover:text-pure-white transition-colors">
                3
              </div>
              <span className="font-label-caps text-label-caps text-charcoal-muted group-hover:text-charcoal-noir text-[9px] uppercase tracking-wider transition-colors">Script</span>
            </button>
          </div>
        </div>

        {/* STEP 1: Select Your Luxury Coffret (Dynamic from Admin) */}
        <section id="step-1" className="flex flex-col gap-space-sm scroll-mt-24">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="font-label-caps text-label-caps text-gold-burnished tracking-widest uppercase">Stage 01 • Vessel of Honor</span>
              <h2 className="font-headline-sm text-headline-sm text-charcoal-espresso">Select Your Imperial Coffret</h2>
            </div>
            <span className="font-label-caps text-label-caps text-charcoal-muted uppercase text-[10px]">المرحلة الأولى</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-sm">
            {dynamicCoffretsList.filter(b => b.isActive !== false).map((coffret) => {
              const isSelected = selectedBoxId === coffret.id;
              return (
                <article
                  key={coffret.id}
                  onClick={() => setSelectedBoxId(coffret.id)}
                  className={`bg-surface-container-lowest rounded-[14px] p-4 sm:p-5 shadow-sm flex flex-col gap-space-xs transition-all cursor-pointer ${
                    isSelected ? 'ring-2 ring-burgundy-royal shadow-md opacity-100' : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full rounded-[10px] overflow-hidden bg-burgundy-deep/90 flex items-center justify-center p-2">
                    <img
                      className="w-full h-full object-contain object-center drop-shadow-md transition-transform duration-300 group-hover:scale-105"
                      src={coffret.img || coffret.imageUrl || FALLBACK_BOXES.burgundy.img}
                      alt={coffret.name}
                    />
                    {isSelected && (
                      <div className="absolute top-2 right-2 bg-burgundy-royal text-gold-radiant px-2 py-0.5 rounded-[10px] font-label-caps text-[9px] font-bold uppercase tracking-widest shadow-sm">
                        Selected
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col flex-1 justify-between">
                    <div>
                      <h3 className="font-title-editorial text-title-editorial text-charcoal-noir">{coffret.name}</h3>
                      {coffret.nameAr && <span className="text-[11px] text-gold-burnished font-serif block">{coffret.nameAr}</span>}
                      <p className="font-body-sm text-body-sm text-charcoal-muted mt-0.5 text-[12px]">{coffret.subtitle || 'Handcrafted bespoke partition coffret.'}</p>
                    </div>
                    <div className="flex items-center justify-between mt-space-xs pt-space-2xs bg-surface-container-low px-space-xs py-1 rounded-[10px]">
                      <div className="flex flex-col text-left">
                        <div className="flex items-center gap-1.5">
                          <span className="font-label-caps text-label-caps text-burgundy-royal font-semibold uppercase text-[10px]">Imperial Coffret</span>
                          <span className="px-1.5 py-0.2 bg-burgundy-royal/10 text-burgundy-royal rounded-[10px] text-[9px] font-bold font-mono">
                            {coffret.capacity || 4} Berths
                          </span>
                        </div>
                        <span className={`text-[10px] font-bold ${coffret.shippingCharge > 0 ? 'text-amber-800' : 'text-emerald-700'}`}>
                          {coffret.shippingCharge > 0 ? `+ ${formatPrice(coffret.shippingCharge)} Dispatch` : 'Complimentary Dispatch'}
                        </span>
                      </div>
                      <span className="font-headline-sm text-headline-sm text-burgundy-royal">{formatPrice(coffret.price)}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* STEP 2: Fill Your Compartments (Adaptive Interactive Canvas) */}
        <section id="step-2" className="flex flex-col gap-space-sm scroll-mt-24">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="font-label-caps text-label-caps text-gold-burnished tracking-widest uppercase">Stage 02 • Taste Symphony</span>
              <h2 className="font-headline-sm text-headline-sm text-charcoal-espresso">Compartment Allocation</h2>
            </div>
            <div className="flex items-center gap-1 text-burgundy-royal font-label-caps text-label-caps font-semibold">
              <span className="material-symbols-outlined text-[16px]">inventory_2</span>
              {numChosen} / {boxCapacity} Chosen
            </div>
          </div>

          {/* Velvet Tray Interactive Canvas */}
          <div className="bg-burgundy-deep text-pure-white p-space-md rounded-[14px] shadow-lg relative overflow-hidden">
            <div className="flex items-center justify-between mb-space-sm">
              <div className="flex items-center gap-space-xs">
                <span className="font-label-caps text-label-caps text-gold-radiant uppercase tracking-widest">Internal Modular Tray</span>
                <span className="w-1.5 h-1.5 rounded-full bg-gold-antique animate-pulse"></span>
              </div>
              <span className="font-body-sm text-body-sm text-cream-parchment/80 font-serif italic">
                {boxCapacity} Velvet Partitioned Berths
              </span>
            </div>

            {/* Dynamic Symmetrical Velvet Tray Grid (Supports odd and even counts: 3, 4, 5, 6, 7, 9) */}
            <div className={getTrayGridClass(boxCapacity)}>
              {resolvedCompartments.map((comp, i) => (
                comp ? (
                  <div key={i} className="relative bg-charcoal-espresso/70 rounded-[10px] p-space-xs flex flex-col justify-between min-h-[220px] sm:min-h-[250px] shadow-inner group">
                    <div className="aspect-square w-full rounded-[10px] overflow-hidden relative bg-charcoal-noir/50 flex items-center justify-center p-2">
                      <img className="w-full h-full object-contain object-center drop-shadow-sm" src={comp.img} alt={comp.name} />
                      <button onClick={() => removeCompartment(i)} className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-charcoal-noir/80 text-pure-white flex items-center justify-center hover:bg-burgundy-royal transition-colors cursor-pointer z-10" type="button" title="Remove Item">
                        <span className="material-symbols-outlined text-[14px] pointer-events-none">close</span>
                      </button>
                    </div>
                    <div className="flex flex-col mt-2">
                      <div className="flex items-center justify-between">
                        <span className="font-label-caps text-label-caps text-gold-radiant text-[9px] uppercase tracking-wider">{comp.type}</span>
                        {comp.portionSize && (
                          <span className="text-[9px] text-cream-parchment/70 font-sans">
                            {comp.portionSize}
                          </span>
                        )}
                      </div>
                      <p className="font-title-editorial text-title-editorial text-pure-white text-[13px] leading-tight line-clamp-1">{comp.name}</p>
                      <span className="font-label-caps text-label-caps text-cream-alabaster/70 text-[10px] mt-0.5 font-medium">{formatPrice(comp.price)}</span>
                    </div>
                  </div>
                ) : (
                  <div key={i} className="border border-dashed border-gold-radiant/30 rounded-[10px] p-space-xs flex flex-col items-center justify-center min-h-[220px] sm:min-h-[250px] gap-space-2xs text-center bg-burgundy-royal/20">
                    <span className="material-symbols-outlined text-gold-radiant/60 text-[28px]">add_circle</span>
                    <span className="font-label-caps text-label-caps text-gold-antique text-[9px] uppercase tracking-wider">Empty Berth {i + 1}</span>
                    <span className="font-body-sm text-body-sm text-cream-parchment/60 text-[11px]">Select from curated offerings below</span>
                  </div>
                )
              ))}
            </div>

            {/* Quick Confectionery Carousel (Dynamic from Admin) */}
            <div className="mt-space-md pt-space-xs border-t border-gold-radiant/20">
              <div className="flex items-center justify-between mb-space-2xs">
                <span className="font-label-caps text-label-caps text-cream-parchment/80 text-[10px] uppercase tracking-widest block">
                  {isRTL ? 'التشكيلة الملكية المختارة (انقر لإضافة الحصة للخانة)' : 'Curated Offerings (Tap to Allocate)'}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-gold-antique/70 font-label-caps uppercase mr-1 hidden sm:inline-block">
                    {isRTL ? 'تصفح الخيارات' : 'Explore'}
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollOfferings(isRTL ? 'right' : 'left')}
                    className="w-7 h-7 rounded-full bg-surface-container-lowest/90 hover:bg-gold-burnished hover:text-burgundy-deep text-burgundy-royal border border-gold-border/40 shadow-xs flex items-center justify-center transition-all cursor-pointer active:scale-95"
                    title={isRTL ? 'السابق' : 'Previous'}
                    aria-label="Scroll left"
                  >
                    <span className="material-symbols-outlined text-[16px]">{isRTL ? 'chevron_right' : 'chevron_left'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollOfferings(isRTL ? 'left' : 'right')}
                    className="w-7 h-7 rounded-full bg-surface-container-lowest/90 hover:bg-gold-burnished hover:text-burgundy-deep text-burgundy-royal border border-gold-border/40 shadow-xs flex items-center justify-center transition-all cursor-pointer active:scale-95"
                    title={isRTL ? 'التالي' : 'Next'}
                    aria-label="Scroll right"
                  >
                    <span className="material-symbols-outlined text-[16px]">{isRTL ? 'chevron_left' : 'chevron_right'}</span>
                  </button>
                </div>
              </div>

              {/* Offerings Scrollable Container with Side Navigation Arrows */}
              <div className="relative group">
                {/* Floating Left Arrow */}
                <button
                  type="button"
                  onClick={() => scrollOfferings(isRTL ? 'right' : 'left')}
                  className="hidden md:flex absolute -left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-burgundy-royal text-gold-radiant hover:bg-gold-burnished hover:text-charcoal-noir border border-gold-border shadow-md items-center justify-center transition-all cursor-pointer active:scale-90 opacity-90 hover:opacity-100"
                  aria-label="Scroll left"
                >
                  <span className="material-symbols-outlined text-[18px]">{isRTL ? 'chevron_right' : 'chevron_left'}</span>
                </button>

                {/* Offerings Track with Smooth Scroll */}
                <div
                  ref={offeringsScrollRef}
                  className="flex gap-space-xs overflow-x-auto pb-2 -mx-space-2xs px-space-2xs scroll-smooth select-none"
                  style={{ scrollbarWidth: 'thin' }}
                >
                  {dynamicConfections.filter(c => c.isActive !== false).map((confection) => (
                    <div
                      key={confection.id}
                      onClick={() => addCompartment(confection)}
                      className="shrink-0 flex items-center gap-space-2xs bg-surface-container-lowest text-charcoal-noir px-space-xs py-1.5 rounded-[12px] shadow-sm hover:bg-cream-alabaster hover:ring-1 hover:ring-gold-burnished/60 transition-all cursor-pointer active:scale-98"
                    >
                      <div className="w-10 h-10 rounded-[10px] bg-surface-variant overflow-hidden shrink-0 flex items-center justify-center p-0.5 border border-gold-border/20">
                        <img className="w-full h-full object-contain" src={confection.img} alt={confection.name} />
                      </div>
                      <div className="flex flex-col text-left">
                        <span className="font-body-sm text-body-sm font-semibold text-[11px] leading-tight max-w-[140px] truncate">{confection.name}</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="font-label-caps text-label-caps text-burgundy-royal text-[9px] font-bold">+ {formatPrice(confection.price)}</span>
                          {confection.portionSize && (
                            <span className="text-[9px] text-charcoal-muted bg-surface-container-high px-1 rounded-[6px]">
                              {confection.portionSize}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Floating Right Arrow */}
                <button
                  type="button"
                  onClick={() => scrollOfferings(isRTL ? 'left' : 'right')}
                  className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-burgundy-royal text-gold-radiant hover:bg-gold-burnished hover:text-charcoal-noir border border-gold-border shadow-md items-center justify-center transition-all cursor-pointer active:scale-90 opacity-90 hover:opacity-100"
                  aria-label="Scroll right"
                >
                  <span className="material-symbols-outlined text-[18px]">{isRTL ? 'chevron_left' : 'chevron_right'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* STEP 3: Royal Personalization & Calligraphy */}
        <section id="step-3" className="flex flex-col gap-space-sm scroll-mt-24">
          <div>
            <span className="font-label-caps text-label-caps text-gold-burnished tracking-widest uppercase">{LABELS[language].stageBadge}</span>
            <h2 className="font-headline-sm text-headline-sm text-charcoal-espresso">{LABELS[language].sectionHeading}</h2>
          </div>

          <div className="bg-surface-container-lowest p-space-md rounded-[14px] shadow-sm flex flex-col gap-space-md">
            {/* Card Style Selector */}
            <div className="flex flex-col gap-space-2xs">
              <label className="font-label-caps text-label-caps text-charcoal-muted uppercase">{LABELS[language].sealType}</label>
              <div className="grid grid-cols-2 gap-space-xs">
                <button 
                  id="seal-gold-card-btn"
                  aria-label="Gold Foiled Royal Card"
                  aria-pressed={stationerySeal === 'free'}
                  onClick={() => setStationerySeal('free')} 
                  className={`p-space-xs rounded-[14px] text-left flex items-start gap-space-xs shadow-sm transition-all cursor-pointer ${
                    stationerySeal === 'free' 
                      ? 'bg-burgundy-royal/10 border-2 border-burgundy-royal shadow-sm ring-1 ring-burgundy-royal/30' 
                      : 'bg-surface-container-low hover:bg-surface-container border-2 border-transparent'
                  }`} 
                  type="button"
                >
                  <span className={`material-symbols-outlined text-[20px] mt-0.5 transition-colors ${
                    stationerySeal === 'free' ? 'text-burgundy-royal' : 'text-charcoal-muted'
                  }`}>
                    {stationerySeal === 'free' ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                  <div className="flex flex-col">
                    <span className="font-body-sm text-body-sm font-semibold text-charcoal-noir text-[12px]">{LABELS[language].goldCardTitle}</span>
                    <span className={`font-label-caps text-label-caps text-[10px] ${
                      stationerySeal === 'free' ? 'text-burgundy-royal font-bold' : 'text-charcoal-muted'
                    }`}>{LABELS[language].goldCardCost}</span>
                  </div>
                </button>

                <button 
                  id="seal-wax-letter-btn"
                  aria-label="Hand Wax-Sealed Letter"
                  aria-pressed={stationerySeal === 'wax'}
                  onClick={() => setStationerySeal('wax')} 
                  className={`p-space-xs rounded-[14px] text-left flex items-start gap-space-xs shadow-sm transition-all cursor-pointer ${
                    stationerySeal === 'wax' 
                      ? 'bg-burgundy-royal/10 border-2 border-burgundy-royal shadow-sm ring-1 ring-burgundy-royal/30' 
                      : 'bg-surface-container-low hover:bg-surface-container border-2 border-transparent'
                  }`} 
                  type="button"
                >
                  <span className={`material-symbols-outlined text-[20px] mt-0.5 transition-colors ${
                    stationerySeal === 'wax' ? 'text-burgundy-royal' : 'text-charcoal-muted'
                  }`}>
                    {stationerySeal === 'wax' ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                  <div className="flex flex-col">
                    <span className="font-body-sm text-body-sm font-semibold text-charcoal-noir text-[12px]">{LABELS[language].waxLetterTitle}</span>
                    <span className={`font-label-caps text-label-caps text-[10px] ${
                      stationerySeal === 'wax' ? 'text-burgundy-royal font-bold' : 'text-charcoal-muted'
                    }`}>{LABELS[language].waxLetterCost}</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Script Language Switcher */}
            <div className="flex items-center justify-between p-space-xs bg-surface-container-low rounded-[10px]">
              <div className="flex flex-col">
                <span className="font-label-caps text-label-caps text-charcoal-muted uppercase text-[10px]">{LABELS[language].calligraphyHand}</span>
                <span className="font-body-sm text-body-sm text-charcoal-noir font-medium">{LABELS[language].calligraphyStyle}</span>
              </div>
              <div className="flex gap-1 bg-surface-container-highest p-1 rounded-[10px] border border-gold-border/20 shadow-inner">
                <button 
                  id="lang-btn-ar"
                  aria-label="Arabic"
                  aria-pressed={language === 'ar'}
                  onClick={() => handleLanguageChange('ar')} 
                  className={`px-3 py-1.5 rounded-[10px] font-label-caps text-label-caps font-semibold text-[11px] shadow-sm transition-all cursor-pointer ${
                    language === 'ar' 
                      ? 'bg-burgundy-royal text-gold-radiant shadow-md ring-1 ring-gold-antique/40' 
                      : 'text-charcoal-muted hover:text-burgundy-royal hover:bg-cream-alabaster'
                  }`} 
                  type="button"
                >
                  العربية
                </button>
                <button 
                  id="lang-btn-en"
                  aria-label="English"
                  aria-pressed={language === 'en'}
                  onClick={() => handleLanguageChange('en')} 
                  className={`px-3 py-1.5 rounded-[10px] font-label-caps text-label-caps font-semibold text-[11px] shadow-sm transition-all cursor-pointer ${
                    language === 'en' 
                      ? 'bg-burgundy-royal text-gold-radiant shadow-md ring-1 ring-gold-antique/40' 
                      : 'text-charcoal-muted hover:text-burgundy-royal hover:bg-cream-alabaster'
                  }`} 
                  type="button"
                >
                  English
                </button>
              </div>
            </div>

            {/* Recipient & Message Inputs */}
            <div className="flex flex-col gap-space-xs">
              <label className="font-label-caps text-label-caps text-charcoal-muted uppercase text-[10px]">{LABELS[language].recipientLabel}</label>
              <input 
                value={recipientName} 
                onChange={(e) => setRecipientName(e.target.value)} 
                type="text" 
                dir={language === 'ar' ? 'rtl' : 'ltr'} 
                className="w-full bg-surface-container-lowest border border-surface-variant rounded-[14px] p-space-xs font-body-sm text-body-sm focus:outline-none focus:ring-1 focus:ring-burgundy-royal text-charcoal-noir" 
              />
            </div>

            <div className="flex flex-col gap-space-xs">
              <div className="flex justify-between items-center">
                <label className="font-label-caps text-label-caps text-charcoal-muted uppercase text-[10px]">{LABELS[language].messageLabel}</label>
                <span className="font-label-caps text-label-caps text-charcoal-muted text-[10px]">{message.length}/200 {LABELS[language].charLimit}</span>
              </div>
              <textarea 
                value={message} 
                onChange={(e) => setMessage(e.target.value.slice(0, 200))} 
                rows="3" 
                dir={language === 'ar' ? 'rtl' : 'ltr'} 
                className="w-full bg-surface-container-lowest border border-surface-variant rounded-[14px] p-space-xs font-body-sm text-body-sm focus:outline-none focus:ring-1 focus:ring-burgundy-royal text-charcoal-noir" 
              />
            </div>

            {/* Visual Dedication Parchment Preview */}
            <div className="relative p-space-md rounded-[14px] bg-gradient-to-b from-cream-parchment to-surface border border-gold-antique/30 shadow-inner flex flex-col items-center text-center">
              <span className="font-label-caps text-label-caps text-gold-burnished tracking-widest uppercase text-[9px] mb-space-2xs">{LABELS[language].cardSimulation}</span>
              <p className="font-title-editorial text-title-editorial text-burgundy-royal font-semibold text-[15px]">{recipientName}</p>
              <p className="font-body-sm text-body-sm text-charcoal-noir/80 italic mt-space-2xs max-w-md text-[13px] leading-relaxed">
                "{message}"
              </p>
              <div className="mt-space-xs pt-space-2xs border-t border-gold-antique/20 w-full flex items-center justify-between text-[10px] text-charcoal-muted">
                <span className="font-label-caps text-label-caps">{LABELS[language].calligrapherSeal}</span>
                <span className="material-symbols-outlined text-gold-antique text-[18px]">verified</span>
              </div>
            </div>

            {/* Presentation Ribbon */}
            <div className="flex flex-col gap-space-xs">
              <label className="font-label-caps text-label-caps text-charcoal-muted uppercase text-[10px]">{LABELS[language].ribbonLabel}</label>
              <div className="flex gap-space-sm">
                <button onClick={() => setRibbon('burgundy')} className={`flex items-center gap-2 px-3 py-1.5 rounded-[14px] border text-xs font-semibold cursor-pointer ${ribbon === 'burgundy' ? 'border-burgundy-royal bg-burgundy-royal/10 text-burgundy-royal font-bold' : 'border-surface-variant text-charcoal-muted'}`} type="button">
                  <span className="w-3.5 h-3.5 rounded-full bg-burgundy-royal shadow-xs"></span>
                  <span>{LABELS[language].ribbonBurgundy}</span>
                </button>
                <button onClick={() => setRibbon('gold')} className={`flex items-center gap-2 px-3 py-1.5 rounded-[14px] border text-xs font-semibold cursor-pointer ${ribbon === 'gold' ? 'border-gold-burnished bg-gold-burnished/10 text-charcoal-noir font-bold' : 'border-surface-variant text-charcoal-muted'}`} type="button">
                  <span className="w-3.5 h-3.5 rounded-full bg-gold-burnished shadow-xs"></span>
                  <span>{LABELS[language].ribbonGold}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* STEP 4: Royal Atelier Investment & Presentation Breakdown */}
        <section id="price-breakdown" className="bg-surface-container-lowest p-space-md sm:p-space-lg rounded-[14px] border border-gold-border/30 shadow-md flex flex-col gap-space-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-surface-variant pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-burgundy-royal text-gold-radiant flex items-center justify-center shrink-0 shadow-xs">
                <span className="material-symbols-outlined text-[20px]">receipt_long</span>
              </div>
              <div>
                <h3 className="font-title-editorial text-title-editorial text-charcoal-noir text-base font-bold">
                  {LABELS[language].priceBreakdownTitle}
                </h3>
                <p className="font-body-sm text-body-sm text-charcoal-muted text-[11px]">
                  {LABELS[language].priceBreakdownSubtitle}
                </p>
              </div>
            </div>
            <span className="self-start sm:self-auto px-3 py-1 bg-burgundy-royal/10 text-burgundy-royal font-label-caps text-[10px] rounded-full font-bold uppercase tracking-wider border border-burgundy-royal/20">
              {selectedBox.name}
            </span>
          </div>

          <div className="flex flex-col divide-y divide-surface-variant/60 text-xs text-charcoal-noir">
            {/* 1. Base Coffret */}
            <div className="py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-gold-burnished text-[18px]">featured_seasonal_and_gifts</span>
                <div>
                  <span className="font-semibold block">{selectedBox.name}</span>
                  <span className="text-[10px] text-charcoal-muted">{LABELS[language].boxVessel}</span>
                </div>
              </div>
              <span className="font-mono font-bold text-burgundy-royal text-sm">{formatPrice(selectedBox.price)}</span>
            </div>

            {/* 2. Compartment Items */}
            <div className="py-2.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-gold-burnished text-[18px]">inventory_2</span>
                  <span className="font-semibold">{LABELS[language].berthDelicacies} ({numChosen}/{boxCapacity} Allocated)</span>
                </div>
                <span className="font-mono font-bold text-burgundy-royal text-sm">{formatPrice(itemsTotal)}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-6 pt-1 text-[11px]">
                {resolvedCompartments.map((comp, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-surface-container-low px-2.5 py-1.5 rounded-[10px]">
                    <span className="truncate text-charcoal-muted">
                      Berth {idx + 1}: <strong className="text-charcoal-noir">{comp ? comp.name : 'Complimentary Empty Berth'}</strong>
                    </span>
                    <span className="font-mono font-medium shrink-0 ml-2">
                      {comp ? formatPrice(comp.price) : formatPrice(0)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Stationery & Calligraphy */}
            <div className="py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-gold-burnished text-[18px]">draw</span>
                <div>
                  <span className="font-semibold block">
                    {stationerySeal === 'wax' ? LABELS[language].waxLetterTitle : LABELS[language].goldCardTitle}
                  </span>
                  <span className="text-[10px] text-charcoal-muted">
                    {LABELS[language].stationeryCalligraphy} • {recipientName ? `Dedicated to ${recipientName}` : 'No Dedication'}
                  </span>
                </div>
              </div>
              <span className="font-mono font-bold text-burgundy-royal text-sm">
                {sealPrice > 0 ? `+ ${formatPrice(sealPrice)}` : LABELS[language].complimentary}
              </span>
            </div>

            {/* 4. Presentation Ribbon */}
            <div className="py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-gold-burnished text-[18px]">styler</span>
                <div>
                  <span className="font-semibold block">
                    {ribbon === 'burgundy' ? LABELS[language].ribbonBurgundy : LABELS[language].ribbonGold}
                  </span>
                  <span className="text-[10px] text-charcoal-muted">{LABELS[language].finishingRibbon}</span>
                </div>
              </div>
              <span className="font-mono font-bold text-emerald-700 text-xs uppercase">
                {LABELS[language].complimentary}
              </span>
            </div>

            {/* 5. Courier Dispatch */}
            <div className="py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-gold-burnished text-[18px]">local_shipping</span>
                <div>
                  <span className="font-semibold block">
                    {boxShipping > 0 ? 'Bespoke White-Glove Transit' : 'Royal Chilled Courier Dispatch'}
                  </span>
                  <span className="text-[10px] text-charcoal-muted">{LABELS[language].dispatchPreservation}</span>
                </div>
              </div>
              <span className={`font-mono font-bold text-sm ${boxShipping > 0 ? 'text-burgundy-royal' : 'text-emerald-700 uppercase text-xs'}`}>
                {boxShipping > 0 ? `+ ${formatPrice(boxShipping)}` : LABELS[language].complimentary}
              </span>
            </div>

            {/* Total Grand Row */}
            <div className="pt-3 pb-1 flex items-center justify-between bg-burgundy-royal/5 -mx-3 sm:-mx-6 px-3 sm:px-6 rounded-b-[14px] border-t-2 border-[#D4AF37]/40">
              <div className="flex flex-col">
                <span className="font-title-editorial text-title-editorial font-bold text-burgundy-royal text-sm uppercase tracking-wider">
                  {LABELS[language].grandTotal}
                </span>
                <span className="text-[10px] text-charcoal-muted">
                  All inclusions, white-glove packaging &amp; dispatch included
                </span>
              </div>
              <span className="font-headline-sm text-headline-sm text-burgundy-royal font-bold font-mono">
                {formatPrice(totalPrice)}
              </span>
            </div>
          </div>
        </section>

        {/* Sticky Luxury Checkout Ribbon */}
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md border-t border-surface-variant px-4 sm:px-6 lg:px-8 py-3 shadow-2xl">
          <div className="w-full max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex flex-col">
              <span className="font-label-caps text-label-caps text-charcoal-muted uppercase text-[9px]">Sultan Bespoke Total</span>
              <div className="flex items-baseline gap-1.5">
                <span className="font-headline-sm text-headline-sm text-burgundy-royal font-bold">{formatPrice(totalPrice)}</span>
                <span className="text-[10px] text-charcoal-muted font-sans font-medium">({selectedBox.name})</span>
              </div>
            </div>
            <button
              onClick={handleAddToCart}
              className="px-6 py-2.5 bg-burgundy-royal text-gold-antique hover:bg-burgundy-deep rounded-[14px] font-label-button text-xs font-bold uppercase tracking-wider shadow-md transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
              <span>Reserve &amp; Add To Bag</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default GiftBox;
