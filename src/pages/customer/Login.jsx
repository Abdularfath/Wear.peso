import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import CountryCodeSelector from '../../components/common/CountryCodeSelector';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useStoreConfig } from '../../context/StoreConfigContext';
import { resolveAuthReturnTo, persistAuthReturnTo, clearAuthReturnTo } from '../../utils/checkoutSession';
import toast from 'react-hot-toast';

const Login = () => {
  const { content } = useSiteContent();
  const { storeConfig } = useStoreConfig();
  const storeName = content?.identity?.name || storeConfig?.identity?.name || 'Your Store';
  const storeLogo = content?.branding?.logoUrl || storeConfig?.identity?.logoUrl || '/logo.png';
  const vipHotline = content?.contact?.phone || content?.contact?.conciergePhone || '+1 (800) 000-0000';
  const defaultCode = content?.commerce?.defaultCountryCode || '+1';
  const portal = content?.clientPortal || {};

  const [authMethod, setAuthMethod] = useState('email'); // 'email' | 'phone'
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState(defaultCode);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loadingForm, setLoadingForm] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const { login, resetPassword, currentUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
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
    if (!authLoading && currentUser) {
      setShowSuccessToast(true);
      const timer = setTimeout(() => {
        clearAuthReturnTo();
        navigate(from, { replace: true });
      }, 650);
      return () => clearTimeout(timer);
    }
  }, [authLoading, currentUser, navigate, from]);

  const handleForgotPassword = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      toast.error('Please enter your email address above first to receive a password reset link.');
      return;
    }
    setResettingPassword(true);
    try {
      await resetPassword(cleanEmail);
      toast.success(`Password reset link sent to ${cleanEmail}. Check your inbox.`);
    } catch (err) {
      toast.error(err?.message || 'Unable to send password reset email.');
    } finally {
      setResettingPassword(false);
    }
  };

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
        {/* Brand Header */}
        <div className="relative overflow-hidden rounded-[14px] bg-surface-container-lowest p-space-md shadow-sm flex flex-col items-center text-center">
          <div className="relative flex flex-col items-center">
            <div className="w-20 h-16 mb-space-xs flex items-center justify-center">
              <img alt={`${storeName} Emblem`} className="h-full w-auto object-contain rounded-[10px] shadow-sm" src={storeLogo} />
            </div>
            <div className="inline-flex items-center gap-space-2xs px-space-xs py-0.5 rounded-full bg-surface-container-low mb-space-2xs">
              <span className="material-symbols-outlined text-[14px] text-gold-antique" style={{ fontVariationSettings: "'FILL' 1" }}>stars</span>
              <span className="font-label-caps text-label-caps text-charcoal-muted uppercase tracking-widest">Client Portal</span>
            </div>
            <h1 className="font-headline-md text-headline-md text-burgundy-royal tracking-tight mb-1 uppercase">
              {`${storeName} ${portal.loginTitleSuffix || 'CLIENT LOUNGE'}`}
            </h1>
            <p className="font-title-editorial text-title-editorial text-gold-burnished leading-tight mb-space-2xs">
              {portal.loginSubtitle || 'Exclusive Client & Horology Portal'}
            </p>
            <p className="font-body-sm text-body-sm text-charcoal-muted max-w-[280px]">
              Sign in with your verified email or mobile credentials.
            </p>
          </div>
          {/* Segmented Toggle Tabs */}
          <div className="grid grid-cols-2 w-full p-1 mt-space-md rounded-[14px] bg-surface-container-low">
            <button className="py-2 px-space-xs rounded-[10px] bg-surface-container-lowest text-burgundy-royal shadow-sm transition-all duration-200" id="tab-login">
              <span className="font-label-button text-label-button block font-bold">{portal.loginButtonText || 'Sign In'}</span>
              <span className="font-body-sm text-[10px] text-charcoal-muted block leading-none mt-0.5">Existing Account</span>
            </button>
            <Link to="/signup" state={location.state} className="py-2 px-space-xs rounded-[10px] text-charcoal-muted transition-all duration-200 text-center hover:bg-surface-container-lowest hover:text-burgundy-royal" id="tab-register">
              <span className="font-label-button text-label-button block">Create Account</span>
              <span className="font-body-sm text-[10px] text-charcoal-muted block leading-none mt-0.5">Register New Profile</span>
            </Link>
          </div>
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="rounded-[14px] bg-surface-container-lowest p-space-md shadow-sm space-y-space-md">
          {error && <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-[10px]">{error}</div>}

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
              <span>Email</span>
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
            <div className="space-y-space-2xs">
              <div className="flex justify-between items-center">
                <label htmlFor="login-email" className="font-label-caps text-label-caps text-charcoal-noir tracking-wider uppercase">
                  Email Address
                </label>
              </div>
              <div className="flex rounded-[14px] bg-surface-container-low overflow-hidden focus-within:bg-pure-white focus-within:shadow-sm transition-all duration-150">
                <div className="flex items-center gap-1.5 px-space-sm bg-surface-container text-charcoal-noir">
                  <span className="material-symbols-outlined text-[16px] text-charcoal-muted">mail</span>
                </div>
                <input id="login-email" className="w-full bg-transparent px-space-sm py-3 text-charcoal-noir font-body-md text-body-md placeholder:text-outline/70 focus:outline-none" placeholder="you@example.com" type="email" required={authMethod === 'email'} value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>
          ) : (
            <div className="space-y-space-2xs">
              <div className="flex justify-between items-center">
                <label htmlFor="login-phone" className="font-label-caps text-label-caps text-charcoal-noir tracking-wider uppercase">
                  Contact Mobile
                </label>
              </div>
              <div className="flex gap-2 items-center">
                <CountryCodeSelector
                  selectedCode={countryCode}
                  onChange={setCountryCode}
                  buttonClassName="h-12 bg-surface-container-low"
                />
                <div className="relative flex-1 rounded-[14px] bg-surface-container-low overflow-hidden focus-within:bg-pure-white focus-within:shadow-sm transition-all duration-150">
                  <input
                    id="login-phone"
                    className="w-full bg-transparent px-space-sm py-3 text-charcoal-noir font-body-md text-body-md placeholder:text-outline/70 focus:outline-none pr-10"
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
          )}

          {/* Password */}
          <div className="space-y-space-2xs">
            <div className="flex justify-between items-center">
              <label htmlFor="passcode-input" className="font-label-caps text-label-caps text-charcoal-noir tracking-wider uppercase">
                Password
              </label>
              <button
                className="font-body-sm text-[11px] text-burgundy-royal hover:underline cursor-pointer disabled:opacity-50"
                type="button"
                disabled={resettingPassword}
                onClick={handleForgotPassword}
              >
                {resettingPassword ? 'Sending reset link...' : 'Forgot Password?'}
              </button>
            </div>
            <div className="relative flex rounded-[14px] bg-surface-container-low overflow-hidden focus-within:bg-pure-white focus-within:shadow-sm transition-all duration-150">
              <input className="w-full bg-transparent px-space-sm py-3 text-charcoal-noir font-body-md text-body-md placeholder:text-outline/70 focus:outline-none tracking-widest" id="passcode-input" placeholder="••••••••" type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} />
              <button className="px-space-sm text-charcoal-muted hover:text-charcoal-noir flex items-center" id="toggle-password" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>
                <span className="material-symbols-outlined text-[18px]">{showPassword ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>
          </div>

          {/* Primary Action Button */}
          <button type="submit" disabled={loadingForm} className="w-full rounded-[14px] bg-burgundy-royal text-pure-white py-3.5 px-space-md shadow-md active:scale-[0.99] transition-transform flex items-center justify-center gap-space-xs disabled:opacity-70 cursor-pointer" id="submit-btn">
            <span className="material-symbols-outlined text-gold-radiant text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>shield</span>
            <span className="font-label-button text-label-button tracking-wider text-pure-white uppercase">
              {loadingForm ? 'Signing In...' : (portal.loginButtonText || 'Sign In')}
            </span>
          </button>
        </form>

        {/* Concierge Assistance Hotline */}
        <div className="rounded-[14px] bg-surface-container-lowest p-space-md shadow-sm">
          <a className="flex items-center justify-between p-space-sm rounded-[14px] bg-cream-parchment text-burgundy-royal hover:bg-gold-fill-soft transition-colors" href={`tel:${vipHotline.replace(/[^\d+]/g, '')}`}>
            <div className="flex items-center gap-space-xs">
              <div className="w-7 h-7 rounded-full bg-burgundy-royal text-gold-radiant flex items-center justify-center">
                <span className="material-symbols-outlined text-[16px]">call</span>
              </div>
              <div>
                <span className="font-label-caps text-[10px] text-charcoal-muted uppercase tracking-wider block">Client Advisory Direct</span>
                <span className="font-label-button text-label-button text-burgundy-royal font-bold tracking-wide">{vipHotline}</span>
              </div>
            </div>
            <span className="font-body-sm text-body-sm text-gold-burnished font-medium">Concierge Assistance</span>
          </a>
        </div>

        {/* Interactive Feedback Toast */}
        <div className={`fixed bottom-24 left-4 right-4 z-50 transform transition-all duration-300 rounded-[14px] bg-charcoal-noir text-pure-white p-space-sm shadow-xl flex items-center gap-space-xs ${showSuccessToast ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-20 opacity-0 pointer-events-none'}`} id="auth-toast">
          <div className="w-8 h-8 rounded-full bg-gold-antique text-burgundy-deep flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-label-button text-label-button text-pure-white leading-tight">Signed In Successfully</p>
            <p className="font-body-sm text-[11px] text-gold-radiant leading-tight">
              {from.startsWith('/checkout') ? 'Returning to your checkout' : 'Redirecting to your account'}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center space-y-space-2xs pt-space-xs pb-space-md text-center">
          <p className="font-body-sm text-[11px] text-charcoal-muted max-w-[280px]">
            {storeName} • Luxury Watches &amp; Timepieces
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
