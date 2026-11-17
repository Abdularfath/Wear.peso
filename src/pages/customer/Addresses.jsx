import React from 'react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useAddresses } from '../../hooks/useAddresses';
import { useLocalization } from '../../context/LocalizationContext';
import toast from 'react-hot-toast';

const Addresses = () => {
  const { formatPrice } = useLocalization();
  const { addresses, addAddress, setDefaultAddress, loading } = useAddresses();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  
  const [title, setTitle] = useState('');
  const [city, setCity] = useState('Dubai');
  const [protocol, setProtocol] = useState('');
  const [hasVitrine, setHasVitrine] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const showToast = (msg) => {
    setToastMsg(msg);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 3000);
  };

  const closeModal = () => {
      setIsModalOpen(false);
      setEditingId(null);
      setTitle('');
      setProtocol('');
      setCity('Dubai');
      setHasVitrine(true);
  };

  const openNewModal = () => {
      setEditingId(null);
      setTitle('');
      setProtocol('');
      setCity('Dubai');
      setHasVitrine(true);
      setIsModalOpen(true);
  };

  const handleEditClick = (addr) => {
      setEditingId(addr.id);
      setTitle(addr.title);
      setCity(addr.city);
      setProtocol(addr.gatehouseProtocol);
      setHasVitrine(addr.hasChilledVitrine);
      setIsModalOpen(true);
  };
  
  const handleSave = async () => {
    if (!title || !protocol) return;
    setSubmitting(true);
    try {
        if (editingId) {
            await updateAddress(editingId, { title, city, gatehouseProtocol: protocol, hasChilledVitrine: hasVitrine });
            showToast('Estate protocol updated successfully.');
        } else {
            await addAddress({ title, city, gatehouseProtocol: protocol, hasChilledVitrine: hasVitrine });
            showToast('Estate protocol added successfully.');
        }
        closeModal();
    } catch (err) {
            toast.error(err?.message || err || "An error occurred");
        alert(err.message);
    } finally {
        setSubmitting(false);
    }
  };

  if (loading) return <div className="flex justify-center p-20"><div className="w-8 h-8 rounded-full bg-gold-burnished animate-pulse"></div></div>;

  return (
    <>
<div dir="ltr" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-28 flex flex-col">
{/* Subtle Ambient Glow Banner */}
<div className="pt-space-md pb-space-xs">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-2xs">
<span className="material-symbols-outlined text-gold-antique text-[18px]" style={{fontVariationSettings: "'FILL' 1"}}>shield_with_heart</span>
<span className="font-label-caps text-label-caps uppercase text-gold-burnished tracking-widest">Imperial Vault Access • Diplomatic Protocol</span>
</div>
<span className="px-space-xs py-space-2xs rounded-[10px] bg-cream-parchment text-burgundy-royal font-label-caps text-label-caps font-semibold">Tier 1 Sovereign</span>
</div>
</div>
{/* Editorial Section Header */}
<div className="mt-space-xs mb-space-md">
<h1 className="font-headline-lg-mobile text-headline-lg-mobile text-burgundy-royal font-normal leading-tight">
      Protocol Residences &amp; Delivery Estates
    </h1>
<p className="font-headline-sm text-headline-sm text-gold-antique tracking-wide mt-space-2xs">
      Verified Residences &amp; Official Destinations
    </p>
<p className="font-body-sm text-body-sm text-charcoal-muted mt-space-xs leading-relaxed">
      Manage verified protocol destinations authorized for bespoke Mercedes-Benz climate-controlled cold transit and secure majlis vitrine handovers.
    </p>
</div>
{/* Hero Registration CTA Banner */}
<div className="mb-space-lg">
<button onClick={openNewModal} className="w-full flex items-center justify-between p-space-md rounded-[14px] bg-gradient-to-r from-cream-parchment via-surface-container-lowest to-cream-parchment shadow-sm active:scale-[0.99] transition-transform text-left" id="registerEstateBtn">
<div className="flex items-center gap-space-sm min-w-0">
<div className="w-10 h-10 rounded-full bg-burgundy-royal flex items-center justify-center shrink-0 shadow-sm">
<span className="material-symbols-outlined text-gold-radiant text-[22px]">domain_add</span>
</div>
<div className="min-w-0">
<span className="block font-title-editorial text-title-editorial text-burgundy-royal leading-snug truncate">Register New Estate / Villa</span>
<span className="block font-body-sm text-body-sm text-gold-burnished truncate">Register new residence or diplomatic destination</span>
</div>
</div>
<span className="material-symbols-outlined text-gold-antique text-[22px] shrink-0">arrow_forward_ios</span>
</button>
</div>
{/* Estates Cards Container */}
<div className="flex flex-col gap-space-lg mb-space-xl">
{addresses.length === 0 ? (
    <div className="text-center p-8 bg-surface-container-lowest rounded-[14px] flex flex-col items-center gap-4 text-charcoal-muted">
        <span className="material-symbols-outlined text-[48px]">location_off</span>
        <p>No protocol estates registered yet.</p>
    </div>
) : (
    addresses.map(addr => (
        <div key={addr.id} className="estate-card rounded-[14px] bg-surface-container-lowest shadow-md overflow-hidden transition-all duration-300">
        <div className="relative w-full h-44 sm:h-52 md:h-56 bg-surface-container-high overflow-hidden">
        <img className="w-full h-full object-cover object-center transform-gpu hover:scale-102 transition-transform duration-500" data-alt="Estate visual" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBlnZPXtW8tRFguFhgQ4ao6kTpgN7TH_VeAjLZA-FnyXezb9B_SSe1320QFgcu1AuOIgLsrNMNd-L1I8dK_qkkSB-xyMSzPSjSqDqUcCfrbSTCXBffPZ5-KmbeIRPNtU55Fi63SEP4S7leoMiT0MNuOIMtoV7KmyLOhAsq0cxR3DQukiszONXXG2Amg3itLsFsc6y3i_WGuosV8DFTG5tW61UVYYcr_Qw4tHSx1cAcp5m601tF8xJFfaQ" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-noir/80 via-charcoal-noir/30 to-transparent"></div>
        <div className="absolute top-space-sm left-space-sm flex flex-wrap gap-space-2xs">
        <span className={`px-space-xs py-space-2xs rounded-[10px] text-gold-radiant font-label-caps text-label-caps uppercase flex items-center gap-1 shadow-sm ${addr.isDefault ? 'bg-burgundy-royal' : 'bg-burgundy-deep'}`}>
        <span className="material-symbols-outlined text-[14px]" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                    {addr.isDefault ? 'Primary Majlis' : 'Registered Estate'}
                  </span>
        {addr.hasChilledVitrine && (
        <span className="px-space-xs py-space-2xs rounded-[10px] bg-cream-alabaster/95 text-burgundy-royal font-label-caps text-label-caps uppercase flex items-center gap-1 shadow-sm">
        <span className="material-symbols-outlined text-[14px]">ac_unit</span>
                    Chilled Parcel Vitrine Installed
                  </span>
        )}
        </div>
        <div className="absolute bottom-space-xs left-space-sm right-space-sm flex justify-between items-end">
        <div className="text-pure-white min-w-0">
        <p className="font-headline-sm text-headline-sm leading-snug drop-shadow-sm truncate">{addr.title}</p>
        <p className="font-body-sm text-body-sm text-surface-container-highest/90">{addr.city}</p>
        </div>
        {addr.isDefault && <span className="px-2 py-0.5 rounded-full bg-gold-radiant/20 text-gold-radiant font-label-caps text-label-caps backdrop-blur-md">Active Default</span>}
        </div>
        </div>
        <div className="p-space-md flex flex-col gap-space-sm">
        <div className="flex items-start gap-space-xs text-charcoal-noir">
        <span className="material-symbols-outlined text-gold-antique text-[20px] shrink-0 mt-0.5">pin_drop</span>
        <div className="min-w-0">
        <span className="font-label-caps text-label-caps uppercase text-charcoal-muted block">Estate Coordinates &amp; Gate</span>
        <span className="font-body-md text-body-md text-charcoal-noir block font-medium">{addr.gatehouseProtocol}</span>
        </div>
        </div>
        <div className="pt-space-xs flex items-center gap-space-sm">
        <button onClick={() => handleEditClick(addr)} className="flex-1 py-2.5 px-space-sm rounded-[14px] bg-surface-container hover:bg-surface-container-high text-charcoal-noir font-label-button text-label-button text-center transition-colors flex items-center justify-center gap-1.5">
        <span className="material-symbols-outlined text-[18px]">tune</span>
                    Edit Estate
                  </button>
        {!addr.isDefault && (
        <button onClick={() => setDefaultAddress(addr.id)} className="flex-1 py-2.5 px-space-sm rounded-[14px] bg-burgundy-royal hover:bg-burgundy-deep text-pure-white font-label-button text-label-button text-center shadow-sm transition-colors flex items-center justify-center gap-1.5">
        <span className="material-symbols-outlined text-[18px]" style={{fontVariationSettings: "'FILL' 1"}}>check_circle</span>
                    Set Default
                  </button>
        )}
        </div>
        </div>
        </div>
    ))
)}
</div>
{/* Transit Security Specifications Module */}
<div className="mb-space-xl">
<div className="p-space-md rounded-[14px] bg-cream-parchment shadow-sm">
<div className="flex items-center justify-between mb-space-sm">
<div className="flex items-center gap-space-xs">
<span className="material-symbols-outlined text-burgundy-royal text-[22px]">shield</span>
<span className="font-title-editorial text-title-editorial text-burgundy-royal">Insured Armored Courier Protocol</span>
</div>
<span className="px-2 py-0.5 rounded-[10px] bg-burgundy-royal text-gold-radiant font-label-caps text-label-caps">100% Insured</span>
</div>
<p className="font-body-sm text-body-sm text-charcoal-espresso mb-space-md">
        Every certified luxury timepiece and horological collector presentation box is transported in dedicated armored, insured, and tamper-sealed security conditions.
      </p>
<div className="space-y-space-xs">
{/* Setting 1 */}
<div className="p-space-sm rounded-[10px] bg-surface-container-lowest flex items-center justify-between">
<div className="flex items-center gap-space-sm min-w-0">
<span className="material-symbols-outlined text-gold-antique text-[20px]">security</span>
<div className="min-w-0">
<span className="font-body-md text-body-md text-charcoal-noir font-medium block truncate">Dedicated Armored Courier Vehicle</span>
<span className="font-body-sm text-body-sm text-charcoal-muted block">Direct insured escort to your residence or private bank vault</span>
</div>
</div>
<span className="material-symbols-outlined text-burgundy-royal text-[20px]">check_circle</span>
</div>
{/* Setting 2 */}
<div className="p-space-sm rounded-[10px] bg-surface-container-lowest flex items-center justify-between">
<div className="flex items-center gap-space-sm min-w-0">
<span className="material-symbols-outlined text-gold-antique text-[20px]">dry_cleaning</span>
<div className="min-w-0">
<span className="font-body-md text-body-md text-charcoal-noir font-medium block truncate">White-Glove Uniformed Courier</span>
<span className="font-body-sm text-body-sm text-charcoal-muted block">Identity verification &amp; certified handover presentation</span>
</div>
</div>
<span className="material-symbols-outlined text-burgundy-royal text-[20px]">check_circle</span>
</div>
{/* Setting 3 */}
<div className="p-space-sm rounded-[10px] bg-surface-container-lowest flex items-center justify-between">
<div className="flex items-center gap-space-sm min-w-0">
<span className="material-symbols-outlined text-gold-antique text-[20px]">sms</span>
<div className="min-w-0">
<span className="font-body-md text-body-md text-charcoal-noir font-medium block truncate">Encrypted SMS + WhatsApp Live Tracking</span>
<span className="font-body-sm text-body-sm text-charcoal-muted block">Live geolocation dispatch with tamper alerts</span>
</div>
</div>
<span className="material-symbols-outlined text-burgundy-royal text-[20px]">check_circle</span>
</div>
</div>
</div>
</div>
{/* Interactive Quick Vault Summary Metric */}
<div className="mb-space-xl">
<div className="grid grid-cols-2 gap-space-sm">
<div className="p-space-md rounded-[14px] bg-surface-container-lowest shadow-sm flex flex-col justify-between">
<div className="flex items-center justify-between text-charcoal-muted">
<span className="font-label-caps text-label-caps uppercase">Verified Vitrines</span>
<span className="material-symbols-outlined text-gold-antique text-[18px]">kitchen</span>
</div>
<span className="font-headline-md text-headline-md text-burgundy-royal font-medium">{addresses.filter(a => a.hasChilledVitrine).length.toString().padStart(2, '0')}</span>
</div>
<div className="p-space-md rounded-[14px] bg-surface-container-lowest shadow-sm flex flex-col justify-between">
<div className="flex items-center justify-between text-charcoal-muted">
<span className="font-label-caps text-label-caps uppercase">Security Clearance</span>
<span className="material-symbols-outlined text-gold-antique text-[18px]">verified</span>
</div>
<div className="mt-space-sm">
<span className="font-headline-md text-headline-md text-burgundy-royal font-medium">Level A</span>
<span className="block font-body-sm text-body-sm text-charcoal-muted">Pre-cleared Diplomatic</span>
</div>
</div>
</div>
</div>
{/* Primary Bottom Action Section */}
<div className="mb-space-2xl flex flex-col gap-space-sm">
<button className="w-full py-3.5 px-space-md rounded-[14px] bg-burgundy-royal hover:bg-burgundy-deep text-pure-white font-label-button text-label-button text-center uppercase tracking-widest shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2" id="saveProtocolsBtn">
<span className="material-symbols-outlined text-[20px]">save</span>
      Save Estate Protocols
    </button>
<button className="w-full py-3 px-space-md rounded-[14px] bg-transparent hover:bg-gold-fill-soft text-charcoal-noir font-label-button text-label-button text-center transition-colors flex items-center justify-center gap-2">
<span className="material-symbols-outlined text-burgundy-royal text-[20px]">support_agent</span>
<span className="">Contact Concierge for Special Access Permissions</span>
</button>
</div>
{/* Interactive Modal / Slide Sheet Simulation for New Estate Registration */}
<div className={`fixed inset-0 z-50 bg-charcoal-noir/60 backdrop-blur-sm items-end justify-center ${isModalOpen ? 'flex' : 'hidden'}`} id="newEstateModal">
<div className="w-full max-w-lg bg-surface-container-lowest rounded-t-[14px] p-space-lg max-h-[85vh] overflow-y-auto flex flex-col gap-space-md animate-in slide-in-from-bottom duration-300">
<div className="flex items-center justify-between pb-space-xs">
<div className="flex flex-col">
<span className="font-headline-sm text-headline-sm text-burgundy-royal">{editingId ? 'Edit Estate Destination' : 'Register Estate Destination'}</span>
<span className="font-body-sm text-body-sm text-gold-burnished">{editingId ? 'Edit Destination Details' : 'Add New Destination Details'}</span>
</div>
<button onClick={closeModal} className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-charcoal-noir hover:bg-surface-container-high" id="closeModalBtn">
<span className="material-symbols-outlined text-[18px]">close</span>
</button>
</div>
<div className="space-y-space-sm">
<div>
<label className="block font-label-caps text-label-caps uppercase text-charcoal-muted mb-1">Estate Designation Title</label>
<input value={title} onChange={e => setTitle(e.target.value)} className="w-full px-space-sm py-2.5 rounded-[14px] bg-surface-container-low text-charcoal-noir font-body-md text-body-md focus:outline-none" placeholder="e.g. Al Rawda Private Palace, Emirates Hills" type="text" />
</div>
<div>
<label className="block font-label-caps text-label-caps uppercase text-charcoal-muted mb-1">City / Region</label>
<div className="grid grid-cols-2 gap-space-xs">
<button onClick={() => setCity('Dubai')} className={`py-2 px-space-xs rounded-[10px] font-label-button text-label-button text-center ${city === 'Dubai' ? 'bg-burgundy-royal text-pure-white' : 'bg-surface-container text-charcoal-noir'}`} type="button">Dubai</button>
<button onClick={() => setCity('Abu Dhabi')} className={`py-2 px-space-xs rounded-[10px] font-label-button text-label-button text-center ${city === 'Abu Dhabi' ? 'bg-burgundy-royal text-pure-white' : 'bg-surface-container text-charcoal-noir'}`} type="button">Abu Dhabi</button>
</div>
</div>
<div>
<label className="block font-label-caps text-label-caps uppercase text-charcoal-muted mb-1">Detailed Gatehouse Protocol</label>
<textarea value={protocol} onChange={e => setProtocol(e.target.value)} className="w-full px-space-sm py-2 rounded-[14px] bg-surface-container-low text-charcoal-noir font-body-md text-body-md focus:outline-none" placeholder="Security gate clearance, authorized chamberlain name, private refrigeration details..." rows="3"></textarea>
</div>
<div className="p-space-sm rounded-[10px] bg-cream-parchment flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="material-symbols-outlined text-burgundy-royal text-[20px]">kitchen</span>
<span className="font-body-sm text-body-sm text-charcoal-noir">Has Chilled Vitrine Installed?</span>
</div>
<input checked={hasVitrine} onChange={e => setHasVitrine(e.target.checked)} className="accent-burgundy-royal w-5 h-5 rounded" type="checkbox" />
</div>
</div>
<div className="pt-space-sm flex gap-space-xs">
<button onClick={closeModal} className="flex-1 py-3 rounded-[14px] bg-surface-container text-charcoal-noir font-label-button text-label-button" id="cancelModalBtn">Cancel</button>
<button onClick={handleSave} disabled={submitting} className="flex-1 py-3 rounded-[14px] bg-burgundy-royal text-pure-white font-label-button text-label-button shadow-sm disabled:opacity-50" id="submitEstateBtn">{submitting ? 'Saving...' : 'Save & Verify'}</button>
</div>
</div>
</div>
{/* Toast Notification */}
<div className={`fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-burgundy-royal text-pure-white px-space-md py-space-sm rounded-[14px] shadow-xl flex items-center gap-space-xs transition-opacity duration-300 pointer-events-none ${toastVisible ? 'opacity-100' : 'opacity-0'}`} id="toastNotification">
<span className="material-symbols-outlined text-gold-radiant text-[20px]">task_alt</span>
<span className="font-body-sm text-body-sm" id="toastMsg">{toastMsg}</span>
</div>
</div>

    </>
  );
};

export default Addresses;
