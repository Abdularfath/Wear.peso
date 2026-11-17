import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useStoreConfig } from '../../context/StoreConfigContext';
import { db } from '../../firebase';
import { doc, getDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loadingForm, setLoadingForm] = useState(false);
  
  const { login, logout, currentUser, userRole, loading: authLoading } = useAuth();
  const { storeConfig } = useStoreConfig();
  const navigate = useNavigate();
  const location = useLocation();

  const fromPath = location.state?.from?.pathname;
  const fromSearch = location.state?.from?.search || '';
  const targetDestination = fromPath ? `${fromPath}${fromSearch}` : '/admin';

  // If already logged in as admin in the database, redirect directly to admin console
  useEffect(() => {
    if (!authLoading && currentUser) {
      if (['admin', 'store_admin', 'master_admin'].includes(userRole)) {
        navigate(targetDestination, { replace: true });
      }
    }
  }, [currentUser, userRole, authLoading, navigate, targetDestination]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoadingForm(true);

    try {
      // If signed in as customer, sign out before authenticating as admin
      if (currentUser && currentUser.email?.toLowerCase().trim() !== email.toLowerCase().trim()) {
        try {
          await logout();
        } catch (e) {}
      }

      const userCredential = await login(email.trim(), password);
      const user = userCredential.user;

      // Direct Firestore check: verify administrative role in database
      const userDocRef = doc(db, 'users', user.uid);
      const userDocSnap = await getDoc(userDocRef);
      const role = userDocSnap.exists() ? userDocSnap.data().role : null;

      if (['admin', 'store_admin', 'master_admin'].includes(role)) {
        toast.success('Executive identity verified');
        navigate(targetDestination, { replace: true });
      } else {
        setError('Access Denied: This account is not registered with administrative privileges in the database.');
        await logout();
      }
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/configuration-not-found') {
        setError('Firebase Authentication is not activated yet in this project. Please enable Email/Password provider in the Firebase Console.');
      } else if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        setError('Invalid credentials. Please verify your administrator email and password.');
      } else {
        setError(err.message || 'Authentication failed. Please verify your credentials.');
      }
    } finally {
      setLoadingForm(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F7] flex flex-col justify-center items-center p-4 selection:bg-[#DFDDD1] selection:text-[#111111] font-sans">
      <div className="w-full max-w-md space-y-6">
        
        {/* Brand Crest & Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <Link to="/" className="inline-block group transition-transform active:scale-95">
            {storeConfig?.identity?.logoUrl ? (
              <img 
                src={storeConfig.identity.logoUrl} 
                alt={storeConfig?.identity?.name || 'Store'} 
                className="h-12 w-auto object-contain mx-auto"
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-3 bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] rounded shadow-xs">
                <span className="font-caslon italic text-xs leading-none text-[#555555]">Your</span>
                <span className="font-caslon font-bold text-2xl tracking-tight leading-none text-[#111111] my-1">Store</span>
                <span className="font-caslon italic text-xs leading-none text-[#555555]">Atelier</span>
              </div>
            )}
          </Link>
          <div className="space-y-1">
            <h1 className="font-caslon text-3xl font-normal text-[#111111] tracking-tight">
              Store Operations Console
            </h1>
            <p className="font-blanka text-xs text-[#666666] tracking-wider uppercase">
              Authenticated Access Terminal
            </p>
          </div>
        </div>

        {/* Alert Banner */}
        {error && (
          <div className="w-full bg-[#FFDAD6]/30 border border-[#ba1a1a]/20 text-[#ba1a1a] rounded-xl p-3.5 shadow-xs">
            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#ba1a1a]/10 flex items-center justify-center text-[#ba1a1a] flex-shrink-0 mt-0.5">
                <span className="material-symbols-outlined text-[17px]">warning</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-blanka text-xs font-bold text-[#ba1a1a] uppercase tracking-wider">Authentication Notice</p>
                <p className="font-blanka text-[11px] mt-0.5 leading-relaxed">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Secure Form Entry */}
        <form onSubmit={handleLogin} className="flex flex-col gap-4 bg-white p-6 rounded-2xl border border-[#EAEAEA] shadow-sm">
          <div className="space-y-1">
            <label className="font-blanka text-[11px] font-bold text-[#111111] tracking-wider uppercase">Administrator Email</label>
            <div className="relative flex rounded-lg bg-[#F8F8F7] border border-[#E5E5E5] overflow-hidden focus-within:border-[#111827] transition-colors">
              <span className="pl-3 pr-2 py-3 text-[#777777] flex items-center bg-[#F8F8F7] border-r border-[#EAEAEA]">
                <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
              </span>
              <input 
                type="email" 
                required 
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-transparent px-3 py-3 text-[#111111] text-sm focus:outline-none font-blanka" 
                placeholder="storeadmin@example.com" 
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="font-blanka text-[11px] font-bold text-[#111111] tracking-wider uppercase">Passcode</label>
            </div>
            <div className="relative flex rounded-lg bg-[#F8F8F7] border border-[#E5E5E5] overflow-hidden focus-within:border-[#111827] transition-colors">
              <input 
                type={showPassword ? "text" : "password"} 
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-transparent px-4 py-3 text-[#111111] text-sm tracking-widest focus:outline-none font-blanka" 
                placeholder="•••••••••" 
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="px-3 text-[#777777] hover:text-[#111111] flex items-center cursor-pointer"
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
            className="w-full mt-2 rounded-lg bg-[#8B5A2B] text-white hover:bg-[#6F441F] py-3.5 px-4 shadow-sm active:scale-[0.99] transition-transform flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer font-blanka"
          >
            <span className="material-symbols-outlined text-white text-[20px]">shield</span>
            <span className="text-xs font-bold tracking-wider uppercase">
              {loadingForm ? 'Authenticating...' : 'Sign In to Operations Console'}
            </span>
          </button>

          <div className="mt-2 pt-4 border-t border-[#EEEEEE] flex items-center justify-between text-xs text-[#777777] font-blanka">
            <Link to="/" className="hover:text-[#111111] transition-colors">
              ← Return to Storefront
            </Link>
            <span className="text-[#999999] text-[11px]">Store Operations Terminal</span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
