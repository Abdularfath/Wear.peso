import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBackend } from '../../core/context/BackendContext';
import CountryCodeSelector from '../../components/common/CountryCodeSelector';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useStoreConfig } from '../../context/StoreConfigContext';
import { resolveAuthReturnTo, persistAuthReturnTo, clearAuthReturnTo } from '../../utils/checkoutSession';
import toast from 'react-hot-toast';

const Login = () => {
  const { content } = useSiteContent();
  const { storeConfig } = useStoreConfig();
  const storeName = content?.identity?.name || storeConfig?.identity?.name || 'ZSW Watches';
  const vipHotline = content?.contact?.phone || content?.contact?.conciergePhone || '+1 (800) 555-1916';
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
  const { users: userRepo } = useBackend();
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
        const cleanRawPhone = phone.trim();
        const dialDigits = countryCode.replace(/\D/g, '');
        let localDigits = cleanRawPhone.replace(/\D/g, '');
        if (cleanRawPhone.startsWith('+') && dialDigits && localDigits.startsWith(dialDigits)) {
          localDigits = localDigits.slice(dialDigits.length);
        }
        const fullPhone = `${countryCode} ${localDigits || cleanRawPhone}`.trim();
        const found = await userRepo.findUserByPhone(fullPhone, cleanRawPhone);
        if (found?.email) {
          targetEmail = found.email;
        }

        if (!targetEmail) {
          throw new Error(`No registered account found with mobile number ${fullPhone}. Please verify or sign up.`);
        }
      }

      await login(targetEmail, password);
    } catch (err) {
      toast.error(err?.message || err || 'An error occurred');
      console.error(err);
      setError(err.message || 'Failed to authenticate. Please check your credentials.');
      setLoadingForm(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] w-full bg-[#FAF9F7] px-4 py-8 sm:py-12 flex flex-col items-center justify-center" dir="ltr">
      <div className="w-full max-w-md space-y-5">
        {/* Main Unified Auth Card */}
        <div className="bg-white border border-[#EAEAEA] rounded-sm shadow-sm p-6 sm:p-8 space-y-6">
          {/* Segmented Mode Tabs */}
          <div className="grid grid-cols-2 p-1 rounded-sm bg-[#F4F3F0] border border-[#EAEAEA]">
            <button
              type="button"
              id="tab-login"
              className="py-2 px-3 rounded-sm bg-white text-[#111827] shadow-2xs text-xs font-semibold uppercase tracking-wider transition-all"
            >
              {portal.loginButtonText || 'Sign In'}
            </button>
            <Link to="/signup" state={location.state} id="tab-register" className="py-2 px-3 rounded-sm text-[#555555] hover:text-[#111827] text-xs font-medium uppercase tracking-wider text-center transition-colors">
              Create Account
            </Link>
          </div>

          {/* Clean Heading */}
          <div className="space-y-1 text-center">
            <h1 className="font-caslon text-2xl sm:text-3xl text-[#111111] tracking-tight">
              Sign In
            </h1>
            <p className="text-xs sm:text-sm text-[#595959]">
              Access your {storeName} account using your email or mobile number.
            </p>
          </div>

          {/* Auth Method Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-sm bg-[#F8F8F7] border border-[#EAEAEA]">
            <button
              type="button"
              onClick={() => { setAuthMethod('email'); setError(''); }}
              className={`py-2 px-3 rounded-sm text-xs font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                authMethod === 'email'
                  ? 'bg-white text-[#111827] shadow-2xs font-semibold border border-[#EAEAEA]'
                  : 'text-[#595959] hover:text-[#111111]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">mail</span>
              <span>Email</span>
            </button>
            <button
              type="button"
              onClick={() => { setAuthMethod('phone'); setError(''); }}
              className={`py-2 px-3 rounded-sm text-xs font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                authMethod === 'phone'
                  ? 'bg-white text-[#111827] shadow-2xs font-semibold border border-[#EAEAEA]'
                  : 'text-[#595959] hover:text-[#111111]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">smartphone</span>
              <span>Mobile Phone</span>
            </button>
          </div>

          {/* Credentials Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div role="alert" className="text-red-700 text-xs bg-red-50 border border-red-200 px-3 py-2.5 rounded-sm flex items-start gap-2">
                <span className="material-symbols-outlined text-[16px] shrink-0 mt-0.5">error</span>
                <span>{error}</span>
              </div>
            )}

            {authMethod === 'email' ? (
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="block text-[11px] font-semibold text-[#111111] uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative flex items-center rounded-sm border border-[#D4D4D4] bg-white focus-within:border-[#111827] focus-within:ring-1 focus-within:ring-[#111827] transition-all">
                  <span className="material-symbols-outlined text-[17px] text-[#666666] pl-3">mail</span>
                  <input
                    id="login-email"
                    className="w-full bg-transparent px-3 py-2.5 text-sm text-[#111111] placeholder:text-[#888888] focus:outline-none"
                    placeholder="you@example.com"
                    type="email"
                    autoComplete="email"
                    required={authMethod === 'email'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label htmlFor="login-phone" className="block text-[11px] font-semibold text-[#111111] uppercase tracking-wider">
                  Mobile Number
                </label>
                <div className="flex gap-2 items-center">
                  <CountryCodeSelector
                    selectedCode={countryCode}
                    onChange={setCountryCode}
                    buttonClassName="h-[42px] bg-white border border-[#D4D4D4] rounded-sm"
                  />
                  <div className="relative flex-1 flex items-center rounded-sm border border-[#D4D4D4] bg-white focus-within:border-[#111827] focus-within:ring-1 focus-within:ring-[#111827] transition-all">
                    <input
                      id="login-phone"
                      className="w-full bg-transparent px-3 py-2.5 text-sm text-[#111111] placeholder:text-[#888888] focus:outline-none pr-9"
                      placeholder="50 123 4567"
                      type="tel"
                      autoComplete="tel"
                      required={authMethod === 'phone'}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                    {phone && (
                      <button
                        type="button"
                        onClick={() => setPhone('')}
                        aria-label="Clear mobile number"
                        className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#666666] hover:text-[#111111] cursor-pointer"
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
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="passcode-input" className="block text-[11px] font-semibold text-[#111111] uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  disabled={resettingPassword}
                  onClick={handleForgotPassword}
                  className="text-[11px] font-medium text-[#555555] hover:text-[#111827] underline underline-offset-2 cursor-pointer disabled:opacity-50"
                >
                  {resettingPassword ? 'Sending link...' : 'Forgot Password?'}
                </button>
              </div>
              <div className="relative flex items-center rounded-sm border border-[#D4D4D4] bg-white focus-within:border-[#111827] focus-within:ring-1 focus-within:ring-[#111827] transition-all">
                <span className="material-symbols-outlined text-[17px] text-[#666666] pl-3">lock</span>
                <input
                  id="passcode-input"
                  className="w-full bg-transparent px-3 py-2.5 text-sm text-[#111111] placeholder:text-[#888888] focus:outline-none"
                  placeholder="Enter your password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  id="toggle-password"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="px-3 text-[#666666] hover:text-[#111111] flex items-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Submit CTA */}
            <button
              id="submit-btn"
              type="submit"
              disabled={loadingForm}
              className="w-full h-11 rounded-sm bg-[#111827] hover:bg-black text-white text-xs font-semibold uppercase tracking-[0.16em] transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer shadow-xs active:scale-[0.99]"
            >
              <span>{loadingForm ? 'Signing In...' : (portal.loginButtonText || 'Sign In')}</span>
              {!loadingForm && <span className="material-symbols-outlined text-[16px]">arrow_forward</span>}
            </button>
          </form>

          {/* Subtle Return Link */}
          <div className="pt-2 border-t border-[#F0EFEA] text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#595959] hover:text-[#111827] transition-colors"
            >
              <span className="material-symbols-outlined text-[14px]">arrow_back</span>
              <span>Return to Storefront</span>
            </Link>
          </div>
        </div>

        {/* Concise Support Footer */}
        <p className="text-center text-[11px] text-[#666666]">
          Need assistance? Contact Client Advisory at{' '}
          <a href={`tel:${vipHotline.replace(/[^\d+]/g, '')}`} className="font-medium text-[#111827] underline underline-offset-2">
            {vipHotline}
          </a>
        </p>

        {/* Interactive Feedback Toast */}
        <div
          id="auth-toast"
          className={`fixed bottom-24 left-4 right-4 max-w-sm mx-auto z-50 transform transition-all duration-300 rounded-sm bg-[#111827] text-white p-3.5 shadow-xl flex items-center gap-3 ${
            showSuccessToast ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-20 opacity-0 pointer-events-none'
          }`}
        >
          <span className="material-symbols-outlined text-[#D4AF37] text-[20px]">check_circle</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white leading-tight">Signed In Successfully</p>
            <p className="text-[11px] text-[#D4AF37] leading-tight mt-0.5">
              {from.startsWith('/checkout') ? 'Returning to your checkout' : 'Redirecting to your account'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
