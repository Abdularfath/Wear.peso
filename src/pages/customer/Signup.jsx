import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useStoreConfig } from '../../context/StoreConfigContext';
import CountryCodeSelector from '../../components/common/CountryCodeSelector';
import { resolveAuthReturnTo, persistAuthReturnTo, clearAuthReturnTo } from '../../utils/checkoutSession';
import toast from 'react-hot-toast';

const Signup = () => {
  const { content } = useSiteContent();
  const { storeConfig } = useStoreConfig();
  const storeName = content?.identity?.name || storeConfig?.identity?.name || 'Your Store';
  const storeLogo = content?.branding?.logoUrl || storeConfig?.identity?.logoUrl || '/logo.png';
  const portal = content?.clientPortal || {};
  const honorificOptions = Array.isArray(portal.honorifics) && portal.honorifics.length > 0
    ? portal.honorifics
    : ['Mr.', 'Mrs.', 'Ms.', 'Dr.'];
  const collectingPreferences = Array.isArray(portal.collectingPreferences) && portal.collectingPreferences.length > 0
    ? portal.collectingPreferences
    : [
        { id: 'Grand Complications', name: 'Grand Complications', desc: 'Tourbillons & Perpetual Calendars', icon: 'watch' },
        { id: 'Collector Vault Reserves', name: 'Collector Vault Reserves', desc: 'Rare References & Limited Editions', icon: 'lock' },
        { id: 'Iconic Chronographs', name: 'Iconic Chronographs', desc: 'Daytona, Speedmaster & Precision Timers', icon: 'timer' },
        { id: 'Independent Maisons', name: 'Independent Maisons', desc: 'F.P. Journe, De Bethune & Atelier Craft', icon: 'stars' }
      ];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loadingForm, setLoadingForm] = useState(false);
  const [honorific, setHonorific] = useState(honorificOptions[0] || 'Mr.');
  const [countryCode, setCountryCode] = useState(content?.commerce?.defaultCountryCode || '+1');
  const [phone, setPhone] = useState('');
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(true);
  const { signup, currentUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isSubmittingRef = useRef(false);
  const from = resolveAuthReturnTo(location.state, '/account');

  useEffect(() => {
    if (location.state?.from?.pathname) {
      persistAuthReturnTo(`${location.state.from.pathname}${location.state.from.search || ''}${location.state.from.hash || ''}`);
    }
  }, [location.state]);

  useEffect(() => {
    if (content?.commerce?.defaultCountryCode) {
      setCountryCode(content.commerce.defaultCountryCode);
    }
  }, [content?.commerce?.defaultCountryCode]);

  useEffect(() => {
    if (!authLoading && currentUser && !isSubmittingRef.current) {
      clearAuthReturnTo();
      navigate(from, { replace: true });
    }
  }, [authLoading, currentUser, navigate, from]);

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
      isSubmittingRef.current = true;
      setLoadingForm(true);
      const cleanPhone = phone ? `${countryCode} ${phone.replace(/\D/g, '').replace(/^0+/, '')}` : '';
      const fullName = `${honorific} ${displayName}`.trim();

      await signup(email, password, fullName, {
        displayName: fullName,
        phone: cleanPhone,
        honorific,
        interests: selectedInterests
      });

      toast.success(`Registration successful! Welcome to ${storeName}.`);
      clearAuthReturnTo();
      navigate(from, { replace: true });
    } catch (err) {
      isSubmittingRef.current = false;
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
        {/* Top Navigation */}
        <div className="flex items-center justify-between pb-space-sm mb-space-sm border-b border-gold-border/20">
          <Link className="flex items-center gap-space-2xs text-charcoal-muted hover:text-burgundy-royal transition-colors font-label-caps text-label-caps uppercase tracking-wider" to="/">
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Return to Boutique</span>
          </Link>
          <div className="flex items-center gap-space-2xs text-gold-antique">
            <span className="material-symbols-outlined text-[16px]">verified</span>
            <span className="font-label-caps text-label-caps uppercase tracking-wider">Client Registry</span>
          </div>
        </div>

        {/* Header */}
        <div className="text-center space-y-space-xs mb-space-md">
          <div className="w-16 h-16 mx-auto rounded-full bg-cream-parchment p-2 flex items-center justify-center shadow-inner border border-gold-border/30">
            <img alt={`${storeName} Seal`} className="w-full h-full object-contain" src={storeLogo} />
          </div>
          <div className="space-y-space-2xs max-w-sm mx-auto">
            <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-burgundy-royal leading-tight">
              {portal.signupTitle || 'Create Collector Account'}
            </h1>
          </div>
          <p className="font-body-sm text-body-sm text-charcoal-muted max-w-xs mx-auto leading-relaxed">
            {portal.signupSubtitle || 'Access curated allocations, insured logistics, and private client consultations.'}
          </p>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="flex flex-col space-y-space-lg" id="clientRegisterForm">
          {error && <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-[10px]">{error}</div>}

          {/* Section 1: Title & Full Name */}
          <div className="bg-pure-white rounded-[14px] p-space-md shadow-sm space-y-space-sm">
            <div className="flex items-center justify-between">
              <label htmlFor="signup-name" className="font-label-caps text-label-caps text-burgundy-deep uppercase tracking-wider">
                Title &amp; Full Name
              </label>
            </div>
            <div className="grid grid-cols-4 gap-space-2xs" id="honorificSelector">
              {honorificOptions.map((item) => (
                <button
                  key={item}
                  className={`honorific-btn py-space-xs px-space-2xs rounded-[10px] font-label-caps text-label-caps text-center transition-colors shadow-sm cursor-pointer ${honorific === item ? 'bg-burgundy-royal text-pure-white' : 'bg-cream-parchment text-charcoal-noir'}`}
                  type="button"
                  onClick={() => setHonorific(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="relative">
              <input
                id="signup-name"
                className="w-full h-12 px-space-md rounded-[14px] bg-surface-container-low text-charcoal-noir font-body-md text-body-md focus:outline-none focus:bg-cream-parchment transition-all"
                placeholder="Full Name"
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
              <label htmlFor="signup-phone" className="font-label-caps text-label-caps text-burgundy-deep uppercase tracking-wider">
                Mobile Contact
              </label>
            </div>
            <div className="flex gap-2 items-center">
              <CountryCodeSelector
                selectedCode={countryCode}
                onChange={setCountryCode}
                buttonClassName="h-12 bg-surface-container-low"
              />
              <div className="relative flex-1">
                <input
                  id="signup-phone"
                  className="w-full h-12 px-space-md rounded-[14px] bg-surface-container-low text-charcoal-noir font-body-md text-body-md focus:outline-none focus:bg-cream-parchment transition-all tracking-wider font-mono pr-10"
                  placeholder="555 123 4567"
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                {phone && (
                  <button
                    type="button"
                    onClick={() => setPhone('')}
                    aria-label="Clear mobile number"
                    className="absolute right-0.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-charcoal-muted hover:text-charcoal-noir cursor-pointer"
                    title="Clear mobile number"
                  >
                    <span className="material-symbols-outlined text-[16px]">close</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Section 3: Email */}
          <div className="bg-pure-white rounded-[14px] p-space-md shadow-sm space-y-space-xs">
            <div className="flex items-center justify-between">
              <label htmlFor="signup-email" className="font-label-caps text-label-caps text-burgundy-deep uppercase tracking-wider">
                Email Address
              </label>
            </div>
            <div className="relative">
              <input
                id="signup-email"
                className="w-full h-12 px-space-md rounded-[14px] bg-surface-container-low text-charcoal-noir font-body-md text-body-md focus:outline-none focus:bg-cream-parchment transition-all"
                placeholder="you@example.com"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Section 4: Collecting Preferences */}
          <div className="bg-pure-white rounded-[14px] p-space-md shadow-sm space-y-space-sm">
            <div className="flex items-center justify-between">
              <label className="font-label-caps text-label-caps text-burgundy-deep uppercase tracking-wider">
                Collecting Preferences (Optional)
              </label>
              <span className="font-label-caps text-label-caps text-gold-burnished">Multi-Select</span>
            </div>
            <div className="grid grid-cols-2 gap-space-xs">
              {collectingPreferences.map((item) => {
                const key = item.name || item.title || item.id;
                const isSelected = selectedInterests.includes(key);
                return (
                  <div
                    key={item.id || key}
                    className={`cursor-pointer p-space-sm rounded-[10px] transition-all flex flex-col justify-between space-y-space-2xs ${isSelected ? 'bg-surface-container-low border border-gold-antique/30' : 'bg-surface-container-low/50 hover:bg-surface-container-low'}`}
                    onClick={() => setSelectedInterests(prev => isSelected ? prev.filter(p => p !== key) : [...prev, key])}
                  >
                    <div className="flex items-center justify-between">
                      <span className="material-symbols-outlined text-gold-antique text-[20px]">{item.icon || 'watch'}</span>
                      <span className={`w-4 h-4 rounded-full flex items-center justify-center ${isSelected ? 'bg-burgundy-royal' : 'bg-surface-container-highest'}`}>
                        <span className={`material-symbols-outlined text-[12px] ${isSelected ? 'text-pure-white' : 'text-transparent'}`}>check</span>
                      </span>
                    </div>
                    <div>
                      <p className="font-label-button text-label-button text-charcoal-noir leading-snug">{key}</p>
                      <p className={`font-body-sm text-body-sm ${isSelected ? 'text-gold-antique' : 'text-charcoal-muted'}`}>{item.desc || item.subtitle}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 5: Password */}
          <div className="bg-pure-white rounded-[14px] p-space-md shadow-sm space-y-space-xs">
            <div className="flex items-center justify-between">
              <label htmlFor="signup-password" className="font-label-caps text-label-caps text-burgundy-deep uppercase tracking-wider">
                Password
              </label>
            </div>
            <div className="relative">
              <input
                id="signup-password"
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
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex items-center px-space-md text-charcoal-muted hover:text-burgundy-royal transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          {/* Terms */}
          <div className="bg-pure-white rounded-[14px] p-space-md shadow-sm">
            <label className="flex items-start gap-space-sm cursor-pointer select-none">
              <input checked={agreedToTerms} onChange={(e) => setAgreedToTerms(e.target.checked)} className="accent-burgundy-royal mt-1 w-4 h-4 rounded" required type="checkbox" />
              <div className="flex-1">
                <p className="font-body-md text-body-md text-charcoal-noir leading-snug">
                  I agree to the {storeName} Terms of Service &amp; Privacy Policy.
                </p>
              </div>
            </label>
          </div>

          {/* Action CTA */}
          <div className="pt-space-xs space-y-space-sm">
            <button className="w-full h-14 rounded-[14px] bg-burgundy-royal hover:bg-burgundy-deep text-pure-white flex items-center justify-center gap-space-xs shadow-md transition-all active:scale-[0.99] group disabled:opacity-70 cursor-pointer" type="submit" disabled={loadingForm}>
              <span className="font-label-button text-label-button tracking-wider uppercase">
                {loadingForm ? 'Creating Account...' : (portal.signupButtonText || 'Create Account')}
              </span>
              <span className="material-symbols-outlined text-gold-radiant text-[20px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </button>
          </div>
        </form>

        {/* Sign In Link */}
        <div className="text-center mt-space-lg mb-space-md">
          <p className="font-body-md text-body-md text-charcoal-muted">
            Already have an account?
          </p>
          <Link className="inline-flex items-center gap-space-2xs text-burgundy-royal font-label-button text-label-button hover:text-gold-antique transition-colors mt-space-2xs" to="/login" state={location.state}>
            <span className="material-symbols-outlined text-[18px]">key</span>
            <span>Sign In</span>
          </Link>
        </div>

        <div className="flex flex-col items-center justify-center space-y-space-2xs pt-space-xs pb-space-sm text-center">
          <p className="font-body-sm text-[11px] text-charcoal-muted max-w-[280px]">
            {storeName} • Luxury Watches &amp; Timepieces
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
