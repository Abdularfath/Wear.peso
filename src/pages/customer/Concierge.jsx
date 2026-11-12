import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLocalization } from '../../context/LocalizationContext';
import { useConciergeInquiries } from '../../hooks/useConciergeInquiries';
import toast from 'react-hot-toast';

const LOUNGES = [
  {
    city: 'Dubai',
    name: 'DIFC Collector Lounge',
    address: 'Gate Precinct 4, Level 5, Dubai International Financial Centre',
    phone: '+971 4 362 7000',
    hours: 'Sun – Thu: 10:00 – 19:00',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=1200&auto=format&fit=crop'
  },
  {
    city: 'Geneva',
    name: 'Rue du Rhône Salon',
    address: '42 Rue du Rhône, 1204 Genève, Switzerland',
    phone: '+41 22 819 1916',
    hours: 'Mon – Fri: 09:30 – 18:30',
    image: 'https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?q=80&w=1200&auto=format&fit=crop'
  },
  {
    city: 'New York',
    name: 'Manhattan Flagship Lounge',
    address: '535 Madison Avenue, 11th Floor, New York, NY 10022',
    phone: '+1 (212) 355-1916',
    hours: 'Mon – Sat: 10:00 – 18:00',
    image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?q=80&w=1200&auto=format&fit=crop'
  },
  {
    city: 'London',
    name: 'Mayfair Private Suite',
    address: '28 Old Bond Street, Mayfair, London W1S 4QR',
    phone: '+44 20 7499 1916',
    hours: 'Mon – Fri: 10:00 – 18:00',
    image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=1200&auto=format&fit=crop'
  },
  {
    city: 'Hong Kong',
    name: 'Central Horology Salon',
    address: 'Two International Finance Centre, 8 Finance St, Central',
    phone: '+852 3018 1916',
    hours: 'Mon – Sat: 10:30 – 19:30',
    image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?q=80&w=1200&auto=format&fit=crop'
  },
  {
    city: 'Zurich',
    name: 'Bahnhofstrasse Reserve',
    address: 'Bahnhofstrasse 24, 8001 Zürich, Switzerland',
    phone: '+41 44 211 1916',
    hours: 'Mon – Fri: 09:30 – 18:00',
    image: 'https://images.unsplash.com/photo-1527631746610-bca00a040d60?q=80&w=1200&auto=format&fit=crop'
  }
];

