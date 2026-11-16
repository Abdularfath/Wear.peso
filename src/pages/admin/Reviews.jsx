import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useReviews } from '../../hooks/useReviews';
import toast from 'react-hot-toast';

const Reviews = () => {
  const { allAdminReviews, loading, fetchAdminReviews, updateReviewStatus, deleteReview } = useReviews();

  const [searchTerm, setSearchTerm] = useState('');
  const [starFilter, setStarFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchAdminReviews();
  }, []);

  const safeReviews = Array.isArray(allAdminReviews) ? allAdminReviews : [];

  const filteredReviews = safeReviews.filter((rev) => {
    // Star filter
    if (starFilter !== 'all' && rev.rating !== Number(starFilter)) return false;

    // Status filter
    if (statusFilter !== 'all' && (rev.status || 'approved') !== statusFilter) return false;

    // Search query
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchComment = rev.comment?.toLowerCase().includes(q);
      const matchUser = rev.userName?.toLowerCase().includes(q) || rev.userEmail?.toLowerCase().includes(q);
      const matchProd = rev.productName?.toLowerCase().includes(q);
      return matchComment || matchUser || matchProd;
    }

    return true;
  });

  const handleStatusChange = async (id, newStatus) => {
    await updateReviewStatus(id, newStatus);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to permanently delete this client testimonial?')) {
      await deleteReview(id);
    }
  };

  return (
    <div className="flex flex-col w-full py-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 bg-white p-4 sm:p-6 rounded-2xl border border-[#EAEAEA] shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-caslon text-2xl text-[#111111] font-semibold tracking-tight">
              Review Moderation & Feedback
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-[#111827]/10 text-[#111827] font-blanka text-[10px] uppercase font-bold tracking-widest border border-[#111827]/20">
              CONNOISSEUR LOG
            </span>
          </div>
          <p className="text-xs text-[#666666] mt-1 font-blanka">
            Monitor, approve, and curate customer ratings and collector feedback across all timepieces.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <span className="px-3 py-1.5 rounded-xl bg-[#F8F8F7] text-xs font-semibold text-[#111111] border border-[#E5E5E5] shadow-2xs font-blanka">
            {allAdminReviews.length} Total Submissions
          </span>
          <button
            type="button"
            onClick={fetchAdminReviews}
            className="p-2 rounded-xl bg-white hover:bg-[#F5F5F5] text-[#111111] border border-[#E5E5E5] shadow-2xs transition-all cursor-pointer active:scale-95"
            title="Refresh reviews"
          >
            <span className="material-symbols-outlined text-lg">refresh</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-6 bg-white p-4 rounded-xl border border-[#EAEAEA] shadow-xs">
        {/* Search */}
        <div className="sm:col-span-6 relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">
            search
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by customer, timepiece, or comment keyword..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-[#F8F8F7] border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#111827] text-[#111111] font-blanka"
          />
        </div>

        {/* Star Rating Filter */}
        <div className="sm:col-span-3">
          <select
            value={starFilter}
            onChange={(e) => setStarFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-[#F8F8F7] border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#111827] text-[#111111] font-semibold font-blanka"
          >
            <option value="all">All Star Ratings</option>
            <option value="5">★★★★★ (5 Stars)</option>
            <option value="4">★★★★☆ (4 Stars)</option>
            <option value="3">★★★☆☆ (3 Stars)</option>
            <option value="2">★★☆☆☆ (2 Stars)</option>
            <option value="1">★☆☆☆☆ (1 Star)</option>
          </select>
        </div>

        {/* Status Filter */}
        <div className="sm:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-[#F8F8F7] border border-[#E5E5E5] rounded-lg focus:outline-none focus:border-[#111827] text-[#111111] font-semibold font-blanka"
          >
            <option value="all">All Moderation Statuses</option>
            <option value="approved">Published / Approved</option>
            <option value="pending">Pending Moderation</option>
            <option value="rejected">Rejected / Hidden</option>
          </select>
        </div>
      </div>

      {/* Reviews Table / List */}
      <div className="bg-white rounded-2xl border border-[#EAEAEA] shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center items-center">
            <div className="w-8 h-8 rounded-full border-2 border-[#111827] border-t-transparent animate-spin" />
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <span className="material-symbols-outlined text-4xl text-[#111827] mb-2">reviews</span>
            <h3 className="font-caslon text-base font-bold text-[#111111]">No Reviews Found</h3>
            <p className="text-xs text-[#666666] max-w-sm mt-1 font-blanka">
              {allAdminReviews.length === 0
                ? 'No customer reviews have been submitted yet. New submissions will appear here for your moderation.'
                : 'No reviews match your current search and filter criteria.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#EEEEEE]">
            {filteredReviews.map((rev) => {
              const status = rev.status || 'approved';
              return (
                <div
                  key={rev.id}
                  className="p-4 sm:p-5 hover:bg-[#F8F8F7]/50 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      {/* Rating Stars */}
                      <span className="text-amber-500 text-sm font-mono tracking-tight">
                        {'★'.repeat(rev.rating || 5)}
                        {'☆'.repeat(Math.max(0, 5 - (rev.rating || 5)))}
                      </span>

                      {/* Product Name */}
                      <Link
                        to={rev.productId ? `/admin/products/edit/${rev.productId}` : '#'}
                        className="text-xs font-semibold text-[#111111] hover:underline hover:text-[#111827] transition-colors font-caslon"
                      >
                        {rev.productName || 'Certified Timepiece'}
                      </Link>

                      {/* Status Badge */}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider font-blanka ${status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : status === 'rejected'
                            ? 'bg-rose-100 text-rose-800 border border-rose-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}
                      >
                        {status}
                      </span>
                    </div>

                    {/* Review Body */}
                    <p className="text-xs text-[#111111] leading-relaxed mb-2 font-blanka">
                      "{rev.comment}"
                    </p>

                    {/* Metadata Footer */}
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#777777] font-blanka">
                      <span className="flex items-center gap-1 font-medium text-[#111111]">
                        <span className="material-symbols-outlined text-[13px] text-[#111827]">person</span>
                        {rev.userName || rev.userEmail || 'Private Collector'}
                      </span>
                      <span>•</span>
                      <span>
                        {rev.createdAt
                          ? new Date(rev.createdAt.toDate ? rev.createdAt.toDate() : rev.createdAt).toLocaleDateString()
                          : 'Recently'}
                      </span>
                      {rev.verifiedPurchase && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-0.5 text-[#111827] font-semibold">
                            <span className="material-symbols-outlined text-[13px]">verified</span>
                            Verified Collector
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions Column */}
                  <div className="flex items-center gap-2 self-end sm:self-start shrink-0">
                    {status !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(rev.id, 'approved')}
                        className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-[#111827] border border-emerald-200 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer font-blanka"
                        title="Approve & Publish to Storefront"
                      >
                        <span className="material-symbols-outlined text-sm">check</span>
                        <span>Approve</span>
                      </button>
                    )}

                    {status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(rev.id, 'rejected')}
                        className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer font-blanka"
                        title="Reject & Hide from Storefront"
                      >
                        <span className="material-symbols-outlined text-sm">visibility_off</span>
                        <span>Hide</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(rev.id)}
                      className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Permanently Delete Review"
                    >
                      <span className="material-symbols-outlined text-base">delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Reviews;
