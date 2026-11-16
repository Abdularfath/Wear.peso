import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useLocalization } from '../context/LocalizationContext';
import { useSiteContent } from '../hooks/useSiteContent';

const Footer = () => {
  const { language, currency, setCurrency } = useLocalization();
  const { content } = useSiteContent();
  const [email, setEmail] = useState('');
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }
    toast.success(`Thank you for subscribing to ${content?.identity?.name || 'our'} collections.`);
    setEmail('');
  };

  const countries = [
    { country: 'India', flag: '🇮🇳', currency: 'USD' },
    { country: 'United Arab Emirates', flag: '🇦🇪', currency: 'AED' },
    { country: 'United States', flag: '🇺🇸', currency: 'USD' },
    { country: 'United Kingdom', flag: '🇬🇧', currency: 'GBP' },
    { country: 'European Union', flag: '🇪🇺', currency: 'EUR' },
    { country: 'Saudi Arabia', flag: '🇸🇦', currency: 'SAR' },
  ];

  const currentCountry = countries.find(c => c.currency === currency) || countries[0];

  return (
    <footer className="w-full bg-[#DFDDD1] text-[#111111] font-sans border-t border-[#D5D1C3] relative">
      {/* ============================================================== */}
      {/* 1. TOP PROCLAMATION / STATEMENT BANNER                        */}
      {/* ============================================================== */}
      <div className="w-full bg-white border-b border-[#D5D1C3] py-9 px-4 sm:px-8 text-center">
        <p className="font-caslon text-xl sm:text-2xl lg:text-[25px] text-[#111111] max-w-5xl mx-auto leading-relaxed font-normal">
          {content?.footer?.mergerBanner || content?.editorial?.experienceSection?.description || (
            `${content?.identity?.name || 'Your Store'} merges world-class horology and authenticated luxury watchmaking for a new era in fine timepieces.`
          )}
        </p>
      </div>

      {/* ============================================================== */}
      {/* 2. MAIN FOOTER BODY (Warm Linen Palette: #DFDDD1)               */}
      {/* ============================================================== */}
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14 pt-14 pb-12">
        {/* Centered Brand Typographic Emblem & Heritage Tag */}
        <div className="flex items-center justify-center gap-5 sm:gap-7 mb-14 sm:mb-16">
          {content?.branding?.logoUrl ? (
            <div className="flex items-center gap-6">
              <img
                src={content.branding.logoUrl}
                alt={content?.identity?.name || 'Your Store Logo'}
                className="h-12 sm:h-14 object-contain"
              />
              <div className="h-12 sm:h-14 w-[1.5px] bg-[#111111]/60"></div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-caslon font-bold text-3xl sm:text-4xl text-[#111111] leading-none tracking-tight">
                  {content?.identity?.establishedYear || '2026'}
                </span>
                <span className="font-caslon text-[11px] sm:text-xs font-semibold tracking-widest text-[#111111] uppercase leading-none">
                  {content?.identity?.anniversaryText || 'ATELIER'}
                </span>
              </div>
            </div>
          ) : (
            <>
              {/* Left: Dynamic Brand Crest / Name */}
              <div className="flex flex-col items-center">
                <span className="font-caslon italic text-sm sm:text-base text-[#222222] leading-none mb-0.5">
                  {content?.branding?.crestPrefix || 'Your'}
                </span>
                <span className="font-caslon font-bold text-4xl sm:text-5xl text-[#111111] leading-none tracking-tight">
                  {content?.branding?.crestYear || 'Store'}
                </span>
                <span className="font-caslon italic text-sm sm:text-base text-[#222222] leading-none mt-1">
                  {content?.branding?.crestSuffix || 'Atelier'}
                </span>
              </div>

              {/* Vertical Divider Line */}
              <div className="h-14 sm:h-16 w-[1.5px] bg-[#111111]/75"></div>

              {/* Right: Established Year / Emblem */}
              <div className="flex items-baseline gap-1.5">
                <span className="font-caslon font-bold text-4xl sm:text-5xl text-[#111111] leading-none tracking-tight">
                  {content?.identity?.establishedYear || '2026'}
                </span>
                <span className="font-caslon text-[11px] sm:text-xs font-semibold tracking-widest text-[#111111] uppercase leading-none">
                  {content?.identity?.anniversaryText || 'ATELIER'}
                </span>
              </div>
            </>
          )}
        </div>

        {/* 5-Column Navigation Grid Matching Reference Image 3 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 pb-14 border-b border-[#C8C5B9]">
          {/* Column 1: COLLECT WITH US & REGION / CURRENCY */}
          <div className="flex flex-col">
            <h4 className="font-blanka text-[11px] font-bold tracking-[0.16em] uppercase text-[#111111] mb-3">
              COLLECT WITH US
            </h4>
            <p className="text-[12.5px] text-[#444444] leading-relaxed mb-4">
              Insider updates on our latest collections, invites to private events, and other personalized offerings in your inbox.
            </p>

            <form onSubmit={handleSubscribe} className="flex flex-col gap-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full bg-transparent border border-[#888888] rounded-[2px] px-3.5 py-2.5 text-xs text-[#111111] placeholder-[#666666] focus:outline-none focus:border-[#111111] transition-colors"
              />
              <button
                type="submit"
                className="w-full py-2.5 bg-[#111111] hover:bg-[#2C2A29] text-white rounded-[2px] text-[11px] font-blanka font-bold uppercase tracking-widest transition-colors cursor-pointer"
              >
                SUBSCRIBE
              </button>
            </form>

            {/* Region & Currency Selector */}
            <div className="mt-7 pt-2 relative">
              <h5 className="font-blanka text-[10px] font-bold tracking-[0.16em] uppercase text-[#111111] mb-2">
                REGION &amp; CURRENCY
              </h5>
              <button
                type="button"
                onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
                className="w-full inline-flex items-center justify-between px-3.5 py-2 bg-transparent border border-[#888888] rounded-[2px] text-xs font-medium text-[#111111] cursor-pointer hover:border-[#111111] transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className="text-base">{currentCountry.flag}</span>
                  <span className="text-[12px]">{currentCountry.country} - {currentCountry.currency}</span>
                </div>
                <span className="material-symbols-outlined text-[18px] text-[#555555]">
                  {isCurrencyDropdownOpen ? 'arrow_drop_up' : 'arrow_drop_down'}
                </span>
              </button>

              {isCurrencyDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#D5D1C3] rounded shadow-lg py-1 z-30 animate-in fade-in duration-100">
                  {countries.map(c => (
                    <button
                      key={c.country}
                      type="button"
                      onClick={() => {
                        setCurrency(c.currency);
                        setIsCurrencyDropdownOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs flex items-center justify-between hover:bg-[#F4F2EB] text-[#111111] transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <span>{c.flag}</span>
                        <span>{c.country}</span>
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#8B5A2B]">{c.currency}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Column 2: ABOUT US */}
          <div className="flex flex-col">
            <h4 className="font-blanka text-[11px] font-bold tracking-[0.16em] uppercase text-[#111111] mb-3">
              ABOUT US
            </h4>
            <ul className="flex flex-col gap-2.5 text-[12.5px] text-[#444444]">
              <li><Link to="/collections" className="hover:text-[#111111] hover:underline transition-colors">Our Story</Link></li>
              <li><Link to="/collections" className="hover:text-[#111111] hover:underline transition-colors">Our Team</Link></li>
              <li><Link to="/collections" className="hover:text-[#111111] hover:underline transition-colors">Locations</Link></li>
              <li><Link to="/collections" className="hover:text-[#111111] hover:underline transition-colors">Careers</Link></li>
              <li><Link to="/collections" className="hover:text-[#111111] hover:underline transition-colors">Press</Link></li>
            </ul>
          </div>

          {/* Column 3: SERVICES */}
          <div className="flex flex-col">
            <h4 className="font-blanka text-[11px] font-bold tracking-[0.16em] uppercase text-[#111111] mb-3">
              SERVICES
            </h4>
            <ul className="flex flex-col gap-2.5 text-[12.5px] text-[#444444]">
              <li><Link to="/collections" className="hover:text-[#111111] hover:underline transition-colors">Sell Your Watch</Link></li>
              <li><Link to="/collections" className="hover:text-[#111111] hover:underline transition-colors">Trade Your Watch</Link></li>
              <li><Link to="/collections" className="hover:text-[#111111] hover:underline transition-colors">Jewelry Services</Link></li>
              <li><Link to="/collections" className="hover:text-[#111111] hover:underline transition-colors">Extended Care</Link></li>
              <li><Link to="/collections" className="hover:text-[#111111] hover:underline transition-colors">WonderCare</Link></li>
            </ul>
          </div>

          {/* Column 4: SUPPORT */}
          <div className="flex flex-col">
            <h4 className="font-blanka text-[11px] font-bold tracking-[0.16em] uppercase text-[#111111] mb-3">
              SUPPORT
            </h4>
            <ul className="flex flex-col gap-2.5 text-[12.5px] text-[#444444]">
              <li><Link to="/collections" className="hover:text-[#111111] hover:underline transition-colors">Contact Us</Link></li>
              <li><Link to="/collections" className="hover:text-[#111111] hover:underline transition-colors">FAQs</Link></li>
              <li><Link to="/collections" className="hover:text-[#111111] hover:underline transition-colors">Shipping</Link></li>
              <li><Link to="/collections" className="hover:text-[#111111] hover:underline transition-colors">Returns &amp; Exchanges</Link></li>
              <li><Link to="/collections" className="hover:text-[#111111] hover:underline transition-colors">Warranties &amp; Repairs</Link></li>
            </ul>
          </div>

          {/* Column 5: FOLLOW US & EXPLORE OUR APP */}
          <div className="flex flex-col">
            <h4 className="font-blanka text-[11px] font-bold tracking-[0.16em] uppercase text-[#111111] mb-3">
              FOLLOW US
            </h4>
            
            {/* Social Icons Row (Instagram, YouTube, Facebook, Pinterest) */}
            <div className="flex items-center gap-3.5 mb-6 text-[#111111]">
              {/* Instagram */}
              <a
                href={content?.footer?.socialLinks?.instagram || "https://www.instagram.com/"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-7 h-7 rounded-full border border-[#888888] flex items-center justify-center hover:border-[#111111] hover:text-[#8B5A2B] transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>

              {/* YouTube */}
              <a
                href={content?.footer?.socialLinks?.youtube || "https://www.youtube.com/"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-7 h-7 rounded-full border border-[#888888] flex items-center justify-center hover:border-[#111111] hover:text-[#8B5A2B] transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>

              {/* Facebook */}
              <a
                href={content?.footer?.socialLinks?.facebook || "https://www.facebook.com/"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-7 h-7 rounded-full border border-[#888888] flex items-center justify-center hover:border-[#111111] hover:text-[#8B5A2B] transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>

              {/* Pinterest */}
              <a
                href={content?.footer?.socialLinks?.pinterest || "https://www.pinterest.com/"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Pinterest"
                className="w-7 h-7 rounded-full border border-[#888888] flex items-center justify-center hover:border-[#111111] hover:text-[#8B5A2B] transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0a12 12 0 0 0-4.37 23.18c-.05-.98-.1-2.48.02-3.55l.7-6.02s-.18-.36-.18-.88c0-.82.48-1.44 1.07-1.44.5 0 .75.38.75.84 0 .5-.32 1.27-.49 1.97-.14.6.3 1.09.89 1.09 1.07 0 1.9-1.13 1.9-2.76 0-1.44-1.04-2.45-2.52-2.45-1.72 0-2.73 1.29-2.73 2.62 0 .52.2 1.08.45 1.38.05.06.06.11.04.18l-.17.7c-.03.11-.1.15-.22.1-1.06-.49-1.72-2.03-1.72-3.27 0-2.66 1.93-5.1 5.58-5.1 2.93 0 5.21 2.09 5.21 4.88 0 2.91-1.83 5.25-4.38 5.25-.86 0-1.66-.45-1.93-.98l-.53 2.01c-.19.74-.7 1.66-1.04 2.22A12.01 12.01 0 1 0 12 0z"/>
                </svg>
              </a>
            </div>

            {/* Explore Our App Section */}
            <h5 className="font-blanka text-[11px] font-bold tracking-[0.16em] uppercase text-[#111111] mb-2.5">
              Explore Our App
            </h5>

            <div className="flex flex-col gap-2 max-w-[150px]">
              {/* Apple App Store Badge */}
              <a
                href="https://apps.apple.com"
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-black hover:bg-[#222222] text-white rounded-[5px] px-3 py-1.5 shadow-xs transition-colors"
              >
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 170 170">
                    <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.08-7.63-7.91-11.83-14.5-5.38-8.4-9.67-18.06-12.87-28.98-3.2-10.92-4.8-21.46-4.8-31.62 0-14.32 3.59-26.06 10.77-35.21 7.18-9.15 16.32-13.88 27.42-14.2 4.13 0 9.07 1.16 14.82 3.48 5.75 2.32 9.69 3.54 11.83 3.66 1.83 0 5.86-1.28 12.09-3.84 6.23-2.56 11.44-3.72 15.63-3.48 11.39.73 20.48 4.7 27.27 11.92 6.79 7.22 11.08 16.14 12.87 26.76-10.28 6.23-15.34 14.88-15.18 25.95.16 8.7 3.49 16.03 10 21.99 6.51 5.96 14.25 9.49 23.23 10.59-2.45 7.18-5.32 14.42-8.6 21.72zM119.22 33.15c0-7.25 2.61-14.18 7.83-20.79 5.22-6.61 11.75-10.97 19.59-13.08.77 8.04-1.6 15.42-7.11 22.14-5.51 6.72-12.27 10.92-20.31 11.73z"/>
                  </svg>
                  <div className="flex flex-col text-left leading-tight">
                    <span className="text-[7.5px] uppercase text-gray-300 tracking-wider">Download on the</span>
                    <span className="text-[11px] font-semibold text-white">App Store</span>
                  </div>
                </div>
              </a>

              {/* Google Play Store Badge */}
              <a
                href="https://play.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-black hover:bg-[#222222] text-white rounded-[5px] px-3 py-1.5 shadow-xs transition-colors"
              >
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M3.6 1.8L13.8 12 3.6 22.2c-.4-.4-.6-1-.6-1.8V3.6c0-.8.2-1.4.6-1.8z"/>
                    <path fill="#34A853" d="M17.2 8.6L13.8 12l3.4 3.4 3.8-2.2c1.1-.6 1.1-1.7 0-2.4l-3.8-2.2z"/>
                    <path fill="#EA4335" d="M3.6 22.2l10.2-10.2 3.4 3.4-11.4 6.6c-.8.4-1.6.4-2.2.2z"/>
                    <path fill="#FBBC05" d="M3.6 1.8C4.2 1.6 5 1.6 5.8 2l11.4 6.6-3.4 3.4L3.6 1.8z"/>
                  </svg>
                  <div className="flex flex-col text-left leading-tight">
                    <span className="text-[7.5px] uppercase text-gray-300 tracking-wider">GET IT ON</span>
                    <span className="text-[11px] font-semibold text-white">Google Play</span>
                  </div>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 3. BOTTOM LEGAL BAR & COPYRIGHT                                */}
        {/* ============================================================== */}
        <div className="pt-8 flex flex-col items-center justify-center gap-4 text-center">
          {/* Legal Links */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-[#555555]">
            <Link to="/collections" className="hover:text-[#111111] transition-colors">Accessibility</Link>
            <Link to="/collections" className="hover:text-[#111111] transition-colors">Manage Cookies</Link>
            <Link to="/collections" className="hover:text-[#111111] transition-colors">Privacy Policy</Link>
            <Link to="/collections" className="hover:text-[#111111] transition-colors">Terms &amp; Conditions</Link>
            <Link to="/collections" className="hover:text-[#111111] transition-colors">SiteMap</Link>
          </div>

          {/* Copyright Line */}
          <p className="text-xs text-[#555555]">
            {content?.footer?.copyright || `© ${new Date().getFullYear()} ${content?.identity?.name || 'Your Store'}. All Rights Reserved.`}
          </p>
        </div>
      </div>

      {/* Floating Concierge / Help Desk Button (Matching Reference Image 3 bottom right) */}
      <aside aria-label="Customer Support Desk" className="fixed bottom-6 right-6 z-40">
        <button
          type="button"
          onClick={() => {
            const phone = (content?.contact?.phone || '+18668535388').replace(/[^0-9+]/g, '');
            window.location.href = `tel:${phone}`;
          }}
          className="w-16 h-16 rounded-full flex flex-col items-center justify-center p-1.5 shadow-lg border border-[#B3AFA1] bg-[#DFDDD1] hover:bg-[#D5D1C3] text-[#111111] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px] text-[#222222] mb-0.5">room_service</span>
          <span className="font-blanka text-[8px] font-bold tracking-wider text-[#222222] uppercase leading-none">HELP DESK</span>
        </button>
      </aside>
    </footer>
  );
};

export default Footer;
