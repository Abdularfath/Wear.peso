import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loadingForm, setLoadingForm] = useState(false);
  
  const { login, currentUser, userRole, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isAuthorizedAdmin = userRole === 'admin' || userRole === 'store_admin' || userRole === 'master_admin';

  // If already authenticated as admin, automatically redirect to admin panel (replacing history)
  useEffect(() => {
    if (!loading && currentUser && isAuthorizedAdmin) {
      const destination = (location.state?.from?.pathname && location.state.from.pathname !== '/admin/login')
        ? location.state.from.pathname
        : '/admin';
      navigate(destination, { replace: true });
    }
  }, [currentUser, isAuthorizedAdmin, loading, navigate, location.state]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoadingForm(true);

    try {
      await login(email, password);
      const destination = (location.state?.from?.pathname && location.state.from.pathname !== '/admin/login')
        ? location.state.from.pathname
        : '/admin';
      navigate(destination, { replace: true });
    } catch (err) {
      toast.error(err?.message || err || "An error occurred");
      console.error(err);
      setError('Invalid admin credentials or unauthorized terminal.');
    } finally {
      setLoadingForm(false);
    }
  };

  if (!loading && currentUser && isAuthorizedAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2]">
        <div className="w-8 h-8 rounded-full bg-[#D4AF37] animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#FCF9F4] px-4 py-12">
      <div className="w-full max-w-md mx-auto space-y-6">
        
        {/* Regal Emblem Lockup Header */}
        <div className="flex flex-col items-center justify-center text-center">
          <div className="relative w-20 h-20 rounded-xl bg-[#58111A] border border-[#D4AF37]/60 shadow-lg p-2 flex items-center justify-center overflow-hidden">
            <span className="text-white text-3xl font-serif">AL</span>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span className="w-6 h-[1px] bg-[#C5A059]/40"></span>
            <span className="font-serif text-[#C5A059] text-sm font-normal">بوابة الإدارة الملكية</span>
            <span className="w-6 h-[1px] bg-[#C5A059]/40"></span>
          </div>
          <div className="mt-2 flex flex-col items-center">
            <h1 className="font-serif text-[28px] leading-tight text-[#58111A] font-semibold">
              Sovereign Atelier Access
            </h1>
            <p className="font-sans text-xs text-[#6B5E5E] mt-2 max-w-xs leading-relaxed">
              Administrative terminal for royal apiaries, customs manifests, and bespoke GCC dispatch orders.
            </p>
          </div>
          {/* Clearance Eyebrow Badge */}
          <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#D4AF37]/40 shadow-sm">
            <span className="material-symbols-outlined text-[13px] text-[#C5A059]" style={{fontVariationSettings: "'FILL' 1"}}>lock</span>
            <span className="font-sans text-[10px] tracking-[0.16em] uppercase font-bold text-[#58111A]">CLEARANCE REQUIRED • ADMIN ID ONLY</span>
          </div>
        </div>

        {/* Simulated Alert Banner (Toggleable) */}
        {error && (
          <div className="w-full bg-[#FFDAD6]/30 border border-[#ba1a1a]/20 text-[#ba1a1a] rounded-xl p-3.5 shadow-sm">
            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#ba1a1a]/10 flex items-center justify-center text-[#ba1a1a] flex-shrink-0 mt-0.5">
                <span className="material-symbols-outlined text-[17px]" style={{fontVariationSettings: "'FILL' 1"}}>warning</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-sans text-xs font-bold text-[#ba1a1a] uppercase tracking-wider">Authentication Protocol Warning</p>
                <p className="font-sans text-[11px] mt-0.5 leading-relaxed">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Secure Form Entry */}
        <form onSubmit={handleLogin} className="flex flex-col gap-4 mt-6">
          <div className="space-y-1">
            <label className="font-sans text-[11px] font-bold text-[#1A1414] tracking-wider uppercase">Vault Identity / Email</label>
            <div className="relative flex rounded-lg bg-white border border-[#D4AF37]/30 overflow-hidden focus-within:border-[#58111A] transition-colors">
              <span className="pl-3 pr-2 py-3 text-[#6B5E5E] flex items-center bg-white border-r border-[#D4AF37]/20">
                <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
              </span>
              <input 
                type="email" 
                required 
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-transparent px-3 py-3 text-[#1A1414] text-sm focus:outline-none" 
                placeholder="admin@al-sultan.com" 
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="font-sans text-[11px] font-bold text-[#1A1414] tracking-wider uppercase">Vault Keycode</label>
            </div>
            <div className="relative flex rounded-lg bg-white border border-[#D4AF37]/30 overflow-hidden focus-within:border-[#58111A] transition-colors">
              <input 
                type={showPassword ? "text" : "password"} 
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-transparent px-4 py-3 text-[#1A1414] text-sm tracking-widest focus:outline-none" 
                placeholder="•••••••••" 
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="px-3 text-[#6B5E5E] hover:text-[#1A1414] flex items-center"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loadingForm}
            className="w-full mt-4 rounded-lg bg-[#58111A] text-white py-3.5 px-4 shadow-md active:scale-[0.99] transition-transform flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[#E5C158] text-[20px]" style={{fontVariationSettings: "'FILL' 1"}}>shield</span>
            <span className="font-sans text-xs font-bold tracking-wider uppercase">
              {loadingForm ? 'Authenticating...' : 'Authenticate & Enter Portal'}
            </span>
          </button>

          <div className="mt-6 pt-4 border-t border-[#D4AF37]/20 flex items-center justify-between text-xs text-slate-500">
            <Link to="/" className="hover:text-slate-800 transition-colors">
              ← Return to Storefront
            </Link>
            <Link to="/master-login" className="text-[#58111A] font-semibold hover:underline flex items-center gap-1">
              <span>Master Studio</span>
              <span className="material-symbols-outlined text-[14px]">lock</span>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
