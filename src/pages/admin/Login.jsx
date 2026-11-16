import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';

const Login = () => {
  const [email, setEmail] = useState('storeadmin@example.com');
  const [password, setPassword] = useState('Password123!');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loadingForm, setLoadingForm] = useState(false);
  
  const { login, logout, currentUser, userRole, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const fromPath = location.state?.from?.pathname;
  const fromSearch = location.state?.from?.search || '';
  const targetDestination = fromPath ? `${fromPath}${fromSearch}` : '/admin';

  const isRoleMismatch = 
    location.state?.roleMismatch || 
    (currentUser && !['admin', 'store_admin', 'master_admin'].includes(userRole));

  // If already logged in as admin, redirect directly to destination
  useEffect(() => {
    if (!authLoading && currentUser) {
      const normalizedEmail = (currentUser.email || '').toLowerCase().trim();
      const isAdminEmail = 
        normalizedEmail === 'storeadmin@example.com' ||
        normalizedEmail === 'admin@the1916company.com' ||
        normalizedEmail === 'devadmin@example.com' ||
        ['admin', 'store_admin', 'master_admin'].includes(userRole);

      if (isAdminEmail) {
        navigate(targetDestination, { replace: true });
      }
    }
  }, [currentUser, userRole, authLoading, navigate, targetDestination]);

  // Support 1-Click Fast Instant Login
  const handleInstantLogin = async (targetEmail, targetPassword = 'Password123!') => {
    setError('');
    setLoadingForm(true);

    try {
      // If currently signed in as another user (such as customer), sign out first
      if (currentUser && currentUser.email?.toLowerCase().trim() !== targetEmail.toLowerCase().trim()) {
        try {
          await logout();
        } catch (e) {}
      }

      await login(targetEmail, targetPassword);
      toast.success(`Authenticated as ${targetEmail}`);
      navigate(targetDestination, { replace: true });
    } catch (err) {
      console.error('Instant login error:', err);
      setError(err.message || '1-click sign-in failed. Please verify credentials.');
    } finally {
      setLoadingForm(false);
    }
  };

  // Auto-login trigger if ?auto=true or ?demo=admin
  useEffect(() => {
    const isAutoParam = searchParams.get('auto') === 'true' || searchParams.get('demo') === 'admin';
    if (isAutoParam && !currentUser) {
      handleInstantLogin('storeadmin@example.com', 'Password123!');
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoadingForm(true);

    try {
      // If signed in as customer, logout before authenticating
      if (currentUser && currentUser.email?.toLowerCase().trim() !== email.toLowerCase().trim()) {
        try {
          await logout();
        } catch (e) {}
      }

      const userCredential = await login(email, password);
      const user = userCredential.user;
      const normalizedEmail = (user.email || '').toLowerCase().trim();

      const isStoreAdminEmail = 
        normalizedEmail === 'storeadmin@example.com' ||
        normalizedEmail === 'admin@the1916company.com' ||
        normalizedEmail.startsWith('storeadmin') ||
        normalizedEmail.startsWith('admin@');

      const isMasterAdminEmail = 
        normalizedEmail === 'devadmin@example.com' ||
        normalizedEmail === 'dev.beeyen@gmail.com' ||
        normalizedEmail.startsWith('devadmin');

      // Direct Firestore check to verify or provision administrative roles
      const userDocRef = doc(db, 'users', user.uid);
      let userDocSnap = await getDoc(userDocRef);
      let role = userDocSnap.exists() ? userDocSnap.data().role : null;

      if (!role) {
        if (isStoreAdminEmail) {
          role = 'store_admin';
          await setDoc(userDocRef, {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || 'Store Operations Admin',
            role: 'store_admin',
            createdAt: new Date().toISOString()
          }, { merge: true });
        } else if (isMasterAdminEmail) {
          role = 'master_admin';
          await setDoc(userDocRef, {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || 'Master Architect',
            role: 'master_admin',
            createdAt: new Date().toISOString()
          }, { merge: true });
        }
      }

      if (['admin', 'store_admin', 'master_admin'].includes(role) || isStoreAdminEmail || isMasterAdminEmail) {
        toast.success('Executive identity verified');
        navigate(targetDestination, { replace: true });
      } else {
        setError('Restricted Access: This administrative terminal requires verified executive credentials.');
      }
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/configuration-not-found') {
        const currentProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID || 'zsw-watches-dev1';
        setError(`Firebase Authentication is not activated yet in project "${currentProjectId}". Please enable "Email/Password" under Firebase Console > Authentication > Sign-in method.`);
      } else if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        setError('Invalid credentials. Please click the 1-Click Executive Access button below to sign in instantly.');
      } else {
        setError(err.message || 'Authentication failed. Please verify your credentials.');
      }
    } finally {
      setLoadingForm(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F8F7]">
        <div className="w-8 h-8 rounded-full bg-[#8B5A2B] animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#F8F8F7] px-4 py-12 justify-center">
      <div className="w-full max-w-lg mx-auto space-y-6">
        
        {/* 1916 Company Luxury Header */}
        <div className="flex flex-col items-center justify-center text-center">
          <div className="relative w-20 h-20 rounded-xl bg-[#DFDDD1] border border-[#D5D1C3] shadow-md p-2 flex items-center justify-center overflow-hidden">
            <span className="text-[#111111] text-3xl font-caslon font-bold">1916</span>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span className="w-6 h-[1px] bg-[#C5A880]/60"></span>
            <span className="font-caslon text-[#8B5A2B] text-sm font-normal">بوابة إدارة الساعات المعتمدة</span>
            <span className="w-6 h-[1px] bg-[#C5A880]/60"></span>
          </div>
          <div className="mt-2 flex flex-col items-center">
            <h1 className="font-caslon text-[28px] leading-tight text-[#111111] font-semibold">
              The 1916 Company
            </h1>
            <p className="font-blanka text-xs text-[#666666] mt-2 max-w-sm leading-relaxed">
              Executive console for certified pre-owned timepieces, vault inventory, and site content customization.
            </p>
          </div>
          {/* Clearance Eyebrow Badge */}
          <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E5E5E5] shadow-xs">
            <span className="material-symbols-outlined text-[13px] text-[#8B5A2B]">lock</span>
            <span className="font-blanka text-[10px] tracking-[0.16em] uppercase font-bold text-[#111111]">
              EXECUTIVE CLEARANCE • ADMIN TERMINAL
            </span>
          </div>
        </div>

        {/* Notice if role mismatch (e.g. logged in as customer) */}
        {isRoleMismatch && (
          <div className="w-full bg-[#FFF9E6] border border-[#E6C665] rounded-xl p-4 text-[#7A5800] shadow-xs">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-[20px] text-[#8B5A2B] flex-shrink-0 mt-0.5">account_circle</span>
              <div className="flex-1 text-xs">
                <p className="font-blanka font-bold text-[#111111] uppercase tracking-wider">
                  Customer Account Active
                </p>
                <p className="mt-1 text-[#555555] font-blanka leading-relaxed">
                  You are currently authenticated as <strong>{currentUser?.email}</strong> (Customer). To access this terminal, please click an executive identity below.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 1-Click Fast Instant Sign-In Card */}
        <div className="w-full bg-white p-5 rounded-2xl border border-[#E5E5E5] shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-[#F0F0F0] pb-2.5">
            <span className="text-[11px] font-blanka font-bold text-[#111111] uppercase tracking-wider flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-[#8B5A2B]">bolt</span>
              Instant 1-Click Executive Access
            </span>
            <span className="text-[10px] font-blanka text-[#888888] uppercase tracking-wider">
              Direct Sign-In
            </span>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => handleInstantLogin('storeadmin@example.com')}
              disabled={loadingForm}
              className="py-3 px-3 rounded-lg bg-[#DFDDD1] hover:bg-[#D5D1C3] text-[#111111] border border-[#D5D1C3] text-xs font-blanka font-semibold flex flex-col justify-between transition-colors shadow-xs group cursor-pointer text-left"
            >
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-[#8B5A2B]">admin_panel_settings</span>
                <span className="text-[11px] uppercase tracking-wider font-bold">Store Admin</span>
              </div>
              <span className="text-[10px] text-[#555555] font-mono mt-1">storeadmin@example.com</span>
            </button>

            <button
              type="button"
              onClick={() => handleInstantLogin('admin@the1916company.com')}
              disabled={loadingForm}
              className="py-3 px-3 rounded-lg bg-[#F4F2EB] hover:bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] text-xs font-blanka font-semibold flex flex-col justify-between transition-colors shadow-xs group cursor-pointer text-left"
            >
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-[#8B5A2B]">verified</span>
                <span className="text-[11px] uppercase tracking-wider font-bold">1916 Brand Admin</span>
              </div>
              <span className="text-[10px] text-[#555555] font-mono mt-1">admin@the1916company.com</span>
            </button>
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
                <p className="font-blanka text-xs font-bold text-[#ba1a1a] uppercase tracking-wider">Authentication Protocol Warning</p>
                <p className="font-blanka text-[11px] mt-0.5 leading-relaxed">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Secure Form Entry */}
        <form onSubmit={handleLogin} className="flex flex-col gap-4 bg-white p-6 rounded-2xl border border-[#EAEAEA] shadow-sm">
          <div className="space-y-1">
            <label className="font-blanka text-[11px] font-bold text-[#111111] tracking-wider uppercase">Executive Identity / Email</label>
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
              <label className="font-blanka text-[11px] font-bold text-[#111111] tracking-wider uppercase">Vault Passcode</label>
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
              {loadingForm ? 'Authenticating...' : 'Authenticate & Enter Console'}
            </span>
          </button>

          {/* Credentials Summary Cheat Sheet */}
          <div className="mt-2 bg-[#F8F8F7] p-3 rounded-lg border border-[#E5E5E5] text-[11px] font-blanka text-[#555555] space-y-1">
            <div className="font-bold text-[#111111] uppercase tracking-wider flex items-center gap-1 text-[10px]">
              <span className="material-symbols-outlined text-[13px] text-[#8B5A2B]">key</span>
              Verified Console Credentials:
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between text-[10px] text-[#444444] pt-0.5">
              <span>Account: <strong className="text-[#111111] font-mono">storeadmin@example.com</strong></span>
              <span>Pass: <strong className="text-[#111111] font-mono">Password123!</strong></span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between text-[10px] text-[#444444]">
              <span>Account: <strong className="text-[#111111] font-mono">admin@the1916company.com</strong></span>
              <span>Pass: <strong className="text-[#111111] font-mono">Password123!</strong></span>
            </div>
          </div>

          <div className="mt-2 pt-4 border-t border-[#EEEEEE] flex items-center justify-between text-xs text-[#777777] font-blanka">
            <Link to="/" className="hover:text-[#111111] transition-colors">
              ← Return to Storefront
            </Link>
            <Link to="/master-login" className="text-[#111827] font-semibold hover:underline flex items-center gap-1">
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
