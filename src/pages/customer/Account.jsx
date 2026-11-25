import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { useProfile } from '../../hooks/useProfile';
import { useAddresses } from '../../hooks/useAddresses';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useStoreConfig } from '../../context/StoreConfigContext';
import toast from 'react-hot-toast';

const Account = () => {
  const { logout, currentUser } = useAuth();
  const { profile } = useProfile();
  const { addresses, addAddress, deleteAddress, setDefaultAddress, loading: addressesLoading } = useAddresses();
  const { content } = useSiteContent();
  const { storeConfig } = useStoreConfig();
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);

  const storeName = content?.identity?.name || storeConfig?.identity?.name || 'ZSW_Watches';
  const portal = content?.clientPortal || {};
  const shippingRegions =
    Array.isArray(content?.commerce?.shippingRegions) && content.commerce.shippingRegions.length > 0
      ? content.commerce.shippingRegions
      : ['New York', 'Dubai', 'Abu Dhabi', 'London', 'Geneva', 'Singapore', 'Zurich'];
  const defaultCity = content?.commerce?.defaultCity || shippingRegions[0] || 'New York';
  const conciergePhone = content?.contact?.conciergePhone || content?.contact?.phone || '';

  // Address modal states
  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCity, setNewCity] = useState(defaultCity);
  const [newProtocol, setNewProtocol] = useState('');
  const [newIsDefault, setNewIsDefault] = useState(false);
  const [isSubmittingAddress, setIsSubmittingAddress] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    setNewCity((prev) => (prev && shippingRegions.includes(prev) ? prev : defaultCity));
  }, [defaultCity, shippingRegions]);

  const handleCloseAddressModal = () => {
    setIsAddAddressOpen(false);
    setNewTitle('');
    setNewCity(defaultCity);
    setNewProtocol('');
    setNewIsDefault(false);
  };

  const handleSaveAddress = async (e) => {
    if (e) e.preventDefault();
    if (!currentUser) {
      toast.error('Please sign in or create an account to save delivery addresses.');
      navigate('/login', { state: { from: { pathname: '/account' } } });
      return;
    }
    if (!newTitle.trim()) {
      toast.error('Please enter an address label or title.');
      return;
    }
    if (!newProtocol.trim()) {
      toast.error('Please enter the street address and delivery instructions.');
      return;
    }

    setIsSubmittingAddress(true);
    try {
      await addAddress({
        title: newTitle.trim(),
        city: newCity,
        gatehouseProtocol: newProtocol.trim(),
        isDefault: newIsDefault || (addresses && addresses.length === 0)
      });
      toast.success('Delivery address saved to your account.');
      handleCloseAddressModal();
    } catch (err) {
      toast.error(err?.message || 'Failed to save address.');
    } finally {
      setIsSubmittingAddress(false);
    }
  };

  const handleDeleteAddress = async (id, title) => {
    if (!window.confirm(`Are you sure you wish to remove "${title}" from your saved addresses?`)) {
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
      toast.success('Default delivery address updated.');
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

  const memberSince = userData?.createdAt
    ? new Date(userData.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'Active Member';
  const shortUid = currentUser?.uid ? currentUser.uid.substring(0, 8).toUpperCase() : '—';
  const fullUid = currentUser?.uid || '—';
  const userPhone = userData?.phone || profile?.phone || currentUser?.phoneNumber || 'Not provided';

  const preferenceLookup = Array.isArray(portal.collectingPreferences)
    ? Object.fromEntries(portal.collectingPreferences.map((p) => [p.id, p]))
    : {};
  const savedPreferences = Array.isArray(userData?.selectedPalates) && userData.selectedPalates.length > 0
    ? userData.selectedPalates
    : Array.isArray(userData?.sensoryNotes) && userData.sensoryNotes.length > 0
      ? userData.sensoryNotes
      : [];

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
<div dir="ltr" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-space-lg pt-3 md:pt-6 pb-12">
{/* Sovereign VIP Credential Card (Light Luxury Atelier Ivory & Warm Gold) */}
<div className="relative w-full rounded-[14px] bg-gradient-to-br from-[#FAF8F5] via-[#F6F3EC] to-[#EFECE5] text-[#111111] p-space-lg shadow-sm overflow-hidden border border-[#D5CFBE]/60">
{/* Subtle Guilloché Geometric Watermark */}
<svg className="absolute -right-12 -top-12 w-64 h-64 opacity-15 text-[#8B5A2B] pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 100 100">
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
<div className="w-10 h-10 rounded-full bg-[#EFECE4] flex items-center justify-center text-[#8B5A2B] shadow-xs shrink-0 border border-[#D5CFBE]">
<span className="material-symbols-outlined text-[22px]" style={{fontVariationSettings: "'FILL' 1"}}>workspace_premium</span>
</div>
<div className="flex flex-col">
<span className="font-label-caps text-xs tracking-widest text-[#8B5A2B] uppercase font-bold">{portal.accountBadgeLabel || 'Client Registry'}</span>
<span className="font-mono text-xs font-bold text-[#111827] tracking-wider">No. {shortUid}</span>
</div>
</div>
<span className="px-space-xs py-space-2xs rounded-[10px] bg-[#EBE7DD] text-[#8B5A2B] font-label-caps text-label-caps uppercase tracking-wider font-bold border border-[#D5CFBE]">
          Active
        </span>
</div>
{/* Collector Name & Title */}
<div className="flex flex-col pt-space-xs">
<span className="font-label-caps text-label-caps text-[#8B5A2B] uppercase tracking-widest font-semibold">{portal.accountMemberTierLabel || 'Verified Collector'}</span>
<h1 className="font-headline-md text-headline-md tracking-wide text-[#111827] mt-space-2xs">
  {currentUser?.displayName || userData?.displayName || 'Collector Account'}
</h1>

{/* User ID & Contact Phone Number Credentials Box */}
<div className="mt-3.5 pt-3.5 border-t border-[#E0D9CB] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
  <div className="flex items-center gap-2.5 bg-white/90 px-3 py-2 rounded-[10px] border border-[#DCD5C6] shadow-2xs">
    <span className="material-symbols-outlined text-[#8B5A2B] text-[20px] shrink-0">badge</span>
    <div className="flex flex-col min-w-0">
      <span className="text-[10px] font-label-caps text-[#64748B] uppercase tracking-wider font-semibold">Client ID</span>
      <span className="font-mono text-xs font-bold text-[#111827] tracking-wider truncate" title={fullUid}>
        {fullUid.length > 16 ? `${fullUid.substring(0, 14)}...` : fullUid}
      </span>
    </div>
  </div>

  <div className="flex items-center gap-2.5 bg-white/90 px-3 py-2 rounded-[10px] border border-[#DCD5C6] shadow-2xs">
    <span className="material-symbols-outlined text-[#8B5A2B] text-[20px] shrink-0">phone_iphone</span>
    <div className="flex flex-col min-w-0">
      <span className="text-[10px] font-label-caps text-[#64748B] uppercase tracking-wider font-semibold">Contact Phone</span>
      <span className="font-mono text-xs font-bold text-[#111827] tracking-wider truncate">
        {userPhone}
      </span>
    </div>
  </div>
</div>

{/* Email & Status */}
<div className="flex flex-wrap items-center gap-2.5 text-xs text-[#4B5563] mt-2.5">
  <span className="flex items-center gap-1.5">
    <span className="material-symbols-outlined text-[15px] text-[#8B5A2B]">mail</span>
    <span className="font-medium text-[#111827]">{currentUser?.email}</span>
  </span>
  <span className="text-[#C5A880]">•</span>
  <span className="font-headline-sm text-sm text-[#8B5A2B] font-semibold">{portal.accountMemberTierLabel || 'Verified Collector'}</span>
</div>
</div>
{/* Member Tenure & Verification */}
<div className="flex items-end justify-between pt-space-sm border-t border-[#E0D9CB]">
<div className="flex flex-col">
<span className="font-label-caps text-label-caps text-[#64748B] uppercase font-semibold">Member Since</span>
<span className="font-title-editorial text-title-editorial text-[#8B5A2B] font-bold">{memberSince}</span>
</div>
<div className="flex items-center space-x-space-2xs px-space-xs py-space-2xs rounded-[10px] bg-white/90 text-[#8B5A2B] border border-[#D5CFBE] shadow-2xs">
<span className="material-symbols-outlined text-[16px]">verified</span>
<span className="font-label-caps text-label-caps font-semibold">Verified Account</span>
</div>
</div>
</div>
</div>

{/* Collector Horology Profile */}
<div className="w-full rounded-[14px] bg-surface-container-lowest p-space-md shadow-sm space-y-space-md">
<div className="flex items-center justify-between">
<div className="flex items-center space-x-space-xs">
<div className="w-2 h-6 rounded-full bg-burgundy-royal"></div>
<div>
<h2 className="font-headline-sm text-headline-sm text-charcoal-noir">Collecting Preferences</h2>
<span className="font-body-sm text-body-sm text-charcoal-muted">Saved Horology Interests</span>
</div>
</div>
<Link to="/account/profile" className="text-xs font-semibold text-burgundy-royal hover:underline">
  Edit
</Link>
</div>
<div className="space-y-space-xs">
<span className="font-label-caps text-label-caps text-charcoal-muted uppercase tracking-wider">Selected Categories &amp; Complications</span>
<div className="flex flex-wrap gap-space-2xs">
  {savedPreferences.length > 0 ? (
    savedPreferences.map((prefId, idx) => {
      const matched = preferenceLookup[prefId];
      return (
        <span key={idx} className="px-space-xs py-space-2xs rounded-[10px] bg-surface-container text-charcoal-noir font-body-sm text-body-sm flex items-center gap-space-2xs">
          <span className="material-symbols-outlined text-[14px] text-gold-burnished">{matched?.icon || 'watch'}</span>
          {matched?.name || prefId}
        </span>
      );
    })
  ) : (
    <p className="text-xs text-charcoal-muted">
      No collecting preferences saved yet.{' '}
      <Link to="/account/profile" className="text-burgundy-royal underline font-medium">
        Select your interests in Profile Settings
      </Link>
      .
    </p>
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
      >
        <span>Manage All</span>
        <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
      </Link>
      <button 
        type="button"
        onClick={() => {
          if (!currentUser) {
            toast.error('Please sign in or create an account to save a delivery address.');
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
      <span>Loading saved addresses...</span>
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
              <span className="material-symbols-outlined text-gold-burnished text-[20px] shrink-0">home</span>
              <span className="font-title-editorial text-title-editorial text-charcoal-noir truncate font-semibold">
                {addr.title}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {addr.isDefault ? (
                <span className="px-space-xs py-0.5 rounded-[10px] bg-burgundy-royal text-pure-white font-label-caps text-label-caps uppercase font-bold text-[10px]">
                  Default
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSetDefault(addr.id)}
                  className="px-2 py-0.5 rounded-[10px] bg-surface-container text-charcoal-muted hover:text-burgundy-royal hover:bg-gold-fill-soft transition-colors font-label-caps text-[10px] uppercase font-semibold cursor-pointer border border-charcoal-muted/20"
                  title="Set as your default delivery address"
                >
                  Set Default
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
            {addr.gatehouseProtocol || addr.street || 'Registered delivery address'} • {addr.city || defaultCity}
          </p>
        </div>
      ))}
    </div>
  ) : (
    /* Clean empty state: Prompt user to add their address */
    <div className="p-space-sm rounded-[14px] bg-cream-parchment/80 border border-dashed border-gold-border/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div className="flex items-start gap-2.5">
        <span className="material-symbols-outlined text-gold-burnished text-2xl shrink-0 mt-0.5">location_city</span>
        <div>
          <h4 className="font-title-editorial text-sm font-bold text-burgundy-royal">
            No Delivery Addresses Registered Yet
          </h4>
          <p className="font-body-sm text-xs text-charcoal-muted mt-0.5">
            Add your delivery address to enable tailored courier dispatch.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          if (!currentUser) {
            toast.error('Please sign in or create an account to register a delivery address.');
            navigate('/login', { state: { from: { pathname: '/account' } } });
            return;
          }
          setIsAddAddressOpen(true);
        }}
        className="px-3.5 py-1.5 rounded-[14px] bg-burgundy-royal text-pure-white text-xs font-semibold hover:bg-burgundy-deep transition-all shrink-0 cursor-pointer shadow-xs"
      >
        + Add Delivery Address
      </button>
    </div>
  )}
</div>
{/* Account Management Actions */}
<div className="w-full rounded-[14px] bg-surface-container-lowest p-space-md shadow-sm space-y-space-xs">
<div className="flex items-center space-x-space-xs pb-space-xs">
<div className="w-2 h-6 rounded-full bg-burgundy-royal"></div>
<h2 className="font-headline-sm text-headline-sm text-charcoal-noir">Account Management</h2>
</div>
{/* Action: Order History */}
<Link to="/account/orders" className="w-full p-space-sm rounded-[14px] hover:bg-surface-container-low transition-colors flex items-center justify-between">
<div className="flex items-center space-x-space-sm">
<span className="material-symbols-outlined text-burgundy-royal text-[20px]">receipt_long</span>
<div className="flex flex-col">
<span className="font-title-editorial text-title-editorial text-charcoal-noir">Order History</span>
<span className="font-body-sm text-body-sm text-charcoal-muted">View order history, shipment tracking &amp; invoices</span>
</div>
</div>
<span className="material-symbols-outlined text-charcoal-muted text-[18px]">chevron_right</span>
</Link>
{/* Action: Edit User Profile */}
<Link to="/account/profile" className="w-full p-space-sm rounded-[14px] hover:bg-surface-container-low transition-colors flex items-center justify-between">
<div className="flex items-center space-x-space-sm">
<span className="material-symbols-outlined text-burgundy-royal text-[20px]">manage_accounts</span>
<div className="flex flex-col">
<span className="font-title-editorial text-title-editorial text-charcoal-noir">Edit User Profile</span>
<span className="font-body-sm text-body-sm text-charcoal-muted">Update account details, contact information &amp; preferences</span>
</div>
</div>
<span className="material-symbols-outlined text-charcoal-muted text-[18px]">chevron_right</span>
</Link>
{/* Action: Contact Horological Specialists */}
<div className="pt-space-xs">
{conciergePhone ? (
  <a href={`tel:${conciergePhone.replace(/[^+\d]/g, '')}`} className="w-full py-space-sm px-space-md rounded-[14px] bg-burgundy-royal text-pure-white flex items-center justify-center space-x-space-xs hover:bg-burgundy-deep transition-all shadow-md">
    <span className="material-symbols-outlined text-[20px] text-gold-radiant">support_agent</span>
    <span className="font-label-button text-label-button tracking-wider uppercase">Contact Client Concierge ({conciergePhone})</span>
  </a>
) : (
  <button onClick={() => navigate('/team')} type="button" className="w-full py-space-sm px-space-md rounded-[14px] bg-burgundy-royal text-pure-white flex items-center justify-center space-x-space-xs hover:bg-burgundy-deep transition-all shadow-md">
    <span className="material-symbols-outlined text-[20px] text-gold-radiant">support_agent</span>
    <span className="font-label-button text-label-button tracking-wider uppercase">Meet Our Horological Specialists</span>
  </button>
)}
</div>
</div>
{/* Sign-out & Security Footer Note */}
<div className="w-full text-center pb-space-lg space-y-space-xs">
<button onClick={handleLogout} type="button" className="font-label-button text-label-button text-charcoal-muted hover:text-burgundy-royal transition-colors">
      {portal.accountLogoutLabel || 'Sign Out'}
    </button>
<p className="font-body-sm text-body-sm text-outline">
      {storeName} • Client ID #{shortUid}
    </p>
</div>
</div>

      {/* Add Address Modal */}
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
                    Add Delivery Address
                  </h3>
                  <p className="text-xs text-gold-radiant mt-0.5">
                    Save a residential or business delivery destination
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
                  Address Label <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Home, Office, Downtown Residence"
                  className="w-full px-3.5 py-2.5 rounded-[14px] bg-surface-container-low border border-surface-container-high focus:border-gold-burnished focus:bg-pure-white text-charcoal-noir font-body-md text-sm outline-none transition-all"
                />
              </div>

              {/* City / Region */}
              <div className="space-y-1.5">
                <label className="block font-label-caps text-xs uppercase tracking-wider text-charcoal-muted font-bold">
                  City / Region <span className="text-rose-600">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {shippingRegions.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewCity(c)}
                      className={`py-2 px-2 rounded-[10px] text-xs font-semibold text-center transition-all cursor-pointer border truncate ${
                        newCity === c
                          ? 'bg-burgundy-royal text-pure-white border-burgundy-royal shadow-xs'
                          : 'bg-surface-container-low text-charcoal-noir border-surface-container-high hover:border-gold-burnished'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Street / Details */}
              <div className="space-y-1">
                <label className="block font-label-caps text-xs uppercase tracking-wider text-charcoal-muted font-bold">
                  Street Address &amp; Delivery Instructions <span className="text-rose-600">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={newProtocol}
                  onChange={(e) => setNewProtocol(e.target.value)}
                  placeholder="Street address, suite or apartment number, delivery instructions..."
                  className="w-full px-3.5 py-2.5 rounded-[14px] bg-surface-container-low border border-surface-container-high focus:border-gold-burnished focus:bg-pure-white text-charcoal-noir font-body-md text-sm outline-none transition-all resize-none"
                />
              </div>

              {/* Options */}
              <div className="space-y-2 pt-1">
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
                      Set as Default Delivery Address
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
                      <span>Save Address</span>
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
