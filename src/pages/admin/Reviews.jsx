import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useReviews } from '../../hooks/useReviews';

const Reviews = () => {
  const { allAdminReviews, loading, fetchAdminReviews, updateReviewStatus, deleteReview } = useReviews();
  const [searchTerm, setSearchTerm] = useState('');
  const [starFilter, setStarFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchAdminReviews();
  }, []);

  const filteredReviews = allAdminReviews.filter(rev => {
    const matchesSearch =
      (rev.userName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (rev.productName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (rev.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (rev.comment || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStar = starFilter === 'all' || rev.rating === Number(starFilter);
    const matchesStatus = statusFilter === 'all' || (rev.status || 'approved') === statusFilter;

    return matchesSearch && matchesStar && matchesStatus;
  });

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to permanently delete this customer review?')) {
      await deleteReview(id);
    }
  };

  return (
    <div className="flex flex-col w-full py-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 bg-[#FAF7F2] p-4 sm:p-6 rounded-2xl border border-[#D4AF37]/30 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-headline text-2xl text-[#58111A] font-bold tracking-tight">
              Review Moderation & Feedback
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-[#58111A]/10 text-[#58111A] font-label text-[10px] uppercase font-bold tracking-widest border border-[#D4AF37]/40">
              CONNOISSEUR LOG
            </span>
          </div>
          <p className="text-xs text-[#6B5E5E] mt-1 font-body">
            Monitor, approve, and curate customer ratings across all royal product reserves.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <span className="px-3 py-1.5 rounded-xl bg-white text-xs font-bold text-[#58111A] border border-[#D4AF37]/30 shadow-2xs">
            {allAdminReviews.length} Total Submissions
          </span>
          <button
            type="button"
            onClick={fetchAdminReviews}
            className="p-2 rounded-xl bg-white hover:bg-[#FAF7F2] text-[#58111A] border border-[#D4AF37]/30 shadow-2xs transition-all cursor-pointer active:scale-95"
            title="Refresh reviews"
          >
            <span className="material-symbols-outlined text-lg">refresh</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-6 bg-white p-4 rounded-xl border border-[#D4AF37]/20 shadow-xs">
        {/* Search */}
        <div className="sm:col-span-6 relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">
            search
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by customer, product, or comment keyword..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-[#FAF7F2]/60 border border-[#D4AF37]/30 rounded-lg focus:outline-none focus:border-[#58111A] text-[#1A1414]"
          />
        </div>

        {/* Star Rating Filter */}
        <div className="sm:col-span-3">
          <select
            value={starFilter}
            onChange={(e) => setStarFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-[#FAF7F2]/60 border border-[#D4AF37]/30 rounded-lg focus:outline-none focus:border-[#58111A] text-[#1A1414] font-semibold"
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
            className="w-full px-3 py-2 text-xs bg-[#FAF7F2]/60 border border-[#D4AF37]/30 rounded-lg focus:outline-none focus:border-[#58111A] text-[#1A1414] font-semibold"
          >
            <option value="all">All Moderation Statuses</option>
            <option value="approved">Published / Approved</option>
            <option value="pending">Pending Moderation</option>
            <option value="rejected">Rejected / Hidden</option>
          </select>
        </div>
      </div>

      {/* Reviews Table / List */}
      <div className="bg-white rounded-2xl border border-[#D4AF37]/25 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center items-center">
            <div className="w-8 h-8 rounded-full border-2 border-[#58111A] border-t-transparent animate-spin" />
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <span className="material-symbols-outlined text-4xl text-[#C5A059] mb-2">reviews</span>
            <h3 className="font-headline text-base font-bold text-[#58111A]">No Reviews Found</h3>
            <p className="text-xs text-[#6B5E5E] max-w-sm mt-1">
              {allAdminReviews.length === 0
                ? 'No customer reviews have been submitted yet. New submissions will appear here for your moderation.'
                : 'No reviews match your current search and filter criteria.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F4EFEB]">
            {filteredReviews.map((rev) => {
              const status = rev.status || 'approved';
              return (
                <div
                  key={rev.id}
                  className="p-4 sm:p-5 hover:bg-[#FAF7F2]/40 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4"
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
                        className="text-xs font-bold text-[#58111A] hover:underline hover:text-[#C5A059] transition-colors"
                      >
                        {rev.productName || 'Royal Product Reserve'}
                      </Link>

                      {/* Status Badge */}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider font-label ${
                          status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : status === 'rejected'
                            ? 'bg-rose-100 text-rose-800 border border-rose-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}
                      >
                        {status}
                      </span>
                    </div>

                    {/* Review Title & Body */}
                    <h4 className="font-headline text-sm font-bold text-[#1A1414] mb-1">
                      {rev.title || 'Exceptional Experience'}
                    </h4>
                    <p className="text-xs text-[#6B5E5E] font-body leading-relaxed max-w-3xl">
                      "{rev.comment}"
                    </p>

                    {/* Author Meta */}
                    <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] text-[#8B7355]">
                      <span className="font-semibold text-[#1A1414]">{rev.userName}</span>
                      {rev.userEmail && <span>• {rev.userEmail}</span>}
                      <span>• {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString('en-AE', { dateStyle: 'medium' }) : rev.date}</span>
                      {rev.verified && (
                        <span className="inline-flex items-center gap-0.5 text-emerald-700 font-bold text-[10px]">
                          <span className="material-symbols-outlined text-[12px]">verified</span>
                          Verified Buyer
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                    {status !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => updateReviewStatus(rev.id, 'approved')}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                        title="Approve / Publish live"
                      >
                        <span className="material-symbols-outlined text-sm">done</span>
                        <span>Approve</span>
                      </button>
                    )}

                    {status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => updateReviewStatus(rev.id, 'rejected')}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                        title="Reject / Hide from store"
                      >
                        <span className="material-symbols-outlined text-sm">block</span>
                        <span>Reject</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(rev.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Delete permanently"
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
