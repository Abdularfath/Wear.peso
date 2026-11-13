import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loadingForm, setLoadingForm] = useState(false);
  
  const { login, currentUser, userRole, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // If already logged in and role is verified, redirect immediately
  useEffect(() => {
    if (!authLoading && currentUser) {
      if (['admin', 'store_admin', 'master_admin'].includes(userRole)) {
        navigate('/admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    }
  }, [currentUser, userRole, authLoading, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoadingForm(true);

    try {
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
        navigate('/admin', { replace: true });
      } else {
        setError('Restricted Access: This administrative terminal requires verified executive credentials.');
      }
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/configuration-not-found') {
        const currentProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID || 'zsw-watches-dev1';
        setError(`Firebase Authentication is not activated yet in project "${currentProjectId}". Please enable "Email/Password" under Firebase Console > Authentication > Sign-in method.`);
      } else if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        setError('Invalid credentials. If this is a new Firebase project, please add the admin user in Firebase Console > Authentication > Users.');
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
        <div className="w-8 h-8 rounded-full bg-[#006039] animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#F8F8F7] px-4 py-12 justify-center">
      <div className="w-full max-w-md mx-auto space-y-6">
        
        {/* 1916 Company Luxury Header */}
        <div className="flex flex-col items-center justify-center text-center">
          <div className="relative w-20 h-20 rounded-xl bg-[#111111] border border-[#E0E0E0] shadow-md p-2 flex items-center justify-center overflow-hidden">
            <span className="text-white text-3xl font-caslon">1916</span>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span className="w-6 h-[1px] bg-[#006039]/40"></span>
            <span className="font-caslon text-[#006039] text-sm font-normal">بوابة إدارة الساعات المعتمدة</span>
            <span className="w-6 h-[1px] bg-[#006039]/40"></span>
          </div>
          <div className="mt-2 flex flex-col items-center">
            <h1 className="font-caslon text-[28px] leading-tight text-[#111111] font-semibold">
              The 1916 Company
            </h1>
            <p className="font-blanka text-xs text-[#666666] mt-2 max-w-xs leading-relaxed">
              Executive console for certified pre-owned timepieces, vault inventory, and bespoke international dispatch.
            </p>
          </div>
          {/* Clearance Eyebrow Badge */}
          <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E5E5E5] shadow-xs">
            <span className="material-symbols-outlined text-[13px] text-[#006039]">lock</span>
            <span className="font-blanka text-[10px] tracking-[0.16em] uppercase font-bold text-[#111111]">EXECUTIVE CLEARANCE • ADMIN ID ONLY</span>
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
        <form onSubmit={handleLogin} className="flex flex-col gap-4 mt-6 bg-white p-6 rounded-2xl border border-[#EAEAEA] shadow-sm">
          <div className="space-y-1">
            <label className="font-blanka text-[11px] font-bold text-[#111111] tracking-wider uppercase">Executive Identity / Email</label>
            <div className="relative flex rounded-lg bg-[#F8F8F7] border border-[#E5E5E5] overflow-hidden focus-within:border-[#006039] transition-colors">
              <span className="pl-3 pr-2 py-3 text-[#777777] flex items-center bg-[#F8F8F7] border-r border-[#EAEAEA]">
                <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
              </span>
              <input 
                type="email" 
                required 
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-transparent px-3 py-3 text-[#111111] text-sm focus:outline-none font-blanka" 
                placeholder="admin@the1916company.com" 
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="font-blanka text-[11px] font-bold text-[#111111] tracking-wider uppercase">Vault Passcode</label>
            </div>
            <div className="relative flex rounded-lg bg-[#F8F8F7] border border-[#E5E5E5] overflow-hidden focus-within:border-[#006039] transition-colors">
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
            className="w-full mt-4 rounded-lg bg-[#006039] text-white hover:bg-[#00482B] py-3.5 px-4 shadow-sm active:scale-[0.99] transition-transform flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer font-blanka"
          >
            <span className="material-symbols-outlined text-white text-[20px]">shield</span>
            <span className="text-xs font-bold tracking-wider uppercase">
              {loadingForm ? 'Authenticating...' : 'Authenticate & Enter Console'}
            </span>
          </button>

          <div className="mt-4 pt-4 border-t border-[#EEEEEE] flex items-center justify-between text-xs text-[#777777] font-blanka">
            <Link to="/" className="hover:text-[#111111] transition-colors">
              ← Return to Storefront
            </Link>
            <Link to="/master-login" className="text-[#006039] font-semibold hover:underline flex items-center gap-1">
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
