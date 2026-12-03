import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAddresses } from '../../hooks/useAddresses';
import { useSiteContent } from '../../hooks/useSiteContent';
import toast from 'react-hot-toast';

const Addresses = () => {
  const { addresses, addAddress, updateAddress, deleteAddress, setDefaultAddress, loading } = useAddresses();
  const { content } = useSiteContent();
  const shippingRegions = Array.isArray(content?.commerce?.shippingRegions) && content.commerce.shippingRegions.length > 0
    ? content.commerce.shippingRegions
    : ['New York', 'Dubai', 'Abu Dhabi', 'London', 'Geneva', 'Singapore', 'Zurich'];
  const defaultCity = content?.commerce?.defaultCity || shippingRegions[0] || 'New York';

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [city, setCity] = useState(defaultCity);
  const [protocol, setProtocol] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    if (!editingId) setCity(defaultCity);
  }, [defaultCity, editingId]);

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setTitle('');
    setProtocol('');
    setCity(defaultCity);
    setIsDefault(false);
  };

  const openNewModal = () => {
    setEditingId(null);
    setTitle('');
    setProtocol('');
    setCity(defaultCity);
    setIsDefault(false);
    setIsModalOpen(true);
  };

  const handleEditClick = (addr) => {
    setEditingId(addr.id);
    setTitle(addr.title || '');
    setCity(addr.city || defaultCity);
    setProtocol(addr.street || addr.gatehouseProtocol || '');
    setIsDefault(Boolean(addr.isDefault));
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!title.trim() || !protocol.trim()) {
      toast.error('Please enter both an address label and street details.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        city,
        street: protocol.trim(),
        gatehouseProtocol: protocol.trim(),
        isDefault: Boolean(isDefault)
      };
      if (editingId) {
        await updateAddress(editingId, payload);
        if (isDefault) {
          await setDefaultAddress(editingId);
        }
        toast.success('Address updated successfully.');
      } else {
        const newId = await addAddress(payload);
        if (isDefault && newId) {
          await setDefaultAddress(newId);
        }
        toast.success('Address added successfully.');
      }
      closeModal();
    } catch (err) {
      toast.error(err?.message || 'An error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, label) => {
    if (!window.confirm(`Remove "${label}" from your saved addresses?`)) return;
    try {
      await deleteAddress(id);
      toast.success('Address removed.');
    } catch (err) {
      toast.error(err?.message || 'Failed to delete address');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-20">
        <div className="w-8 h-8 rounded-full bg-gold-burnished animate-pulse"></div>
      </div>
    );
  }

  return (
    <div dir="ltr" className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 flex flex-col">
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-surface-container-high">
        <Link to="/account" className="inline-flex items-center gap-1.5 text-xs font-label-button text-burgundy-royal hover:underline">
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>Back to My Account</span>
        </Link>
        <button
          onClick={openNewModal}
          className="px-4 py-2 rounded-[12px] bg-burgundy-royal hover:bg-burgundy-deep text-pure-white font-label-button text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-sm cursor-pointer"
          type="button"
        >
          <span className="material-symbols-outlined text-[16px]">add_location_alt</span>
          <span>Add Address</span>
        </button>
      </div>

      <div className="mb-6">
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-burgundy-royal font-normal leading-tight">
          Saved Delivery Addresses
        </h1>
        <p className="font-body-sm text-body-sm text-charcoal-muted mt-1 leading-relaxed">
          Manage your verified delivery destinations for insured courier transit.
        </p>
      </div>

      <div className="flex flex-col gap-4 mb-10">
        {addresses.length === 0 ? (
          <div className="text-center p-10 bg-surface-container-lowest rounded-[14px] flex flex-col items-center gap-4 text-charcoal-muted shadow-xs">
            <span className="material-symbols-outlined text-[48px]">location_off</span>
            <p className="text-sm">No delivery addresses registered yet.</p>
            <button
              type="button"
              onClick={openNewModal}
              className="px-5 py-2.5 bg-burgundy-royal text-pure-white rounded-[12px] text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Add Delivery Address
            </button>
          </div>
        ) : (
          addresses.map((addr) => (
            <div
              key={addr.id}
              className={`rounded-[14px] bg-surface-container-lowest shadow-sm border p-5 flex flex-col gap-3 ${
                addr.isDefault ? 'border-burgundy-royal/50' : 'border-surface-container-high'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-headline-sm text-base font-bold text-charcoal-noir">{addr.title}</h2>
                    {addr.isDefault && (
                      <span className="px-2 py-0.5 rounded-[10px] bg-burgundy-royal text-pure-white font-label-caps text-[10px] uppercase">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gold-burnished font-semibold mt-0.5">{addr.city}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleEditClick(addr)}
                    className="px-3 py-1.5 rounded-[10px] bg-surface-container hover:bg-surface-container-high text-xs font-semibold text-charcoal-noir cursor-pointer"
                  >
                    Edit
                  </button>
                  {!addr.isDefault && (
                    <button
                      type="button"
                      onClick={() => setDefaultAddress(addr.id)}
                      className="px-3 py-1.5 rounded-[10px] bg-burgundy-royal text-pure-white text-xs font-semibold cursor-pointer"
                    >
                      Set Default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(addr.id, addr.title)}
                    className="p-1.5 rounded-[10px] text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Delete address"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
              <p className="text-sm text-charcoal-muted">
                {addr.street || addr.gatehouseProtocol}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Address Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-charcoal-noir/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
        >
          <div className="w-full max-w-lg bg-surface-container-lowest rounded-[14px] p-6 max-h-[85vh] overflow-y-auto flex flex-col gap-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-headline-sm text-lg font-bold text-burgundy-royal block">
                  {editingId ? 'Edit Address' : 'Add Delivery Address'}
                </span>
              </div>
              <button onClick={closeModal} aria-label="Close modal" className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-charcoal-noir cursor-pointer" type="button">
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="addr-title" className="block font-label-caps text-label-caps uppercase text-charcoal-muted mb-1">Address Label</label>
                <input
                  id="addr-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-[12px] bg-surface-container-low text-charcoal-noir text-sm focus:outline-none"
                  placeholder="e.g. Home, Office"
                  type="text"
                />
              </div>

              <div>
                <label htmlFor="addr-city" className="block font-label-caps text-label-caps uppercase text-charcoal-muted mb-1">City / Region</label>
                <select
                  id="addr-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-[12px] bg-surface-container-low text-charcoal-noir text-sm focus:outline-none"
                >
                  {shippingRegions.map((reg) => (
                    <option key={reg} value={reg}>{reg}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="addr-notes" className="block font-label-caps text-label-caps uppercase text-charcoal-muted mb-1">Street Address &amp; Delivery Notes</label>
                <textarea
                  id="addr-notes"
                  value={protocol}
                  onChange={(e) => setProtocol(e.target.value)}
                  className="w-full px-3 py-2 rounded-[12px] bg-surface-container-low text-charcoal-noir text-sm focus:outline-none resize-none"
                  placeholder="Street, building, suite/apartment, delivery instructions..."
                  rows="3"
                />
              </div>

              <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="w-4 h-4 accent-[#111827] rounded cursor-pointer"
                />
                <span className="text-xs font-medium text-charcoal-noir">Set as Default Delivery Address</span>
              </label>
            </div>

            <div className="pt-2 flex gap-3">
              <button onClick={closeModal} className="flex-1 py-2.5 rounded-[12px] bg-surface-container text-charcoal-noir text-xs font-bold uppercase cursor-pointer" type="button">
                Cancel
              </button>
              <button onClick={handleSave} disabled={submitting} className="flex-1 py-2.5 rounded-[12px] bg-burgundy-royal text-pure-white text-xs font-bold uppercase shadow-sm disabled:opacity-50 cursor-pointer" type="button">
                {submitting ? 'Saving...' : 'Save Address'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Addresses;
