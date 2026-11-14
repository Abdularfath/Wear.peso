import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { useProfile } from '../../hooks/useProfile';
import { useAddresses } from '../../hooks/useAddresses';
import { useLocalization } from '../../context/LocalizationContext';
import { useStoreConfig } from '../../context/StoreConfigContext';
import toast from 'react-hot-toast';

const Account = () => {
  const { isRTL, language } = useLocalization();
  const { logout, currentUser } = useAuth();
  const { profile } = useProfile();
  const { addresses, addAddress, deleteAddress, setDefaultAddress, loading: addressesLoading } = useAddresses();
  const { storeConfig } = useStoreConfig();
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);

  const storeName = storeConfig?.identity?.name || 'ZSW_Watches';

  // Address modal states
  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCity, setNewCity] = useState('Dubai');
  const [newProtocol, setNewProtocol] = useState('');
  const [newHasVitrine, setNewHasVitrine] = useState(true);
  const [newIsDefault, setNewIsDefault] = useState(false);
  const [isSubmittingAddress, setIsSubmittingAddress] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const handleCloseAddressModal = () => {
    setIsAddAddressOpen(false);
    setNewTitle('');
    setNewCity('Dubai');
    setNewProtocol('');
    setNewHasVitrine(true);
    setNewIsDefault(false);
  };

  const handleSaveAddress = async (e) => {
    if (e) e.preventDefault();
    if (!currentUser) {
      toast.error('Please sign in or create an account to save protocol addresses.');
      navigate('/login', { state: { from: { pathname: '/account' } } });
      return;
    }
    if (!newTitle.trim()) {
      toast.error('Please enter an address or estate title.');
      return;
    }
    if (!newProtocol.trim()) {
      toast.error('Please enter the street address or gatehouse instructions.');
      return;
    }

    setIsSubmittingAddress(true);
    try {
      await addAddress({
        title: newTitle.trim(),
        city: newCity,
        gatehouseProtocol: newProtocol.trim(),
        hasChilledVitrine: newHasVitrine,
        isDefault: newIsDefault || (addresses && addresses.length === 0)
      });
      toast.success('Protocol address registered to your Imperial Registry.');
      handleCloseAddressModal();
    } catch (err) {
      toast.error(err?.message || 'Failed to save address.');
    } finally {
      setIsSubmittingAddress(false);
    }
  };

  const handleDeleteAddress = async (id, title) => {
    if (!window.confirm(`Are you sure you wish to remove "${title}" from your registered estates?`)) {
      return;
    }
    setDeletingId(id);
    try {
      await deleteAddress(id);
      toast.success('Address removed successfully.');
    } catch (err) {
      toast.error(err?.message || 'Failed to remove address.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await setDefaultAddress(id);
      toast.success('Default delivery majlis updated.');
    } catch (err) {
      toast.error(err?.message || 'Failed to update default address.');
    }
  };

  useEffect(() => {
    if (profile) {
      setUserData(profile);
    }
  }, [profile]);

  useEffect(() => {
    if (currentUser) {
      const fetchUserData = async () => {
        try {
          const docRef = doc(db, 'users', currentUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setUserData(docSnap.data());
          }
        } catch (error) {
          console.error("Failed to fetch user data", error);
        }
      };
      fetchUserData();
    }
  }, [currentUser]);

  const memberSince = userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'November 2019';
  const shortUid = currentUser?.uid ? currentUser.uid.substring(0, 8).toUpperCase() : 'W63TGPEX';
  const fullUid = currentUser?.uid || 'W63TGPEX';
  const userPhone = userData?.phone || profile?.phone || currentUser?.phoneNumber || '050 123 4567';

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
            toast.error(error?.message || error || "An error occurred");
      console.error("Failed to log out", error);
    }
  };

  return (
    <>
<div dir={isRTL ? 'rtl' : 'ltr'} className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-space-lg pt-3 md:pt-6 pb-12">
{/* Sovereign VIP Credential Card (Tactile Burgundy & Foil) */}
<div className="relative w-full rounded-[14px] bg-burgundy-royal text-pure-white p-space-lg shadow-2xl overflow-hidden border border-gold-border/40">
{/* Subtle Guilloché Geometric Watermark */}
<svg className="absolute -right-12 -top-12 w-64 h-64 opacity-10 text-gold-radiant pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 100 100">
<circle cx="50" cy="50" r="48" strokeDasharray="2 3" strokeWidth="0.75"></circle>
<circle cx="50" cy="50" r="38" strokeWidth="0.5"></circle>
<polygon points="50,5 90,50 50,95 10,50" strokeWidth="0.75"></polygon>
<polygon points="50,15 80,50 50,85 20,50" strokeWidth="0.5"></polygon>
<circle cx="50" cy="50" r="22" strokeWidth="0.5"></circle>
</svg>
<div className="relative z-10 flex flex-col space-y-space-md">
{/* Top Crest & Monogram Bar */}
<div className="flex items-center justify-between">
<div className="flex items-center space-x-space-xs">
<div className="w-10 h-10 rounded-full bg-burgundy-deep flex items-center justify-center text-gold-radiant shadow-inner shrink-0 border border-gold-border/30">
<span className="material-symbols-outlined text-[22px]" style={{fontVariationSettings: "'FILL' 1"}}>workspace_premium</span>
</div>
<div className="flex flex-col">
<span className="font-label-caps text-xs tracking-widest text-gold-radiant uppercase font-bold">Imperial Registry</span>
<span className="font-mono text-xs font-bold text-pure-white tracking-wider">No. {shortUid}</span>
</div>
</div>
<span className="px-space-xs py-space-2xs rounded-[10px] bg-gold-burnished/20 text-gold-radiant font-label-caps text-label-caps uppercase tracking-wider font-bold border border-gold-border/30">
          Active • نشط
        </span>
</div>
{/* Patron Name & Title */}
<div className="flex flex-col pt-space-xs">
<span className="font-label-caps text-label-caps text-gold-radiant uppercase tracking-widest font-semibold">Patron of the House</span>
<h1 className="font-headline-md text-headline-md tracking-wide text-pure-white mt-space-2xs">
  {currentUser?.displayName || userData?.displayName || 'Sovereign Patron'}
</h1>

{/* User ID & Contact Phone Number Credentials Box */}
<div className="mt-3.5 pt-3.5 border-t border-gold-border/30 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
  <div className="flex items-center gap-2.5 bg-burgundy-deep/75 px-3 py-2 rounded-[10px] border border-gold-border/25">
    <span className="material-symbols-outlined text-gold-radiant text-[20px] shrink-0">badge</span>
    <div className="flex flex-col min-w-0">
      <span className="text-[10px] font-label-caps text-gold-antique uppercase tracking-wider font-semibold">User ID / Registry</span>
      <span className="font-mono text-xs font-bold text-pure-white tracking-wider truncate" title={fullUid}>
        {fullUid.length > 16 ? `${fullUid.substring(0, 14)}...` : fullUid}
      </span>
    </div>
  </div>

  <div className="flex items-center gap-2.5 bg-burgundy-deep/75 px-3 py-2 rounded-[10px] border border-gold-border/25">
    <span className="material-symbols-outlined text-gold-radiant text-[20px] shrink-0">phone_iphone</span>
    <div className="flex flex-col min-w-0">
      <span className="text-[10px] font-label-caps text-gold-antique uppercase tracking-wider font-semibold">Contact Mobile Number</span>
      <span className="font-mono text-xs font-bold text-pure-white tracking-wider truncate">
        {userPhone}
      </span>
    </div>
  </div>
</div>

{/* Email & Arabic Status */}
<div className="flex flex-wrap items-center gap-2.5 text-xs text-pure-white/90 mt-2.5">
  <span className="flex items-center gap-1.5">
    <span className="material-symbols-outlined text-[15px] text-gold-radiant">mail</span>
    <span className="font-medium">{currentUser?.email}</span>
  </span>
  <span className="text-gold-border/60">•</span>
  <span className="font-headline-sm text-sm text-gold-burnished font-semibold">راعي ملكي ممتاز</span>
</div>
</div>
{/* Member Tenure & Security Chip */}
<div className="flex items-end justify-between pt-space-sm border-t border-gold-border/20">
<div className="flex flex-col">
<span className="font-label-caps text-label-caps text-surface-dim/80 uppercase font-semibold">Connoisseur Since</span>
<span className="font-title-editorial text-title-editorial text-gold-radiant">{memberSince}</span>
</div>
<div className="flex items-center space-x-space-2xs px-space-xs py-space-2xs rounded-[10px] bg-burgundy-deep text-gold-antique border border-gold-border/20">
<span className="material-symbols-outlined text-[16px]">verified</span>
<span className="font-label-caps text-label-caps font-semibold">Biometric VIP Token</span>
</div>
</div>
</div>
</div>
{/* Sovereign Tier Progress & Bullion Privileges */}
<div className="w-full rounded-[14px] bg-surface-container-lowest p-space-md shadow-sm space-y-space-md">
<div className="flex items-center justify-between">
<div className="flex items-center space-x-space-xs">
<div className="w-2 h-6 rounded-full bg-gold-antique"></div>
<h2 className="font-headline-sm text-headline-sm text-charcoal-noir">24K Sovereign Privileges</h2>
</div>
<span className="font-label-caps text-label-caps text-gold-burnished font-semibold uppercase tracking-wider">Apex Status</span>
</div>
{/* Gold Bullion Progress Bar */}
<div className="space-y-space-2xs">
<div className="flex justify-between items-center text-charcoal-muted">
<span className="font-body-sm text-body-sm">Royal Sovereign Threshold</span>
<span className="font-label-button text-label-button text-burgundy-royal">100% Perpetual Guarantee</span>
</div>
<div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
<div className="h-full bg-gradient-to-r from-gold-burnished via-gold-radiant to-gold-antique w-full rounded-full"></div>
</div>
</div>
{/* 4 Key Privileges Grid */}
<div className="grid grid-cols-2 gap-space-xs pt-space-2xs">
<div className="p-space-xs rounded-[10px] bg-surface-container-low flex flex-col space-y-space-2xs">
<div className="w-7 h-7 rounded-full bg-burgundy-subtle flex items-center justify-center text-burgundy-royal">
<span className="material-symbols-outlined text-[16px]" style={{fontVariationSettings: "'FILL' 1"}}>person_pin</span>
</div>
<span className="font-title-editorial text-title-editorial text-charcoal-noir leading-tight">Master Sommelier</span>
<span className="font-body-sm text-body-sm text-charcoal-muted">Dedicated personal sensory counselor</span>
</div>
<div className="p-space-xs rounded-[10px] bg-surface-container-low flex flex-col space-y-space-2xs">
<div className="w-7 h-7 rounded-full bg-burgundy-subtle flex items-center justify-center text-burgundy-royal">
<span className="material-symbols-outlined text-[16px]" style={{fontVariationSettings: "'FILL' 1"}}>spa</span>
</div>
<span className="font-title-editorial text-title-editorial text-charcoal-noir leading-tight">First Harvest Batch</span>
<span className="font-body-sm text-body-sm text-charcoal-muted">Guaranteed premier reserve allocation</span>
</div>
<div className="p-space-xs rounded-[10px] bg-surface-container-low flex flex-col space-y-space-2xs">
<div className="w-7 h-7 rounded-full bg-burgundy-subtle flex items-center justify-center text-burgundy-royal">
<span className="material-symbols-outlined text-[16px]" style={{fontVariationSettings: "'FILL' 1"}}>local_shipping</span>
</div>
<span className="font-title-editorial text-title-editorial text-charcoal-noir leading-tight">Mercedes Sprinter</span>
<span className="font-body-sm text-body-sm text-charcoal-muted">Complimentary chilled courier dispatch</span>
</div>
<div className="p-space-xs rounded-[10px] bg-surface-container-low flex flex-col space-y-space-2xs">
<div className="w-7 h-7 rounded-full bg-burgundy-subtle flex items-center justify-center text-burgundy-royal">
<span className="material-symbols-outlined text-[16px]" style={{fontVariationSettings: "'FILL' 1"}}>door_open</span>
</div>
<span className="font-title-editorial text-title-editorial text-charcoal-noir leading-tight">Private Vitrine</span>
<span className="font-body-sm text-body-sm text-charcoal-muted">Bespoke salon tasting access</span>
</div>
</div>
</div>
{/* Sommelier Diary & Sensory Palate Profile */}
<div className="w-full rounded-[14px] bg-surface-container-lowest p-space-md shadow-sm space-y-space-md">
<div className="flex items-center justify-between">
<div className="flex items-center space-x-space-xs">
<div className="w-2 h-6 rounded-full bg-burgundy-royal"></div>
<div>
<h2 className="font-headline-sm text-headline-sm text-charcoal-noir">Palate &amp; Sensory Archive</h2>
<span className="font-body-sm text-body-sm text-charcoal-muted">سجل الذائقة الملكية</span>
</div>
</div>
<span className="material-symbols-outlined text-gold-burnished">neurology</span>
</div>
{/* Assigned Master Sommelier Card */}
<div className="p-space-sm rounded-[14px] bg-cream-parchment flex items-center justify-between">
<div className="flex items-center space-x-space-sm">
<div className="w-12 h-12 rounded-full bg-surface-container-highest overflow-hidden shrink-0">
<img className="w-full h-full object-cover" data-alt="Refined senior Arabian master honey sommelier dressed in immaculate formal attire in a luxury tasting room in Dubai, warm amber and gold studio lighting." src="https://lh3.googleusercontent.com/aida-public/AB6AXuCr64uQxIx3bScnjELrqiXAlqOTvH1rmvtNPB5lzYnyYiLoEzS-a762QLp1yOa7th1JirfiDmbrQJDY3tI0JG_poj3EBnScpImfqJL3MixSD9rOTRJDPYJ2u-culJba-yUZRKD0U84VqLlIQtowBONkAWV1dxpurhpGQrACbKKIpykrIFnOlgH-AzdtUQ1He1_kiZYGRvbGe6noHMATWaHqedr0kEi9s2nMLpGe25u6hcaX7VknMKiO-g" />
</div>
<div className="flex flex-col">
<span className="font-label-caps text-label-caps text-gold-burnished uppercase">Private Master Sommelier</span>
<span className="font-title-editorial text-title-editorial text-charcoal-noir">H.E. Tareq Al-Husseini</span>
<span className="font-body-sm text-body-sm text-burgundy-royal flex items-center gap-space-2xs">
<span className="w-1.5 h-1.5 rounded-full bg-gold-radiant inline-block"></span> Direct Encrypted Line
          </span>
</div>
</div>
<button aria-label="Call Sommelier" onClick={() => toast.success('Connecting to Master Sommelier via Encrypted Protocol...')} className="w-9 h-9 rounded-full bg-burgundy-royal text-pure-white flex items-center justify-center hover:bg-burgundy-deep shadow-sm">
<span className="material-symbols-outlined text-[18px]">call</span>
</button>
</div>
{/* Taste Profile Metrics */}
<div className="space-y-space-xs">
<span className="font-label-caps text-label-caps text-charcoal-muted uppercase tracking-wider">Curated Palate Parameters</span>
<div className="flex flex-wrap gap-space-2xs">
  {userData?.selectedPalates && userData.selectedPalates.length > 0 ? (
    userData.selectedPalates.map((palate, idx) => (
      <span key={idx} className="px-space-xs py-space-2xs rounded-[10px] bg-surface-container text-charcoal-noir font-body-sm text-body-sm flex items-center gap-space-2xs">
        <span className="material-symbols-outlined text-[14px] text-gold-burnished">psychiatry</span> {palate}
      </span>
    ))
  ) : (
    <>
      <span className="px-space-xs py-space-2xs rounded-[10px] bg-surface-container text-charcoal-noir font-body-sm text-body-sm flex items-center gap-space-2xs">
      <span className="material-symbols-outlined text-[14px] text-gold-burnished">psychiatry</span> Smoky Thyme Notes
              </span>
      <span className="px-space-xs py-space-2xs rounded-[10px] bg-surface-container text-charcoal-noir font-body-sm text-body-sm flex items-center gap-space-2xs">
      <span className="material-symbols-outlined text-[14px] text-gold-burnished">cookie</span> Caramelized Butterscotch
              </span>
      <span className="px-space-xs py-space-2xs rounded-[10px] bg-surface-container text-charcoal-noir font-body-sm text-body-sm flex items-center gap-space-2xs">
      <span className="material-symbols-outlined text-[14px] text-gold-burnished">opacity</span> Viscosity &gt; 82° Brix
              </span>
      <span className="px-space-xs py-space-2xs rounded-[10px] bg-surface-container text-charcoal-noir font-body-sm text-body-sm flex items-center gap-space-2xs">
      <span className="material-symbols-outlined text-[14px] text-gold-burnished">ac_unit</span> Winter Sidr Harvests Only
              </span>
    </>
  )}
</div>
</div>
</div>
{/* Vault: My Addresses */}
<div className="w-full rounded-[14px] bg-surface-container-lowest p-space-md shadow-sm space-y-space-md">
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex items-center space-x-space-xs">
      <div className="w-2 h-6 rounded-full bg-burgundy-royal"></div>
      <h2 className="font-headline-sm text-headline-sm text-charcoal-noir">My Addresses</h2>
    </div>
    <div className="flex items-center gap-2 sm:gap-3">
      <Link 
        to="/account/addresses" 
        className="text-xs font-semibold text-charcoal-muted hover:text-burgundy-royal transition-colors underline underline-offset-4 flex items-center gap-1"
        title="View full estate specifications & cold-chain protocols"
      >
        <span>Manage All</span>
        <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
      </Link>
      <button 
        type="button"
        onClick={() => {
          if (!currentUser) {
            toast.error('Please sign in or create an account to register a protocol address.');
            navigate('/login', { state: { from: { pathname: '/account' } } });
            return;
          }
          setIsAddAddressOpen(true);
        }} 
        className="px-space-xs py-space-2xs rounded-[10px] bg-gold-fill-soft text-burgundy-royal hover:bg-gold-burnished/20 transition-colors flex items-center space-x-space-2xs cursor-pointer border border-gold-border/40 shadow-xs active:scale-[0.98]"
        id="addAddressBtn"
      >
        <span className="material-symbols-outlined text-[16px]">add_location_alt</span>
        <span className="font-label-button text-label-button text-burgundy-royal font-bold">Add Address</span>
      </button>
    </div>
  </div>

  {/* Real Dynamic Saved Addresses from Firebase */}
  {addressesLoading ? (
    <div className="p-space-sm rounded-[10px] bg-surface-container-low flex items-center justify-center gap-2 text-charcoal-muted text-xs">
      <span className="w-4 h-4 border-2 border-gold-radiant border-t-transparent rounded-full animate-spin"></span>
      <span>Loading verified protocol residences...</span>
    </div>
  ) : addresses && addresses.length > 0 ? (
    <div className="space-y-space-xs">
      {addresses.map((addr) => (
        <div 
          key={addr.id} 
          className={`p-space-sm rounded-[14px] bg-surface-container-low flex flex-col space-y-space-2xs border transition-all ${
            addr.isDefault ? 'border-gold-border shadow-xs' : 'border-surface-container-high'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center space-x-space-xs min-w-0">
              <span className="material-symbols-outlined text-gold-burnished text-[20px] shrink-0">villa</span>
              <span className="font-title-editorial text-title-editorial text-charcoal-noir truncate font-semibold">
                {addr.title}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {addr.isDefault ? (
                <span className="px-space-xs py-0.5 rounded-[10px] bg-burgundy-royal text-pure-white font-label-caps text-label-caps uppercase font-bold text-[10px]">
                  Primary Majlis
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSetDefault(addr.id)}
                  className="px-2 py-0.5 rounded-[10px] bg-surface-container text-charcoal-muted hover:text-burgundy-royal hover:bg-gold-fill-soft transition-colors font-label-caps text-[10px] uppercase font-semibold cursor-pointer border border-charcoal-muted/20"
                  title="Set as your primary delivery address"
                >
                  Set Primary
                </button>
              )}
              <button
                type="button"
                onClick={() => handleDeleteAddress(addr.id, addr.title)}
                disabled={deletingId === addr.id}
                className="w-7 h-7 rounded-[10px] flex items-center justify-center text-charcoal-muted hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                title="Remove address"
              >
                <span className="material-symbols-outlined text-[16px]">
                  {deletingId === addr.id ? 'hourglass_top' : 'delete'}
                </span>
              </button>
            </div>
          </div>
          <p className="font-body-sm text-body-sm text-charcoal-muted leading-relaxed">
            {addr.gatehouseProtocol || addr.street || 'Registered delivery address'} • {addr.city || 'Dubai'}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-space-2xs text-gold-antique font-label-caps text-label-caps text-[11px]">
            {addr.hasChilledVitrine && (
              <span className="flex items-center gap-1 text-burgundy-royal font-medium">
                <span className="material-symbols-outlined text-[13px]">ac_unit</span>
                Chilled Parcel Vitrine Registered
              </span>
            )}
            <span className="flex items-center gap-1 text-charcoal-muted">
              <span className="material-symbols-outlined text-[13px]">lock</span>
              Verified Diplomatic Protocol
            </span>
          </div>
        </div>
      ))}
    </div>
  ) : (
    /* Fallback: Prompt user to add first address + show sample destinations */
    <div className="space-y-space-sm">
      <div className="p-space-sm rounded-[14px] bg-cream-parchment/80 border border-dashed border-gold-border/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="material-symbols-outlined text-gold-burnished text-2xl shrink-0 mt-0.5">location_city</span>
          <div>
            <h4 className="font-title-editorial text-sm font-bold text-burgundy-royal">
              No Custom Protocol Addresses Registered
            </h4>
            <p className="font-body-sm text-xs text-charcoal-muted mt-0.5">
              Add your private villa, penthouse majlis, or corporate suite to enable tailored cold-transit dispatch.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!currentUser) {
              toast.error('Please sign in or create an account to register a protocol address.');
              navigate('/login', { state: { from: { pathname: '/account' } } });
              return;
            }
            setIsAddAddressOpen(true);
          }}
          className="px-3.5 py-1.5 rounded-[14px] bg-burgundy-royal text-pure-white text-xs font-semibold hover:bg-burgundy-deep transition-all shrink-0 cursor-pointer shadow-xs"
        >
          + Add First Address
        </button>
      </div>

      <div className="space-y-space-xs pt-1">
        <span className="text-[10px] font-label-caps uppercase tracking-wider text-charcoal-muted block">
          Preset Sample Residences (Available for fast testing):
        </span>
        {/* Estate 1: Primary Majlis */}
        <div className="p-space-sm rounded-[14px] bg-surface-container-low flex flex-col space-y-space-2xs opacity-85">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-space-xs">
              <span className="material-symbols-outlined text-gold-burnished text-[20px]">villa</span>
              <span className="font-title-editorial text-title-editorial text-charcoal-noir">Palm Jumeirah Villa</span>
            </div>
            <span className="px-space-xs py-space-2xs rounded-[10px] bg-surface-container text-charcoal-muted font-label-caps text-[10px] uppercase font-bold">
              Preset Sample
            </span>
          </div>
          <p className="font-body-sm text-body-sm text-charcoal-muted">Frond J, Private Gatehouse 14, Palm Jumeirah, Dubai</p>
          <div className="flex items-center space-x-space-xs pt-space-2xs text-gold-antique font-label-caps text-label-caps">
            <span className="flex items-center gap-space-2xs"><span className="material-symbols-outlined text-[14px]">lock</span> Chilled Parcel Vitrine Registered</span>
          </div>
        </div>
        {/* Estate 2: Executive DIFC */}
        <div className="p-space-sm rounded-[14px] bg-surface-container-low flex flex-col space-y-space-2xs opacity-85">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-space-xs">
              <span className="material-symbols-outlined text-charcoal-muted text-[20px]">apartment</span>
              <span className="font-title-editorial text-title-editorial text-charcoal-noir">DIFC Executive Suite</span>
            </div>
            <span className="px-space-xs py-space-2xs rounded-[10px] bg-surface-container text-charcoal-muted font-label-caps text-[10px] uppercase font-bold">
              Preset Sample
            </span>
          </div>
          <p className="font-body-sm text-body-sm text-charcoal-muted">Gate Precinct 4, Floor 18, VIP Boardroom reception</p>
        </div>
      </div>
    </div>
  )}
</div>
{/* Account Protocols & Management Actions */}
<div className="w-full rounded-[14px] bg-surface-container-lowest p-space-md shadow-sm space-y-space-xs">
<div className="flex items-center space-x-space-xs pb-space-xs">
<div className="w-2 h-6 rounded-full bg-burgundy-royal"></div>
<h2 className="font-headline-sm text-headline-sm text-charcoal-noir">Connoisseur Protocols</h2>
</div>
{/* Action: Order & Lab Archive */}
<Link to="/account/orders" className="w-full p-space-sm rounded-[14px] hover:bg-surface-container-low transition-colors flex items-center justify-between">
<div className="flex items-center space-x-space-sm">
<span className="material-symbols-outlined text-burgundy-royal text-[20px]">science</span>
<div className="flex flex-col">
<span className="font-title-editorial text-title-editorial text-charcoal-noir">Order History &amp; Lab Archive</span>
<span className="font-body-sm text-body-sm text-charcoal-muted">Pollen certificates, NMR authenticity reports</span>
</div>
</div>
<span className="material-symbols-outlined text-charcoal-muted text-[18px]">chevron_right</span>
</Link>
{/* Action: Bespoke Calligraphy & Monograms */}
<Link to="/account/profile" className="w-full p-space-sm rounded-[14px] hover:bg-surface-container-low transition-colors flex items-center justify-between">
<div className="flex items-center space-x-space-sm">
<span className="material-symbols-outlined text-gold-antique text-[20px]">draw</span>
<div className="flex flex-col">
<div className="flex items-center gap-2">
  <span className="font-title-editorial text-title-editorial text-charcoal-noir">Calligraphy &amp; Monogram Settings</span>
  <span className="font-label-caps text-[9px] uppercase px-1.5 py-0.5 bg-burgundy-subtle text-burgundy-royal rounded-[10px] font-semibold">
    {profile?.calligraphy || userData?.calligraphy || 'Royal Diwani Jali'}
  </span>
</div>
<span className="font-body-sm text-body-sm text-charcoal-muted">Active Protocol: {profile?.calligraphy || userData?.calligraphy || 'Royal Diwani Jali'} • Stored crests &amp; 24K gold seals</span>
</div>
</div>
<span className="material-symbols-outlined text-charcoal-muted text-[18px]">chevron_right</span>
</Link>
{/* Action: Harvest Alerts */}
<Link to="/account/profile" className="w-full p-space-sm rounded-[14px] hover:bg-surface-container-low transition-colors flex items-center justify-between">
<div className="flex items-center space-x-space-sm">
<span className="material-symbols-outlined text-charcoal-muted text-[20px]">notifications_active</span>
<div className="flex flex-col">
<span className="font-title-editorial text-title-editorial text-charcoal-noir">Private Harvest Alerts</span>
<span className="font-body-sm text-body-sm text-charcoal-muted">Immediate SMS dispatch on rare honey extractions</span>
</div>
</div>
<span className="material-symbols-outlined text-charcoal-muted text-[18px]">chevron_right</span>
</Link>
{/* Action: Direct Concierge Protocol Hotline */}
<div className="pt-space-xs">
<button onClick={() => navigate('/collections')} className="w-full py-space-sm px-space-md rounded-[14px] bg-burgundy-royal text-pure-white flex items-center justify-center space-x-space-xs hover:bg-burgundy-deep transition-all shadow-md">
<span className="material-symbols-outlined text-[20px] text-gold-radiant">support_agent</span>
<span className="font-label-button text-label-button tracking-wider uppercase">Direct Concierge Protocol Hotline</span>
</button>
</div>
</div>
{/* Sign-out & Security Footer Note */}
<div className="w-full text-center pb-space-lg space-y-space-xs">
<button onClick={handleLogout} type="button" className="font-label-button text-label-button text-charcoal-muted hover:text-burgundy-royal transition-colors">
      Sign Out of Sovereign Portal (تسجيل الخروج)
    </button>
<p className="font-body-sm text-body-sm text-outline">
      {storeName} Client Lounge • Encrypted Sovereign Session ID #{shortUid}-DXB
    </p>
</div>
</div>

      {/* Add Address Royal Modal */}
      {isAddAddressOpen && (
        <div 
          className="fixed inset-0 z-50 bg-charcoal-noir/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseAddressModal();
          }}
        >
          <div className="w-full max-w-lg bg-surface-container-lowest rounded-[14px] shadow-2xl border border-gold-border/40 overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 max-h-[92vh]">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-burgundy-royal to-burgundy-deep text-pure-white p-5 flex items-center justify-between border-b border-gold-border/30">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-burgundy-deep border border-gold-border/40 flex items-center justify-center text-gold-radiant shadow-inner shrink-0">
                  <span className="material-symbols-outlined text-[20px]">add_location_alt</span>
                </div>
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-pure-white font-bold leading-tight">
                    Register Protocol Address
                  </h3>
                  <p className="text-xs text-gold-radiant font-arabic mt-0.5">
                    تسجيل عنوان القصر أو مقر الضيافة الملكي
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseAddressModal}
                className="w-8 h-8 rounded-full bg-burgundy-deep/60 hover:bg-burgundy-deep text-pure-white/80 hover:text-pure-white flex items-center justify-center transition-colors cursor-pointer border border-gold-border/20"
                aria-label="Close dialog"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveAddress} className="p-5 overflow-y-auto space-y-4">
              {/* Title */}
              <div className="space-y-1">
                <label className="block font-label-caps text-xs uppercase tracking-wider text-charcoal-muted font-bold">
                  Estate / Residence Designation Title <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Palm Jumeirah Villa 14, Emirates Hills Majlis"
                  className="w-full px-3.5 py-2.5 rounded-[14px] bg-surface-container-low border border-surface-container-high focus:border-gold-burnished focus:bg-pure-white text-charcoal-noir font-body-md text-sm outline-none transition-all"
                />
              </div>

              {/* Emirate / City */}
              <div className="space-y-1.5">
                <label className="block font-label-caps text-xs uppercase tracking-wider text-charcoal-muted font-bold">
                  Emirate / الإمارة <span className="text-rose-600">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['Dubai', 'Abu Dhabi', 'Sharjah'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewCity(c)}
                      className={`py-2 px-2 rounded-[10px] text-xs font-semibold text-center transition-all cursor-pointer border ${
                        newCity === c
                          ? 'bg-burgundy-royal text-pure-white border-burgundy-royal shadow-xs'
                          : 'bg-surface-container-low text-charcoal-noir border-surface-container-high hover:border-gold-burnished'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  {['Ajman', 'Ras Al Khaimah', 'Umm Al Quwain', 'Fujairah'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewCity(c)}
                      className={`py-1.5 px-1 rounded-[10px] text-[11px] font-medium text-center transition-all cursor-pointer border truncate ${
                        newCity === c
                          ? 'bg-burgundy-royal text-pure-white border-burgundy-royal shadow-xs'
                          : 'bg-surface-container-low text-charcoal-muted border-surface-container-high hover:border-gold-burnished'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Street / Gatehouse / Details */}
              <div className="space-y-1">
                <label className="block font-label-caps text-xs uppercase tracking-wider text-charcoal-muted font-bold">
                  Detailed Address & Gatehouse Protocol <span className="text-rose-600">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={newProtocol}
                  onChange={(e) => setNewProtocol(e.target.value)}
                  placeholder="Security gate number, Frond/Sector, Villa/Suite number, chamberlain contact..."
                  className="w-full px-3.5 py-2.5 rounded-[14px] bg-surface-container-low border border-surface-container-high focus:border-gold-burnished focus:bg-pure-white text-charcoal-noir font-body-md text-sm outline-none transition-all resize-none"
                />
              </div>

              {/* Options */}
              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-3 p-3 rounded-[10px] bg-cream-parchment/60 border border-gold-border/30 cursor-pointer hover:bg-cream-parchment transition-colors">
                  <input
                    type="checkbox"
                    checked={newHasVitrine}
                    onChange={(e) => setNewHasVitrine(e.target.checked)}
                    className="w-4 h-4 text-burgundy-royal accent-burgundy-royal rounded cursor-pointer"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-semibold text-burgundy-royal flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[15px]">ac_unit</span>
                      Chilled Parcel Vitrine (18°C Controlled)
                    </span>
                    <span className="text-[11px] text-charcoal-muted">
                      Authorized for climate-controlled temperature preservation dropoff
                    </span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-[10px] bg-surface-container-low border border-surface-container-high cursor-pointer hover:bg-cream-alabaster transition-colors">
                  <input
                    type="checkbox"
                    checked={newIsDefault}
                    onChange={(e) => setNewIsDefault(e.target.checked)}
                    className="w-4 h-4 text-burgundy-royal accent-burgundy-royal rounded cursor-pointer"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-semibold text-charcoal-noir flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[15px] text-gold-burnished">star</span>
                      Set as Primary Majlis (Default Delivery Destination)
                    </span>
                    <span className="text-[11px] text-charcoal-muted">
                      Automatically selected during checkout
                    </span>
                  </div>
                </label>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 flex items-center gap-3 border-t border-surface-container-high">
                <button
                  type="button"
                  onClick={handleCloseAddressModal}
                  className="flex-1 py-2.5 rounded-[14px] border border-charcoal-muted/30 text-charcoal-noir text-xs uppercase font-bold tracking-wider hover:bg-surface-container transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingAddress}
                  className="flex-1 py-2.5 rounded-[14px] bg-burgundy-royal hover:bg-burgundy-deep text-pure-white text-xs uppercase font-bold tracking-wider shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingAddress ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin"></span>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[16px] text-gold-radiant">save</span>
                      <span>Save Estate Address</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Account;
