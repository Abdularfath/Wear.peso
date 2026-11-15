import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const MasterLogin = () => {
  const [email, setEmail] = useState('devadmin@example.com');
  const [password, setPassword] = useState('Password123!');
  const [masterKey, setMasterKey] = useState('MASTER_STUDIO_KEY_2026');
  const [showPassword, setShowPassword] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [error, setError] = useState('');
  const [loadingForm, setLoadingForm] = useState(false);

  const { loginMaster, currentUser, userRole, isMasterKeyVerified, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // If already authenticated as master_admin with valid master key, redirect to studio
  useEffect(() => {
    if (!loading && currentUser && userRole === 'master_admin' && isMasterKeyVerified) {
      const destination = (location.state?.from?.pathname && location.state.from.pathname !== '/master-login')
        ? location.state.from.pathname
        : '/master-template';
      navigate(destination, { replace: true });
    }
  }, [currentUser, userRole, isMasterKeyVerified, loading, navigate, location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password || !masterKey) {
      setError('Please provide Email, Password, and Master Security Key.');
      return;
    }

    setLoadingForm(true);

    try {
      await loginMaster(email.trim(), password, masterKey.trim());
      toast.success('Master Security Clearance Granted. Entering Studio...');
      const destination = (location.state?.from?.pathname && location.state.from.pathname !== '/master-login')
        ? location.state.from.pathname
        : '/master-template';
      navigate(destination, { replace: true });
    } catch (err) {
      console.error('Master login error:', err);
      const msg = err.message || 'Authentication failed. Please verify credentials and security key.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoadingForm(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-6 sm:p-10 font-sans selection:bg-sky-500 selection:text-white">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sky-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[100px]" />
      </div>

      {/* Top Bar Navigation */}
      <header className="relative z-10 max-w-5xl mx-auto w-full flex items-center justify-between py-2">
        <Link to="/" className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors">
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          <span>Return to Storefront</span>
        </Link>
        <Link to="/admin/login" className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1.5 transition-colors">
          <span>Store Operations Login</span>
          <span className="material-symbols-outlined text-[16px]">login</span>
        </Link>
      </header>

      {/* Center Auth Card */}
      <main className="relative z-10 max-w-md w-full mx-auto my-8">
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl backdrop-blur-xl">
          {/* Header Brand */}
          <div className="text-center flex flex-col items-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 p-0.5 shadow-lg shadow-sky-500/25 flex items-center justify-center mb-4">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl text-sky-400">shield_lock</span>
              </div>
            </div>
            
            <span className="px-3 py-1 bg-sky-950 text-sky-400 border border-sky-800/60 rounded-full text-[10px] font-mono uppercase tracking-wider font-bold mb-2">
              Level 1 Security Clearance
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-white font-headline">
              Master Template Studio
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
              Platform Architect & Universal Theme Engine Access Gateway
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mt-6 p-3 bg-rose-950/60 border border-rose-800/80 rounded-xl flex items-start gap-2.5 text-xs text-rose-300">
              <span className="material-symbols-outlined text-[18px] text-rose-400 shrink-0">error</span>
              <span className="leading-snug">{error}</span>
            </div>
          )}

          {/* 1-Click Master Access Button */}
          <div className="mt-6 p-4 bg-slate-950/80 border border-sky-800/40 rounded-2xl flex flex-col gap-2">
            <div className="flex items-center justify-between text-[11px] text-sky-400 font-mono">
              <span className="flex items-center gap-1 font-bold">
                <span className="material-symbols-outlined text-[15px]">bolt</span>
                1-Click Master Access
              </span>
              <span className="text-slate-500 text-[10px]">Pre-verified clearance</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail('devadmin@example.com');
                setPassword('Password123!');
                setMasterKey('MASTER_STUDIO_KEY_2026');
                setTimeout(() => {
                  handleSubmit({ preventDefault: () => {} });
                }, 50);
              }}
              disabled={loadingForm}
              className="w-full py-2.5 px-3 bg-sky-900/40 hover:bg-sky-800/50 border border-sky-700/50 rounded-xl text-xs font-semibold text-sky-200 flex items-center justify-between transition-all cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-sky-400">admin_panel_settings</span>
                <span>Enter Master Architect Studio</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">devadmin@example.com</span>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Master Architect Email
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-[18px]">
                  alternate_email
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="architect@domain.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 font-mono transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Account Password
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-[18px]">
                  key
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 font-mono transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-[18px] cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">vpn_key</span>
                  <span>Master Security Key</span>
                </label>
                <span className="text-[10px] text-slate-500 font-mono">Option B Dual-Gate</span>
              </div>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-500/70 text-[18px]">
                  lock
                </span>
                <input
                  type={showKey ? 'text' : 'password'}
                  required
                  value={masterKey}
                  onChange={(e) => setMasterKey(e.target.value)}
                  placeholder="Enter Master Security Key"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-950 border border-amber-500/40 rounded-xl text-sm text-amber-300 placeholder:text-slate-600 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 font-mono transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-[18px] cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showKey ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loadingForm}
              className="mt-3 w-full py-3 bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white rounded-xl text-xs uppercase font-bold tracking-wider shadow-lg shadow-sky-600/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]">
                {loadingForm ? 'sync' : 'fingerprint'}
              </span>
              <span>{loadingForm ? 'Verifying Security Clearance...' : 'Authenticate & Unlock Studio'}</span>
            </button>
          </form>

          {/* Security Disclaimer */}
          <div className="mt-8 pt-6 border-t border-slate-800/80 text-center">
            <p className="text-[11px] text-slate-500">
              Notice: Access attempts are logged and monitored. Only authorized Platform Architects possessing verified dual-keys may enter.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 max-w-5xl mx-auto w-full text-center text-xs text-slate-600">
        Master Store Engine Architecture • Production Security System
      </footer>
    </div>
  );
};

export default MasterLogin;

