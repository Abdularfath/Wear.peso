import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useProfile } from '../../hooks/useProfile';
import { useLocalization } from '../../context/LocalizationContext';
import toast from 'react-hot-toast';

const HONORIFIC_OPTIONS = [
  { value: 'Mr.', label: 'السيد • Mr.', regex: /^(Mr\.?|السيد)\s*/i },
  { value: 'Mrs.', label: 'السيدة • Mrs.', regex: /^(Mrs\.?|السيدة)\s*/i },
  { value: 'Dr.', label: 'دكتور • Dr.', regex: /^(Dr\.?|دكتور)\s*/i },
  { value: 'Sheikh', label: 'سمو • Sheikh', regex: /^(Sheikh|سمو|الشيخ)\s*/i },
  { value: 'Excellency', label: 'سعادة • Excellency', regex: /^(Excellency|سعادة)\s*/i },
  { value: 'H.E.', label: 'معالي • H.E.', regex: /^(H\.E\.?|معالي)\s*/i },
];

const getHonorificFromName = (fullName) => {
  if (!fullName) return null;
  const trimmed = fullName.trim();
  for (const opt of HONORIFIC_OPTIONS) {
    if (opt.regex.test(trimmed)) {
      return opt.value;
    }
  }
  return null;
};

const getBaseName = (fullName) => {
  if (!fullName) return '';
  let cleaned = fullName.trim();
  for (const opt of HONORIFIC_OPTIONS) {
    if (opt.regex.test(cleaned)) {
      return cleaned.replace(opt.regex, '').trim();
    }
  }
  return cleaned;
};

const SENSORY_NOTE_OPTIONS = [
  {
    id: 'smoky_sidr',
    name: 'Smoky Hadramaut Sidr',
    ar: 'عسل سدر دوعني مدخن ونادر',
    icon: 'workspace_premium',
    defaultChecked: true
  },
  {
    id: 'caramelized_butterscotch',
    name: 'Caramelized Butterscotch Notes',
    ar: 'نكهات الكراميل والزبدة المكرملة',
    icon: 'cookie',
    defaultChecked: true
  },
  {
    id: 'viscosity_82_brix',
    name: 'Viscosity > 82° Brix Concentration',
    ar: 'كثافة شتوية مركزة عالية اللزوجة',
    icon: 'opacity',
    defaultChecked: true
  },
  {
    id: 'medjool_pistachio',
    name: 'Oasis Stuffed Medjool with Pistachio',
    ar: 'تمر مجدول محشو بالفستق الحلبي المقرمش',
    icon: 'spa',
    defaultChecked: true
  },
  {
    id: 'damascus_rose',
    name: 'Damascus Rose Rahat Lokum',
    ar: 'راحة الحلقوم بالورد الدمشقي العطري',
    icon: 'filter_vintage',
    defaultChecked: false
  },
  {
    id: 'wild_samar',
    name: 'Wild Samar & Mountain Acacia',
    ar: 'عسل السمر الجبلي والأكاسيا البرية',
    icon: 'landscape',
    defaultChecked: false
  }
];

export const CALLIGRAPHY_OPTIONS = [
  {
    id: 'Royal Diwani Jali',
    name: 'Royal Diwani Jali',
    arabicName: 'خط ديواني جلي مذهب',
    tag: 'Active Protocol',
    fontFamily: "'Aref Ruqaa', 'Amiri', serif",
    icon: 'draw',
    description: 'Celestial flourishes, fluid interlocking curves & gold dust flourishes.',
    defaultSalutation: "With the highest esteem, appreciation, and warm brotherly regards. Bestowed from the Al Sultan Grand Reserve.\nبأسمى آيات التقدير والاعتزاز الأخوي الصادق، ممهوراً بالذهب الخالص من المحمية السلطانية الكبرى."
  },
  {
    id: 'Classic Thuluth',
    name: 'Classic Thuluth',
    arabicName: 'خط الثلث الملكي الأصيل',
    tag: 'Monumental Decree',
    fontFamily: "'Amiri', serif",
    icon: 'history_edu',
    description: 'Stately monumental strokes traditionally reserved for sovereign decrees and royal banquets.',
    defaultSalutation: "Dedicated with sovereign honor, eternal gratitude, and imperial distinction.\nإهداء بموفور الإجلال والتقدير السامي، ممهوراً بالشرف الملكي والرفعة والاعتزاز الدائم."
  },
  {
    id: 'Imperial Kufic',
    name: 'Imperial Kufic',
    arabicName: 'خط كوفي هندسي مذهب',
    tag: 'Andalusian Geometric',
    fontFamily: "'Reem Kufi', sans-serif",
    icon: 'architecture',
    description: 'Architectural balance and geometric majesty rooted in early Abbasid and Andalusian royal seals.',
    defaultSalutation: "In the name of venerable brotherhood, enduring heritage, and sovereign allegiance.\nعربون مودة ووفاء دائم على عهد الأصالة والتراث الإمبراطوري العريق ودوام المحبة."
  },
  {
    id: 'Naskh Diplomatic',
    name: 'Naskh Diplomatic',
    arabicName: 'خط النسخ الدبلوماسي الرفيع',
    tag: 'Chancery Standard',
    fontFamily: "'Amiri', serif",
    icon: 'edit_note',
    description: 'Pristine clarity, rhythmic balance, and refined diplomatic chancery prestige.',
    defaultSalutation: "Presented with the most distinguished diplomatic compliments and highest fraternal regards.\nمع أطيب التحيات الدبلوماسية الرسمية وأسمى آيات الاحترام والتقدير الأخوي المستمر."
  }
];

