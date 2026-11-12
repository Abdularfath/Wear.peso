import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { useLocalization } from '../../context/LocalizationContext';
import ProductCard from '../../components/ProductCard';

const FEATURED_BRANDS = [
  { name: 'ROLEX', query: 'Rolex', badge: 'Certified Pre-Owned' },
  { name: 'PATEK PHILIPPE', query: 'Patek', badge: 'Grand Complications' },
  { name: 'AUDEMARS PIGUET', query: 'Audemars', badge: 'Royal Oak' },
  { name: 'A. LANGE & SÖHNE', query: 'Lange', badge: 'Saxon Horology' },
  { name: 'F.P. JOURNE', query: 'Journe', badge: 'Independent Master' },
  { name: 'VACHERON CONSTANTIN', query: 'Vacheron', badge: 'Geneva Seal' },
  { name: 'CARTIER', query: 'Cartier', badge: 'Iconic Shapes' },
  { name: 'OMEGA', query: 'Omega', badge: 'Speedmaster' },
  { name: 'DE BETHUNE', query: 'De Bethune', badge: 'High Complications' },
  { name: 'H. MOSER & CIE', query: 'Moser', badge: 'Very Rare' }
];

const EDITORIAL_STORIES = [
  {
    id: 'story-1',
    category: 'COLLECTOR GUIDE',
    title: 'The Evolution of the Royal Oak: 50 Years of Haute Horology',
    author: 'Jack Forster',
    readTime: '6 MIN READ',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1600&auto=format&fit=crop',
    link: '/collections?search=Audemars'
  },
  {
    id: 'story-2',
    category: 'COMPLICATION SPOTLIGHT',
    title: 'Mastering the Split-Second: Patek Philippe Chronographs & Perpetual Calendars',
    author: 'Tim Mosso',
    readTime: '8 MIN READ',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=1600&auto=format&fit=crop',
    link: '/collections?category=Grand%20Complications'
  },
  {
    id: 'story-3',
    category: 'INDEPENDENTS',
    title: 'The Modern Independents: Inside the Geniuses of De Bethune and F.P. Journe',
    author: 'The 1916 Editorial Team',
    readTime: '5 MIN READ',
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=1600&auto=format&fit=crop',
    link: '/collections?category=Modern%20Independents'
  }
];

const GLOBAL_LOUNGES = [
  {
    city: 'New York City',
    district: 'Madison Avenue Flagship',
    address: '535 Madison Avenue, 11th Floor, NYC',
    hours: 'Monday – Saturday: 10:00 AM – 6:00 PM',
    image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?q=80&w=1200&auto=format&fit=crop'
  },
  {
    city: 'Geneva',
    district: 'Rue du Rhône Private Salon',
    address: '42 Rue du Rhône, 1204 Genève',
    hours: 'Monday – Friday: 09:30 AM – 6:30 PM',
    image: 'https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?q=80&w=1200&auto=format&fit=crop'
  },
  {
    city: 'Dubai (DIFC)',
    district: 'Gate Precinct Collector Lounge',
    address: 'Gate Precinct 4, Level 5, DIFC, Dubai',
    hours: 'Sunday – Thursday: 10:00 AM – 7:00 PM',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1200&auto=format&fit=crop'
  }
];

