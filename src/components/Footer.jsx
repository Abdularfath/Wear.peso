import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useLocalization } from '../context/LocalizationContext';
import { useSiteContent } from '../hooks/useSiteContent';

const GLOBAL_LOUNGES = [
  { city: 'New York City', address: 'Madison Avenue Penthouse, New York, NY 10022', phone: '+1 (212) 465-2255' },
  { city: 'Philadelphia', address: 'Rittenhouse Square, Philadelphia, PA 19103', phone: '+1 (866) 853-5388' },
  { city: 'Geneva', address: 'Rue du Rhône 42, 1204 Genève, Switzerland', phone: '+41 22 819 94 00' },
  { city: 'Zurich', address: 'Bahnhofstrasse 28, 8001 Zürich, Switzerland', phone: '+41 44 214 60 00' },
  { city: 'Dubai (DIFC)', address: 'Gate Village, Building 3, Podium Level, DIFC, UAE', phone: '+971 4 800 92824' },
  { city: 'Hong Kong', address: 'Two International Finance Centre, Central, HK', phone: '+852 3018 3045' },
  { city: 'Singapore', address: 'Marina Bay Financial Centre Tower 1, Singapore', phone: '+65 6817 8390' }
];

const Footer = () => {
  const { language, isRTL } = useLocalization();
  const { content } = useSiteContent();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const activeLounges = content?.contact?.lounges?.filter(l => l.isActive !== false) || GLOBAL_LOUNGES;

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }
    setSubscribed(true);
    toast.success(`Welcome to ${content?.footer?.newsletterTitle || 'The 1916 Collector Circle'}. Confirmation sent.`);
    setEmail('');
  };

  return (
    <footer className="w-full bg-[#060709] text-white border-t border-white/10 pt-16 pb-12 px-4 sm:px-8 lg:px-12">
      <div className="max-w-[1440px] mx-auto flex flex-col gap-14">
        {/* ============================================================== */}
        {/* TOP TIER: PRIVATE COLLECTOR CIRCLE NEWSLETTER                  */}
        {/* ============================================================== */}
        <div className="bg-[#111215] border border-white/10 p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 flex flex-col gap-2">
            <span className="font-blanka text-xs uppercase tracking-[0.25em] text-[#C5A880] font-bold">
              {content?.footer?.newsletterTitle || 'THE 1916 COLLECTOR CIRCLE'}
            </span>
            <h3 className="font-caslon text-2xl sm:text-3xl text-white font-medium">
              {content?.footer?.newsletterSubtitle || 'Private Drops, Market Insights & Salon Invitations'}
            </h3>
            <p className="text-xs sm:text-sm text-[#A1A1A6] max-w-xl leading-relaxed font-blanka">
              Gain exclusive first-look access to newly authenticated vault arrivals, editorial analyses from horological experts, and private invitations to our global collector lounges.
            </p>
          </div>

          <div className="lg:col-span-5">
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address..."
                className="flex-1 bg-[#16171B] border border-white/20 px-4 py-3 text-xs sm:text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#C5A880] font-blanka"
              />
              <button
                type="submit"
                className="py-3 px-6 bg-[#C5A880] hover:bg-[#B38E5D] text-black text-xs font-blanka font-bold uppercase tracking-widest transition-colors cursor-pointer whitespace-nowrap"
              >
                JOIN CIRCLE
              </button>
            </form>
            <span className="text-[10px] text-[#636366] mt-2 block font-blanka">
              By subscribing, you agree to The 1916 Company Terms & Privacy Policy. Unsubscribe at any time.
            </span>
          </div>
        </div>

        {/* ============================================================== */}
        {/* MIDDLE TIER: 4-COLUMN LUXURY DIRECTORY                         */}
        {/* ============================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 text-xs font-blanka">
          {/* Column 1: Watches & Maisons */}
          <div className="flex flex-col gap-3">
            <h4 className="text-[11px] font-bold tracking-[0.2em] text-[#C5A880] uppercase border-b border-white/10 pb-2">
              WATCHES & MAISONS
            </h4>
            <ul className="flex flex-col gap-2.5 text-[#A1A1A6]">
              <li><Link to="/collections" className="hover:text-white transition-colors">Certified Pre-Owned Watches</Link></li>
              <li><Link to="/collections?search=Rolex" className="hover:text-white transition-colors">Rolex Certified Pre-Owned (CPO)</Link></li>
              <li><Link to="/collections?search=Patek" className="hover:text-white transition-colors">Patek Philippe Timepieces</Link></li>
              <li><Link to="/collections?search=Audemars" className="hover:text-white transition-colors">Audemars Piguet Royal Oak</Link></li>
              <li><Link to="/collections?category=Chronographs" className="hover:text-white transition-colors">Motorsport & Aviation Chronographs</Link></li>
              <li><Link to="/collections?category=Grand%20Complications" className="hover:text-white transition-colors">Grand Complications & Tourbillons</Link></li>
              <li><Link to="/collections?category=Modern%20Independents" className="hover:text-white transition-colors">Modern Independent Watchmakers</Link></li>
              <li><Link to="/collections?category=Accessories" className="hover:text-white transition-colors">Precision Watch Winders & Cases</Link></li>
            </ul>
          </div>

          {/* Column 2: Services & Valuation */}
          <div className="flex flex-col gap-3">
            <h4 className="text-[11px] font-bold tracking-[0.2em] text-[#C5A880] uppercase border-b border-white/10 pb-2">
              COLLECTOR SERVICES
            </h4>
            <ul className="flex flex-col gap-2.5 text-[#A1A1A6]">
              <li><Link to="/collections" className="hover:text-white transition-colors">Sell Your Watch (Instant Quote)</Link></li>
              <li><Link to="/collections" className="hover:text-white transition-colors">Trade-In & Portfolio Equity</Link></li>
              <li><Link to="/collections" className="hover:text-white transition-colors">Consignment Advisory</Link></li>
              <li><Link to="/collections" className="hover:text-white transition-colors">Master Horologist Servicing</Link></li>
              <li><Link to="/collections" className="hover:text-white transition-colors">30-Point Authentication Process</Link></li>
              <li><Link to="/collections" className="hover:text-white transition-colors">Affirm 0% APR Financing Options</Link></li>
              <li><Link to="/collections" className="hover:text-white transition-colors">Corporate & Executive Gifting</Link></li>
            </ul>
          </div>

          {/* Column 3: The 1916 Company */}
          <div className="flex flex-col gap-3">
            <h4 className="text-[11px] font-bold tracking-[0.2em] text-[#C5A880] uppercase border-b border-white/10 pb-2">
              ABOUT THE HOUSE
            </h4>
            <ul className="flex flex-col gap-2.5 text-[#A1A1A6]">
              <li><Link to="/collections" className="hover:text-white transition-colors">The 1916 Heritage & Story</Link></li>
              <li><Link to="/collections" className="hover:text-white transition-colors">Global Collector Lounges</Link></li>
              <li><Link to="/collections" className="hover:text-white transition-colors">WatchBox Studios Video Reviews</Link></li>
              <li><Link to="/collections" className="hover:text-white transition-colors">The 1916 Magazine & Journal</Link></li>
              <li><Link to="/account" className="hover:text-white transition-colors">Client Lounge Portal</Link></li>
              <li><Link to="/admin" className="hover:text-white transition-colors">Store Admin Management</Link></li>
            </ul>
          </div>

          {/* Column 4: Client Advisory & Guarantee */}
          <div className="flex flex-col gap-3">
            <h4 className="text-[11px] font-bold tracking-[0.2em] text-[#C5A880] uppercase border-b border-white/10 pb-2">
              CLIENT ADVISORY
            </h4>
            <div className="flex flex-col gap-2 text-[#A1A1A6]">
              <p className="text-white font-bold">Client Concierge Hotline:</p>
              <a href={`tel:${(content?.contact?.phone || '+18668535388').replace(/[^0-9+]/g, '')}`} className="text-[#C5A880] text-sm font-bold hover:underline">
                {content?.contact?.phone || '+1 (866) 853-5388'}
              </a>
              <p className="text-white/60 text-[11px]">Direct WhatsApp: {content?.contact?.whatsapp || '+971 50 123 4567'}</p>
              <p className="text-white/60 text-[11px]">Email: {content?.contact?.email || 'clientadvisor@the1916company.com'}</p>
              <div className="mt-3 p-3 bg-[#111215] border border-white/5 flex flex-col gap-1">
                <span className="text-[#C5A880] font-bold">{content?.guarantees?.defaultWarranty ? 'AUTHENTICATED WARRANTY' : '2-YEAR GLOBAL WARRANTY'}</span>
                <span className="text-[10px] text-[#8E8E93] leading-normal">
                  {content?.guarantees?.defaultWarranty || 'Every pre-owned timepiece is backed by our master watchmaker 24-month mechanical guarantee.'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* OFFICIAL ROLEX JEWELER & AUTHORIZED RETAILER PLAQUE            */}
        {/* ============================================================== */}
        {content?.branding?.rolexFooterPlaque?.enabled !== false && (
          <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#111827] flex items-center justify-center text-[#C5A880] font-serif text-xl font-bold border border-[#C5A880]/40 shadow-xs shrink-0">
                ♛
              </div>
              <div className="flex flex-col">
                <span className="font-caslon text-sm sm:text-base font-semibold tracking-wider text-white">
                  {content?.branding?.rolexFooterPlaque?.title || 'OFFICIAL ROLEX JEWELER & AUTHORIZED RETAILER'}
                </span>
                <span className="text-[11px] font-blanka text-[#A1A1A6]">
                  {content?.branding?.rolexFooterPlaque?.text || 'The 1916 Company is proud to be part of the worldwide network of Official Rolex Jewelers and authorized luxury watchmakers.'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-blanka text-[#A1A1A6]">
              {content?.footer?.socialLinks?.instagram && (
                <a href={content.footer.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-[#C5A880] transition-colors">INSTAGRAM</a>
              )}
              {content?.footer?.socialLinks?.youtube && (
                <>
                  <span>•</span>
                  <a href={content.footer.socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="hover:text-[#C5A880] transition-colors">YOUTUBE</a>
                </>
              )}
              {content?.footer?.socialLinks?.linkedin && (
                <>
                  <span>•</span>
                  <a href={content.footer.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-[#C5A880] transition-colors">LINKEDIN</a>
                </>
              )}
              {content?.footer?.socialLinks?.facebook && (
                <>
                  <span>•</span>
                  <a href={content.footer.socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-[#C5A880] transition-colors">FACEBOOK</a>
                </>
              )}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* GLOBAL COLLECTOR LOUNGES STRIP                                 */}
        {/* ============================================================== */}
        <div className="border-t border-white/10 pt-8 flex flex-col gap-4">
          <span className="text-[11px] font-blanka font-bold tracking-[0.2em] text-[#C5A880] uppercase">
            GLOBAL COLLECTOR LOUNGE NETWORK
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4 text-[11px] font-blanka text-[#8E8E93]">
            {activeLounges.map(l => (
              <div key={l.id || l.city} className="flex flex-col">
                <span className="text-white font-semibold">{l.city}</span>
                <span className="text-[10px] text-[#A1A1A6] truncate">{l.address}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ============================================================== */}
        {/* BOTTOM TIER: COPYRIGHT, LEGAL & CERTIFICATIONS                */}
        {/* ============================================================== */}
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] font-blanka text-[#636366]">
          <div className="flex flex-col gap-1">
            <p>
              {content?.footer?.copyright || '© 2026 THE 1916 COMPANY & ZSW_WATCHES. ALL RIGHTS RESERVED.'}
            </p>
            <p className="text-[9px] text-[#48484A]">
              {content?.footer?.legalDisclaimer || 'The 1916 Company is an independent luxury watch retailer and is not affiliated with Rolex S.A., Patek Philippe, Audemars Piguet, or any manufacturer mentioned.'}
            </p>
          </div>

          <div className="flex items-center gap-6 text-[#A1A1A6]">
            <span>100% CERTIFIED AUTHENTIC</span>
            <span>•</span>
            <span>FEDEX INSURED TRANSIT</span>
            <span>•</span>
            <span>2-YEAR WARRANTY</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
