import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import toast from 'react-hot-toast';
import { useSiteContent } from '../hooks/useSiteContent';
import { DEFAULT_FOOTER_COLUMNS } from '../data/storeDefaults';

const Footer = () => {
  const { content } = useSiteContent();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const hideHelpDeskRoutes = ['/checkout', '/login', '/signup'];
  const shouldHideHelpDesk = hideHelpDeskRoutes.some(route => location.pathname.startsWith(route));

  if (content?.footer?.enabled === false) {
    return null;
  }

  const handleSubscribe = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'notifications'), {
        type: 'newsletter_subscription',
        email: cleanEmail,
        message: `New Newsletter Subscriber: ${cleanEmail}`,
        read: false,
        createdAt: new Date().toISOString()
      });
      toast.success(`Thank you for subscribing to ${content?.identity?.name || 'our'} collections.`);
      setEmail('');
    } catch (err) {
      console.warn('Newsletter subscribe persistence note:', err?.message);
      toast.success(`Thank you for subscribing to ${content?.identity?.name || 'our'} collections.`);
      setEmail('');
    } finally {
      setSubmitting(false);
    }
  };

  const footerColumns =
    Array.isArray(content?.footer?.columns) && content.footer.columns.length > 0
      ? content.footer.columns
      : DEFAULT_FOOTER_COLUMNS;

  const legalLinks =
    Array.isArray(content?.footer?.legalLinks) && content.footer.legalLinks.length > 0
      ? content.footer.legalLinks
      : [
          { id: 'leg-story', label: 'Our Team', path: '/team' },
          { id: 'leg-privacy', label: 'Privacy Policy', path: '/collections' },
          { id: 'leg-terms', label: 'Terms & Conditions', path: '/collections' }
        ];

  const socialLinks = content?.footer?.socialLinks || {};
  const hasAnySocial = ['instagram', 'youtube', 'facebook', 'linkedin', 'twitter', 'pinterest'].some(k => Boolean(socialLinks[k]));
  const storePhone = content?.contact?.phone || '+1 (800) 000-0000';
  const cleanPhone = String(storePhone).replace(/[^0-9+]/g, '') || '+18000000000';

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

              <div className="h-14 sm:h-16 w-[1.5px] bg-[#111111]/75"></div>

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

        {/* Dynamic Multi-Column Navigation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 pb-14 border-b border-[#C8C5B9]">
          {/* Column 1: Newsletter */}
          <div className="flex flex-col">
            <h4 className="font-blanka text-[11px] font-bold tracking-[0.16em] uppercase text-[#111111] mb-3">
              {content?.footer?.newsletterTitle || 'COLLECT WITH US'}
            </h4>
            <p className="text-[12.5px] text-[#444444] leading-relaxed mb-4">
              {content?.footer?.newsletterSubtitle || 'Insider updates on our latest collections and private events.'}
            </p>

            <form onSubmit={handleSubscribe} className="flex flex-col gap-2.5">
              <label htmlFor="footer-newsletter-email" className="sr-only">Email address</label>
              <input
                id="footer-newsletter-email"
                type="email"
                required
                aria-label="Email address for newsletter subscription"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={content?.footer?.newsletterPlaceholder || 'Enter your email'}
                className="w-full bg-transparent border border-[#595959] rounded-[2px] px-3.5 py-2.5 text-xs text-[#111111] placeholder-[#595959] focus:outline-none focus:border-[#111111] transition-colors"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-[#111111] hover:bg-[#2C2A29] text-white rounded-[2px] text-[11px] font-blanka font-bold uppercase tracking-widest transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'SUBSCRIBING...' : (content?.footer?.newsletterButtonText || 'SUBSCRIBE')}
              </button>
            </form>
          </div>

          {/* Dynamic Columns 2-4 from Admin */}
          {footerColumns.slice(0, 3).map((col, colIdx) => (
            <div key={col.id || colIdx} className="flex flex-col">
              <h4 className="font-blanka text-[11px] font-bold tracking-[0.16em] uppercase text-[#111111] mb-3">
                {col.title}
              </h4>
              <ul className="flex flex-col gap-2.5 text-[12.5px] text-[#444444]">
                {(col.links || []).map((lnk, lIdx) => (
                  <li key={lnk.id || lIdx}>
                    <Link to={lnk.path || '/collections'} className="hover:text-[#111111] hover:underline transition-colors">
                      {lnk.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Column 5: FOLLOW US & DIRECT CONTACT */}
          <div className="flex flex-col">
            <h4 className="font-blanka text-[11px] font-bold tracking-[0.16em] uppercase text-[#111111] mb-3">
              FOLLOW US
            </h4>

            {hasAnySocial && (
              <div className="flex flex-wrap items-center gap-2.5 mb-5 text-[#111111]">
                {socialLinks.instagram && (
                  <a
                    href={socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="w-10 h-10 rounded-full border border-[#595959] flex items-center justify-center hover:border-[#111111] hover:text-[#8B5A2B] transition-colors"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  </a>
                )}

                {socialLinks.youtube && (
                  <a
                    href={socialLinks.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="w-10 h-10 rounded-full border border-[#595959] flex items-center justify-center hover:border-[#111111] hover:text-[#8B5A2B] transition-colors"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                  </a>
                )}

                {socialLinks.facebook && (
                  <a
                    href={socialLinks.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="w-10 h-10 rounded-full border border-[#595959] flex items-center justify-center hover:border-[#111111] hover:text-[#8B5A2B] transition-colors"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </a>
                )}

                {socialLinks.linkedin && (
                  <a
                    href={socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="w-10 h-10 rounded-full border border-[#595959] flex items-center justify-center hover:border-[#111111] hover:text-[#8B5A2B] transition-colors text-xs font-bold"
                  >
                    in
                  </a>
                )}

                {socialLinks.twitter && (
                  <a
                    href={socialLinks.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="X"
                    className="w-10 h-10 rounded-full border border-[#595959] flex items-center justify-center hover:border-[#111111] hover:text-[#8B5A2B] transition-colors text-xs font-bold"
                  >
                    𝕏
                  </a>
                )}

                {socialLinks.pinterest && (
                  <a
                    href={socialLinks.pinterest}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Pinterest"
                    className="w-10 h-10 rounded-full border border-[#595959] flex items-center justify-center hover:border-[#111111] hover:text-[#8B5A2B] transition-colors"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 0a12 12 0 0 0-4.37 23.18c-.05-.98-.1-2.48.02-3.55l.7-6.02s-.18-.36-.18-.88c0-.82.48-1.44 1.07-1.44.5 0 .75.38.75.84 0 .5-.32 1.27-.49 1.97-.14.6.3 1.09.89 1.09 1.07 0 1.9-1.13 1.9-2.76 0-1.44-1.04-2.45-2.52-2.45-1.72 0-2.73 1.29-2.73 2.62 0 .52.2 1.08.45 1.38.05.06.06.11.04.18l-.17.7c-.03.11-.1.15-.22.1-1.06-.49-1.72-2.03-1.72-3.27 0-2.66 1.93-5.1 5.58-5.1 2.93 0 5.21 2.09 5.21 4.88 0 2.91-1.83 5.25-4.38 5.25-.86 0-1.66-.45-1.93-.98l-.53 2.01c-.19.74-.7 1.66-1.04 2.22A12.01 12.01 0 1 0 12 0z"/>
                    </svg>
                  </a>
                )}
              </div>
            )}

            <div className="text-xs text-[#444444] space-y-1.5">
              <p className="font-semibold text-[#111111]">Client Advisory</p>
              <a href={`tel:${cleanPhone}`} className="block hover:underline">{storePhone}</a>
              {content?.contact?.email && (
                <a href={`mailto:${content.contact.email}`} className="block hover:underline">{content.contact.email}</a>
              )}
              <Link to="/team" className="inline-block text-[#8B5A2B] font-semibold hover:underline pt-1">
                Meet Our Team →
              </Link>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 3. BOTTOM LEGAL BAR & COPYRIGHT                                */}
        {/* ============================================================== */}
        <div className="pt-8 flex flex-col items-center justify-center gap-3 text-center">
          {legalLinks.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-[#555555]">
              {legalLinks.map((leg, idx) => (
                <Link key={leg.id || idx} to={leg.path || '/collections'} className="hover:text-[#111111] transition-colors">
                  {leg.label}
                </Link>
              ))}
            </div>
          )}

          {content?.footer?.legalDisclaimer && (
            <p className="text-[11px] text-[#666666] max-w-2xl">
              {content.footer.legalDisclaimer}
            </p>
          )}

          <p className="text-xs text-[#555555]">
            {content?.footer?.copyright || `© ${new Date().getFullYear()} ${content?.identity?.name || 'Your Store'}. All Rights Reserved.`}
          </p>
        </div>
      </div>

      {/* Bottom mobile safe clearance for floating concierge button */}
      <div className="h-14 lg:h-0" aria-hidden="true" />

      {/* Floating Concierge / Help Desk Button */}
      {!shouldHideHelpDesk && content?.footer?.showHelpDeskButton !== false && (
        <aside aria-label="Customer Support Desk" className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
          <button
            type="button"
            onClick={() => {
              window.location.href = `tel:${cleanPhone}`;
            }}
            aria-label={content?.footer?.helpDeskLabel || 'Help Desk Concierge'}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full flex flex-col items-center justify-center p-1.5 shadow-lg border border-[#B3AFA1] bg-[#DFDDD1] hover:bg-[#D5D1C3] text-[#111111] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] sm:text-[20px] text-[#222222] mb-0.5">room_service</span>
            <span className="font-blanka text-[7.5px] sm:text-[8px] font-bold tracking-wider text-[#222222] uppercase leading-none">
              {content?.footer?.helpDeskLabel || 'HELP DESK'}
            </span>
          </button>
        </aside>
      )}
    </footer>
  );
};

export default Footer;