const Home = () => {
  const { products } = useProducts();
  const { formatPrice, language } = useLocalization();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('ALL');
  const [cookieConsentDismissed, setCookieConsentDismissed] = useState(() => {
    return localStorage.getItem('1916_cookie_consent') === 'true';
  });

  const handleAcceptCookies = () => {
    localStorage.setItem('1916_cookie_consent', 'true');
    setCookieConsentDismissed(true);
  };

  const getFilteredProducts = () => {
    if (!products || products.length === 0) return [];
    switch (activeTab) {
      case 'ROLEX':
        return products.filter(p => p.brand === 'ROLEX' || p.category === 'Rolex CPO').slice(0, 8);
      case 'INDEPENDENTS':
        return products.filter(p => p.category === 'Modern Independents' || p.brand === 'F.P. JOURNE' || p.brand === 'DE BETHUNE').slice(0, 8);
      case 'COMPLICATIONS':
        return products.filter(p => p.category === 'Grand Complications' || p.category === 'Tourbillons' || p.category === 'Chronographs').slice(0, 8);
      case 'ALL':
      default:
        return products.slice(0, 8);
    }
  };

  const displayedWatches = getFilteredProducts();

  return (
    <div className="flex flex-col w-full bg-white text-[#111111] overflow-hidden font-sans" data-testid="storefront-home-page">
      
      {/* ============================================================== */}
      {/* 1. EDITORIAL HERO SECTION (Exact 1-to-1 Match of Image 1)      */}
      {/* ============================================================== */}
      <section className="relative w-full min-h-[75vh] lg:min-h-[82vh] flex items-center bg-[#F4F2EE] border-b border-[#E5E5E5] overflow-hidden">
        
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-16 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Text & CTA Button */}
          <div className="lg:col-span-5 flex flex-col items-start z-10 pl-2 sm:pl-8">
            <span className="font-['Playfair_Display',serif] text-2xl sm:text-3xl text-[#111111] leading-none mb-1">
              Rolex
            </span>
            <h1 className="font-['Playfair_Display',serif] font-bold text-4xl sm:text-5xl lg:text-6xl text-[#111111] leading-[1.08] tracking-tight mb-8">
              Certified <br />
              Pre-Owned
            </h1>

            <Link
              to="/collections?category=Rolex%20CPO"
              className="py-3.5 px-8 bg-[#006039] hover:bg-[#00482B] text-white font-sans font-bold text-xs uppercase tracking-[0.16em] transition-all rounded-[3px] shadow-sm hover:shadow-md cursor-pointer"
            >
              EXPLORE THE COLLECTION
            </Link>
          </div>

          {/* Right Column: Hero Watch Studio Photography with Rolex CPO Tag */}
          <div className="lg:col-span-7 relative flex items-center justify-center">
            <div className="relative w-full max-w-[650px] aspect-[4/3] flex items-center justify-center">
              {/* High-res Rolex with Jubilee Bracelet & CPO Seal */}
              <img
                src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=1600&auto=format&fit=crop"
                alt="Rolex Certified Pre-Owned with Official Guarantee Wax Seal"
                className="w-full h-full object-contain filter drop-shadow-2xl"
              />
              
              {/* Realistic Green & Gold Wax Seal Tag simulation overlay */}
              <div className="absolute right-4 sm:right-12 bottom-6 sm:bottom-12 flex items-center gap-2 bg-white/90 backdrop-blur-md px-3.5 py-1.5 border border-[#006039]/30 rounded-[4px] shadow-lg pointer-events-none">
                <span className="w-3.5 h-3.5 rounded-full bg-[#006039] border border-[#B89D6A] flex items-center justify-center text-[8px] text-white font-bold">
                  ✓
                </span>
                <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#006039]">
                  Certified Pre-Owned Rolex
                </span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 2. TOP MAISONS BRAND BAR                                       */}
      {/* ============================================================== */}
      <section className="w-full bg-[#FFFFFF] border-b border-[#E5E5E5] py-8 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-sans font-bold uppercase tracking-[0.2em] text-[#777777]">
              FEATURED WATCHMAKING MAISONS
            </span>
            <Link to="/collections" className="text-[12px] font-sans text-[#111111] hover:text-[#006039] hover:underline font-medium">
              View All Brands →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {FEATURED_BRANDS.map((brand) => (
              <Link
                key={brand.name}
                to={`/collections?search=${encodeURIComponent(brand.query)}`}
                className="p-4 bg-[#F8F8F7] hover:bg-white border border-[#EAEAEA] hover:border-[#111111] transition-all flex flex-col justify-between group h-24 shadow-2xs"
              >
                <span className="font-['Playfair_Display',serif] text-sm sm:text-base font-bold tracking-wider text-[#111111] group-hover:text-[#006039] transition-colors">
                  {brand.name}
                </span>
                <span className="text-[10px] font-sans text-[#777777] uppercase tracking-wider">
                  {brand.badge}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 3. CURATED WATCH SHOWCASE / TRENDING DROPS                     */}
      {/* ============================================================== */}
      <section className="w-full py-16 px-4 sm:px-8 max-w-[1440px] mx-auto bg-white">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pb-4 border-b border-[#EAEAEA]">
          <div>
            <span className="text-xs font-sans uppercase tracking-[0.2em] text-[#006039] font-bold block mb-1">
              THE 1916 COMPANY INVENTORY
            </span>
            <h2 className="font-['Playfair_Display',serif] text-2xl sm:text-4xl font-normal text-[#111111]">
              Curated Vault Arrivals
            </h2>
          </div>

          {/* Tab Filter Controls */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {[
              { id: 'ALL', label: 'All Arrivals' },
              { id: 'ROLEX', label: 'Rolex CPO' },
              { id: 'COMPLICATIONS', label: 'Complications' },
              { id: 'INDEPENDENTS', label: 'Independents' }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-4 text-xs font-sans font-semibold uppercase tracking-wider transition-all cursor-pointer rounded-[2px] ${
                  activeTab === tab.id
                    ? 'bg-[#111111] text-white'
                    : 'bg-[#F8F8F7] text-[#555555] hover:text-black border border-[#EAEAEA]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 4-Column Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {displayedWatches.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="text-center mt-12">
          <Link
            to="/collections"
            className="inline-block py-3 px-8 bg-transparent hover:bg-[#111111] hover:text-white border border-[#111111] text-[#111111] font-sans font-bold text-xs uppercase tracking-[0.16em] transition-all rounded-[2px]"
          >
            DISCOVER ALL {products?.length || 'AVAILABLE'} TIMEPIECES →
          </Link>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 4. THE 1916 SELL & TRADE SECTION                               */}
      {/* ============================================================== */}
      <section className="w-full bg-[#F4F2EE] border-t border-b border-[#E5E5E5] py-16 sm:py-20 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7 flex flex-col gap-5">
            <span className="text-xs font-sans uppercase tracking-[0.2em] text-[#006039] font-bold">
              PORTFOLIO VALUATION &amp; TRADE-IN
            </span>
            <h2 className="font-['Playfair_Display',serif] text-3xl sm:text-5xl font-normal text-[#111111] leading-tight">
              Unlock the Maximum Value of Your Timepiece.
            </h2>
            <p className="text-sm text-[#555555] leading-relaxed max-w-xl">
              The 1916 Company is the world's most trusted buyer of luxury watches. Whether looking for immediate liquidity or trading toward your next grail piece, our horologists deliver industry-leading market offers backed by instant wire payouts.
            </p>

            {/* 3 Steps */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E0DCD5] text-xs">
              <div className="p-4 bg-white border border-[#E5E5E5] flex flex-col gap-1 rounded-[2px]">
                <span className="text-[#006039] font-bold text-sm">01.</span>
                <span className="text-[#111111] font-semibold">Online Valuation</span>
                <p className="text-[#666666] text-[11px]">Submit references & photos for instant review.</p>
              </div>

              <div className="p-4 bg-white border border-[#E5E5E5] flex flex-col gap-1 rounded-[2px]">
                <span className="text-[#006039] font-bold text-sm">02.</span>
                <span className="text-[#111111] font-semibold">Insured Transit</span>
                <p className="text-[#666666] text-[11px]">Prepaid express priority insured courier delivery.</p>
              </div>

              <div className="p-4 bg-white border border-[#E5E5E5] flex flex-col gap-1 rounded-[2px]">
                <span className="text-[#006039] font-bold text-sm">03.</span>
                <span className="text-[#111111] font-semibold">Instant Payout</span>
                <p className="text-[#666666] text-[11px]">Same-day wire transfer or trade-in bonus equity.</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-3">
              <Link
                to="/concierge"
                className="py-3 px-8 bg-[#111111] hover:bg-[#333333] text-white font-sans font-bold text-xs uppercase tracking-[0.16em] transition-all rounded-[2px]"
              >
                REQUEST INSTANT OFFER
              </Link>
              <Link
                to="/concierge"
                className="py-3 px-8 border border-[#111111] hover:bg-white text-[#111111] font-sans font-bold text-xs uppercase tracking-[0.16em] transition-all rounded-[2px]"
              >
                TRADE-IN VALUATION
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="relative aspect-square overflow-hidden bg-white border border-[#E5E5E5] shadow-md">
              <img
                src="https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=1200&auto=format&fit=crop"
                alt="Swiss Master Watchmaker 30-Point Inspection"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 p-4 bg-white/95 backdrop-blur-md border border-[#EAEAEA] shadow-md">
                <span className="text-[10px] font-sans text-[#006039] uppercase tracking-wider block font-bold">
                  PRECISION STANDARDS
                </span>
                <h4 className="font-['Playfair_Display',serif] text-base font-semibold text-[#111111] mt-0.5">
                  30-Point Master Watchmaker Inspection
                </h4>
                <p className="text-[11px] text-[#666666] mt-1">
                  Every pre-owned timepiece passes diagnostic pressure testing, amplitude timing, and movement serialization checks.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 5. GLOBAL COLLECTOR LOUNGES                                    */}
      {/* ============================================================== */}
      <section className="w-full py-16 px-4 sm:px-8 max-w-[1440px] mx-auto bg-white">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-4 border-b border-[#EAEAEA]">
          <div>
            <span className="text-xs font-sans uppercase tracking-[0.2em] text-[#006039] font-bold block mb-1">
              EXCLUSIVE HOROLOGICAL DESTINATIONS
            </span>
            <h2 className="font-['Playfair_Display',serif] text-2xl sm:text-4xl font-normal text-[#111111]">
              Global Collector Lounges
            </h2>
          </div>
          <Link to="/concierge" className="text-xs font-sans text-[#111111] hover:text-[#006039] font-semibold hover:underline">
            SCHEDULE A PRIVATE APPOINTMENT →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {GLOBAL_LOUNGES.map(lounge => (
            <div key={lounge.city} className="bg-white border border-[#EAEAEA] hover:border-[#111111] flex flex-col group overflow-hidden transition-all shadow-2xs hover:shadow-lg">
              <div className="aspect-[16/10] overflow-hidden relative">
                <img
                  src={lounge.image}
                  alt={lounge.city}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="p-6 flex flex-col gap-2">
                <span className="text-[10px] font-sans text-[#006039] uppercase tracking-wider font-bold">
                  {lounge.district}
                </span>
                <h3 className="font-['Playfair_Display',serif] text-xl font-bold text-[#111111]">
                  {lounge.city} Lounge
                </h3>
                <p className="text-xs text-[#666666]">{lounge.address}</p>
                <p className="text-[11px] text-[#888888]">{lounge.hours}</p>

                <div className="pt-3 mt-1 border-t border-[#EAEAEA]">
                  <Link
                    to="/concierge"
                    className="inline-flex items-center gap-1.5 text-xs font-sans font-bold text-[#111111] hover:text-[#006039] transition-colors"
                  >
                    <span>BOOK PRIVATE SALON</span>
                    <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================== */}
      {/* 6. COOKIE CONSENT BANNER (Exact Match from Bottom of Image 1)  */}
      {/* ============================================================== */}
      {!cookieConsentDismissed && (
        <div className="fixed bottom-0 left-0 w-full bg-[#EAE8E3] border-t border-[#D5D3CE] py-3.5 px-4 sm:px-8 z-50 shadow-2xl animate-in slide-in-from-bottom duration-300">
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#333333]">
            <p className="text-center sm:text-left leading-relaxed max-w-4xl">
              By clicking "Accept All Cookies", you agree to the storing of cookies on your device to enhance site navigation, analyze site usage, and assist in our marketing efforts.
            </p>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleAcceptCookies}
                className="px-4 py-2 bg-white border border-[#111111] text-[#111111] font-sans font-semibold text-xs rounded-[2px] hover:bg-[#F0EEEA] transition-colors cursor-pointer"
              >
                Cookie Settings
              </button>
              <button
                type="button"
                onClick={handleAcceptCookies}
                className="px-5 py-2 bg-[#111111] hover:bg-[#333333] text-white font-sans font-semibold text-xs rounded-[2px] transition-colors cursor-pointer"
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