const Concierge = () => {
  const { isRTL } = useLocalization();
  const { submitInquiry } = useConciergeInquiries();

  const [activeTab, setActiveTab] = useState('lounge'); // 'lounge' | 'trade' | 'source'
  const [submitting, setSubmitting] = useState(false);
  const [successNotice, setSuccessNotice] = useState('');

  // Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedLounge, setSelectedLounge] = useState('Dubai');
  const [preferredDate, setPreferredDate] = useState('');
  const [watchDetails, setWatchDetails] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      toast.error('Please complete all contact credentials.');
      return;
    }

    setSubmitting(true);
    try {
      let serviceTitle = 'Private Lounge Appointment';
      if (activeTab === 'trade') serviceTitle = 'Watch Trade-In / Sell Valuation';
      if (activeTab === 'source') serviceTitle = 'Bespoke Timepiece Sourcing Request';

      await submitInquiry({
        fullName,
        phone,
        email,
        serviceType: `${serviceTitle} (${selectedLounge})`,
        preferredDate,
        locationType: selectedLounge.toLowerCase(),
        addressDetails: `Lounge: ${selectedLounge} | Watch Reference: ${watchDetails || 'General Inquiry'}`,
        specialRequests: notes,
        guestCount: 1
      });

      setSuccessNotice(`Thank you, ${fullName}. Your request for our ${selectedLounge} lounge has been lodged with a Senior Horological Advisor.`);
      toast.success('Inquiry submitted successfully.');
      // Reset
      setFullName('');
      setPhone('');
      setEmail('');
      setWatchDetails('');
      setNotes('');
    } catch (err) {
      toast.error('Submission failed. Please call our hotline directly: +1 (844) 485-2929');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white text-[#111111] min-h-screen pb-24 font-sans" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Hero Banner */}
      <section className="border-b border-[#E5E5E5] bg-[#F4F2EE] py-12 sm:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 text-center">
          <div className="flex items-center justify-center gap-3 text-[#006039] mb-2">
            <span className="w-10 h-px bg-[#006039]/40"></span>
            <span className="text-xs uppercase tracking-[0.2em] font-bold">BESPOKE CLIENT SERVICES</span>
            <span className="w-10 h-px bg-[#006039]/40"></span>
          </div>

          <h1 className="font-['Playfair_Display',serif] text-3xl sm:text-4xl lg:text-5xl text-[#111111] font-normal tracking-tight mb-3">
            {isRTL ? 'خدمات الكونسيرج ومكاتب كبار المقتنين' : 'Private Client Concierge & Lounges'}
          </h1>
          <p className="text-[#666666] text-sm sm:text-base max-w-2xl mx-auto font-light leading-relaxed">
            {isRTL
              ? 'احجز موعداً خاصاً في صالاتنا العالمية في دبي وجنيف ونيويورك ولندن، أو احصل على تقييم فوري لبيع أو مبادلة ساعتك النادرة.'
              : 'Access private viewing salons across Geneva, Dubai, New York, London, Zurich, and Hong Kong. Meet with dedicated horologists to acquire, trade, or service museum-grade timepieces.'}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs text-[#111111]">
            <span className="flex items-center gap-1.5 bg-white border border-[#D1D5DB] px-3.5 py-1.5 rounded-[2px] shadow-2xs">
              <span className="material-symbols-outlined text-sm text-[#006039]">verified</span>
              <span>Direct Swiss Watchmaker Diagnostics</span>
            </span>
            <span className="flex items-center gap-1.5 bg-white border border-[#D1D5DB] px-3.5 py-1.5 rounded-[2px] shadow-2xs">
              <span className="material-symbols-outlined text-sm text-[#006039]">lock</span>
              <span>Strict Discretion & Privacy</span>
            </span>
            <span className="flex items-center gap-1.5 bg-white border border-[#D1D5DB] px-3.5 py-1.5 rounded-[2px] shadow-2xs">
              <span className="material-symbols-outlined text-sm text-[#006039]">swap_horiz</span>
              <span>Same-Day Wire or Immediate Trade Credit</span>
            </span>
          </div>
        </div>
      </section>

      {/* Main Interactive Form & Global Lounge Cards */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Column: Interactive Intake Form */}
          <div className="lg:col-span-7 bg-[#F8F8F7] border border-[#EAEAEA] p-6 sm:p-10 rounded-[2px] shadow-xs">
            {/* Service Tabs */}
            <div className="grid grid-cols-3 gap-2 border-b border-[#E5E5E5] pb-3 mb-6">
              <button
                type="button"
                onClick={() => { setActiveTab('lounge'); setSuccessNotice(''); }}
                className={`py-2 text-xs font-sans uppercase tracking-wider text-center transition-all cursor-pointer border-b-2 font-semibold ${
                  activeTab === 'lounge'
                    ? 'border-[#006039] text-[#006039]'
                    : 'border-transparent text-[#777777] hover:text-black'
                }`}
              >
                Lounge Viewing
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('trade'); setSuccessNotice(''); }}
                className={`py-2 text-xs font-sans uppercase tracking-wider text-center transition-all cursor-pointer border-b-2 font-semibold ${
                  activeTab === 'trade'
                    ? 'border-[#006039] text-[#006039]'
                    : 'border-transparent text-[#777777] hover:text-black'
                }`}
              >
                Sell & Trade
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('source'); setSuccessNotice(''); }}
                className={`py-2 text-xs font-sans uppercase tracking-wider text-center transition-all cursor-pointer border-b-2 font-semibold ${
                  activeTab === 'source'
                    ? 'border-[#006039] text-[#006039]'
                    : 'border-transparent text-[#777777] hover:text-black'
                }`}
              >
                Watch Sourcing
              </button>
            </div>

            {successNotice ? (
              <div className="p-6 bg-white border border-[#006039] text-center space-y-3 rounded-[2px] shadow-sm">
                <span className="material-symbols-outlined text-[48px] text-[#006039]">task_alt</span>
                <h3 className="font-['Playfair_Display',serif] text-xl text-[#111111]">Consultation Request Confirmed</h3>
                <p className="text-xs text-[#666666] max-w-md mx-auto leading-relaxed">{successNotice}</p>
                <button
                  type="button"
                  onClick={() => setSuccessNotice('')}
                  className="mt-3 px-6 py-2 bg-[#006039] text-white font-semibold text-xs uppercase tracking-wider cursor-pointer rounded-[2px]"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <h3 className="font-['Playfair_Display',serif] text-xl text-[#111111] mb-1">
                    {activeTab === 'lounge' && 'Schedule a Private Lounge Viewing'}
                    {activeTab === 'trade' && 'Request Watch Trade-In / Outright Sale Valuation'}
                    {activeTab === 'source' && 'Request Rare Timepiece Allocation & Sourcing'}
                  </h3>
                  <p className="text-[#666666] text-xs">
                    {activeTab === 'lounge' && 'Select your preferred city lounge and time. A dedicated advisor will confirm within 2 hours.'}
                    {activeTab === 'trade' && 'Provide your watch reference number and condition. Receive an insured shipping kit and certified valuation.'}
                    {activeTab === 'source' && 'Our global network of private collectors and authorized vaults can secure holy grail references.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-[#444444] mb-1 font-medium uppercase">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Lord Edward Sterling"
                      className="w-full bg-white border border-[#D1D5DB] p-2.5 text-black focus:border-[#006039] outline-none rounded-[2px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[#444444] mb-1 font-medium uppercase">Telephone / WhatsApp *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+971 50 123 4567"
                      className="w-full bg-white border border-[#D1D5DB] p-2.5 text-black focus:border-[#006039] outline-none rounded-[2px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#444444] mb-1 font-medium uppercase">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="edward@domain.com"
                      className="w-full bg-white border border-[#D1D5DB] p-2.5 text-black focus:border-[#006039] outline-none rounded-[2px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[#444444] mb-1 font-medium uppercase">Collector Lounge Location</label>
                    <select
                      value={selectedLounge}
                      onChange={(e) => setSelectedLounge(e.target.value)}
                      className="w-full bg-white border border-[#D1D5DB] p-2.5 text-black focus:border-[#006039] outline-none rounded-[2px]"
                    >
                      <option value="Dubai">Dubai — DIFC Gate Precinct 4</option>
                      <option value="Geneva">Geneva — 42 Rue du Rhône</option>
                      <option value="New York">New York — 535 Madison Avenue</option>
                      <option value="London">London — 28 Old Bond Street</option>
                      <option value="Zurich">Zurich — Bahnhofstrasse 24</option>
                      <option value="Hong Kong">Hong Kong — Two IFC Central</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#444444] mb-1 font-medium uppercase">
                      {activeTab === 'trade' ? 'Watch Brand & Reference #' : 'Timepiece Reference of Interest'}
                    </label>
                    <input
                      type="text"
                      value={watchDetails}
                      onChange={(e) => setWatchDetails(e.target.value)}
                      placeholder={activeTab === 'trade' ? 'e.g. Rolex Daytona 116500LN (Mint, 2021)' : 'e.g. Patek Philippe Nautilus 5711'}
                      className="w-full bg-white border border-[#D1D5DB] p-2.5 text-black focus:border-[#006039] outline-none rounded-[2px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[#444444] mb-1 font-medium uppercase">Preferred Appointment Date</label>
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full bg-white border border-[#D1D5DB] p-2.5 text-black focus:border-[#006039] outline-none rounded-[2px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[#444444] mb-1 font-medium uppercase">Special Requests / Provenance Notes</label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Provide additional details regarding box, papers, service history, or specific timing needs..."
                    className="w-full bg-white border border-[#D1D5DB] p-2.5 text-black focus:border-[#006039] outline-none rounded-[2px]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-3 py-3.5 bg-[#006039] hover:bg-[#00482B] text-white font-semibold text-xs uppercase tracking-[0.16em] transition-all cursor-pointer disabled:opacity-50 rounded-[2px] shadow-sm"
                >
                  {submitting ? 'Submitting to Vault...' : 'Submit Concierge Request'}
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Global Lounge Directory */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#EAEAEA]">
              <span className="font-['Playfair_Display',serif] text-sm uppercase tracking-wider text-[#111111] font-bold">
                Global Collector Lounges
              </span>
              <span className="text-xs text-[#006039] font-bold">6 Flagships</span>
            </div>

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {LOUNGES.map((lounge) => (
                <div
                  key={lounge.city}
                  className="bg-white border border-[#EAEAEA] p-4 flex gap-4 items-center group hover:border-[#111111] transition-all rounded-[2px] shadow-2xs hover:shadow-md"
                >
                  <img
                    src={lounge.image}
                    alt={lounge.city}
                    className="w-20 h-20 object-cover shrink-0 border border-[#E5E5E5] rounded-[2px]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-['Playfair_Display',serif] text-sm text-[#111111] font-bold">{lounge.city}</h4>
                      <span className="text-[10px] text-[#006039] uppercase font-bold">{lounge.name}</span>
                    </div>
                    <p className="text-[11px] text-[#666666] truncate mt-0.5">{lounge.address}</p>
                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      <a href={`tel:${lounge.phone.replace(/[^0-9+]/g, '')}`} className="text-[#006039] font-bold hover:underline">
                        {lounge.phone}
                      </a>
                      <span className="text-[#888888] text-[10px]">{lounge.hours}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Direct Client Advisory Line */}
            <div className="bg-[#F8F8F7] border border-[#EAEAEA] p-5 text-center space-y-1.5 rounded-[2px]">
              <span className="text-[#006039] text-xs uppercase tracking-wider block font-bold">
                IMMEDIATE ASSISTANCE
              </span>
              <h4 className="font-['Playfair_Display',serif] text-[#111111] text-base font-bold">Speak with a Watch Advisor</h4>
              <p className="text-xs text-[#666666]">Available Monday through Saturday, 9am - 8pm EST</p>
              <a
                href="tel:8444852929"
                className="inline-block mt-1 text-sm text-[#006039] font-bold hover:underline"
              >
                +1 (844) 485-2929
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Concierge;
