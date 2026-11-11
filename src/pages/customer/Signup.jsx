import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLocalization } from '../../context/LocalizationContext';
import { useStoreConfig } from '../../context/StoreConfigContext';
import CountryCodeSelector from '../../components/common/CountryCodeSelector';
import toast from 'react-hot-toast';

const Signup = () => {
  const { language, setLanguage, isRTL } = useLocalization();
  const { storeConfig } = useStoreConfig();
  const storeName = storeConfig?.identity?.name || 'ZSW_Watches';
  const storeLogo = storeConfig?.identity?.logoUrl || '/logo.png';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loadingForm, setLoadingForm] = useState(false);
  const [honorific, setHonorific] = useState('Mr.');
  const [countryCode, setCountryCode] = useState('+971');
  const [phone, setPhone] = useState('');
  const [selectedPalates, setSelectedPalates] = useState(['Smoky Hadramaut Sidr', 'Oasis Stuffed Medjool']);
  const [estate, setEstate] = useState('dubai-palm');
  const [showPassword, setShowPassword] = useState(false);
  const [smsNotification, setSmsNotification] = useState(true);
  const [agreedToTerms, setAgreedToTerms] = useState(true);
  const { signup, currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/account';

  useEffect(() => {
    if (currentUser) {
      navigate(from, { replace: true });
    }
  }, [currentUser, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoadingForm(true);
    try {
      const fullPhoneNumber = `${countryCode} ${phone}`.trim();
      await signup(email, password, `${honorific} ${displayName}`, {
        honorific,
        phone: fullPhoneNumber,
        rawPhone: phone,
        countryCode,
        selectedPalates,
        estate,
        smsNotification,
        agreedToTerms
      });
      // navigation handled by useEffect above
    } catch (err) {
            toast.error(err?.message || err || "An error occurred");
      console.error(err);
      setError(err.message || 'Failed to create account. Please check your details.');
      setLoadingForm(false);
    }
  };

  return (
    <>
<div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col items-center">
<div className="w-full max-w-2xl flex flex-col space-y-space-md">
{/* Subtle Ambient Glow Canvas Decor */}
<div className="relative w-full pt-space-xs pb-space-2xl overflow-hidden">
{/* Atmospheric Gold Mist */}
<div className="absolute -top-16 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-gold-fill-soft blur-3xl pointer-events-none"></div>
{/* Sovereign Crest Header */}
<div className="relative flex flex-col items-center text-center space-y-space-sm mb-space-lg">
<div className="relative p-space-xs rounded-full bg-surface-container-low shadow-sm flex items-center justify-center">
<img alt={`${storeName} Insignia`} className="w-16 h-auto object-contain rounded-[10px] drop-shadow-sm" src={storeLogo} />
</div>
<div className="inline-flex items-center gap-space-2xs px-space-sm py-space-2xs rounded-full bg-cream-parchment shadow-sm">
<span className="material-symbols-outlined text-gold-antique text-[16px]" style={{fontVariationSettings: "'FILL' 1"}}>stars</span>
<span className="font-label-caps text-label-caps text-burgundy-royal tracking-widest uppercase">VIP Sovereign Circle</span>
<span className="text-gold-burnished font-body-sm">•</span>
<span className="font-body-sm text-body-sm text-gold-antique">مجلس النخبة</span>
</div>
<div className="space-y-space-2xs max-w-sm mx-auto">
<h1 className="font-headline-lg-mobile text-headline-lg-mobile text-burgundy-royal leading-tight">
          Join The Sovereign Connoisseurs
        </h1>
<p className="font-headline-sm text-headline-sm text-gold-antique font-normal">
          الانضمام لمجلس النخبة الملكي
        </p>
</div>
<p className="font-body-sm text-body-sm text-charcoal-muted max-w-xs mx-auto leading-relaxed">
        Privileged access to rare monofloral Sidr harvests, chilled private dispatch, and bespoke sommelier tastings.
      </p>
</div>
{/* Step Cadence Indicator */}
<div className="relative bg-surface-container-low rounded-[14px] p-space-md shadow-sm mb-space-lg">
<div className="flex items-center justify-between mb-space-xs">
<div className="flex items-center gap-space-xs">
<span className="w-6 h-6 rounded-full bg-burgundy-royal text-pure-white font-label-caps text-label-caps flex items-center justify-center">1</span>
<span className="font-label-button text-label-button text-burgundy-royal">Patron Identity &amp; Palate</span>
</div>
<span className="font-label-caps text-label-caps text-gold-burnished uppercase">Stage I of II</span>
</div>
{/* Linear Step Visual Track */}
<div className="w-full bg-surface-container-highest h-1.5 rounded-full overflow-hidden flex">
<div className="w-1/2 bg-gradient-to-r from-burgundy-royal to-gold-antique h-full rounded-full"></div>
<div className="w-1/2 bg-transparent h-full"></div>
</div>
<div className="flex justify-between items-center mt-space-2xs text-charcoal-muted font-body-sm text-body-sm">
<span className="text-charcoal-espresso font-medium">البيانات والذائقة</span>
<span className="">Next: Delivery Estates &amp; Protocol</span>
</div>
</div>
{/* Membership Registration Form */}
<form onSubmit={handleSubmit} className="flex flex-col space-y-space-lg" id="sovereignRegisterForm">
{error && <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-[10px]">{error}</div>}
{/* Section 1: Honorific & Full Name */}
<div className="bg-pure-white rounded-[14px] p-space-md shadow-sm space-y-space-sm">
<div className="flex items-center justify-between">
<label className="font-label-caps text-label-caps text-burgundy-deep uppercase tracking-wider">
            Protocol Honorific &amp; Legal Name
          </label>
<span className="font-body-sm text-body-sm text-gold-antique">اللقب والاسم الكريم</span>
</div>
{/* Honorific Chips */}
<div className="grid grid-cols-3 gap-space-2xs" id="honorificSelector">
  {[
    { value: 'H.E.', label: 'H.E. معالي' },
    { value: 'Sheikh', label: 'Sheikh سمو' },
    { value: 'Excellency', label: 'Excellency سعادة' },
    { value: 'Mr.', label: 'Mr. السيد' },
    { value: 'Mrs.', label: 'Mrs. السيدة' },
    { value: 'Dr.', label: 'Dr. دكتور' }
  ].map((item) => (
    <button 
      key={item.value}
      className={`honorific-btn py-space-xs px-space-2xs rounded-[10px] font-label-caps text-label-caps text-center transition-colors shadow-sm ${honorific === item.value ? 'bg-burgundy-royal text-pure-white' : 'bg-cream-parchment text-charcoal-noir'}`} 
      type="button"
      onClick={() => setHonorific(item.value)}
    >
      {item.label}
    </button>
  ))}
</div>
{/* Name Input */}
<div className="relative">
<input className="w-full h-12 px-space-md rounded-[14px] bg-surface-container-low text-charcoal-noir font-body-md text-body-md placeholder:text-outline/70 focus:outline-none focus:bg-cream-parchment transition-all" placeholder="e.g. Tariq Al Mansoori" required type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
<span className="material-symbols-outlined absolute right-3 top-3 text-gold-antique text-[20px]">badge</span>
</div>
</div>
{/* Section 2: Mobile Number with Chilled Courier SMS Sync */}
<div className="bg-pure-white rounded-[14px] p-space-md shadow-sm space-y-space-xs">
<div className="flex items-center justify-between">
<label className="font-label-caps text-label-caps text-burgundy-deep uppercase tracking-wider">
            Diplomatic Dispatch Line
          </label>
<span className="font-body-sm text-body-sm text-gold-antique">رقم الاتصال المعتمد</span>
</div>
<div className="flex gap-space-2xs items-center">
<CountryCodeSelector
  selectedCode={countryCode}
  onChange={setCountryCode}
  buttonClassName="h-12 bg-cream-parchment"
/>
<div className="relative flex-1">
<input className="w-full h-12 px-space-md rounded-[14px] bg-surface-container-low text-charcoal-noir font-body-md text-body-md placeholder:text-outline/70 focus:outline-none focus:bg-cream-parchment transition-all pr-10" placeholder="50 123 4567" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
{phone ? (
  <button
    type="button"
    onClick={() => setPhone('')}
    className="absolute right-3 top-3 text-charcoal-muted hover:text-charcoal-noir p-0.5"
    title="Clear phone"
  >
    <span className="material-symbols-outlined text-[18px]">close</span>
  </button>
) : (
  <span className="material-symbols-outlined absolute right-3 top-3 text-gold-antique text-[20px]">smartphone</span>
)}
</div>
</div>
<p className="font-body-sm text-body-sm text-charcoal-muted flex items-center gap-space-2xs">
<span className="material-symbols-outlined text-[15px] text-gold-antique">ac_unit</span>
          Encrypted SMS updates for refrigerated convoy dispatches.
        </p>
</div>
{/* Section 3: Email for Vault Invoices & Lab Certificates */}
<div className="bg-pure-white rounded-[14px] p-space-md shadow-sm space-y-space-xs">
<div className="flex items-center justify-between">
<label className="font-label-caps text-label-caps text-burgundy-deep uppercase tracking-wider">
            Private Dossier &amp; Vault Email
          </label>
<span className="font-body-sm text-body-sm text-gold-antique">البريد الإلكتروني للشهادات</span>
</div>
<div className="relative">
<input className="w-full h-12 px-space-md rounded-[14px] bg-surface-container-low text-charcoal-noir font-body-md text-body-md placeholder:text-outline/70 focus:outline-none focus:bg-cream-parchment transition-all" placeholder="patron@sovereign-holdings.ae" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
<span className="material-symbols-outlined absolute right-3 top-3 text-gold-antique text-[20px]">mark_email_read</span>
</div>
<p className="font-body-sm text-body-sm text-charcoal-muted">
          Laboratory pollen count authentication and numbered batch manifests arrive here.
        </p>
</div>
{/* Section 4: Sommelier Palate Preferences */}
<div className="bg-pure-white rounded-[14px] p-space-md shadow-sm space-y-space-sm">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-2xs">
<span className="material-symbols-outlined text-gold-antique text-[18px]">temp_preferences_custom</span>
<label className="font-label-caps text-label-caps text-burgundy-deep uppercase tracking-wider">
              Connoisseur Palate Archetype
            </label>
</div>
<span className="font-label-caps text-label-caps text-gold-burnished">Multi-Select</span>
</div>
<p className="font-body-sm text-body-sm text-charcoal-muted">
          Curated reserve allotments matched automatically to your sensory profile.
        </p>
{/* Palate Chips Array */}
<div className="grid grid-cols-2 gap-space-xs" id="palateChipsContainer">
  {[
    { id: 'Smoky Hadramaut Sidr', title: 'Smoky Hadramaut Sidr', subtitle: 'سدر حضرمي جبلي دوعني', icon: 'oil_barrel' },
    { id: 'Oasis Stuffed Medjool', title: 'Oasis Stuffed Medjool', subtitle: 'مجدول فاخر بالمكسرات', icon: 'nutrition' },
    { id: 'Aleppo Artisanal Pastry', title: 'Aleppo Artisanal Pastry', subtitle: 'حلويات شامية بالسمن البري', icon: 'bakery_dining' },
    { id: 'Winter Reserve Wild Honey', title: 'Winter Reserve Wild Honey', subtitle: 'عسل السمر البري النادر', icon: 'forest' }
  ].map((palate) => {
    const isSelected = selectedPalates.includes(palate.id);
    return (
      <div 
        key={palate.id}
        className={`palate-chip cursor-pointer p-space-sm rounded-[10px] transition-all flex flex-col justify-between space-y-space-2xs ${isSelected ? 'bg-surface-container-low border border-gold-antique/30' : 'bg-surface-container-low/50 hover:bg-surface-container-low'}`} 
        onClick={() => setSelectedPalates(prev => isSelected ? prev.filter(p => p !== palate.id) : [...prev, palate.id])}
      >
        <div className="flex items-center justify-between">
          <span className="material-symbols-outlined text-gold-antique text-[20px]">{palate.icon}</span>
          <span className={`chip-status w-4 h-4 rounded-full flex items-center justify-center ${isSelected ? 'bg-burgundy-royal' : 'bg-surface-container-highest'}`}>
            <span className={`material-symbols-outlined text-[12px] ${isSelected ? 'text-pure-white' : 'text-transparent'}`}>check</span>
          </span>
        </div>
        <div>
          <p className="font-label-button text-label-button text-charcoal-noir leading-snug">{palate.title}</p>
          <p className={`font-body-sm text-body-sm ${isSelected ? 'text-gold-antique' : 'text-charcoal-muted'}`}>{palate.subtitle}</p>
        </div>
      </div>
    );
  })}
</div>
</div>
{/* Section 5: Primary Residence Emirate & Estates */}
<div className="bg-pure-white rounded-[14px] p-space-md shadow-sm space-y-space-xs">
<div className="flex items-center justify-between">
<label className="font-label-caps text-label-caps text-burgundy-deep uppercase tracking-wider">
            Primary Protocol Estate
          </label>
<span className="font-body-sm text-body-sm text-gold-antique">الإمارة والمنطقة</span>
</div>
<div className="relative">
<select 
  className="w-full h-12 px-space-md rounded-[14px] bg-surface-container-low text-charcoal-noir font-body-md text-body-md appearance-none focus:outline-none focus:bg-cream-parchment transition-all"
  value={estate}
  onChange={(e) => setEstate(e.target.value)}
>
<option value="dubai-palm">Dubai — Palm Jumeirah &amp; Pearl Jumeirah</option>
<option value="dubai-emirates-hills">Dubai — Emirates Hills &amp; Al Barari</option>
<option value="dubai-downtown">Dubai — Downtown &amp; DIFC Executive</option>
<option value="abu-dhabi-saadiyat">Abu Dhabi — Saadiyat Island &amp; Nurai</option>
<option value="abu-dhabi-bateen">Abu Dhabi — Al Bateen Diplomatic Quarter</option>
<option value="sharjah-wasit">Sharjah — Al Wasit &amp; Old Heritage Quarter</option>
<option value="gcc-sovereign">GCC VIP Private Aviation Terminal Service</option>
</select>
<span className="material-symbols-outlined absolute right-3 top-3 text-gold-antique pointer-events-none text-[20px]">arrow_drop_down</span>
</div>
<p className="font-body-sm text-body-sm text-charcoal-muted">
          Complimentary white-glove temperature-guaranteed deliveries.
        </p>
</div>
{/* Section 6: Create Vault Security Passcode */}
<div className="bg-pure-white rounded-[14px] p-space-md shadow-sm space-y-space-sm">
<div className="flex items-center justify-between">
<label className="font-label-caps text-label-caps text-burgundy-deep uppercase tracking-wider">
            Sovereign Vault Passcode
          </label>
<span className="font-body-sm text-body-sm text-gold-antique">رمز حماية الخزينة</span>
</div>
<div className="relative">
<input className="w-full h-12 px-space-md pr-12 rounded-[14px] bg-surface-container-low text-charcoal-noir font-body-md text-body-md placeholder:text-outline/70 focus:outline-none focus:bg-cream-parchment transition-all" id="vaultPasscode" placeholder="••••••••••••" required type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} />
<button className="absolute right-3 top-3 text-charcoal-muted hover:text-burgundy-royal" id="togglePasscodeBtn" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>
<span className="material-symbols-outlined text-[20px]">{showPassword ? 'visibility_off' : 'visibility'}</span>
</button>
</div>
{/* Strength Indicator Bars */}
<div className="space-y-space-2xs">
<div className="flex items-center justify-between font-label-caps text-label-caps">
<span className="text-charcoal-muted uppercase">Passcode Density</span>
<span className="text-gold-antique font-semibold" id="strengthText">256-Bit Vault Protocol</span>
</div>
<div className="grid grid-cols-4 gap-1.5 h-1.5 w-full">
<div className="bg-burgundy-royal rounded-full h-full"></div>
<div className="bg-burgundy-royal rounded-full h-full"></div>
<div className="bg-gold-antique rounded-full h-full"></div>
<div className="bg-gold-radiant rounded-full h-full"></div>
</div>
</div>
<div className="p-space-xs rounded-[10px] bg-surface-container-low flex items-center gap-space-xs text-charcoal-muted font-body-sm text-body-sm">
<span className="material-symbols-outlined text-gold-antique text-[18px]">lock</span>
<span className="">Requires 8+ characters including monogram seal &amp; numeric key.</span>
</div>
</div>
{/* Section 7: Protocol Dispatches Checkboxes */}
<div className="space-y-space-xs bg-pure-white rounded-[14px] p-space-md shadow-sm">
<label className="flex items-start gap-space-sm cursor-pointer select-none">
<input checked={smsNotification} onChange={(e) => setSmsNotification(e.target.checked)} className="accent-burgundy-royal mt-1 w-4 h-4 rounded" type="checkbox" />
<div className="flex-1">
<p className="font-body-md text-body-md text-charcoal-noir leading-snug">
              Receive SMS priority notification on rare seasonal harvest releases.
            </p>
<p className="font-body-sm text-body-sm text-gold-antique mt-0.5">
              Limited to precisely 20 numbered decanters per annual blossom harvest.
            </p>
</div>
</label>
<div className="h-[1px] bg-surface-container w-full my-space-xs"></div>
<label className="flex items-start gap-space-sm cursor-pointer select-none">
<input checked={agreedToTerms} onChange={(e) => setAgreedToTerms(e.target.checked)} className="accent-burgundy-royal mt-1 w-4 h-4 rounded" required type="checkbox" />
<div className="flex-1">
<p className="font-body-md text-body-md text-charcoal-noir leading-snug">
              I agree to the {storeName} Client Protocol &amp; Terms of Service.
            </p>
<p className="font-body-sm text-body-sm text-charcoal-muted mt-0.5">
              أوافق على ميثاق الخصوصية والبروتوكول الملكي للدار
            </p>
</div>
</label>
</div>
{/* Section 8: Royal Action CTA */}
<div className="pt-space-xs space-y-space-sm">
<button className="w-full h-14 rounded-[14px] bg-burgundy-royal hover:bg-burgundy-deep text-pure-white flex items-center justify-center gap-space-xs shadow-md transition-all active:scale-[0.99] group disabled:opacity-70" type="submit" disabled={loadingForm}>
<span className="font-label-button text-label-button tracking-wider uppercase">Commission Sovereign Membership</span>
<span className="material-symbols-outlined text-gold-radiant text-[20px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
</button>
<p className="text-center font-headline-sm text-headline-sm text-gold-burnished">
          تأكيد العضوية الملكية والمصادقة
        </p>
</div>
</form>
{/* Existing Patron VIP Pass Authenticator Link */}
<div className="text-center mt-space-lg mb-space-xl">
<p className="font-body-md text-body-md text-charcoal-muted">
        Already an inducted Patron of the House?
      </p>
<Link className="inline-flex items-center gap-space-2xs text-burgundy-royal font-label-button text-label-button hover:text-gold-antique transition-colors mt-space-2xs" to="/login">
<span className="material-symbols-outlined text-[18px]">key</span>
<span className="">Authenticate via Sovereign VIP Pass</span>
<span className="font-body-sm text-body-sm text-gold-antique">(تسجيل الدخول)</span>
</Link>
</div>
{/* Sovereign Guarantee & Heritage Trust Badges */}
<div className="bg-cream-parchment rounded-[14px] p-space-md space-y-space-md shadow-sm">
<div className="flex items-center justify-around text-center">
{/* Chilled Protocol */}
<div className="flex flex-col items-center max-w-[100px] space-y-space-2xs">
<div className="w-10 h-10 rounded-full bg-pure-white flex items-center justify-center text-burgundy-royal shadow-sm">
<span className="material-symbols-outlined text-[22px]">mode_fan</span>
</div>
<span className="font-label-caps text-label-caps text-charcoal-noir uppercase leading-tight">Chilled Fleet 18°C Controlled</span>
</div>
{/* 100% Purity Certified */}
<div className="flex flex-col items-center max-w-[100px] space-y-space-2xs">
<div className="w-10 h-10 rounded-full bg-pure-white flex items-center justify-center text-gold-antique shadow-sm">
<span className="material-symbols-outlined text-[22px]" style={{fontVariationSettings: "'FILL' 1"}}>workspace_premium</span>
</div>
<span className="font-label-caps text-label-caps text-charcoal-noir uppercase leading-tight">100% Monofloral Certified</span>
</div>
{/* Royal Seal Provenance */}
<div className="flex flex-col items-center max-w-[100px] space-y-space-2xs">
<div className="w-10 h-10 rounded-full bg-pure-white flex items-center justify-center text-burgundy-royal shadow-sm">
<span className="material-symbols-outlined text-[22px]">verified_user</span>
</div>
<span className="font-label-caps text-label-caps text-charcoal-noir uppercase leading-tight">Dubai Flagship Guarantee</span>
</div>
</div>
<div className="text-center font-body-sm text-body-sm text-charcoal-muted pt-space-xs">
        By Appointment to Connoisseurs of the Arabian Gulf • تأسست بحرفية عالية
      </div>
</div>
{/* Language & Diplomatic Footnote */}
<div className="flex flex-col items-center justify-center space-y-space-2xs pt-space-xs pb-space-sm text-center">
  <div className="inline-flex items-center gap-space-xs p-1 rounded-full bg-surface-container-high">
    <button 
      type="button"
      onClick={() => { setLanguage('EN'); toast.success('Language switched to English (INTL)'); }}
      className={`px-space-xs py-0.5 rounded-full font-label-caps text-[10px] cursor-pointer transition-all ${language === 'EN' ? 'bg-surface-container-lowest text-burgundy-royal shadow-sm font-bold' : 'text-charcoal-muted hover:text-charcoal-noir'}`}>
      ENGLISH (INTL)
    </button>
    <button 
      type="button"
      onClick={() => { setLanguage('AR'); toast.success('تم تحويل اللغة إلى العربية (دبي)'); }}
      className={`px-space-xs py-0.5 rounded-full font-label-caps text-[10px] cursor-pointer transition-all ${language === 'AR' ? 'bg-surface-container-lowest text-burgundy-royal shadow-sm font-bold' : 'text-charcoal-muted hover:text-charcoal-noir'}`}>
      العربية (دبي)
    </button>
  </div>
  <p className="font-body-sm text-[11px] text-charcoal-muted max-w-[280px]">
    {storeName} • Curated Luxury Watches &amp; Timepieces • Dubai, UAE
  </p>
</div>
</div>
</div>
</div>

    </>
  );
};

export default Signup;
