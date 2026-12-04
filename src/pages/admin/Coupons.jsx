import React, { useState, useMemo } from 'react';
import { useCoupons } from '../../hooks/useCoupons';
import { useLocalization } from '../../context/LocalizationContext';
import toast from 'react-hot-toast';

const Coupons = () => {
  const {
    coupons,
    loading,
    fetchCoupons,
    addCoupon,
    updateCoupon,
    deleteCoupon
  } = useCoupons();

  const { formatPrice, currency } = useLocalization();

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'inactive' | 'expired'
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'percentage' | 'fixed'

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit'
  const [editingId, setEditingId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discountType: 'percentage', // 'percentage' | 'fixed'
    discountValue: 10,
    minSpend: 0,
    maxDiscount: 0,
    expiryDate: '2026-12-31',
    isActive: true
  });

  // Delete Confirmation Modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [couponToDelete, setCouponToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Helper: check expired
  const isExpired = (expiryDate) => {
    if (!expiryDate) return false;
    return new Date(expiryDate) < new Date(new Date().toDateString());
  };

  // Filtered Coupons
  const filteredCoupons = useMemo(() => {
    return (coupons || []).filter(c => {
      // Search by code or description
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const codeMatch = (c.code || '').toLowerCase().includes(query);
        const descMatch = (c.description || '').toLowerCase().includes(query);
        if (!codeMatch && !descMatch) return false;
      }

      // Status filter
      const expired = isExpired(c.expiryDate);
      if (statusFilter === 'active') {
        if (!c.isActive || expired) return false;
      } else if (statusFilter === 'inactive') {
        if (c.isActive && !expired) return false;
      } else if (statusFilter === 'expired') {
        if (!expired) return false;
      }

      // Type filter
      if (typeFilter !== 'all' && c.discountType !== typeFilter) {
        return false;
      }

      return true;
    });
  }, [coupons, searchTerm, statusFilter, typeFilter]);

  // Summary Metrics
  const metrics = useMemo(() => {
    const list = coupons || [];
    const activeCount = list.filter(c => c.isActive && !isExpired(c.expiryDate)).length;
    const inactiveCount = list.filter(c => !c.isActive).length;
    const expiredCount = list.filter(c => isExpired(c.expiryDate)).length;
    
    const pctCoupons = list.filter(c => c.discountType === 'percentage' && c.isActive);
    const avgPct = pctCoupons.length > 0
      ? Math.round(pctCoupons.reduce((sum, c) => sum + (Number(c.discountValue) || 0), 0) / pctCoupons.length)
      : 15;

    return {
      total: list.length,
      active: activeCount,
      inactive: inactiveCount,
      expired: expiredCount,
      avgDiscount: avgPct
    };
  }, [coupons]);

  // Open Create Modal
  const handleOpenCreate = () => {
    setModalMode('create');
    setEditingId(null);
    setFormData({
      code: '',
      description: '',
      discountType: 'percentage',
      discountValue: 10,
      minSpend: 0,
      maxDiscount: 0,
      expiryDate: '2026-12-31',
      isActive: true
    });
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (coupon) => {
    setModalMode('edit');
    setEditingId(coupon.id);
    setFormData({
      code: coupon.code || '',
      description: coupon.description || '',
      discountType: coupon.discountType || 'percentage',
      discountValue: coupon.discountValue || 0,
      minSpend: coupon.minSpend || 0,
      maxDiscount: coupon.maxDiscount || 0,
      expiryDate: coupon.expiryDate || '2026-12-31',
      isActive: coupon.isActive !== false
    });
    setIsModalOpen(true);
  };

  // Submit Create or Edit
  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanCode = (formData.code || '').trim().toUpperCase();
    if (!cleanCode) {
      toast.error('Voucher code is required');
      return;
    }

    if (formData.discountValue <= 0) {
      toast.error('Discount value must be greater than zero');
      return;
    }

    setIsSaving(true);
    try {
      if (modalMode === 'create') {
        await addCoupon(formData);
      } else {
        await updateCoupon(editingId, formData);
      }
      setIsModalOpen(false);
    } catch (err) {
      // error handled in useCoupons toast
    } finally {
      setIsSaving(false);
    }
  };

  // Toggle active status
  const handleToggleActive = async (coupon, e) => {
    e.stopPropagation();
    try {
      await updateCoupon(coupon.id, { isActive: !coupon.isActive });
    } catch (err) {
      // error handled in useCoupons toast
    }
  };

  // Delete Voucher
  const handleConfirmDelete = async () => {
    if (!couponToDelete) return;
    setIsDeleting(true);
    try {
      await deleteCoupon(couponToDelete.id);
      setIsDeleteModalOpen(false);
      setCouponToDelete(null);
    } catch (err) {
      // error handled in useCoupons toast
    } finally {
      setIsDeleting(false);
    }
  };

  // Copy code to clipboard
  const handleCopyCode = (code, e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    toast.success(`Code "${code}" copied to clipboard`);
  };

  return (
    <div className="flex flex-col w-full py-4 space-y-6">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-[#EAEAEA] shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-caslon text-2xl sm:text-3xl text-[#111111] font-semibold tracking-tight">
              Promotions & Collector Vouchers
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#DFDDD1] text-[#8B5A2B] font-blanka text-[10px] uppercase font-bold tracking-widest border border-[#D5D1C3]">
              REGISTRY
            </span>
          </div>
          <p className="text-xs text-[#666666] mt-1 font-blanka">
            Configure boutique promo codes, VIP percentage privileges, and tiered cart discount vouchers.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <button
            type="button"
            onClick={fetchCoupons}
            className="p-2.5 rounded-xl bg-white hover:bg-[#F5F5F5] text-[#111111] border border-[#E5E5E5] shadow-2xs transition-all cursor-pointer active:scale-95"
            title="Refresh Registry"
          >
            <span className="material-symbols-outlined text-lg leading-none">refresh</span>
          </button>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#111111] hover:bg-[#222222] text-white text-xs font-blanka font-semibold uppercase tracking-wider shadow-sm transition-all active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base leading-none">add</span>
            <span>Create Voucher</span>
          </button>
        </div>
      </div>

      {/* METRICS CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#EAEAEA] shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-blanka text-[#666666] uppercase tracking-wider">Active Privileges</span>
            <div className="font-caslon text-2xl font-bold text-[#111111] mt-0.5">{metrics.active}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
            <span className="material-symbols-outlined text-xl">loyalty</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#EAEAEA] shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-blanka text-[#666666] uppercase tracking-wider">Inactive / Paused</span>
            <div className="font-caslon text-2xl font-bold text-[#666666] mt-0.5">{metrics.inactive}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-gray-50 text-gray-500 flex items-center justify-center border border-gray-200">
            <span className="material-symbols-outlined text-xl">pause_circle</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#EAEAEA] shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-blanka text-[#666666] uppercase tracking-wider">Expired Vouchers</span>
            <div className="font-caslon text-2xl font-bold text-amber-700 mt-0.5">{metrics.expired}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
            <span className="material-symbols-outlined text-xl">timer_off</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#EAEAEA] shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-blanka text-[#666666] uppercase tracking-wider">Avg. Discount</span>
            <div className="font-caslon text-2xl font-bold text-[#8B5A2B] mt-0.5">{metrics.avgDiscount}%</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#DFDDD1]/40 text-[#8B5A2B] flex items-center justify-center border border-[#D5D1C3]">
            <span className="material-symbols-outlined text-xl">percent</span>
          </div>
        </div>
      </div>

      {/* FILTER & SEARCH TOOLBAR */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-4 rounded-xl border border-[#EAEAEA] shadow-xs">
        {/* Search Input */}
        <div className="sm:col-span-6 relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">
            search
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by coupon code (e.g., VIP20) or description..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-[#F8F8F7] border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#111111] text-[#111111] font-blanka"
          />
        </div>

        {/* Status Filter */}
        <div className="sm:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-[#F8F8F7] border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#111111] text-[#111111] font-blanka cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive / Paused</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        {/* Discount Type Filter */}
        <div className="sm:col-span-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-[#F8F8F7] border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#111111] text-[#111111] font-blanka cursor-pointer"
          >
            <option value="all">All Discount Types</option>
            <option value="percentage">Percentage (%) Discount</option>
            <option value="fixed">Fixed Amount Discount</option>
          </select>
        </div>
      </div>

      {/* VOUCHERS TABLE */}
      <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-2 border-[#111111] border-t-[#8B5A2B] rounded-full animate-spin"></div>
            <span className="text-xs font-blanka uppercase tracking-wider text-[#666666]">
              Loading promotional vouchers...
            </span>
          </div>
        ) : filteredCoupons.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center gap-3">
            <div className="w-14 h-14 rounded-full bg-[#F8F8F7] border border-[#EAEAEA] flex items-center justify-center text-gray-400">
              <span className="material-symbols-outlined text-2xl">loyalty</span>
            </div>
            <h3 className="font-caslon text-lg font-semibold text-[#111111]">
              No Promotional Vouchers Found
            </h3>
            <p className="text-xs text-gray-500 font-blanka max-w-sm">
              {searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
                ? 'No vouchers match your current filters. Try resetting your search or filter options.'
                : 'No promotional codes exist in your boutique registry yet. Create your first luxury coupon code.'}
            </p>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111111] text-white text-xs font-blanka font-semibold uppercase tracking-wider hover:bg-[#222222] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">add</span>
              <span>Create First Voucher</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F8F7] border-b border-[#EAEAEA] text-[#555555] font-blanka uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3.5 px-4 sm:px-6">Voucher Code</th>
                  <th className="py-3.5 px-4">Privilege Value</th>
                  <th className="py-3.5 px-4">Thresholds & Limits</th>
                  <th className="py-3.5 px-4">Validity</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {filteredCoupons.map((c) => {
                  const expired = isExpired(c.expiryDate);
                  return (
                    <tr
                      key={c.id}
                      className="hover:bg-[#FAF9F6] transition-colors group cursor-pointer"
                      onClick={() => handleOpenEdit(c)}
                    >
                      {/* Code + Description */}
                      <td className="py-4 px-4 sm:px-6">
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={(e) => handleCopyCode(c.code, e)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#DFDDD1]/40 hover:bg-[#DFDDD1] border border-[#D5D1C3] text-[#111111] font-mono font-bold tracking-wider text-xs transition-colors cursor-pointer"
                            title="Click to copy code"
                          >
                            <span>{c.code}</span>
                            <span className="material-symbols-outlined text-[13px] text-gray-500">content_copy</span>
                          </button>
                        </div>
                        {c.description && (
                          <div className="text-[11px] text-gray-500 font-caslon italic mt-1 line-clamp-1">
                            {c.description}
                          </div>
                        )}
                      </td>

                      {/* Privilege Value */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-caslon text-base font-bold text-[#111111]">
                            {c.discountType === 'percentage'
                              ? `${c.discountValue}%`
                              : formatPrice(c.discountValue)}
                          </span>
                          <span className="text-[10px] font-blanka uppercase px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 font-semibold">
                            {c.discountType === 'percentage' ? 'Percentage' : 'Fixed Off'}
                          </span>
                        </div>
                      </td>

                      {/* Thresholds & Limits */}
                      <td className="py-4 px-4">
                        <div className="flex flex-col gap-0.5 text-[11px] font-blanka">
                          {c.minSpend > 0 ? (
                            <span className="text-[#444444]">
                              Min Order: <strong className="font-mono text-[#111111]">{formatPrice(c.minSpend)}</strong>
                            </span>
                          ) : (
                            <span className="text-gray-400">No minimum spend</span>
                          )}

                          {c.maxDiscount > 0 ? (
                            <span className="text-[#8B5A2B]">
                              Max Cap: <strong className="font-mono">{formatPrice(c.maxDiscount)}</strong>
                            </span>
                          ) : (
                            <span className="text-gray-400">No discount cap</span>
                          )}
                        </div>
                      </td>

                      {/* Validity */}
                      <td className="py-4 px-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-mono text-[11px] text-[#111111]">
                            {c.expiryDate ? new Date(c.expiryDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Never'}
                          </span>
                          {expired ? (
                            <span className="inline-flex items-center gap-1 text-[10px] text-red-600 font-bold uppercase font-blanka">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span> Expired
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 font-semibold uppercase font-blanka">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span> Valid
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Active Status Toggle */}
                      <td className="py-4 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={(e) => handleToggleActive(c, e)}
                          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            c.isActive && !expired ? 'bg-[#111111]' : 'bg-gray-200'
                          }`}
                          title={c.isActive ? 'Deactivate coupon' : 'Activate coupon'}
                        >
                          <span
                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              c.isActive && !expired ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 sm:px-6 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(c)}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-[#111111] hover:bg-[#F0EEEA] transition-colors cursor-pointer"
                            title="Edit Voucher"
                          >
                            <span className="material-symbols-outlined text-[17px]">edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setCouponToDelete(c);
                              setIsDeleteModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            title="Delete Voucher"
                          >
                            <span className="material-symbols-outlined text-[17px]">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#EAEAEA] bg-[#F8F8F7] flex items-center justify-between">
              <div>
                <h3 className="font-caslon text-xl font-bold text-[#111111]">
                  {modalMode === 'create' ? 'Create Promotional Voucher' : 'Edit Voucher Configuration'}
                </h3>
                <p className="text-[11px] text-gray-500 font-blanka">
                  Define voucher redemption terms, limits, and expiration parameters.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-[#111111] hover:bg-[#EAEAEA] transition-colors"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs font-blanka">
              {/* Voucher Code */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                  Voucher Code *
                </label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. VIP20, WELCOME10, HOROLOGY50"
                  className="w-full px-3.5 py-2.5 bg-[#F8F8F7] border border-[#D5D1C3] rounded-lg focus:outline-none focus:border-[#111111] text-[#111111] font-mono font-bold text-sm tracking-wider uppercase"
                />
                <span className="text-[10px] text-gray-400 mt-1 block">
                  Customers enter this exact alphanumeric string during checkout or cart review.
                </span>
              </div>

              {/* Description / Headline */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                  Editorial Headline / Privilege Note
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g. 10% First Order Connoisseur Privilege"
                  className="w-full px-3.5 py-2.5 bg-[#F8F8F7] border border-[#D5D1C3] rounded-lg focus:outline-none focus:border-[#111111] text-[#111111] font-caslon text-sm"
                />
              </div>

              {/* Discount Type & Value Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                    Discount Type *
                  </label>
                  <select
                    value={formData.discountType}
                    onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                    className="w-full px-3 py-2.5 bg-[#F8F8F7] border border-[#D5D1C3] rounded-lg focus:outline-none focus:border-[#111111] text-[#111111] cursor-pointer"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Currency ({currency || 'USD'})</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                    Discount Amount *
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      required
                      min="1"
                      step={formData.discountType === 'percentage' ? '1' : '0.01'}
                      max={formData.discountType === 'percentage' ? '100' : '100000'}
                      value={formData.discountValue}
                      onChange={(e) => setFormData({ ...formData, discountValue: e.target.value === '' ? '' : parseFloat(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-[#F8F8F7] border border-[#D5D1C3] rounded-lg focus:outline-none focus:border-[#111111] text-[#111111] font-mono font-bold"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-blanka font-bold text-gray-500 text-xs">
                      {formData.discountType === 'percentage' ? '%' : (currency || 'USD')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Thresholds: Min Spend & Max Discount Cap */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                    Minimum Cart Spend ({currency || 'USD'})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={formData.minSpend}
                    onChange={(e) => setFormData({ ...formData, minSpend: e.target.value === '' ? '' : parseFloat(e.target.value) })}
                    placeholder="0 for no minimum"
                    className="w-full px-3.5 py-2.5 bg-[#F8F8F7] border border-[#D5D1C3] rounded-lg focus:outline-none focus:border-[#111111] text-[#111111] font-mono"
                  />
                  <span className="text-[10px] text-gray-400 mt-1 block">
                    Zero means privilege applies to any cart order size.
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                    Maximum Discount Cap ({currency || 'USD'})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={formData.maxDiscount}
                    onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value === '' ? '' : parseFloat(e.target.value) })}
                    placeholder="0 for uncapped"
                    className="w-full px-3.5 py-2.5 bg-[#F8F8F7] border border-[#D5D1C3] rounded-lg focus:outline-none focus:border-[#111111] text-[#111111] font-mono"
                  />
                  <span className="text-[10px] text-gray-400 mt-1 block">
                    Caps total discount on high-value timepiece purchases.
                  </span>
                </div>
              </div>

              {/* Expiry Date & Active Switch */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#111111] mb-1.5">
                    Expiry Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F8F8F7] border border-[#D5D1C3] rounded-lg focus:outline-none focus:border-[#111111] text-[#111111] cursor-pointer"
                  />
                </div>

                <div className="flex items-center gap-3 pt-5">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, isActive: !formData.isActive })}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      formData.isActive ? 'bg-[#111111]' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        formData.isActive ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <div className="flex flex-col leading-tight">
                    <span className="text-xs font-bold text-[#111111]">
                      {formData.isActive ? 'Voucher Active' : 'Voucher Paused'}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {formData.isActive ? 'Redeemable on storefront' : 'Hidden and rejected at checkout'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Pinned Action Footer */}
              <div className="pt-4 border-t border-[#EAEAEA] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#D5D1C3] text-[#555555] hover:bg-[#F8F8F7] transition-colors uppercase font-semibold text-[11px] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-[#111111] hover:bg-[#222222] text-white uppercase font-bold text-[11px] transition-all cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSaving ? 'Synchronizing...' : modalMode === 'create' ? 'Publish Voucher' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {isDeleteModalOpen && couponToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-2xl w-full max-w-md overflow-hidden p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4 border border-red-100">
              <span className="material-symbols-outlined text-2xl">delete_forever</span>
            </div>
            <h3 className="font-caslon text-xl font-bold text-[#111111]">
              Delete Promo Voucher?
            </h3>
            <p className="text-xs text-gray-600 font-blanka mt-2">
              Are you sure you want to permanently remove voucher <strong className="font-mono text-red-600 font-bold">{couponToDelete.code}</strong> from the store registry? Customers will no longer be able to redeem this privilege.
            </p>

            <div className="mt-6 flex items-center justify-center gap-3 font-blanka">
              <button
                type="button"
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setCouponToDelete(null);
                }}
                className="px-4 py-2.5 rounded-xl border border-[#D5D1C3] text-[#555555] hover:bg-[#F8F8F7] transition-colors uppercase font-semibold text-[11px] cursor-pointer"
              >
                Keep Voucher
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white uppercase font-bold text-[11px] transition-all cursor-pointer shadow-sm disabled:opacity-50"
              >
                {isDeleting ? 'Removing...' : 'Confirm Deletion'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Coupons;
