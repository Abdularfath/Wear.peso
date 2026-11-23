import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useStoreConfig } from '../../context/StoreConfigContext';
import CountryCodeSelector from '../../components/common/CountryCodeSelector';
import toast from 'react-hot-toast';

const Signup = () => {
  const { storeConfig } = useStoreConfig();
  const storeName = storeConfig?.identity?.name || 'ZSW_Watches';
  const storeLogo = storeConfig?.identity?.logoUrl || '/logo.png';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loadingForm, setLoadingForm] = useState(false);
  const [honorific, setHonorific] = useState('Mr.');
  const [countryCode, setCountryCode] = useState('+971');
  const [phone, setPhone] = useState('');
  const [selectedInterests, setSelectedInterests] = useState(['Grand Complications', 'Collector Vault Reserves']);
  const [estate, setEstate] = useState('dubai-palm');
  const [showPassword, setShowPassword] = useState(false);
  const [smsNotification, setSmsNotification] = useState(true);
  const [agreedToTerms, setAgreedToTerms] = useState(true);
  const { signup, currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/account';

  useEffect(() => {
    if (currentUser) {
      navigate(from, { replace: true });
    }
  }, [currentUser, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!agreedToTerms) {
      setError('Please agree to the terms to proceed.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    try {
      setLoadingForm(true);
      const cleanPhone = phone ? `${countryCode}${phone.replace(/\D/g, '').replace(/^0+/, '')}` : '';
      const fullPatronName = `${honorific} ${displayName}`.trim();
      
      await signup(email, password, fullPatronName, {
        displayName: fullPatronName,
        phone: cleanPhone,
        honorific,
        estate,
        interests: selectedInterests,
        smsNotification
      });

      toast.success('Registration successful! Welcome to the Sovereign Circle.');
      navigate(from, { replace: true });
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to create account.');
      toast.error('Registration failed. Please check your details.');
    } finally {
      setLoadingForm(false);
    }
  };

  return (
    <div className="bg-surface-container-lowest text-charcoal-noir min-h-screen font-body-md antialiased selection:bg-gold-radiant selection:text-burgundy-royal flex flex-col justify-between" dir="ltr">
      <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-space-md sm:py-space-lg flex-1">
        {/* Editorial Top Navigation */}
        <div className="flex items-center justify-between pb-space-sm mb-space-sm border-b border-gold-border/20">
          <Link className="flex items-center gap-space-2xs text-charcoal-muted hover:text-burgundy-royal transition-colors font-label-caps text-label-caps uppercase tracking-wider" to="/">
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Return to Boutique</span>
          </Link>
          <div className="flex items-center gap-space-2xs text-gold-antique">
            <span className="material-symbols-outlined text-[16px]">verified</span>
            <span className="font-label-caps text-label-caps uppercase tracking-wider">Verified Registry</span>
          </div>
        </div>

        {/* Hero Sovereign Induction Header */}
        <div className="text-center space-y-space-xs mb-space-md">
          <div className="w-16 h-16 mx-auto rounded-full bg-cream-parchment p-2 flex items-center justify-center shadow-inner border border-gold-border/30">
            <img alt={`${storeName} Seal`} className="w-full h-full object-contain" src={storeLogo} />
          </div>
          <div className="inline-flex items-center gap-space-2xs px-space-sm py-space-2xs rounded-full bg-cream-parchment shadow-sm">
            <span className="material-symbols-outlined text-gold-antique text-[16px]" style={{fontVariationSettings: "'FILL' 1"}}>stars</span>
            <span className="font-label-caps text-label-caps text-burgundy-royal tracking-widest uppercase">VIP Sovereign Circle</span>
          </div>
          <div className="space-y-space-2xs max-w-sm mx-auto">
            <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-burgundy-royal leading-tight">
              Join The Sovereign Connoisseurs
            </h1>
          </div>
          <p className="font-body-sm text-body-sm text-charcoal-muted max-w-xs mx-auto leading-relaxed">
            Privileged access to certified vault allocations, armored logistics, and private client consultations.
          </p>
        </div>

        {/* Step Cadence Indicator */}
        <div className="relative bg-surface-container-low rounded-[14px] p-space-md shadow-sm mb-space-lg">
          <div className="flex items-center justify-between mb-space-xs">
            <div className="flex items-center gap-space-xs">
              <span className="w-6 h-6 rounded-full bg-burgundy-royal text-pure-white font-label-caps text-label-caps flex items-center justify-center">1</span>
              <span className="font-label-button text-label-button text-burgundy-royal">Patron Identity &amp; Preferences</span>
            </div>
            <span className="font-label-caps text-label-caps text-gold-burnished uppercase">Stage I of II</span>
          </div>
          {/* Linear Step Visual Track */}
          <div className="w-full bg-surface-container-highest h-1.5 rounded-full overflow-hidden flex">
            <div className="w-1/2 bg-gradient-to-r from-burgundy-royal to-gold-antique h-full rounded-full"></div>
            <div className="w-1/2 bg-transparent h-full"></div>
          </div>
          <div className="flex justify-between items-center mt-space-2xs text-charcoal-muted font-body-sm text-body-sm">
            <span className="text-charcoal-espresso font-medium">Patron Information</span>
            <span>Next: Delivery Destination &amp; Protocol</span>
          </div>
        </div>

        {/* Membership Registration Form */}
        <form onSubmit={handleSubmit} className="flex flex-col space-y-space-lg" id="sovereignRegisterForm">
          {error && <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-[10px]">{error}</div>}
          
          {/* Section 1: Honorific & Full Name */}
          <div className="bg-pure-white rounded-[14px] p-space-md shadow-sm space-y-space-sm">
            <div className="flex items-center justify-between">
              <label className="font-label-caps text-label-caps text-burgundy-deep uppercase tracking-wider">
                Protocol Honorific &amp; Legal Name
              </label>
              <span className="font-body-sm text-body-sm text-gold-antique">Honorific &amp; Full Name</span>
            </div>
            {/* Honorific Chips */}
            <div className="grid grid-cols-3 gap-space-2xs" id="honorificSelector">
              {[
                { value: 'H.E.', label: 'H.E.' },
                { value: 'Sheikh', label: 'Sheikh' },
                { value: 'Excellency', label: 'Excellency' },
                { value: 'Mr.', label: 'Mr.' },
                { value: 'Mrs.', label: 'Mrs.' },
                { value: 'Dr.', label: 'Dr.' }
              ].map((item) => (
                <button 
                  key={item.value}
                  className={`honorific-btn py-space-xs px-space-2xs rounded-[10px] font-label-caps text-label-caps text-center transition-colors shadow-sm ${honorific === item.value ? 'bg-burgundy-royal text-pure-white' : 'bg-cream-parchment text-charcoal-noir'}`} 
                  type="button"
                  onClick={() => setHonorific(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {/* Full Name Input */}
            <div className="relative">
              <input 
                className="w-full h-12 px-space-md rounded-[14px] bg-surface-container-low text-charcoal-noir font-body-md text-body-md focus:outline-none focus:bg-cream-parchment transition-all" 
                placeholder="Full Name as per Official ID" 
                required 
                type="text" 
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>
          </div>

          {/* Section 2: Contact Mobile & Country Code */}
          <div className="bg-pure-white rounded-[14px] p-space-md shadow-sm space-y-space-xs">
            <div className="flex items-center justify-between">
              <label className="font-label-caps text-label-caps text-burgundy-deep uppercase tracking-wider">
                Diplomatic Mobile Contact
              </label>
              <span className="font-body-sm text-body-sm text-gold-antique">Verified Contact Number</span>
            </div>
            <div className="flex gap-2 items-center">
              <CountryCodeSelector
                selectedCode={countryCode}
                onChange={setCountryCode}
                buttonClassName="h-12 bg-surface-container-low"
              />
              <div className="relative flex-1">
                <input 
                  className="w-full h-12 px-space-md rounded-[14px] bg-surface-container-low text-charcoal-noir font-body-md text-body-md focus:outline-none focus:bg-cream-parchment transition-all tracking-wider font-mono pr-9" 
                  placeholder="50 123 4567" 
                  required 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                {phone && (
                  <button
                    type="button"
                    onClick={() => setPhone('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-charcoal-noir p-0.5"
                    title="Clear mobile number"
                  >
                    <span className="material-symbols-outlined text-[16px]">close</span>
                  </button>
                )}
              </div>
            </div>
            <p className="font-body-sm text-[11px] text-charcoal-muted">
              Used strictly for confidential shipment tracking and VIP authentication.
            </p>
          </div>

          {/* Section 3: Official Email */}
          <div className="bg-pure-white rounded-[14px] p-space-md shadow-sm space-y-space-xs">
            <div className="flex items-center justify-between">
              <label className="font-label-caps text-label-caps text-burgundy-deep uppercase tracking-wider">
                Official Patron Email
              </label>
              <span className="font-body-sm text-body-sm text-gold-antique">Certificate &amp; Account Email</span>
            </div>
            <div className="relative">
              <input 
                className="w-full h-12 px-space-md rounded-[14px] bg-surface-container-low text-charcoal-noir font-body-md text-body-md focus:outline-none focus:bg-cream-parchment transition-all" 
                placeholder="patron@royalchamber.ae" 
                required 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Section 4: Horology Interests */}
          <div className="bg-pure-white rounded-[14px] p-space-md shadow-sm space-y-space-sm">
            <div className="flex items-center justify-between">
              <label className="font-label-caps text-label-caps text-burgundy-deep uppercase tracking-wider">
                Horological Curation Preferences
              </label>
              <span className="font-label-caps text-label-caps text-gold-burnished">Multi-Select</span>
            </div>
            <p className="font-body-sm text-body-sm text-charcoal-muted">
              Curated reserve allotments matched automatically to your collecting profile.
            </p>
            {/* Preference Chips Array */}
            <div className="grid grid-cols-2 gap-space-xs" id="palateChipsContainer">
              {[
                { id: 'Grand Complications', title: 'Grand Complications', subtitle: 'Tourbillons & Perpetual Calendars', icon: 'watch' },
                { id: 'Collector Vault Reserves', title: 'Collector Vault Reserves', subtitle: 'Rare References & Limited Editions', icon: 'lock' },
                { id: 'Iconic Chronographs', title: 'Iconic Chronographs', subtitle: 'Daytona, Speedmaster & Precision Timers', icon: 'timer' },
                { id: 'Independent Maisons', title: 'Independent Maisons', subtitle: 'F.P. Journe, De Bethune & Atelier Craft', icon: 'stars' }
              ].map((item) => {
                const isSelected = selectedInterests.includes(item.id);
                return (
                  <div 
                    key={item.id}
                    className={`palate-chip cursor-pointer p-space-sm rounded-[10px] transition-all flex flex-col justify-between space-y-space-2xs ${isSelected ? 'bg-surface-container-low border border-gold-antique/30' : 'bg-surface-container-low/50 hover:bg-surface-container-low'}`} 
                    onClick={() => setSelectedInterests(prev => isSelected ? prev.filter(p => p !== item.id) : [...prev, item.id])}
                  >
                    <div className="flex items-center justify-between">
                      <span className="material-symbols-outlined text-gold-antique text-[20px]">{item.icon}</span>
                      <span className={`chip-status w-4 h-4 rounded-full flex items-center justify-center ${isSelected ? 'bg-burgundy-royal' : 'bg-surface-container-highest'}`}>
                        <span className={`material-symbols-outlined text-[12px] ${isSelected ? 'text-pure-white' : 'text-transparent'}`}>check</span>
                      </span>
                    </div>
                    <div>
                      <p className="font-label-button text-label-button text-charcoal-noir leading-snug">{item.title}</p>
                      <p className={`font-body-sm text-body-sm ${isSelected ? 'text-gold-antique' : 'text-charcoal-muted'}`}>{item.subtitle}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 5: Primary Residence Emirate & Estates */}
          <div className="bg-pure-white rounded-[14px] p-space-md shadow-sm space-y-space-xs">
            <div className="flex items-center justify-between">
              <label className="font-label-caps text-label-caps text-burgundy-deep uppercase tracking-wider">
                Primary Protocol Estate
              </label>
              <span className="font-body-sm text-body-sm text-gold-antique">Emirate &amp; Region</span>
            </div>
            <div className="relative">
              <select 
                className="w-full h-12 px-space-md rounded-[14px] bg-surface-container-low text-charcoal-noir font-body-md text-body-md appearance-none focus:outline-none focus:bg-cream-parchment transition-all"
                value={estate}
                onChange={(e) => setEstate(e.target.value)}
              >
                <option value="dubai-palm">Dubai — Palm Jumeirah &amp; Pearl Jumeirah</option>
                <option value="dubai-emirates-hills">Dubai — Emirates Hills &amp; Al Barari</option>
                <option value="dubai-difc">Dubai — DIFC &amp; Downtown Executive</option>
                <option value="abudhabi-saadiyat">Abu Dhabi — Saadiyat &amp; Al Bateen</option>
                <option value="international-courier">International — Bespoke Armored Courier Transit</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-space-md text-charcoal-muted">
                <span className="material-symbols-outlined text-[18px]">expand_more</span>
              </div>
            </div>
          </div>

          {/* Section 6: Secure Password Passcode */}
          <div className="bg-pure-white rounded-[14px] p-space-md shadow-sm space-y-space-xs">
            <div className="flex items-center justify-between">
              <label className="font-label-caps text-label-caps text-burgundy-deep uppercase tracking-wider">
                Vault Security Keycode
              </label>
              <span className="font-body-sm text-body-sm text-gold-antique">Security Keycode</span>
            </div>
            <div className="relative">
              <input 
                className="w-full h-12 px-space-md rounded-[14px] bg-surface-container-low text-charcoal-noir font-body-md text-body-md focus:outline-none focus:bg-cream-parchment transition-all tracking-widest font-mono" 
                placeholder="••••••••••••" 
                required 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center px-space-md text-charcoal-muted hover:text-burgundy-royal transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          {/* Section 7: Protocol Agreements */}
          <div className="bg-pure-white rounded-[14px] p-space-md shadow-sm space-y-space-sm">
            <label className="flex items-start gap-space-sm cursor-pointer select-none">
              <input checked={smsNotification} onChange={(e) => setSmsNotification(e.target.checked)} className="accent-burgundy-royal mt-1 w-4 h-4 rounded" type="checkbox" />
              <div className="flex-1">
                <p className="font-body-md text-body-md text-charcoal-noir leading-snug">
                  Authorize Confidential SMS Dispatch &amp; Armored Transit Tracking.
                </p>
                <p className="font-body-sm text-body-sm text-charcoal-muted mt-0.5">
                  Real-time encrypted tracking for deliveries.
                </p>
              </div>
            </label>
            <div className="h-[1px] bg-surface-container w-full my-space-xs"></div>
            <label className="flex items-start gap-space-sm cursor-pointer select-none">
              <input checked={agreedToTerms} onChange={(e) => setAgreedToTerms(e.target.checked)} className="accent-burgundy-royal mt-1 w-4 h-4 rounded" required type="checkbox" />
              <div className="flex-1">
                <p className="font-body-md text-body-md text-charcoal-noir leading-snug">
                  I agree to the {storeName} Client Protocol &amp; Terms of Service.
                </p>
              </div>
            </label>
          </div>

          {/* Section 8: Action CTA */}
          <div className="pt-space-xs space-y-space-sm">
            <button className="w-full h-14 rounded-[14px] bg-burgundy-royal hover:bg-burgundy-deep text-pure-white flex items-center justify-center gap-space-xs shadow-md transition-all active:scale-[0.99] group disabled:opacity-70" type="submit" disabled={loadingForm}>
              <span className="font-label-button text-label-button tracking-wider uppercase">Commission Sovereign Membership</span>
              <span className="material-symbols-outlined text-gold-radiant text-[20px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </button>
          </div>
        </form>

        {/* Existing Patron VIP Pass Authenticator Link */}
        <div className="text-center mt-space-lg mb-space-xl">
          <p className="font-body-md text-body-md text-charcoal-muted">
            Already an inducted Patron of the House?
          </p>
          <Link className="inline-flex items-center gap-space-2xs text-burgundy-royal font-label-button text-label-button hover:text-gold-antique transition-colors mt-space-2xs" to="/login">
            <span className="material-symbols-outlined text-[18px]">key</span>
            <span>Authenticate via Sovereign VIP Pass</span>
          </Link>
        </div>

        {/* Sovereign Guarantee & Heritage Trust Badges */}
        <div className="bg-cream-parchment rounded-[14px] p-space-md space-y-space-md shadow-sm">
          <div className="flex items-center justify-around text-center">
            {/* Transit Protocol */}
            <div className="flex flex-col items-center max-w-[100px] space-y-space-2xs">
              <div className="w-10 h-10 rounded-full bg-pure-white flex items-center justify-center text-burgundy-royal shadow-sm">
                <span className="material-symbols-outlined text-[22px]">shield</span>
              </div>
              <span className="font-label-caps text-label-caps text-charcoal-noir uppercase leading-tight">Armored Courier Transit</span>
            </div>
            {/* 100% Authenticity */}
            <div className="flex flex-col items-center max-w-[100px] space-y-space-2xs">
              <div className="w-10 h-10 rounded-full bg-pure-white flex items-center justify-center text-gold-antique shadow-sm">
                <span className="material-symbols-outlined text-[22px]" style={{fontVariationSettings: "'FILL' 1"}}>workspace_premium</span>
              </div>
              <span className="font-label-caps text-label-caps text-charcoal-noir uppercase leading-tight">100% Certified Authentic</span>
            </div>
            {/* 2-Year Warranty */}
            <div className="flex flex-col items-center max-w-[100px] space-y-space-2xs">
              <div className="w-10 h-10 rounded-full bg-pure-white flex items-center justify-center text-burgundy-royal shadow-sm">
                <span className="material-symbols-outlined text-[22px]">verified_user</span>
              </div>
              <span className="font-label-caps text-label-caps text-charcoal-noir uppercase leading-tight">2-Year Mechanical Warranty</span>
            </div>
          </div>
          <div className="text-center font-body-sm text-body-sm text-charcoal-muted pt-space-xs">
            By Appointment to Distinguished Collectors Globally
          </div>
        </div>

        {/* Diplomatic Footnote */}
        <div className="flex flex-col items-center justify-center space-y-space-2xs pt-space-xs pb-space-sm text-center">
          <p className="font-body-sm text-[11px] text-charcoal-muted max-w-[280px]">
            {storeName} • Curated Luxury Watches &amp; Timepieces
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
