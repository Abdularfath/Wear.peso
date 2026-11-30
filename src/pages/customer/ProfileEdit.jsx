import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useProfile } from '../../hooks/useProfile';
import { useSiteContent } from '../../hooks/useSiteContent';
import { DEFAULT_SITE_CONTENT } from '../../data/storeDefaults';
import toast from 'react-hot-toast';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getHonorificFromName = (fullName, honorifics = []) => {
  if (!fullName) return null;
  const trimmed = fullName.trim();
  for (const h of honorifics) {
    const regex = new RegExp(`^(${escapeRegex(h)})\\.?\\s*`, 'i');
    if (regex.test(trimmed)) {
      return h;
    }
  }
  return null;
};

const getBaseName = (fullName, honorifics = []) => {
  if (!fullName) return '';
  const cleaned = fullName.trim();
  for (const h of honorifics) {
    const regex = new RegExp(`^(${escapeRegex(h)})\\.?\\s*`, 'i');
    if (regex.test(cleaned)) {
      return cleaned.replace(regex, '').trim();
    }
  }
  return cleaned;
};

const ProfileEdit = () => {
  const { currentUser } = useAuth();
  const { profile, loading, updateProfileData } = useProfile();
  const { content } = useSiteContent();

  const portal = content?.clientPortal || {};
  const honorificList = useMemo(
    () =>
      Array.isArray(portal.honorifics) && portal.honorifics.length > 0
        ? portal.honorifics
        : DEFAULT_SITE_CONTENT.clientPortal.honorifics,
    [portal.honorifics]
  );
  const collectingPrefs =
    Array.isArray(portal.collectingPreferences) && portal.collectingPreferences.length > 0
      ? portal.collectingPreferences
      : DEFAULT_SITE_CONTENT.clientPortal.collectingPreferences;

  const initialHonorific = getHonorificFromName(currentUser?.displayName || '', honorificList) || honorificList[0] || 'Mr.';
  const initialBase = getBaseName(currentUser?.displayName || '', honorificList) || currentUser?.displayName || '';

  const [honorific, setHonorific] = useState(initialHonorific);
  const [name, setName] = useState(initialBase ? `${initialHonorific} ${initialBase}`.trim() : (currentUser?.displayName || ''));
  const [email] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState('');

  // Connoisseur Horological Preferences
  const [sensoryNotes, setSensoryNotes] = useState([]);

  // Dispatch Alerts & Telematics state
  const [telematicsAlerts, setTelematicsAlerts] = useState({
    smsPriority: true,
    liveTelematics: true,
    preReservation: true
  });

  const [photoURL, setPhotoURL] = useState(currentUser?.photoURL || null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);

  useEffect(() => {
    if (profile) {
      const rawName = profile.displayName || currentUser?.displayName || '';
      const detectedHonorific = getHonorificFromName(rawName, honorificList) || profile.honorific || honorificList[0] || 'Mr.';
      setHonorific(detectedHonorific);

      const base = getBaseName(rawName, honorificList) || rawName;
      if (base) {
        setName(`${detectedHonorific} ${base}`.trim());
      } else {
        setName(rawName);
      }

      if (profile.phone) setPhone(profile.phone);
      if (profile.photoURL) setPhotoURL(profile.photoURL);

      if (Array.isArray(profile.sensoryNotes)) {
        setSensoryNotes(profile.sensoryNotes);
      } else if (Array.isArray(profile.selectedPalates)) {
        setSensoryNotes(profile.selectedPalates);
      }
      if (profile.telematicsAlerts) {
        setTelematicsAlerts(prev => ({ ...prev, ...profile.telematicsAlerts }));
      }
    } else if (currentUser) {
      const rawName = currentUser.displayName || '';
      const detectedHonorific = getHonorificFromName(rawName, honorificList) || honorificList[0] || 'Mr.';
      setHonorific(detectedHonorific);
      const base = getBaseName(rawName, honorificList) || rawName;
      if (base) {
        setName(`${detectedHonorific} ${base}`.trim());
      } else {
        setName(rawName);
      }
    }
  }, [profile, currentUser, honorificList]);

  const handleHonorificChange = (newHonorific) => {
    setHonorific(newHonorific);
    const base = getBaseName(name, honorificList);
    if (base) {
      setName(`${newHonorific} ${base}`);
    } else {
      setName(`${newHonorific} `);
    }
  };

  const handleNameChange = (e) => {
    const newName = e.target.value;
    setName(newName);
    const detected = getHonorificFromName(newName, honorificList);
    if (detected && detected !== honorific) {
      setHonorific(detected);
    }
  };

  const toggleSensoryNote = (id) => {
    setSensoryNotes(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const toggleAlert = (key) => {
    setTelematicsAlerts(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2MB.');
      return;
    }

    try {
      setUploading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoURL(reader.result);
        setUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      toast.error('Failed to upload image.');
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!currentUser?.uid) return;
    try {
      setSaving(true);
      const updatedData = {
        displayName: name.trim(),
        honorific,
        phone: phone.trim(),
        sensoryNotes,
        selectedPalates: sensoryNotes,
        telematicsAlerts,
        photoURL
      };

      await updateProfileData(updatedData);

      setToastVisible(true);
      setTimeout(() => setToastVisible(false), 3000);
    } catch (err) {
      console.error(err);
      toast.error('Failed to save preferences.');
    } finally {
      setSaving(false);
    }
  };

  const getInitials = (text) => {
    if (!text) return 'CL';
    const parts = text.split(' ').filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return parts[0].slice(0, 2).toUpperCase();
  };

  if (loading) return (
    <div className="flex justify-center p-20">
      <div className="w-8 h-8 rounded-full bg-gold-burnished animate-pulse"></div>
    </div>
  );

  return (
    <>
      <div dir="ltr" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-32 flex flex-col">
        {/* Subtle Ambient Glow Element */}
        <div className="relative px-gutter-mobile py-space-md flex flex-col gap-space-lg max-w-[480px] mx-auto w-full">
          {/* Top Sub-Header & Navigation */}
          <div className="flex flex-col gap-space-xs">
            <div className="flex items-center justify-between">
              <Link to="/account" className="inline-flex items-center gap-space-2xs text-charcoal-espresso hover:text-burgundy-royal transition-colors py-space-2xs">
                <span className="material-symbols-outlined text-[18px] text-gold-antique">arrow_back</span>
                <span className="font-label-button text-label-button tracking-wider text-burgundy-royal">Back to Account</span>
              </Link>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-burgundy-subtle shadow-sm">
                <span className="material-symbols-outlined text-gold-antique text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
                <span className="font-label-caps text-label-caps text-burgundy-royal uppercase font-semibold">{portal.accountMemberTierLabel || 'Verified Collector'}</span>
              </div>
            </div>
            <div className="flex items-center gap-space-2xs mt-space-2xs">
              <span className="material-symbols-outlined text-gold-burnished text-[16px]">verified_user</span>
              <span className="font-label-caps text-label-caps uppercase text-gold-burnished tracking-widest font-semibold">
                {portal.accountBadgeLabel || 'Client Registry'} • Profile Settings
              </span>
            </div>
            <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-burgundy-royal font-headline-md tracking-tight leading-snug">
              Edit Profile &amp; Preferences
            </h1>
            <p className="font-body-sm text-body-sm text-charcoal-muted mt-space-2xs">
              Update your collector details, horological collecting interests, and notification preferences.
            </p>
          </div>

          {/* Profile Portrait Badge Card */}
          <div className="bg-surface-container-lowest rounded-[14px] p-space-md shadow-md flex items-center gap-space-md">
            <div className="relative flex-shrink-0">
              <div className="w-20 h-20 rounded-full bg-surface-container-low flex items-center justify-center p-1 shadow-inner relative overflow-hidden">
                <div className="w-full h-full rounded-full bg-burgundy-royal flex flex-col items-center justify-center text-pure-white shadow-md relative overflow-hidden">
                  {photoURL ? (
                    <img src={photoURL} className="w-full h-full rounded-full object-cover" alt="Profile" />
                  ) : (
                    <span className="font-headline-sm text-headline-sm text-gold-radiant font-serif tracking-widest">{getInitials(name)}</span>
                  )}
                  {uploading && (
                    <div className="absolute inset-0 bg-charcoal-noir/50 flex items-center justify-center rounded-full">
                      <div className="w-5 h-5 rounded-full border-2 border-gold-radiant border-t-transparent animate-spin"></div>
                    </div>
                  )}
                </div>
              </div>
              <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-cream-parchment text-burgundy-royal flex items-center justify-center shadow-md hover:bg-gold-antique hover:text-pure-white transition-all cursor-pointer" title="Change Portrait">
                <span className="material-symbols-outlined text-[15px]">photo_camera</span>
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
              </label>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-label-caps text-label-caps uppercase text-gold-burnished tracking-widest font-semibold">{portal.accountMemberTierLabel || 'Verified Collector'}</span>
              <h2 className="font-headline-sm text-headline-sm text-charcoal-noir font-serif tracking-wide truncate">
                {name || 'Collector Account'}
              </h2>
              <span className="font-body-sm text-[11px] text-charcoal-muted mt-0.5 truncate">{email}</span>
            </div>
          </div>

          {/* SECTION 1: IDENTITY & TITLES */}
          <div className="bg-surface-container-lowest rounded-[14px] p-space-md shadow-sm space-y-space-md">
            <div className="flex items-center justify-between pb-space-xs border-b border-surface-container">
              <div className="flex items-center gap-space-2xs">
                <span className="material-symbols-outlined text-gold-burnished text-[18px]">badge</span>
                <h3 className="font-title-editorial text-title-editorial text-charcoal-noir">Identity &amp; Honorifics</h3>
              </div>
              <span className="font-label-caps text-[10px] text-gold-burnished uppercase font-bold tracking-wider">Required</span>
            </div>

            {/* Honorific selector */}
            <div className="space-y-space-2xs">
              <label className="block font-label-caps text-label-caps text-charcoal-muted uppercase tracking-wider">
                Title / Honorific
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {honorificList.map(opt => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleHonorificChange(opt)}
                    className={`py-2 px-2.5 rounded-[10px] text-xs font-semibold text-center transition-all cursor-pointer border ${
                      honorific === opt
                        ? 'bg-burgundy-royal text-pure-white border-burgundy-royal shadow-xs'
                        : 'bg-surface-container-low text-charcoal-noir border-surface-container-high hover:border-gold-burnished'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Full Name */}
            <div className="space-y-space-2xs">
              <label className="block font-label-caps text-label-caps text-charcoal-muted uppercase tracking-wider">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={handleNameChange}
                placeholder="Full Legal Name"
                className="w-full px-3.5 py-2.5 rounded-[14px] bg-surface-container-low border border-surface-container-high focus:border-gold-burnished focus:bg-pure-white text-charcoal-noir font-body-md text-sm outline-none transition-all"
              />
            </div>

            {/* Mobile Contact */}
            <div className="space-y-space-2xs">
              <label className="block font-label-caps text-label-caps text-charcoal-muted uppercase tracking-wider">
                Contact Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full px-3.5 py-2.5 rounded-[14px] bg-surface-container-low border border-surface-container-high focus:border-gold-burnished focus:bg-pure-white text-charcoal-noir font-body-md text-sm outline-none transition-all"
              />
            </div>
          </div>

          {/* SECTION 2: HOROLOGY PREFERENCES */}
          <div className="bg-surface-container-lowest rounded-[14px] p-space-md shadow-sm space-y-space-md">
            <div className="flex items-center justify-between pb-space-xs border-b border-surface-container">
              <div className="flex items-center gap-space-2xs">
                <span className="material-symbols-outlined text-gold-burnished text-[18px]">watch</span>
                <h3 className="font-title-editorial text-title-editorial text-charcoal-noir">Collecting Preferences</h3>
              </div>
              <span className="font-label-caps text-[10px] text-gold-burnished uppercase font-bold tracking-wider">Interests</span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {collectingPrefs.map(pref => {
                const isChecked = sensoryNotes.includes(pref.id);
                return (
                  <label
                    key={pref.id}
                    htmlFor={`pref-${pref.id}`}
                    className={`flex items-start gap-3 p-3 rounded-[12px] border cursor-pointer transition-all ${
                      isChecked
                        ? 'bg-cream-parchment/60 border-gold-burnished/50 shadow-2xs'
                        : 'bg-surface-container-low border-surface-container-high hover:border-gold-burnished/30'
                    }`}
                  >
                    <span className="material-symbols-outlined text-gold-burnished text-[20px] mt-0.5 shrink-0">
                      {pref.icon || 'watch'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <span className="font-semibold text-xs text-charcoal-noir block leading-tight">
                        {pref.name}
                      </span>
                      <span className="text-[11px] text-charcoal-muted leading-relaxed block mt-0.5">
                        {pref.desc}
                      </span>
                    </div>
                    <input
                      id={`pref-${pref.id}`}
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleSensoryNote(pref.id)}
                      className="accent-burgundy-royal w-4 h-4 rounded cursor-pointer mt-1"
                    />
                  </label>
                );
              })}
            </div>
          </div>

          {/* SECTION 3: NOTIFICATIONS & DISPATCH ALERTS */}
          <div className="bg-surface-container-lowest rounded-[14px] p-space-md shadow-sm space-y-space-md">
            <div className="flex items-center justify-between pb-space-xs border-b border-surface-container">
              <div className="flex items-center gap-space-2xs">
                <span className="material-symbols-outlined text-gold-burnished text-[18px]">notifications_active</span>
                <h3 className="font-title-editorial text-title-editorial text-charcoal-noir">Dispatch &amp; Allocation Alerts</h3>
              </div>
              <span className="font-label-caps text-[10px] text-gold-burnished uppercase font-bold tracking-wider">Preferences</span>
            </div>

            <div className="space-y-2.5">
              <label className="flex items-center justify-between p-3 rounded-[12px] bg-surface-container-low border border-surface-container-high cursor-pointer">
                <div>
                  <span className="font-bold text-xs text-charcoal-noir block">New Arrival Priority SMS</span>
                  <span className="text-[11px] text-charcoal-muted">Immediate alert when sought-after references become available</span>
                </div>
                <input
                  type="checkbox"
                  checked={telematicsAlerts.smsPriority}
                  onChange={() => toggleAlert('smsPriority')}
                  className="accent-burgundy-royal w-4 h-4 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-[12px] bg-surface-container-low border border-surface-container-high cursor-pointer">
                <div>
                  <span className="font-bold text-xs text-charcoal-noir block">Insured Shipment Updates</span>
                  <span className="text-[11px] text-charcoal-muted">Real-time tracking updates for active courier deliveries</span>
                </div>
                <input
                  type="checkbox"
                  checked={telematicsAlerts.liveTelematics}
                  onChange={() => toggleAlert('liveTelematics')}
                  className="accent-burgundy-royal w-4 h-4 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-[12px] bg-surface-container-low border border-surface-container-high cursor-pointer">
                <div>
                  <span className="font-bold text-xs text-charcoal-noir block">Private Exhibition Invitations</span>
                  <span className="text-[11px] text-charcoal-muted">Exclusive previews for salon events and collector gatherings</span>
                </div>
                <input
                  type="checkbox"
                  checked={telematicsAlerts.preReservation}
                  onChange={() => toggleAlert('preReservation')}
                  className="accent-burgundy-royal w-4 h-4 rounded cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* ACTION BUTTONS SECTION */}
          <div className="flex flex-col gap-space-sm pt-space-xs mb-space-lg">
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full py-3.5 px-space-md rounded-[14px] bg-burgundy-royal text-pure-white font-label-button text-label-button flex items-center justify-center gap-2 shadow-lg shadow-burgundy-royal/20 hover:bg-burgundy-deep transition-all disabled:opacity-50 cursor-pointer"
              id="saveDossierBtn"
              type="button"
            >
              <span className="material-symbols-outlined text-gold-radiant text-[20px]">save</span>
              <span className="tracking-wider">{saving ? 'SAVING...' : 'SAVE PROFILE PREFERENCES'}</span>
            </button>
            <Link className="text-center py-2 text-charcoal-muted hover:text-burgundy-royal font-label-button text-label-button transition-colors" to="/account">
              Discard Changes
            </Link>
            <div className="text-center px-space-xs mt-space-2xs">
              <p className="font-label-caps text-[10px] text-charcoal-muted leading-relaxed">
                Your profile details and collecting preferences are saved securely to your client account.
              </p>
            </div>
          </div>
        </div>

        {/* Feedback Toast Micro-Interaction */}
        <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-50 transform transition-all duration-300 w-[90%] max-w-sm bg-burgundy-royal text-pure-white p-3.5 rounded-[14px] shadow-xl flex items-center gap-3 ${toastVisible ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-12 opacity-0 pointer-events-none'}`} id="saveToast">
          <div className="w-7 h-7 rounded-full bg-gold-antique/20 flex items-center justify-center flex-shrink-0">
            <span className="material-symbols-outlined text-gold-radiant text-[18px]">verified</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-label-button text-label-button text-gold-radiant">Profile Updated</span>
            <span className="font-body-sm text-[11px] text-cream-parchment">Your preferences were updated successfully.</span>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfileEdit;
