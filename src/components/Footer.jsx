import React from 'react';
import { Link } from 'react-router-dom';
import { useLocalization } from '../context/LocalizationContext';
import { useStorefrontSettings } from '../hooks/useStorefrontSettings';
import { useStoreConfig } from '../context/StoreConfigContext';

// Fallback curated boutique salons matching screenshot
const DEFAULT_SALONS = [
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
  },
  {
    id: 'salon-3',
    nameEn: 'The LULU Mall Flagship',
    nameAr: 'متجر لولو مول الرئيسي',
    locationEn: 'Food floor, first floor',
    locationAr: 'طابق المأكولات، الطابق الأول',
    hoursEn: 'Daily: 10:00 AM – 11:00 PM',
    hoursAr: 'يومياً: 10:00 صباحاً – 11:00 مساءً',
    phone: '+971 4 000 0000',
    isActive: true
  }
];

const Footer = () => {
  const { language, isRTL } = useLocalization();
  const { settings } = useStorefrontSettings();
  const { storeConfig } = useStoreConfig();

  const storeName = storeConfig?.identity?.name || 'ZSW_Watches';
  const originCity = storeConfig?.identity?.originCity || 'DUBAI';
  const supportEmail = storeConfig?.identity?.contactEmail || settings?.conciergeEmail || 'concierge@zsw_watches.dev';
  const supportPhone = storeConfig?.identity?.contactPhone || settings?.vipHotline || '+971 4 800 WATCHES';
  const whatsappNum = storeConfig?.identity?.whatsappNumber || settings?.whatsappNumber || '+971 50 123 4567';
  const flagshipAddr = storeConfig?.identity?.physicalAddress || settings?.flagshipAddress || 'Boulevard Plaza Tower 1, Downtown Dubai';

  const salons = (settings?.boutiqueSalons && settings.boutiqueSalons.length > 0)
    ? settings.boutiqueSalons.filter(s => s.isActive !== false)
    : DEFAULT_SALONS;

  const cleanPhone = (phone) => (phone || '').replace(/[^0-9+]/g, '');

  return (
    <footer 
      className="w-full text-cream-alabaster border-t border-gold-border/20 pt-14 pb-8 px-6 sm:px-8 lg:px-12 transition-colors"
      style={{ backgroundColor: 'var(--theme-footer-bg, #151214)' }}
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        {/* Main 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* ============================================================== */}
          {/* COLUMN 1: Brand Biography, Contacts & Socials (4 Cols)        */}
          {/* ============================================================== */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="font-headline-sm text-lg sm:text-xl font-bold tracking-tight text-gold-burnished font-theme-headline">
                {storeName}
              </span>
              <span className="text-gold-burnished/60 text-xs font-serif">• {originCity}</span>
            </div>

            <p className="text-xs text-charcoal-muted leading-relaxed font-body-sm max-w-sm">
              {language === 'AR'
                ? 'قيمون على عسل السدر الدوعني الملكي النادر، والتمور المحشوة المصنوعة يدوياً، والعطور الإمبراطورية الفاخرة. تقدم من دبي عبر توصيل مبرد بمعايير القصور الملكية.'
                : 'Curators of royal Yemeni Sidr Do\'ani honey, artisanal stuffed Medjool dates, and imperial perfumes. Handcrafted in Dubai and delivered across the UAE with temperature-controlled white-glove transit.'}
            </p>

            {/* Dynamic Contacts */}
            <div className="flex flex-col gap-2 text-xs text-charcoal-muted mt-2">
              <div className="flex items-start gap-2.5">
                <span className="text-rose-400 text-sm">📍</span>
                <span>
                  {language === 'AR' && settings?.flagshipAddressArabic
                    ? settings.flagshipAddressArabic
                    : flagshipAddr}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-rose-400 text-sm">📞</span>
                <a href={`tel:${cleanPhone(supportPhone)}`} className="hover:text-gold-radiant transition-colors">
                  {supportPhone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-charcoal-muted text-sm">✉️</span>
                <a href={`mailto:${supportEmail}`} className="hover:text-gold-radiant transition-colors">
                  {supportEmail}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-emerald-400 text-sm">💬</span>
                <a href={`https://wa.me/${cleanPhone(whatsappNum)}`} target="_blank" rel="noopener noreferrer" className="hover:text-gold-radiant transition-colors">
                  {whatsappNum}
                </a>
              </div>
            </div>

            {/* Circular Social Icons */}
            <div className="flex items-center gap-2.5 mt-3">
              <a
                href={settings?.instagramUrl || 'https://instagram.com/alsultan_luxury'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-[#201a1e] border border-gold-border/30 flex items-center justify-center text-gold-burnished hover:text-white hover:border-gold-burnished transition-all"
                aria-label="Instagram"
              >
                <span className="material-symbols-outlined text-[16px]">photo_camera</span>
              </a>
              <a
                href={settings?.facebookUrl || 'https://facebook.com/alsultan.webstore'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-[#201a1e] border border-gold-border/30 flex items-center justify-center text-gold-burnished hover:text-white hover:border-gold-burnished transition-all"
                aria-label="Website"
              >
                <span className="material-symbols-outlined text-[16px]">language</span>
              </a>
              <a
                href={settings?.twitterUrl || 'https://x.com/alsultan_ae'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-[#201a1e] border border-gold-border/30 flex items-center justify-center text-gold-burnished hover:text-white hover:border-gold-burnished transition-all"
                aria-label="Twitter / X"
              >
                <span className="material-symbols-outlined text-[16px]">alternate_email</span>
              </a>
              <a
                href={`https://wa.me/${cleanPhone(settings?.whatsappNumber || '+971 50 123 4567')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-[#201a1e] border border-gold-border/30 flex items-center justify-center text-emerald-400 hover:text-white hover:border-emerald-400 transition-all"
                aria-label="WhatsApp"
              >
                <span className="material-symbols-outlined text-[16px]">chat</span>
              </a>
            </div>
          </div>

          {/* ============================================================== */}
          {/* COLUMN 2: Royal Portfolios (2.5 Cols)                         */}
          {/* ============================================================== */}
          <div className="lg:col-span-2.5 flex flex-col gap-3">
            <span className="text-xs font-bold text-gold-burnished uppercase tracking-widest mb-1">
              {language === 'AR' ? 'المجموعات الملكية' : 'ROYAL PORTFOLIOS'}
            </span>
            <Link to="/collections?category=Honey" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-xs text-charcoal-muted hover:text-gold-radiant transition-colors font-body-sm">
              {language === 'AR' ? 'عسل السدر الملكي' : 'Royal Honey'}
            </Link>
            <Link to={`/collections?category=${encodeURIComponent('Dates & Sweets')}`} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-xs text-charcoal-muted hover:text-gold-radiant transition-colors font-body-sm">
              {language === 'AR' ? 'تمور وحلويات فاخرة' : 'Gourmet Dates & Sweets'}
            </Link>
            <Link to="/gift-box" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-xs text-charcoal-muted hover:text-gold-radiant transition-colors font-body-sm">
              {language === 'AR' ? 'صناديق الهدايا المخملية' : 'Monogrammed Velvet Coffrets'}
            </Link>
            <Link to="/collections?category=Spices" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-xs text-charcoal-muted hover:text-gold-radiant transition-colors font-body-sm">
              {language === 'AR' ? 'العود ودهن العنبر التراثي' : 'Imperial Oud & Heritage Attars'}
            </Link>
            <Link to="/collections" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-xs text-charcoal-muted hover:text-gold-radiant transition-colors font-body-sm">
              {language === 'AR' ? 'كامل التشكيلات' : 'All Royal Reserves'}
            </Link>
          </div>

          {/* ============================================================== */}
          {/* COLUMN 3: Client Services (2.5 Cols)                          */}
          {/* ============================================================== */}
          <div className="lg:col-span-2.5 flex flex-col gap-3">
            <span className="text-xs font-bold text-gold-burnished uppercase tracking-widest mb-1">
              {language === 'AR' ? 'خدمات العملاء' : 'CLIENT SERVICES'}
            </span>
            <Link to="/concierge" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-xs text-charcoal-muted hover:text-gold-radiant transition-colors font-body-sm">
              {language === 'AR' ? 'الكونسيرج الخاص' : 'VIP Concierge'}
            </Link>
            <Link to="/account/orders" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-xs text-charcoal-muted hover:text-gold-radiant transition-colors font-body-sm">
              {language === 'AR' ? 'سجل الطلبات' : 'My Orders'}
            </Link>
            <Link to="/account" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-xs text-charcoal-muted hover:text-gold-radiant transition-colors font-body-sm">
              {language === 'AR' ? 'حسابي الملكي' : 'My Account'}
            </Link>
            <Link to="/wishlist" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-xs text-charcoal-muted hover:text-gold-radiant transition-colors font-body-sm">
              {language === 'AR' ? 'قائمة الأمنيات الملكية' : 'Personal Vault / Wishlist'}
            </Link>
            <Link to="/cart" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-xs text-charcoal-muted hover:text-gold-radiant transition-colors font-body-sm">
              {language === 'AR' ? 'حقيبة المشتريات' : 'Shopping Bag'}
            </Link>
          </div>

          {/* ============================================================== */}
          {/* COLUMN 4: Boutique Salons (3 Cols)                            */}
          {/* ============================================================== */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            <span className="text-xs font-bold text-gold-burnished uppercase tracking-widest mb-1">
              {language === 'AR' ? 'صالات العرض والصالونات' : 'BOUTIQUE SALONS'}
            </span>

            {/* Dynamic Salon Cards */}
            <div className="flex flex-col gap-3">
              {salons.map((salon) => (
                <div
                  key={salon.id}
                  className="bg-[#201a1e] border border-gold-border/25 rounded-xl p-3 flex flex-col gap-1 shadow-xs hover:border-gold-burnished/50 transition-colors"
                >
                  <strong className="text-xs font-bold text-white block">
                    {language === 'AR' && salon.nameAr ? salon.nameAr : salon.nameEn}
                  </strong>
                  <span className="text-[11px] text-charcoal-muted block">
                    {language === 'AR' && salon.locationAr ? salon.locationAr : salon.locationEn}
                  </span>
                  <span className="text-[10px] text-gold-radiant block font-medium">
                    {language === 'AR' && salon.hoursAr ? salon.hoursAr : salon.hoursEn}
                  </span>
                  {salon.phone && (
                    <a
                      href={`tel:${cleanPhone(salon.phone)}`}
                      className="text-[11px] text-charcoal-muted hover:text-gold-radiant transition-colors flex items-center gap-1 mt-0.5"
                    >
                      <span>☎</span>
                      <span>{salon.phone}</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & City Tags */}
        <div className="border-t border-gold-border/20 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-charcoal-muted">
          <span>
            © 2026 {storeName}. {language === 'AR' ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}
          </span>
          <span className="font-label-caps text-gold-burnished/80 tracking-widest uppercase">
            DUBAI • ABU DHABI • RIYADH • DOHA
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
