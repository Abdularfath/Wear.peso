import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useStorefrontSettings } from '../../hooks/useStorefrontSettings';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import CountryCodeSelector from '../../components/common/CountryCodeSelector';
import { useLocalization } from '../../context/LocalizationContext';
import { useStoreConfig } from '../../context/StoreConfigContext';
import toast from 'react-hot-toast';

const Login = () => {
  const { language, setLanguage, isRTL } = useLocalization();
  const { settings } = useStorefrontSettings();
  const { storeConfig } = useStoreConfig();
  const storeName = storeConfig?.identity?.name || 'ZSW_Watches';
  const storeLogo = storeConfig?.identity?.logoUrl || '/logo.png';
  const vipHotline = settings?.vipHotline || storeConfig?.identity?.contactPhone || '+971 4 800 WATCHES';
  const [authMethod, setAuthMethod] = useState('email'); // 'email' | 'phone'
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+971');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loadingForm, setLoadingForm] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const { login, currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state?.from?.pathname && location.state.from.pathname !== '/login') ? location.state.from.pathname : '/account';

  useEffect(() => {
    if (currentUser) {
      setShowSuccessToast(true);
      const timer = setTimeout(() => {
        navigate(from, { replace: true });
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [currentUser, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoadingForm(true);
    try {
      let targetEmail = email.trim();
      if (authMethod === 'phone') {
        const fullPhone = `${countryCode} ${phone}`.trim();
        const q1 = query(collection(db, 'users'), where('phone', '==', fullPhone));
        const snap1 = await getDocs(q1);
        if (!snap1.empty) {
          targetEmail = snap1.docs[0].data().email;
        } else {
          const q2 = query(collection(db, 'users'), where('rawPhone', '==', phone.trim()));
          const snap2 = await getDocs(q2);
          if (!snap2.empty) {
            targetEmail = snap2.docs[0].data().email;
          }
        }

        if (!targetEmail) {
          throw new Error(`No registered account found with mobile number ${fullPhone}. Please verify or sign up.`);
        }
      }

      await login(targetEmail, password);
      // navigation handled by useEffect above
    } catch (err) {
      toast.error(err?.message || err || "An error occurred");
      console.error(err);
      setError(err.message || 'Failed to authenticate. Please check your credentials.');
      setLoadingForm(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col items-center">
      <div className="w-full max-w-2xl flex flex-col space-y-space-md">
        {/* Sovereign Brand Header */}
        <div className="relative overflow-hidden rounded-[14px] bg-surface-container-lowest p-space-md shadow-sm flex flex-col items-center text-center">
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-48 bg-primary/5 rounded-full blur-2xl pointer-events-none"></div>
          <div className="relative flex flex-col items-center">
            <div className="w-20 h-16 mb-space-xs flex items-center justify-center">
              <img alt={`${storeName} Emblem`} className="h-full w-auto object-contain rounded-[10px] shadow-sm" src={storeLogo} />
            </div>
            <div className="inline-flex items-center gap-space-2xs px-space-xs py-0.5 rounded-full bg-surface-container-low mb-space-2xs">
              <span className="material-symbols-outlined text-[14px] text-gold-antique" style={{ fontVariationSettings: "'FILL' 1" }}>stars</span>
              <span className="font-label-caps text-label-caps text-charcoal-muted uppercase tracking-widest">Client Portal • Curated Horology</span>
            </div>
            <h1 className="font-headline-md text-headline-md text-burgundy-royal tracking-tight mb-1 uppercase">
              {storeName} CLIENT LOUNGE
            </h1>
            <p className="font-title-editorial text-title-editorial text-gold-burnished leading-tight mb-space-2xs">
              بوابة النخبة والبروتوكول الملكي
            </p>
            <p className="font-body-sm text-body-sm text-charcoal-muted max-w-[280px]">
              Authenticate via Diplomatic VIP Pass or verified patron credentials.
            </p>
          </div>
          {/* Segmented Toggle Tabs */}
          <div className="grid grid-cols-2 w-full p-1 mt-space-md rounded-[14px] bg-surface-container-low">
            <button className="py-2 px-space-xs rounded-[10px] bg-surface-container-lowest text-burgundy-royal shadow-sm transition-all duration-200" id="tab-login">
              <span className="font-label-button text-label-button block font-bold">VIP Portal</span>
              <span className="font-body-sm text-[10px] text-charcoal-muted block leading-none mt-0.5">تسجيل دخول الأعضاء</span>
            </button>
            <Link to="/signup" className="py-2 px-space-xs rounded-[10px] text-charcoal-muted transition-all duration-200 text-center hover:bg-surface-container-lowest hover:text-burgundy-royal" id="tab-register">
              <span className="font-label-button text-label-button block">Create Pass</span>
              <span className="font-body-sm text-[10px] text-charcoal-muted block leading-none mt-0.5">طلب عضوية ملكية</span>
            </Link>
          </div>
        </div>
        {/* Primary One-Tap UAE PASS Authentication */}
        <div className="rounded-[14px] bg-surface-container-lowest p-space-md shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-space-xs">
            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-gold-antique text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span>
              <div>
                <span className="font-label-caps text-label-caps text-charcoal-muted uppercase tracking-wider block">Federated Identity</span>
                <span className="font-title-editorial text-title-editorial text-burgundy-royal">الهوية الرقمية الموحدة</span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-gold-fill-soft text-gold-antique font-label-caps text-[10px] tracking-wider font-bold">INSTANT</span>
          </div>
          <button className="w-full relative overflow-hidden rounded-[14px] bg-charcoal-noir text-pure-white p-space-sm flex items-center justify-between shadow-md transition-transform opacity-50 cursor-not-allowed" disabled id="uae-pass-btn">
            <div className="flex items-center gap-space-xs">
              <div className="w-9 h-9 rounded-[10px] bg-burgundy-royal flex items-center justify-center text-pure-white shadow-inner">
                <span className="material-symbols-outlined text-[20px]">fingerprint</span>
              </div>
              <div className="text-left">
                <span className="font-label-button text-label-button block text-pure-white tracking-wide">Sign in with UAE PASS</span>
                <span className="font-body-sm text-[11px] text-gold-radiant block leading-none mt-0.5">تسجيل الدخول بالهوية الرقمية</span>
              </div>
            </div>
            <span className="material-symbols-outlined text-gold-radiant text-[20px]">arrow_forward</span>
          </button>
        </div>
        {/* Sovereign Credentials Form */}
        <form onSubmit={handleSubmit} className="rounded-[14px] bg-surface-container-lowest p-space-md shadow-sm space-y-space-md">
          {error && <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-[10px]">{error}</div>}
          {/* Divider */}
          <div className="relative flex py-1 items-center justify-center">
            <div className="grow h-px bg-surface-container-high"></div>
            <span className="shrink mx-3 font-label-caps text-[10px] text-charcoal-muted uppercase tracking-widest bg-surface-container-low px-space-xs py-0.5 rounded-full">
              Or Sovereign Vault Pass • المرور الملكي
            </span>
            <div className="grow h-px bg-surface-container-high"></div>
          </div>
          {/* Method Toggle: Email vs Mobile Number */}
          <div className="grid grid-cols-2 p-1 rounded-[14px] bg-surface-container-low text-xs font-semibold">
            <button
              type="button"
              onClick={() => setAuthMethod('email')}
              className={`py-2 px-3 rounded-[10px] transition-all flex items-center justify-center gap-1.5 cursor-pointer ${authMethod === 'email'
                ? 'bg-surface-container-lowest text-burgundy-royal shadow-xs font-bold'
                : 'text-charcoal-muted hover:text-charcoal-noir'
                }`}
            >
              <span className="material-symbols-outlined text-base">mail</span>
              <span>Email Pass</span>
            </button>
            <button
              type="button"
              onClick={() => setAuthMethod('phone')}
              className={`py-2 px-3 rounded-[10px] transition-all flex items-center justify-center gap-1.5 cursor-pointer ${authMethod === 'phone'
                ? 'bg-surface-container-lowest text-burgundy-royal shadow-xs font-bold'
                : 'text-charcoal-muted hover:text-charcoal-noir'
                }`}
            >
              <span className="material-symbols-outlined text-base">smartphone</span>
              <span>Mobile Phone</span>
            </button>
          </div>

          {authMethod === 'email' ? (
            /* Email Address */
            <div className="space-y-space-2xs">
              <div className="flex justify-between items-center">
                <label className="font-label-caps text-label-caps text-charcoal-noir tracking-wider uppercase">
                  Email Address
                </label>
                <span className="font-body-sm text-[11px] text-charcoal-muted">البريد الإلكتروني</span>
              </div>
              <div className="flex rounded-[14px] bg-surface-container-low overflow-hidden focus-within:bg-pure-white focus-within:shadow-sm transition-all duration-150">
                <div className="flex items-center gap-1.5 px-space-sm bg-surface-container text-charcoal-noir">
                  <span className="material-symbols-outlined text-[16px] text-charcoal-muted">mail</span>
                </div>
                <input className="w-full bg-transparent px-space-sm py-3 text-charcoal-noir font-body-md text-body-md placeholder:text-outline/70 focus:outline-none" placeholder="patron@example.com" type="email" required={authMethod === 'email'} value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>
          ) : (
            /* Mobile Number with Country Code Selector */
            <div className="space-y-space-2xs">
              <div className="flex justify-between items-center">
                <label className="font-label-caps text-label-caps text-charcoal-noir tracking-wider uppercase">
                  Contact Mobile
                </label>
                <span className="font-body-sm text-[11px] text-charcoal-muted">رقم الهاتف</span>
              </div>
              <div className="flex gap-2 items-center">
                <CountryCodeSelector
                  selectedCode={countryCode}
                  onChange={setCountryCode}
                  buttonClassName="h-12 bg-surface-container-low"
                />
                <div className="relative flex-1 rounded-[14px] bg-surface-container-low overflow-hidden focus-within:bg-pure-white focus-within:shadow-sm transition-all duration-150">
                  <input
                    className="w-full bg-transparent px-space-sm py-3 text-charcoal-noir font-body-md text-body-md placeholder:text-outline/70 focus:outline-none pr-9"
                    placeholder="50 123 4567"
                    type="tel"
                    required={authMethod === 'phone'}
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
            </div>
          )}
          {/* Access Passcode */}
          <div className="space-y-space-2xs">
            <div className="flex justify-between items-center">
              <label className="font-label-caps text-label-caps text-charcoal-noir tracking-wider uppercase">
                Vault Keycode / Passcode
              </label>
              <button className="font-body-sm text-[11px] text-burgundy-royal hover:underline" type="button" onClick={() => toast.success('Password recovery initiated. Check your email.')}>
                استعادة الرمز (Forgot?)
              </button>
            </div>
            <div className="relative flex rounded-[14px] bg-surface-container-low overflow-hidden focus-within:bg-pure-white focus-within:shadow-sm transition-all duration-150">
              <input className="w-full bg-transparent px-space-sm py-3 text-charcoal-noir font-body-md text-body-md placeholder:text-outline/70 focus:outline-none tracking-widest" id="passcode-input" placeholder="••••••••" type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} />
              <button className="px-space-sm text-charcoal-muted hover:text-charcoal-noir flex items-center" id="toggle-password" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>
                <span className="material-symbols-outlined text-[18px]">{showPassword ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>
          </div>
          {/* Biometric Fast Pass Trigger */}
          <div className="p-space-sm rounded-[14px] bg-surface-container-low flex items-center justify-between">
            <div className="flex items-center gap-space-xs">
              <div className="w-8 h-8 rounded-full bg-gold-fill-soft flex items-center justify-center text-gold-antique">
                <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>face</span>
              </div>
              <div>
                <span className="font-label-caps text-label-caps text-charcoal-noir uppercase tracking-wider block">Sovereign Face ID</span>
                <span className="font-body-sm text-[11px] text-charcoal-muted block">Linked to Vault Token #DXB-774</span>
              </div>
            </div>
            <button type="button" onClick={() => toast.success('Biometric verification initiated')} className="px-space-sm py-1.5 rounded-[10px] bg-surface-container-lowest text-burgundy-royal font-label-caps text-[11px] shadow-sm hover:bg-surface-container-low transition-colors flex items-center gap-1" id="biometric-trigger">
              <span className="">Verify</span>
              <span className="material-symbols-outlined text-[14px]">touch_app</span>
            </button>
          </div>
          {/* Primary Action Button */}
          <button type="submit" disabled={loadingForm} className="w-full rounded-[14px] bg-burgundy-royal text-pure-white py-3.5 px-space-md shadow-md active:scale-[0.99] transition-transform flex items-center justify-center gap-space-xs disabled:opacity-70" id="submit-btn">
            <span className="material-symbols-outlined text-gold-radiant text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>shield</span>
            <span className="font-label-button text-label-button tracking-wider text-pure-white uppercase">AUTHENTICATE &amp; ENTER PORTAL</span>
            <span className="font-title-editorial text-gold-radiant text-sm ml-1">دخول المجلس</span>
          </button>
        </form>
        {/* Royal Vault Visual Interlude: Handcrafted Dates & Honey Vitrine */}
        <button type="button" onClick={() => toast('Please authenticate to access the tasting protocol.')} className="w-full text-left rounded-[14px] overflow-hidden bg-surface-container-lowest shadow-sm p-space-sm flex items-center gap-space-sm hover:bg-surface-container-low transition-colors cursor-pointer">
          <div className="w-16 h-16 rounded-[10px] bg-surface-container-low shrink-0 overflow-hidden relative">
            <img className="w-full h-full object-cover" data-alt="Exquisite luxury wooden presentation box lined with velvet displaying gold-leaf stuffed organic Medjool dates and pure amber Sidr honey jar on warm silk background, regal boutique styling" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCo4hgbuYzaRdJ-B1nmxnYv1IF16wcFpd0JGHbH8nb3KDbNfrxhbs6TDVU14mRZ_M37cv4ipPHN2_mgDWXnyfGPCoWTeXLNu1t-wPGtRgO7P_yYCF9TfG-YSTmtc8uOvnIWjENDNAwumcjb5PoAvL4XpHswkQmhQBxY0LUJ1mO_3Z9jslKcTfW3y5uNfO1Vph0OSvRglIAutx7JEy2Lg1W-tDmd73ZMT6RuvPODzeOkARxNP2iwd-dl1A" />
            <div className="absolute inset-0 bg-burgundy-deep/10"></div>
          </div>
          <div className="min-w-0 flex-1">
            <span className="font-label-caps text-[10px] text-gold-antique tracking-widest uppercase block">Member Exclusives</span>
            <p className="font-title-editorial text-title-editorial text-burgundy-royal truncate">{storeName} Private Horology Vault</p>
            <p className="font-body-sm text-[11px] text-charcoal-muted line-clamp-1">Complimentary tasting protocol reserved for registered dignitaries.</p>
          </div>
          <span className="material-symbols-outlined text-charcoal-muted text-[18px]">chevron_right</span>
        </button>
        {/* Trust, Protocol & Certification Badges */}
        <div className="rounded-[14px] bg-surface-container-lowest p-space-md shadow-sm space-y-space-sm">
          <div className="grid grid-cols-2 gap-space-xs">
            <div className="p-space-xs rounded-[10px] bg-surface-container-low flex items-start gap-space-xs">
              <span className="material-symbols-outlined text-gold-antique text-[18px] shrink-0 mt-0.5">lock</span>
              <div>
                <span className="font-label-caps text-[10px] text-charcoal-noir uppercase tracking-wider block">256-Bit Vault</span>
                <span className="font-body-sm text-[11px] text-charcoal-muted block leading-tight">Sovereign Grade Encryption</span>
              </div>
            </div>
            <div className="p-space-xs rounded-[10px] bg-surface-container-low flex items-start gap-space-xs">
              <span className="material-symbols-outlined text-gold-antique text-[18px] shrink-0 mt-0.5">verified</span>
              <div>
                <span className="font-label-caps text-[10px] text-charcoal-noir uppercase tracking-wider block">Intertek Certified</span>
                <span className="font-body-sm text-[11px] text-charcoal-muted block leading-tight">Patron Data Compliance</span>
              </div>
            </div>
          </div>
          {/* Concierge Assistance Hotline */}
          <a className="flex items-center justify-between p-space-sm rounded-[14px] bg-cream-parchment text-burgundy-royal hover:bg-gold-fill-soft transition-colors" href={`tel:${vipHotline.replace(/[^\d+]/g, '')}`}>
            <div className="flex items-center gap-space-xs">
              <div className="w-7 h-7 rounded-full bg-burgundy-royal text-gold-radiant flex items-center justify-center">
                <span className="material-symbols-outlined text-[16px]">call</span>
              </div>
              <div>
                <span className="font-label-caps text-[10px] text-charcoal-muted uppercase tracking-wider block">Protocol Desk Direct</span>
                <span className="font-label-button text-label-button text-burgundy-royal font-bold tracking-wide">{vipHotline}</span>
              </div>
            </div>
            <span className="font-body-sm text-body-sm text-gold-burnished font-medium">مساعد التشريفات</span>
          </a>
        </div>
        {/* Interactive Feedback Toast (Hidden by default) */}
        <div className={`fixed bottom-24 left-4 right-4 z-50 transform transition-all duration-300 rounded-[14px] bg-charcoal-noir text-pure-white p-space-sm shadow-xl flex items-center gap-space-xs ${showSuccessToast ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-20 opacity-0 pointer-events-none'}`} id="auth-toast">
          <div className="w-8 h-8 rounded-full bg-gold-antique text-burgundy-deep flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-label-button text-label-button text-pure-white leading-tight">Sovereign Vault Authenticated</p>
            <p className="font-body-sm text-[11px] text-gold-radiant leading-tight">مرحباً بكم في مجلس السلطان</p>
          </div>
        </div>
        {/* Language & Diplomatic Footnote */}
        <div className="flex flex-col items-center justify-center space-y-space-2xs pt-space-xs pb-space-md text-center">
          <div className="inline-flex items-center gap-space-xs p-1 rounded-full bg-surface-container-high">
            <button
              type="button"
              onClick={() => { setLanguage('EN'); toast.success('Language switched to English (INTL)'); }}
              className={`px-space-xs py-0.5 rounded-full font-label-caps text-[10px] cursor-pointer transition-all ${language === 'EN' ? 'bg-surface-container-lowest text-burgundy-royal shadow-sm font-bold' : 'text-charcoal-muted hover:text-charcoal-noir'}`}>
              ENGLISH (INTL)
            </button>
            <button
              type="button"
              onClick={() => { setLanguage('AR'); toast.success('تم تحويل اللغة إلى العربية (دبي)'); }}
              className={`px-space-xs py-0.5 rounded-full font-label-caps text-[10px] cursor-pointer transition-all ${language === 'AR' ? 'bg-surface-container-lowest text-burgundy-royal shadow-sm font-bold' : 'text-charcoal-muted hover:text-charcoal-noir'}`}>
              العربية (دبي)
            </button>
          </div>
          <p className="font-body-sm text-[11px] text-charcoal-muted max-w-[280px]">
            {storeName} • Curated Luxury Watches &amp; Timepieces • Dubai, UAE
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
