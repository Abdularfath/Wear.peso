import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useSiteContent } from '../hooks/useSiteContent';

const Footer = () => {
  const { content } = useSiteContent();
  const [email, setEmail] = useState('');

  const newsletterTitle = content?.newsletter?.title || 'Signup for our newsletter';
  const newsletterSubtitle =
    content?.newsletter?.subtitle ||
    'Subscribe to receive updates, access to exclusive drops, and more.';
  const instagramUrl =
    content?.contact?.instagramUrl || 'https://www.instagram.com/default.club/?hl=en';
  const copyrightText =
    content?.footer?.copyright || `© ${new Date().getFullYear()} - ${content?.identity?.name || 'Wear.peso'}`;
  const taglineText = content?.footer?.tagline || content?.identity?.tagline || 'Elevated Essentials';

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }
    toast.success('Subscribed to newsletter.');
    setEmail('');
  };

  return (
    <footer className="bg-white border-t border-[#EEEEEE] text-[#111111] font-sans">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Newsletter */}
          <div className="md:col-span-2 max-w-md">
            <h3 className="text-sm font-semibold uppercase tracking-[0.12em] mb-3">
              {newsletterTitle}
            </h3>
            <p className="text-sm text-[#666666] mb-4">{newsletterSubtitle}</p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                aria-label="Email address"
                className="flex-1 border border-[#D4D4D4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-black"
              />
              <button
                type="submit"
                className="bg-black text-white text-xs font-medium uppercase tracking-[0.14em] px-6 py-2.5 hover:bg-[#222222] transition-colors cursor-pointer"
              >
                SUBSCRIBE
              </button>
            </form>
          </div>

          {/* Policies */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.12em] mb-4">Policies</h4>
            <ul className="space-y-2.5 text-sm text-[#555555]">
              <li><Link to="/privacy-policy" className="hover:text-black">Privacy Policy</Link></li>
              <li><Link to="/refund-policy" className="hover:text-black">Refund Policy</Link></li>
              <li><Link to="/shipping-policy" className="hover:text-black">Shipping Policy</Link></li>
              <li><Link to="/terms" className="hover:text-black">Terms of Services</Link></li>
            </ul>
          </div>

          {/* Navigate */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.12em] mb-4">Navigate</h4>
            <ul className="space-y-2.5 text-sm text-[#555555]">
              <li><Link to="/" className="hover:text-black">Home page</Link></li>
              <li><Link to="/collections" className="hover:text-black">Collections</Link></li>
              <li><Link to="/contact" className="hover:text-black">Contact</Link></li>
              <li>
                <a href={instagramUrl} target="_blank" rel="noreferrer" className="hover:text-black">
                  Follow on Instagram
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#EEEEEE] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#666666]">
          <p>{copyrightText}</p>
          <p>{taglineText}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
