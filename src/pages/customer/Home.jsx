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
    district: 'Madison Avenue Penthouse',
    address: 'Penthouse Salon, Madison Ave, NYC',
    hours: 'Monday – Saturday: 10:00 AM – 6:00 PM',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1600&auto=format&fit=crop'
  },
  {
    city: 'Geneva',
    district: 'Rue du Rhône Private Suite',
    address: 'Rue du Rhône 42, 1204 Genève',
    hours: 'Monday – Friday: 09:30 AM – 6:30 PM',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=1600&auto=format&fit=crop'
  },
  {
    city: 'Dubai (DIFC)',
    district: 'Gate Village Horology Lounge',
    address: 'Building 3, Podium Level, DIFC, Dubai',
    hours: 'Daily: 11:00 AM – 8:00 PM',
    image: 'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?q=80&w=1600&auto=format&fit=crop'
  }
];

const Home = () => {
  const { products, loading } = useProducts();
  const { formatPrice, language, isRTL } = useLocalization();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('ALL');

  const getFilteredProducts = () => {
    if (!products || products.length === 0) return [];
    switch (activeTab) {
      case 'ROLEX':
        return products.filter(p => p.brand === 'ROLEX' || p.category === 'Rolex CPO').slice(0, 8);
      case 'INDEPENDENTS':
        return products.filter(p => p.category === 'Modern Independents' || p.brand === 'F.P. JOURNE' || p.brand === 'DE BETHUNE').slice(0, 8);
      case 'COMPLICATIONS':
        return products.filter(p => p.category === 'Grand Complications' || p.category === 'Tourbillons' || p.category === 'Chronographs').slice(0, 8);
      case 'NEW_ARRIVALS':
      case 'ALL':
      default:
        return products.slice(0, 8);
    }
  };

  const displayedWatches = getFilteredProducts();

  return (
    <div className="flex flex-col w-full bg-[#0B0C10] text-white overflow-hidden" data-testid="storefront-home-page">
      {/* ============================================================== */}
      {/* 1. EDITORIAL HERO SECTION                                      */}
      {/* ============================================================== */}
      <section className="relative w-full min-h-[85vh] lg:min-h-[92vh] flex items-center justify-center bg-black overflow-hidden">
        {/* Background Immersive Photography */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=1920&auto=format&fit=crop"
            alt="The 1916 Company Haute Horology"
            className="w-full h-full object-cover object-center opacity-40 scale-102 transform duration-1000 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C10] via-black/60 to-black/80"></div>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-black/40 to-[#0B0C10]"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 py-20 flex flex-col items-center text-center">
          {/* Top Tagline Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#16171B]/90 border border-[#C5A880]/40 backdrop-blur-md mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A880] animate-pulse"></span>
            <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.25em] text-[#C5A880] font-semibold">
              THE PREMIER GLOBAL DESTINATION FOR LUXURY WATCHES &amp; FINE JEWELRY
            </span>
          </div>

          {/* Primary Serif Headline */}
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-7xl font-bold tracking-tight text-white max-w-5xl leading-[1.08] uppercase">
            Curated High Horology. <br className="hidden sm:inline" />
            <span className="italic font-normal text-[#C5A880]">Certified Authentic.</span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-sm sm:text-base lg:text-lg text-[#A1A1A6] max-w-2xl font-mono leading-relaxed">
            Discover rare certified pre-owned timepieces from Rolex, Patek Philippe, Audemars Piguet, and modern independent masters. Backed by our 2-Year Global Mechanical Warranty.
          </p>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
            <Link
              to="/collections"
              className="py-3.5 px-8 bg-[#C5A880] hover:bg-[#B38E5D] text-black font-mono font-bold text-xs uppercase tracking-[0.18em] transition-all shadow-xl active:scale-95"
            >
              EXPLORE PRE-OWNED WATCHES
            </Link>
            <Link
              to="/concierge"
              className="py-3.5 px-8 bg-transparent hover:bg-white/10 text-white border border-white/30 hover:border-[#C5A880] font-mono font-bold text-xs uppercase tracking-[0.18em] transition-all active:scale-95"
            >
              SELL OR TRADE YOUR WATCH
            </Link>
          </div>

          {/* Hero Quick Feature Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-16 max-w-4xl w-full text-left font-mono text-[11px]">
            <Link to="/collections?search=Rolex" className="p-3 bg-black/60 border border-white/10 hover:border-[#C5A880] transition-colors group">
              <span className="text-[#C5A880] uppercase tracking-widest text-[9px] block">ICONIC</span>
              <span className="text-white font-bold group-hover:text-[#C5A880]">Rolex CPO Collection →</span>
            </Link>
            <Link to="/collections?search=Patek" className="p-3 bg-black/60 border border-white/10 hover:border-[#C5A880] transition-colors group">
              <span className="text-[#C5A880] uppercase tracking-widest text-[9px] block">COMPLICATIONS</span>
              <span className="text-white font-bold group-hover:text-[#C5A880]">Patek Philippe →</span>
            </Link>
            <Link to="/collections?search=Audemars" className="p-3 bg-black/60 border border-white/10 hover:border-[#C5A880] transition-colors group">
              <span className="text-[#C5A880] uppercase tracking-widest text-[9px] block">OCTAGONAL</span>
              <span className="text-white font-bold group-hover:text-[#C5A880]">Audemars Piguet →</span>
            </Link>
            <Link to="/collections?category=Modern%20Independents" className="p-3 bg-black/60 border border-white/10 hover:border-[#C5A880] transition-colors group">
              <span className="text-[#C5A880] uppercase tracking-widest text-[9px] block">AVANT-GARDE</span>
              <span className="text-white font-bold group-hover:text-[#C5A880]">Modern Independents →</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 2. TOP MAISONS BRAND DIRECTORY STRIP                           */}
      {/* ============================================================== */}
      <section className="w-full bg-[#060709] border-t border-b border-white/10 py-8 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5A880] font-bold">
              FEATURED WATCHMAKING MAISONS
            </span>
            <Link to="/collections" className="font-mono text-[11px] text-[#A1A1A6] hover:text-[#C5A880] transition-colors">
              VIEW ALL BRANDS (A–Z) →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {FEATURED_BRANDS.map((brand) => (
              <Link
                key={brand.name}
                to={`/collections?search=${encodeURIComponent(brand.query)}`}
                className="p-4 bg-[#111215] border border-white/5 hover:border-[#C5A880]/60 transition-all flex flex-col justify-between group h-24"
              >
                <span className="font-serif text-sm sm:text-base font-bold tracking-wider text-white group-hover:text-[#C5A880] transition-colors">
                  {brand.name}
                </span>
                <span className="font-mono text-[9px] text-[#8E8E93] uppercase tracking-widest">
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
      <section className="w-full py-16 sm:py-20 px-4 sm:px-8 max-w-[1440px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-6 border-b border-white/10">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#C5A880] font-bold block mb-2">
              CERTIFIED PRE-OWNED ACQUISITIONS
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-medium text-white uppercase tracking-tight">
              Featured Vault Arrivals
            </h2>
          </div>

          {/* Tab Filter Controls */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider">
            {[
              { id: 'ALL', label: 'ALL ARRIVALS' },
              { id: 'ROLEX', label: 'ROLEX CPO' },
              { id: 'COMPLICATIONS', label: 'COMPLICATIONS' },
              { id: 'INDEPENDENTS', label: 'INDEPENDENTS' }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-4 border text-[11px] font-bold transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#C5A880] text-black border-[#C5A880]'
                    : 'bg-[#16171B] text-white/70 border-white/10 hover:border-white/30'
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
            className="inline-block py-3.5 px-8 bg-transparent hover:bg-[#16171B] border border-white/20 hover:border-[#C5A880] text-[#C5A880] font-mono font-bold text-xs uppercase tracking-[0.2em] transition-all"
          >
            DISCOVER ALL {products?.length || 'AVAILABLE'} TIMEPIECES →
          </Link>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 4. THE 1916 SELL & TRADE SECTION                               */}
      {/* ============================================================== */}
      <section className="w-full bg-[#111215] border-t border-b border-white/10 py-16 sm:py-24 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Value Proposition */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#C5A880] font-bold">
              PORTFOLIO VALUATION &amp; TRADE-IN
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-medium text-white leading-tight">
              Unlock the Maximum Value of Your Timepiece.
            </h2>
            <p className="font-mono text-sm text-[#A1A1A6] leading-relaxed max-w-xl">
              The 1916 Company is the world's most trusted buyer of luxury watches. Whether looking for immediate liquidity or trading toward your next grail piece, our horologists deliver industry-leading market offers backed by instant wire payouts.
            </p>

            {/* 3 Steps */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10 font-mono text-xs">
              <div className="p-4 bg-[#16171B] border border-white/5 flex flex-col gap-1">
                <span className="text-[#C5A880] font-bold text-sm">01.</span>
                <span className="text-white font-semibold">Online Valuation</span>
                <p className="text-[#8E8E93] text-[11px]">Submit references & photos for instant review.</p>
              </div>

              <div className="p-4 bg-[#16171B] border border-white/5 flex flex-col gap-1">
                <span className="text-[#C5A880] font-bold text-sm">02.</span>
                <span className="text-white font-semibold">Insured Transit</span>
                <p className="text-[#8E8E93] text-[11px]">Prepaid FedEx Express priority insured delivery.</p>
              </div>

              <div className="p-4 bg-[#16171B] border border-white/5 flex flex-col gap-1">
                <span className="text-[#C5A880] font-bold text-sm">03.</span>
                <span className="text-white font-semibold">Instant Payout</span>
                <p className="text-[#8E8E93] text-[11px]">Same-day wire transfer or trade-in bonus equity.</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/concierge"
                className="py-3.5 px-8 bg-[#C5A880] hover:bg-[#B38E5D] text-black font-mono font-bold text-xs uppercase tracking-[0.18em] transition-all"
              >
                REQUEST INSTANT OFFER
              </Link>
              <Link
                to="/concierge"
                className="py-3.5 px-8 border border-white/20 hover:border-white text-white font-mono font-bold text-xs uppercase tracking-[0.18em] transition-all"
              >
                TRADE-IN CALCULATOR
              </Link>
            </div>
          </div>

          {/* Right Column: Horologist Inspection Loupe Visual */}
          <div className="lg:col-span-5 relative">
            <div className="relative aspect-[4/3] sm:aspect-square overflow-hidden bg-black border border-white/15">
              <img
                src="https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=1600&auto=format&fit=crop"
                alt="Master Watchmaker Authentication"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent"></div>
              
              <div className="absolute bottom-6 left-6 right-6 p-4 bg-[#16171B]/95 backdrop-blur-md border border-white/10">
                <span className="font-mono text-[9px] text-[#C5A880] uppercase tracking-widest block font-bold">
                  PRECISION STANDARDS
                </span>
                <h4 className="font-serif text-base font-semibold text-white mt-0.5">
                  30-Point Master Watchmaker Inspection
                </h4>
                <p className="font-mono text-[11px] text-[#A1A1A6] mt-1">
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
      <section className="w-full py-16 sm:py-24 px-4 sm:px-8 max-w-[1440px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-6 border-b border-white/10">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#C5A880] font-bold block mb-2">
              BESPOKE HOROLOGICAL EXPERIENCES
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-medium text-white uppercase tracking-tight">
              Global Collector Lounges
            </h2>
          </div>
          <Link to="/concierge" className="font-mono text-xs text-[#C5A880] hover:underline font-bold">
            SCHEDULE A PRIVATE APPOINTMENT →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {GLOBAL_LOUNGES.map(lounge => (
            <div key={lounge.city} className="bg-[#16171B] border border-white/10 flex flex-col group overflow-hidden">
              <div className="aspect-[16/10] overflow-hidden relative">
                <img
                  src={lounge.image}
                  alt={lounge.city}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#16171B] via-transparent to-transparent"></div>
              </div>
              <div className="p-6 flex flex-col gap-2">
                <span className="font-mono text-[10px] text-[#C5A880] uppercase tracking-[0.2em] font-bold">
                  {lounge.district}
                </span>
                <h3 className="font-serif text-xl font-bold text-white">
                  {lounge.city} Lounge
                </h3>
                <p className="font-mono text-xs text-[#8E8E93]">{lounge.address}</p>
                <p className="font-mono text-[11px] text-[#636366] mt-1">{lounge.hours}</p>

                <div className="pt-4 mt-2 border-t border-white/10">
                  <Link
                    to="/concierge"
                    className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#C5A880] hover:text-white transition-colors"
                  >
                    <span>BOOK PRIVATE SALON</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================== */}
      {/* 6. THE 1916 JOURNAL / EDITORIAL PERSPECTIVE                   */}
      {/* ============================================================== */}
      <section className="w-full bg-[#060709] border-t border-b border-white/10 py-16 sm:py-24 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#C5A880] font-bold block mb-2">
                THE 1916 JOURNAL &amp; STUDIOS
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl font-medium text-white uppercase tracking-tight">
                Horological Perspectives
              </h2>
            </div>
            <Link to="/collections" className="font-mono text-xs text-[#C5A880] hover:underline font-bold">
              EXPLORE ALL ARTICLES &amp; VIDEOS →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {EDITORIAL_STORIES.map(story => (
              <Link
                key={story.id}
                to={story.link}
                className="bg-[#111215] border border-white/10 flex flex-col group overflow-hidden"
              >
                <div className="aspect-[16/10] overflow-hidden relative">
                  <img
                    src={story.image}
                    alt={story.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-3 left-3 bg-black/80 px-2.5 py-1 text-[9px] font-mono text-[#C5A880] font-bold tracking-widest uppercase">
                    {story.category}
                  </div>
                </div>
                <div className="p-6 flex flex-col justify-between flex-1 gap-4">
                  <h3 className="font-serif text-lg font-medium text-white group-hover:text-[#C5A880] transition-colors leading-snug">
                    {story.title}
                  </h3>
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#8E8E93] pt-3 border-t border-white/10">
                    <span>By {story.author}</span>
                    <span>{story.readTime}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 7. THE 1916 4-PILLAR TRUST & AUTHENTICITY GUARANTEE            */}
      {/* ============================================================== */}
      <section className="w-full py-14 px-4 sm:px-8 max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 font-mono">
          <div className="p-6 bg-[#16171B] border border-white/10 flex flex-col gap-2">
            <span className="material-symbols-outlined text-[32px] text-[#C5A880]">verified</span>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mt-1">
              100% Certified Authentic
            </h4>
            <p className="text-xs text-[#8E8E93] leading-relaxed">
              Every watch passes rigorous inspection by our certified master watchmakers and diagnostic timing analysis.
            </p>
          </div>

          <div className="p-6 bg-[#16171B] border border-white/10 flex flex-col gap-2">
            <span className="material-symbols-outlined text-[32px] text-[#C5A880]">shield</span>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mt-1">
              2-Year Global Warranty
            </h4>
            <p className="text-xs text-[#8E8E93] leading-relaxed">
              Full 24-month mechanical movement warranty backed by our global network of authorized service centers.
            </p>
          </div>

          <div className="p-6 bg-[#16171B] border border-white/10 flex flex-col gap-2">
            <span className="material-symbols-outlined text-[32px] text-[#C5A880]">local_shipping</span>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mt-1">
              Insured Priority Transit
            </h4>
            <p className="text-xs text-[#8E8E93] leading-relaxed">
              Complimentary overnight insured courier shipping across UAE, USA, Europe, and Asia with real-time tracking.
            </p>
          </div>

          <div className="p-6 bg-[#16171B] border border-white/10 flex flex-col gap-2">
            <span className="material-symbols-outlined text-[32px] text-[#C5A880]">support_agent</span>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mt-1">
              Private Client Advisory
            </h4>
            <p className="text-xs text-[#8E8E93] leading-relaxed">
              Dedicated horological specialists available by phone, WhatsApp, or in our private collector lounges worldwide.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