const ProfileEdit = () => {
  const { isRTL, language } = useLocalization();
  const { currentUser } = useAuth();
  const { profile, loading, updateProfileData } = useProfile();

  const initialHonorific = getHonorificFromName(currentUser?.displayName || '') || 'Mr.';
  const initialBase = getBaseName(currentUser?.displayName || '') || currentUser?.displayName || '';

  const [honorific, setHonorific] = useState(initialHonorific);
  const [name, setName] = useState(initialBase ? `${initialHonorific} ${initialBase}`.trim() : (currentUser?.displayName || ''));
  const [email] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState('');
  const [calligraphy, setCalligraphy] = useState('Royal Diwani Jali');
  const [salutation, setSalutation] = useState(
    "With the highest esteem, appreciation, and warm brotherly regards. Bestowed from the Al Sultan Grand Reserve.\nبأسمى آيات التقدير والاعتزاز الأخوي الصادق."
  );
  const [giftPackaging, setGiftPackaging] = useState(true);
  const [faceId, setFaceId] = useState(false);

  // Connoisseur Palate & Sensory Matrix state
  const [sensoryNotes, setSensoryNotes] = useState([
    'smoky_sidr',
    'caramelized_butterscotch',
    'viscosity_82_brix',
    'medjool_pistachio'
  ]);

  // Harvest Alerts & Telematics state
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
      const detectedHonorific = getHonorificFromName(rawName) || profile.honorific || 'Mr.';
      setHonorific(detectedHonorific);

      const base = getBaseName(rawName) || rawName;
      if (base) {
        setName(`${detectedHonorific} ${base}`.trim());
      } else {
        setName(rawName);
      }

      if (profile.phone) setPhone(profile.phone);
      if (profile.calligraphy) setCalligraphy(profile.calligraphy);
      if (profile.salutation) setSalutation(profile.salutation);
      if (typeof profile.giftPackaging !== 'undefined') setGiftPackaging(profile.giftPackaging);
      if (typeof profile.faceId !== 'undefined') setFaceId(profile.faceId);
      if (profile.photoURL) setPhotoURL(profile.photoURL);

      if (profile.sensoryNotes && Array.isArray(profile.sensoryNotes)) {
        setSensoryNotes(profile.sensoryNotes);
      }
      if (profile.telematicsAlerts) {
        setTelematicsAlerts(prev => ({ ...prev, ...profile.telematicsAlerts }));
      }
    } else if (currentUser) {
      const rawName = currentUser.displayName || '';
      const detectedHonorific = getHonorificFromName(rawName) || 'Mr.';
      setHonorific(detectedHonorific);
      const base = getBaseName(rawName) || rawName;
      if (base) {
        setName(`${detectedHonorific} ${base}`.trim());
      } else {
        setName(rawName);
      }
    }
  }, [profile, currentUser]);

  const handleHonorificChange = (newHonorific) => {
    setHonorific(newHonorific);
    const base = getBaseName(name);
    if (base) {
      setName(`${newHonorific} ${base}`);
    } else {
      setName(`${newHonorific} `);
    }
  };

  const handleNameChange = (e) => {
    const newName = e.target.value;
    setName(newName);
    const detected = getHonorificFromName(newName);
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

  const handleSelectCalligraphy = (selectedId) => {
    setCalligraphy(selectedId);
    const targetOption = CALLIGRAPHY_OPTIONS.find(opt => opt.id === selectedId);
    if (!targetOption) return;

    // If salutation is empty or matches any default template, switch to the chosen hand's template
    const isMatchingAnyDefault = !salutation || CALLIGRAPHY_OPTIONS.some(
      opt => opt.defaultSalutation.trim() === salutation.trim()
    );

    if (isMatchingAnyDefault) {
      setSalutation(targetOption.defaultSalutation);
    }
  };

  const handleApplyTemplate = (targetOption) => {
    if (targetOption) {
      setSalutation(targetOption.defaultSalutation);
      toast.success(`${targetOption.name} Inscription Template Applied`);
    }
  };

  const selectedCalligraphyOption = CALLIGRAPHY_OPTIONS.find(opt => opt.id === calligraphy) || CALLIGRAPHY_OPTIONS[0];

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert('Image must be less than 2MB');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', 'alsultan_preset');

      const response = await fetch('https://api.cloudinary.com/v1_1/dwbrabkha/image/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to upload image to Cloudinary');
      }

      const data = await response.json();
      const url = data.secure_url;
      await updateProfileData({ photoURL: url });
      setPhotoURL(url);
    } catch (err) {
      toast.error(err?.message || err || "An error occurred");
      console.error(err);
      alert('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error("Failed to save patron dossier: Network connection is offline.");
      }
      await updateProfileData({
        displayName: name,
        phone,
        honorific,
        calligraphy,
        salutation,
        giftPackaging,
        faceId,
        sensoryNotes,
        telematicsAlerts
      });
      setToastVisible(true);
      setTimeout(() => setToastVisible(false), 3000);
    } catch (err) {
      const errorMessage = err?.message || "An error occurred while saving.";
      toast.error(errorMessage);
      setTimeout(() => {
        alert(errorMessage);
      }, 50);
    } finally {
      setSaving(false);
    }
  };

  const getInitials = (nameStr) => {
    if (!nameStr) return 'AS';
    const base = getBaseName(nameStr) || nameStr;
    const parts = base.split(' ').filter(Boolean);
    if (parts.length === 0) return 'AS';
    return parts.map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  if (loading) return (
    <div className="flex justify-center p-20">
      <div className="w-8 h-8 rounded-full bg-gold-burnished animate-pulse"></div>
    </div>
  );

  return (
    <>
      <div dir={isRTL ? 'rtl' : 'ltr'} className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-32 flex flex-col">
        {/* Subtle Ambient Glow Element */}
        <div className="relative px-gutter-mobile py-space-md flex flex-col gap-space-lg max-w-[480px] mx-auto w-full">
          {/* Top Sub-Header & Navigation */}
          <div className="flex flex-col gap-space-xs">
            <div className="flex items-center justify-between">
              <Link to="/account" className="inline-flex items-center gap-space-2xs text-charcoal-espresso hover:text-burgundy-royal transition-colors py-space-2xs">
                <span className="material-symbols-outlined text-[18px] text-gold-antique">arrow_back</span>
                <span className="font-label-button text-label-button tracking-wider text-burgundy-royal">Back to VIP Portal</span>
                <span className="font-body-sm text-body-sm text-gold-antique ml-space-2xs">| العودة للمجلس</span>
              </Link>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-burgundy-subtle shadow-sm">
                <span className="material-symbols-outlined text-gold-antique text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
                <span className="font-label-caps text-label-caps text-burgundy-royal uppercase font-semibold">Tier 1 • DXB-774</span>
              </div>
            </div>
            <div className="flex items-center gap-space-2xs mt-space-2xs">
              <span className="material-symbols-outlined text-gold-burnished text-[16px]">verified_user</span>
              <span className="font-label-caps text-label-caps uppercase text-gold-burnished tracking-widest font-semibold">
                IMPERIAL REGISTRY • ملف العضوية الملكية
              </span>
            </div>
            <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-burgundy-royal font-headline-md tracking-tight leading-snug">
              Edit Patron Dossier &amp; Preferences
            </h1>
            <p className="font-headline-sm text-headline-sm text-charcoal-muted leading-tight">
              تعديل الملف الشخصي والذائقة الملكية
            </p>
            <p className="font-body-sm text-body-sm text-charcoal-muted mt-space-2xs">
              Curate your sovereign identity, sensory tasting matrix, diplomatic calligraphic seals, and biometric access.
            </p>
          </div>

          {/* Patron Portrait & Monogram Vault Badge Card */}
          <div className="bg-surface-container-lowest rounded-[14px] p-space-md shadow-md flex items-center gap-space-md">
            <div className="relative flex-shrink-0">
              <div className="w-20 h-20 rounded-full bg-surface-container-low flex items-center justify-center p-1 shadow-inner relative overflow-hidden">
                <div className="w-full h-full rounded-full bg-burgundy-royal flex flex-col items-center justify-center text-pure-white shadow-md relative overflow-hidden">
                  {photoURL ? (
                    <img src={photoURL} className="w-full h-full rounded-full object-cover" alt="Profile" />
                  ) : (
                    <>
                      <span className="font-headline-sm text-headline-sm text-gold-radiant font-serif tracking-widest">{getInitials(name)}</span>
                      <span className="font-label-caps text-[9px] text-gold-antique/80 uppercase -mt-1">DXB</span>
                    </>
                  )}
                  {uploading && (
                    <div className="absolute inset-0 bg-charcoal-noir/50 flex items-center justify-center rounded-full">
                      <div className="w-5 h-5 rounded-full border-2 border-gold-radiant border-t-transparent animate-spin"></div>
                    </div>
                  )}
                </div>
              </div>
              <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-cream-parchment text-burgundy-royal flex items-center justify-center shadow-md hover:bg-gold-antique hover:text-pure-white transition-all cursor-pointer" title="Change Seal / Portrait">
                <span className="material-symbols-outlined text-[15px]">photo_camera</span>
                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
              </label>
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                <span className="font-label-caps text-label-caps text-gold-burnished uppercase font-semibold">Authenticated Sovereign</span>
              </div>
              <h2 className="font-title-editorial text-title-editorial text-charcoal-noir truncate mt-0.5">
                {name || 'Guest Patron'}
              </h2>
              <p className="font-body-sm text-body-sm text-charcoal-muted truncate">
                {email}
              </p>
              <span className="font-label-caps text-[10px] text-charcoal-muted mt-1 tracking-wider uppercase">
                UAE PASS Verified • Diplomatic Vault
              </span>
            </div>
          </div>

          {/* SECTION 1: Sovereign Identity & Honorifics */}
          <div className="bg-surface-container-lowest rounded-[14px] p-space-md shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-gold-antique text-[20px]">badge</span>
                <div>
                  <h3 className="font-title-editorial text-title-editorial text-burgundy-royal">
                    Sovereign Identity &amp; Honorifics
                  </h3>
                  <p className="font-body-sm text-body-sm text-charcoal-muted">الهوية والألقاب الرسمية</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-gold-antique/60 text-[18px]">verified</span>
            </div>

            {/* Protocol Honorific Selector Pills */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="font-label-caps text-label-caps uppercase text-charcoal-muted font-semibold tracking-wider">
                  Protocol Honorific • اللقب البروتوكولي
                </label>
                <span className="font-label-caps text-[10px] text-gold-burnished font-semibold uppercase">
                  Active: {honorific}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2" id="honorificSelector">
                {HONORIFIC_OPTIONS.map(item => (
                  <button
                    key={item.value}
                    id={`honorific-${item.value.replace(/[^a-zA-Z]/g, '')}`}
                    onClick={() => handleHonorificChange(item.value)}
                    className={`px-3 py-2 rounded-[10px] font-label-button text-label-button transition-all text-center flex items-center justify-center gap-1 ${
                      honorific === item.value
                        ? 'bg-burgundy-royal text-pure-white shadow-md ring-1 ring-gold-radiant/40'
                        : 'bg-surface-container-low text-charcoal-espresso hover:bg-surface-container-high'
                    }`}
                    type="button"
                  >
                    {honorific === item.value && (
                      <span className="material-symbols-outlined text-[15px] text-gold-radiant">check</span>
                    )}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Legal Protocol Name Field */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label className="font-label-caps text-label-caps uppercase text-charcoal-muted font-semibold tracking-wider">
                  Full Protocol Name • الاسم في المراسلات الرسمية
                </label>
                <span className="font-label-caps text-[10px] text-gold-burnished font-semibold uppercase">
                  Synced with Honorific
                </span>
              </div>
              <div className="relative flex items-center bg-surface-container-low rounded-[14px] px-3 py-2.5 shadow-inner">
                <input
                  id="protocolFullNameInput"
                  className="bg-transparent text-charcoal-noir font-body-md text-body-md w-full focus:outline-none pr-8 font-medium"
                  type="text"
                  value={name}
                  onChange={handleNameChange}
                  placeholder="e.g. Sheikh Tariq Al Mansoori"
                />
                <span className="material-symbols-outlined text-gold-antique text-[18px] absolute right-3 pointer-events-none">edit</span>
              </div>
              <p className="font-body-sm text-[11px] text-charcoal-muted mt-0.5">
                Selecting a protocol honorific updates the official salutation prefix automatically.
              </p>
            </div>

            {/* Diplomatic Contact Details */}
            <div className="grid grid-cols-1 gap-space-sm pt-1">
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <label className="font-label-caps text-label-caps uppercase text-charcoal-muted font-semibold tracking-wider">
                    Diplomatic Mobile &amp; WhatsApp
                  </label>
                  <span className="font-label-caps text-[10px] text-gold-burnished font-semibold uppercase flex items-center gap-1">
                    <span className="material-symbols-outlined text-[12px] text-gold-burnished">verified</span> Verified UAE PASS
                  </span>
                </div>
                <div className="flex items-center bg-surface-container-low rounded-[14px] px-3 py-2.5">
                  <span className="material-symbols-outlined text-charcoal-muted text-[18px] mr-2">phone_iphone</span>
                  <input
                    className="bg-transparent text-charcoal-noir font-body-md text-body-md w-full focus:outline-none"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+971 50 123 4567"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-caps text-label-caps uppercase text-charcoal-muted font-semibold tracking-wider">
                  Private Dossier Email • البريد الخاص
                </label>
                <div className="flex items-center bg-surface-container-low rounded-[14px] px-3 py-2.5">
                  <span className="material-symbols-outlined text-charcoal-muted text-[18px] mr-2">mark_email_read</span>
                  <input
                    disabled
                    className="bg-transparent text-charcoal-muted font-body-md text-body-md w-full focus:outline-none opacity-70"
                    type="email"
                    value={email}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: Connoisseur Palate & Sensory Matrix */}
          <div className="bg-surface-container-lowest rounded-[14px] p-space-md shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-gold-antique text-[20px]">temp_preferences_custom</span>
                <div>
                  <h3 className="font-title-editorial text-title-editorial text-burgundy-royal">
                    Connoisseur Palate &amp; Sensory Matrix
                  </h3>
                  <p className="font-body-sm text-body-sm text-charcoal-muted">مصفوفة الذائقة الحسية وخيارات التذوق</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-gold-antique text-[18px]">local_bar</span>
            </div>
            <div className="bg-burgundy-subtle rounded-[10px] p-3">
              <p className="font-body-sm text-body-sm text-charcoal-espresso">
                <span className="font-semibold text-burgundy-royal">Sommelier Calibration:</span> Seasonal honey extractions and limited date reserves are dispatched strictly aligned to your chosen flavor profile.
              </p>
            </div>

            {/* Interactive Multi-Select Taste Chips */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label-caps text-label-caps uppercase text-charcoal-muted font-semibold tracking-wider">
                  Active Sensory Notes • النوتات المعتمدة
                </span>
                <span className="font-label-caps text-[10px] text-gold-burnished font-semibold uppercase">
                  {sensoryNotes.length} of {SENSORY_NOTE_OPTIONS.length} Selected
                </span>
              </div>
              <div className="flex flex-col gap-2" id="sensoryNotesGrid">
                {SENSORY_NOTE_OPTIONS.map((note) => {
                  const isChecked = sensoryNotes.includes(note.id);
                  return (
                    <label
                      key={note.id}
                      htmlFor={`sensory-${note.id}`}
                      className={`flex items-center justify-between p-3 rounded-[10px] cursor-pointer transition-all border ${
                        isChecked
                          ? 'bg-cream-parchment border-gold-antique/30 shadow-sm'
                          : 'bg-surface-container-low border-transparent hover:bg-surface-container-high opacity-85'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          id={`sensory-${note.id}`}
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSensoryNote(note.id)}
                          className="accent-burgundy-royal w-4 h-4 rounded cursor-pointer"
                        />
                        <div className="flex flex-col">
                          <span className={`font-label-button text-label-button ${isChecked ? 'text-burgundy-royal font-medium' : 'text-charcoal-espresso'}`}>
                            {note.name}
                          </span>
                          <span className="font-body-sm text-[11px] text-charcoal-muted">
                            {note.ar}
                          </span>
                        </div>
                      </div>
                      <span className={`material-symbols-outlined text-[18px] ${isChecked ? 'text-gold-antique' : 'text-charcoal-muted'}`}>
                        {note.icon}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Assigned Sommelier Card */}
            <div className="bg-surface-container-high rounded-[14px] p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  className="w-12 h-12 rounded-full object-cover flex-shrink-0 shadow-sm"
                  data-alt="Close up regal studio portrait of Grand Master Sommelier Tareq Al Husseini in bespoke luxury Arabian attire warm studio rim lighting champagne gold tones"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCmdA6jjVfM9XcfKXB6P9rDTvGPIQC89eF94suox3-jqgNnMXMU-8eORsv3ZHoQMUxdc83doqEQicXGUmU-tyxQbSwppKaEDJDTCne30lRhSLCeJn7eSEqmR70AqoQ1-C-rc0OrNwLPCzD7b-8Xedq4ZlXrWNa2yuvgCSeNXhBqK_9LI2bfryrc50L_x3qQMyv0I6FzrPCnY8lMQ7JC5tYytxrcB9Bc0scF3sXlGTojGo4QYjpbzrTVBQ"
                  alt="Sommelier Tareq"
                />
                <div className="flex flex-col min-w-0">
                  <span className="font-label-caps text-[10px] text-gold-burnished uppercase font-semibold">Assigned Master Sommelier</span>
                  <span className="font-title-editorial text-body-md text-burgundy-royal truncate">H.E. Tareq Al-Husseini</span>
                  <span className="font-body-sm text-[11px] text-charcoal-muted">كبير خبراء العسل والتذوق السلطاني</span>
                </div>
              </div>
              <button className="flex-shrink-0 px-3 py-1.5 rounded-[10px] bg-burgundy-royal text-pure-white font-label-caps text-[11px] uppercase tracking-wider hover:bg-burgundy-deep shadow-sm" type="button">
                Re-Consult
              </button>
            </div>
          </div>

          {/* SECTION 3: Diplomatic Gifting & Calligraphy Protocols */}
          <div className="bg-surface-container-lowest rounded-[14px] p-space-md shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-gold-antique text-[20px]">draw</span>
                <div>
                  <h3 className="font-title-editorial text-title-editorial text-burgundy-royal">
                    Diplomatic Gifting &amp; Calligraphy
                  </h3>
                  <p className="font-body-sm text-body-sm text-charcoal-muted">بروتوكولات الإهداء والخط العربي المذهب</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-gold-antique text-[18px]">card_giftcard</span>
            </div>

            {/* Default Calligraphy Script Selector */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label className="font-label-caps text-label-caps uppercase text-charcoal-muted font-semibold tracking-wider">
                  Preferred Calligraphic Hand • نوع الخط الرسمي
                </label>
                <span className="font-label-caps text-[10px] text-gold-burnished font-medium">
                  {selectedCalligraphyOption.name}
                </span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CALLIGRAPHY_OPTIONS.map((opt) => {
                  const isSelected = calligraphy === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleSelectCalligraphy(opt.id)}
                      className={`flex flex-col p-3.5 rounded-[14px] text-left transition-all cursor-pointer relative overflow-hidden border ${
                        isSelected
                          ? 'bg-burgundy-royal text-pure-white border-gold-antique/60 shadow-md ring-1 ring-gold-antique/40'
                          : 'bg-surface-container-low text-charcoal-espresso border-gold-antique/10 hover:bg-surface-container-high hover:border-gold-antique/30'
                      }`}
                      type="button"
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`material-symbols-outlined text-[18px] transition-colors ${
                              isSelected ? 'text-gold-radiant' : 'text-charcoal-muted/60'
                            }`}
                          >
                            {isSelected ? 'check_circle' : 'radio_button_unchecked'}
                          </span>
                          <span
                            className={`font-label-button text-[13px] font-semibold tracking-wide ${
                              isSelected ? 'text-gold-radiant' : 'text-charcoal-noir'
                            }`}
                          >
                            {opt.name}
                          </span>
                        </div>
                        <span
                          className={`font-label-caps text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-[6px] ${
                            isSelected
                              ? 'bg-gold-antique/20 text-gold-radiant font-semibold'
                              : 'bg-charcoal-muted/10 text-charcoal-muted'
                          }`}
                        >
                          {isSelected ? 'Active Protocol' : 'Alternative'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between w-full mt-2">
                        <span
                          className={`text-[15px] font-semibold transition-colors ${
                            isSelected ? 'text-cream-alabaster' : 'text-charcoal-espresso'
                          }`}
                          style={{ fontFamily: opt.fontFamily }}
                        >
                          {opt.arabicName}
                        </span>
                        <span
                          className={`material-symbols-outlined text-[16px] ${
                            isSelected ? 'text-gold-antique' : 'text-charcoal-muted/50'
                          }`}
                        >
                          {opt.icon}
                        </span>
                      </div>

                      <p
                        className={`font-body-sm text-[10.5px] mt-1.5 leading-snug line-clamp-2 ${
                          isSelected ? 'text-cream-alabaster/80' : 'text-charcoal-muted'
                        }`}
                      >
                        {opt.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Standard Salutation Template */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between flex-wrap gap-1">
                <label className="font-label-caps text-label-caps uppercase text-charcoal-muted font-semibold tracking-wider">
                  Default Salutation Inscription • ديباجة الإهداء الافتراضية
                </label>
                <button
                  type="button"
                  onClick={() => handleApplyTemplate(selectedCalligraphyOption)}
                  className="font-label-caps text-[10px] text-gold-burnished hover:text-burgundy-royal flex items-center gap-1 font-semibold cursor-pointer transition-colors"
                >
                  <span className="material-symbols-outlined text-[14px]">auto_fix_high</span>
                  Apply {selectedCalligraphyOption.name} Inscription
                </button>
              </div>
              <textarea
                value={salutation}
                onChange={(e) => setSalutation(e.target.value)}
                style={{ fontFamily: selectedCalligraphyOption.fontFamily }}
                className="bg-cream-parchment text-charcoal-noir text-[14px] rounded-[14px] p-3.5 focus:outline-none focus:ring-1 focus:ring-gold-antique resize-none leading-relaxed border border-gold-antique/30 shadow-xs transition-all"
                rows="3"
                dir="auto"
                placeholder="Type bespoke royal salutation inscription..."
              />
            </div>

            {/* Live Diplomatic Parchment Calligraphy Preview */}
            <div className="bg-cream-parchment rounded-[14px] p-4 border border-gold-antique/35 shadow-inner flex flex-col gap-3 relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-gold-antique/20 pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-burgundy-royal text-gold-radiant flex items-center justify-center shadow-xs">
                    <span className="material-symbols-outlined text-[14px]">workspace_premium</span>
                  </div>
                  <span className="font-label-caps text-[10px] text-gold-burnished tracking-widest uppercase font-semibold">
                    Live Calligraphic Parchment Preview • معاينة الخط المذهب
                  </span>
                </div>
                <span className="font-label-caps text-[9px] px-2 py-0.5 rounded-full bg-burgundy-royal text-gold-radiant font-medium tracking-wider shadow-2xs">
                  {selectedCalligraphyOption.name}
                </span>
              </div>

              {/* Inscription Body */}
              <div className="flex flex-col py-0.5">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-label-caps text-[10px] text-charcoal-muted tracking-wider">
                    PATRON DOSSIER: <span className="text-burgundy-royal font-semibold">{name || 'Distinguished Patron'}</span>
                  </span>
                  <span className="font-label-caps text-[9px] text-gold-antique uppercase font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-radiant animate-pulse"></span>
                    24K Gold Embellished
                  </span>
                </div>

                <div 
                  className="text-burgundy-royal text-[15px] sm:text-[16px] leading-relaxed p-3.5 bg-pure-white/70 rounded-[10px] border border-gold-antique/20 text-right whitespace-pre-wrap shadow-2xs"
                  style={{ fontFamily: selectedCalligraphyOption.fontFamily }}
                  dir="auto"
                >
                  {salutation || selectedCalligraphyOption.defaultSalutation}
                </div>
              </div>

              {/* Bottom Sovereign Seal & Provenance */}
              <div className="flex items-center justify-between pt-1 border-t border-gold-antique/20 text-[10px] text-charcoal-muted">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-gold-antique text-[14px]">verified</span>
                  <span className="font-body-sm text-[10.5px]">Royal Atelier • Dubai Sovereign Chancery</span>
                </div>
                <span className="font-label-caps text-[9px] text-gold-burnished uppercase tracking-wider font-semibold">
                  Hand-Inscribed Seal
                </span>
              </div>
            </div>

            {/* Default Gift Packaging Preference Toggle */}
            <label className="flex items-center justify-between p-3 rounded-[10px] bg-surface-container-low hover:bg-surface-container-high cursor-pointer transition-colors">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-gold-antique text-[22px]">inventory</span>
                <div className="flex flex-col">
                  <span className="font-label-button text-label-button text-burgundy-royal">Velvet Keepsake Casket with 24K Wax Seal</span>
                  <span className="font-body-sm text-[11px] text-charcoal-muted">صندوق المخمل الملكي المختوم بالشمع المذهب</span>
                </div>
              </div>
              <input
                checked={giftPackaging}
                onChange={(e) => setGiftPackaging(e.target.checked)}
                className="accent-burgundy-royal w-5 h-5 rounded cursor-pointer"
                type="checkbox"
              />
            </label>
          </div>

          {/* SECTION 4: Security, Passcode & Biometrics */}
          <div className="bg-surface-container-lowest rounded-[14px] p-space-md shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-gold-antique text-[20px]">encrypted</span>
                <div>
                  <h3 className="font-title-editorial text-title-editorial text-burgundy-royal">
                    Security, Passcode &amp; Biometrics
                  </h3>
                  <p className="font-body-sm text-body-sm text-charcoal-muted">الأمان والرمز السري والتحقق الحيوي</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-gold-burnished text-[18px]">lock</span>
            </div>

            {/* Change Sovereign Vault Passcode */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label className="font-label-caps text-label-caps uppercase text-charcoal-muted font-semibold tracking-wider">
                  Sovereign Vault Passcode • الرمز السري للطلبات
                </label>
                <button className="font-label-caps text-[11px] uppercase text-burgundy-royal tracking-wider hover:underline" type="button">
                  Update Passcode
                </button>
              </div>
              <div className="flex items-center justify-between bg-surface-container-low rounded-[14px] px-3 py-2.5">
                <div className="flex items-center gap-2 text-charcoal-noir text-[20px] tracking-widest">
                  <span>••••</span>
                  <span>••••</span>
                </div>
                <span className="material-symbols-outlined text-gold-antique text-[18px]">key</span>
              </div>
            </div>

            {/* Face ID / Biometric Toggle */}
            <div className="flex items-center justify-between p-3 rounded-[10px] bg-surface-container-low">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-gold-antique text-[22px]">fingerprint</span>
                <div className="flex flex-col">
                  <span className="font-label-button text-label-button text-charcoal-noir">Sovereign Face ID / Biometric Active</span>
                  <span className="font-body-sm text-[11px] text-charcoal-muted">التعرف البيومتري الفوري للطلبات الحصرية</span>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  checked={faceId}
                  onChange={(e) => setFaceId(e.target.checked)}
                  className="sr-only peer"
                  type="checkbox"
                />
                <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-pure-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-pure-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-burgundy-royal"></div>
              </label>
            </div>

            {/* Linked Sovereign Identity */}
            <div className="flex items-center justify-between p-3 rounded-[10px] bg-burgundy-subtle">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-gold-burnished text-[20px]">shield</span>
                <div className="flex flex-col">
                  <span className="font-label-button text-label-button text-burgundy-royal">UAE PASS Sovereign ID Linked</span>
                  <span className="font-body-sm text-[11px] text-charcoal-muted">الهوية الرقمية موثقة ومعتمدة بالكامل</span>
                </div>
              </div>
              <span className="material-symbols-outlined text-gold-antique text-[20px]">verified</span>
            </div>
          </div>

          {/* SECTION 5: Protocol Communications & Harvest Alerts */}
          <div className="bg-surface-container-lowest rounded-[14px] p-space-md shadow-sm flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-gold-antique text-[20px]">notifications_active</span>
                <div>
                  <h3 className="font-title-editorial text-title-editorial text-burgundy-royal">
                    Harvest Alerts &amp; Telematics
                  </h3>
                  <p className="font-body-sm text-body-sm text-charcoal-muted">تنبيهات المواسم والحجز الاستباقي</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-gold-antique text-[18px]">hive</span>
            </div>
            <div className="flex flex-col gap-3" id="harvestAlertsContainer">
              {/* Toggle 1: First Monofloral Extraction */}
              <label
                htmlFor="alert-sms-priority"
                className={`flex items-center justify-between p-3 rounded-[10px] cursor-pointer transition-colors border ${
                  telematicsAlerts.smsPriority
                    ? 'bg-cream-parchment/70 border-gold-antique/30'
                    : 'bg-surface-container-low border-transparent hover:bg-surface-container-high'
                }`}
              >
                <div className="flex flex-col pr-2">
                  <span className={`font-label-button text-label-button ${telematicsAlerts.smsPriority ? 'text-burgundy-royal font-medium' : 'text-charcoal-noir'}`}>
                    First Monofloral Extraction SMS Priority
                  </span>
                  <span className="font-body-sm text-[11px] text-charcoal-muted">
                    إشعار فوري لقطفة السدر الأولى (محدودة بـ 20 إناء)
                  </span>
                </div>
                <input
                  id="alert-sms-priority"
                  type="checkbox"
                  checked={telematicsAlerts.smsPriority}
                  onChange={() => toggleAlert('smsPriority')}
                  className="accent-burgundy-royal w-5 h-5 rounded cursor-pointer"
                />
              </label>

              {/* Toggle 2: Chilled Courier Live Telematics */}
              <label
                htmlFor="alert-telematics"
                className={`flex items-center justify-between p-3 rounded-[10px] cursor-pointer transition-colors border ${
                  telematicsAlerts.liveTelematics
                    ? 'bg-cream-parchment/70 border-gold-antique/30'
                    : 'bg-surface-container-low border-transparent hover:bg-surface-container-high'
                }`}
              >
                <div className="flex flex-col pr-2">
                  <span className={`font-label-button text-label-button ${telematicsAlerts.liveTelematics ? 'text-burgundy-royal font-medium' : 'text-charcoal-noir'}`}>
                    Chilled Courier Transit Live Telematics
                  </span>
                  <span className="font-body-sm text-[11px] text-charcoal-muted">
                    تتبع حراري حي لشاحنات النقل المبردة الفاخرة
                  </span>
                </div>
                <input
                  id="alert-telematics"
                  type="checkbox"
                  checked={telematicsAlerts.liveTelematics}
                  onChange={() => toggleAlert('liveTelematics')}
                  className="accent-burgundy-royal w-5 h-5 rounded cursor-pointer"
                />
              </label>

              {/* Toggle 3: Pre-Reservation Guarantee */}
              <label
                htmlFor="alert-pre-reservation"
                className={`flex items-center justify-between p-3 rounded-[10px] cursor-pointer transition-colors border ${
                  telematicsAlerts.preReservation
                    ? 'bg-cream-parchment/70 border-gold-antique/30'
                    : 'bg-surface-container-low border-transparent hover:bg-surface-container-high'
                }`}
              >
                <div className="flex flex-col pr-2">
                  <span className={`font-label-button text-label-button ${telematicsAlerts.preReservation ? 'text-burgundy-royal font-medium' : 'text-charcoal-noir'}`}>
                    Ramadan &amp; Eid Pre-Reservation Guarantee
                  </span>
                  <span className="font-body-sm text-[11px] text-charcoal-muted">
                    أولوية حجز تمور المجدول الفاخرة قبل الأعياد
                  </span>
                </div>
                <input
                  id="alert-pre-reservation"
                  type="checkbox"
                  checked={telematicsAlerts.preReservation}
                  onChange={() => toggleAlert('preReservation')}
                  className="accent-burgundy-royal w-5 h-5 rounded cursor-pointer"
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
              <span className="tracking-wider">{saving ? 'SAVING...' : 'SAVE PATRON DOSSIER • حفظ التعديلات والبروتوكول'}</span>
            </button>
            <Link className="text-center py-2 text-charcoal-muted hover:text-burgundy-royal font-label-button text-label-button transition-colors" to="/account">
              Discard Changes • إلغاء التغييرات
            </Link>
            {/* Security & Provenance Note */}
            <div className="text-center px-space-xs mt-space-2xs">
              <p className="font-label-caps text-[10px] text-charcoal-muted leading-relaxed">
                All patron dossiers are encrypted under 256-bit sovereign protocols. Changes reflect immediately across luxury concierge vitrines and private harvest reserves.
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
            <span className="font-label-button text-label-button text-gold-radiant">Patron Dossier Updated</span>
            <span className="font-body-sm text-[11px] text-cream-parchment">تم تحديث تفضيلات الذائقة والبروتوكول بنجاح</span>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfileEdit;
