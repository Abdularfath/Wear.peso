import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useBackend } from '../../core/context/BackendContext';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Team = () => {
  const { content } = useSiteContent();
  const { notifications } = useBackend();
  const { currentUser } = useAuth();
  const storeName = content?.identity?.name || 'Your Store';
  const portal = content?.clientPortal || {};

  const teamMembers = (content?.team || [])
    .filter(m => m && m.isActive !== false)
    .sort((a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0));

  const [selectedAdvisor, setSelectedAdvisor] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [inquirySent, setInquirySent] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Private Timepiece Consultation',
    message: ''
  });

  const openContactModal = (member) => {
    setSelectedAdvisor(member);
    setInquirySent(false);
    setInquiryForm({
      name: currentUser?.displayName || '',
      email: currentUser?.email || '',
      phone: currentUser?.phoneNumber || '',
      subject: `Consultation with ${member.name || 'Advisor'}`,
      message: ''
    });
  };

  const closeContactModal = () => {
    setSelectedAdvisor(null);
    setInquirySent(false);
  };

  const getAdvisorEmail = (member) =>
    member?.email || content?.contact?.email || 'concierge@yourstore.com';

  const getAdvisorPhone = (member) =>
    member?.phone || content?.contact?.whatsapp || content?.contact?.phone || '';

  const getWhatsAppUrl = (member) => {
    const raw = getAdvisorPhone(member).replace(/\D/g, '');
    if (!raw) return null;
    const text = encodeURIComponent(
      `Hello ${member?.name || 'Advisor'}${member?.role ? ` (${member.role})` : ''}, I would like to schedule a consultation at ${storeName}.`
    );
    return `https://wa.me/${raw}?text=${text}`;
  };

  const handleCopyEmail = async (emailAddr) => {
    try {
      await navigator.clipboard.writeText(emailAddr);
      toast.success(`Copied ${emailAddr}`);
    } catch {
      toast.success(`Advisor email: ${emailAddr}`);
    }
  };

  const handleSubmitInquiry = async (e) => {
    e.preventDefault();
    if (!inquiryForm.name.trim() || !inquiryForm.email.trim() || !inquiryForm.message.trim()) {
      toast.error('Please fill in your name, email, and message.');
      return;
    }

    setSubmitting(true);
    try {
      await notifications.createNotification({
        type: 'advisor_inquiry',
        title: `Consultation for ${selectedAdvisor?.name || 'Advisor'}`,
        advisorId: selectedAdvisor?.id || '',
        advisorName: selectedAdvisor?.name || '',
        advisorRole: selectedAdvisor?.role || '',
        advisorEmail: getAdvisorEmail(selectedAdvisor),
        clientName: inquiryForm.name.trim(),
        clientEmail: inquiryForm.email.trim(),
        clientPhone: inquiryForm.phone.trim(),
        subject: inquiryForm.subject.trim() || 'Private Consultation',
        message: inquiryForm.message.trim(),
        status: 'unread',
        createdAt: new Date().toISOString()
      });
      setInquirySent(true);
      toast.success(`Inquiry sent to ${selectedAdvisor?.name || 'our advisor'}.`);
    } catch (err) {
      console.error('Failed to send advisor inquiry:', err);
      toast.error('Could not submit inquiry right now. You can also copy the advisor email or message via WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#FAF9F5] min-h-screen text-[#111111] font-sans pb-24 selection:bg-[#DFDDD1] selection:text-[#111111]">
      {/* 1. Header Banner */}
      <section className="w-full bg-white border-b border-[#EAE6DC] py-16 sm:py-20 px-6 sm:px-12 text-center">
        <div className="max-w-4xl mx-auto space-y-4">
          <span className="text-[11px] font-blanka font-semibold uppercase tracking-[0.2em] text-[#8B5A2B]">
            {portal.teamEyebrow || 'HAUTE HORLOGERIE LEADERSHIP'}
          </span>
          <h1 className="font-caslon text-3xl sm:text-5xl lg:text-[54px] font-normal text-[#111111] leading-tight tracking-tight">
            {portal.teamTitle || 'Our Horological Specialists'}
          </h1>
          <p className="font-caslon text-base sm:text-lg text-[#555555] max-w-2xl mx-auto leading-relaxed">
            {portal.teamSubtitle || `From technical diagnostics and escapement regulation to private collector portfolio advisory, our team brings peerless expertise to ${storeName}.`}
          </p>
        </div>
      </section>

      {/* 2. Team Grid */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 lg:px-12 pt-14">
        {teamMembers.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-[#EAE6DC] p-8 shadow-xs">
            <span className="material-symbols-outlined text-4xl text-gray-400 mb-2">groups</span>
            <h3 className="font-caslon text-xl font-normal text-[#111111]">Atelier Advisors</h3>
            <p className="text-xs text-[#666666] font-blanka mt-1">Our horological advisory team is available via concierge.</p>
            <Link
              to="/collections"
              className="inline-block mt-5 px-6 py-2.5 bg-[#111111] text-white text-xs font-blanka font-semibold uppercase tracking-wider rounded-[2px]"
            >
              Explore Timepieces
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
            {teamMembers.map((member) => (
              <div
                key={member.id}
                className="bg-white border border-[#E5E0D5] rounded-lg overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group"
              >
                {/* Member Portrait */}
                <div className="relative aspect-[4/5] overflow-hidden bg-gray-100">
                  <img
                    src={member.image || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop'}
                    alt={member.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 filter brightness-95"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-end p-5">
                    <button
                      type="button"
                      onClick={() => openContactModal(member)}
                      className="w-full py-2.5 bg-white/95 hover:bg-white text-black text-center text-xs font-blanka font-semibold uppercase tracking-wider rounded-[2px] transition-colors shadow-sm cursor-pointer"
                    >
                      Contact Advisor
                    </button>
                  </div>
                </div>

                {/* Member Details */}
                <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-blanka font-semibold text-[#8B5A2B] uppercase tracking-[0.16em] block mb-1">
                      {member.role || 'Horological Advisor'}
                    </span>
                    <h3 className="font-caslon text-2xl font-normal text-[#111111] leading-tight">
                      {member.name}
                    </h3>
                    {member.bio && (
                      <p className="text-xs text-[#555555] leading-relaxed mt-2.5 font-sans">
                        {member.bio}
                      </p>
                    )}
                  </div>

                  {member.email && (
                    <button
                      type="button"
                      onClick={() => openContactModal(member)}
                      className="pt-3 border-t border-[#F0ECE1] flex items-center justify-between text-xs text-[#666666] hover:text-[#111111] font-mono w-full text-left cursor-pointer transition-colors"
                    >
                      <span className="truncate">{member.email}</span>
                      <span className="material-symbols-outlined text-[16px] text-[#8B5A2B] shrink-0">mail</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Concierge Booking Banner */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 lg:px-12 mt-16">
        <div className="bg-[#DFDDD1] border border-[#D5D1C3] p-8 sm:p-12 rounded-xl text-center space-y-4">
          <span className="text-[10px] font-blanka font-semibold uppercase tracking-[0.2em] text-[#8B5A2B]">
            {portal.teamCtaEyebrow || 'BESPOKE HOROLOGICAL SERVICES'}
          </span>
          <h2 className="font-caslon text-2xl sm:text-4xl text-[#111111] font-normal">
            {portal.teamCtaTitle || 'Private Viewings & Collector Consultations'}
          </h2>
          <p className="font-caslon text-sm sm:text-base text-[#444444] max-w-xl mx-auto">
            {portal.teamCtaSubtitle || 'Schedule an appointment with our master horologists for portfolio appraisals, consignment verifications, and rare timepiece sourcing.'}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <a
              href={`tel:${(content?.contact?.phone || '+18000000000').replace(/[^0-9+]/g, '')}`}
              className="px-6 py-3 bg-[#111111] hover:bg-[#2C2A29] text-white text-xs font-blanka font-semibold uppercase tracking-wider rounded-[2px] transition-colors"
            >
              Call Concierge: {content?.contact?.phone || '+1 (800) 000-0000'}
            </a>
            <Link
              to="/collections"
              className="px-6 py-3 bg-white border border-[#D5D1C3] hover:border-[#111111] text-[#111111] text-xs font-blanka font-semibold uppercase tracking-wider rounded-[2px] transition-colors"
            >
              Browse Available Pieces
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Contact Advisor Consultation Modal */}
      {selectedAdvisor && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeContactModal();
          }}
        >
          <div className="w-full max-w-lg bg-white rounded-xl shadow-2xl border border-[#E5E0D5] overflow-hidden max-h-[92vh] flex flex-col">
            <div className="bg-[#FAF9F5] border-b border-[#EAE6DC] px-6 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={selectedAdvisor.image || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop'}
                  alt={selectedAdvisor.name}
                  className="w-12 h-12 rounded-full object-cover border border-[#D5D1C3] shrink-0"
                />
                <div className="min-w-0">
                  <span className="text-[10px] font-blanka uppercase tracking-widest text-[#8B5A2B] font-bold block truncate">
                    {selectedAdvisor.role || 'Horological Advisor'}
                  </span>
                  <h3 className="font-caslon text-xl text-[#111111] truncate">
                    {selectedAdvisor.name}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={closeContactModal}
                className="w-8 h-8 rounded-full hover:bg-[#EAE6DC] text-[#555555] flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Close modal"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {/* Direct Quick Channels */}
              <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-[#EAE6DC]">
                {getWhatsAppUrl(selectedAdvisor) && (
                  <a
                    href={getWhatsAppUrl(selectedAdvisor)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#166534] hover:bg-[#14532d] text-white text-[11px] font-blanka font-semibold uppercase tracking-wider rounded-[2px] transition-colors"
                  >
                    <span className="material-symbols-outlined text-[15px]">chat</span>
                    <span>WhatsApp</span>
                  </a>
                )}
                {getAdvisorPhone(selectedAdvisor) && (
                  <a
                    href={`tel:${getAdvisorPhone(selectedAdvisor).replace(/[^0-9+]/g, '')}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#111111] hover:bg-[#333333] text-white text-[11px] font-blanka font-semibold uppercase tracking-wider rounded-[2px] transition-colors"
                  >
                    <span className="material-symbols-outlined text-[15px]">call</span>
                    <span>Call</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleCopyEmail(getAdvisorEmail(selectedAdvisor))}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#FAF9F5] border border-[#D5D1C3] hover:border-[#111111] text-[#111111] text-[11px] font-blanka font-semibold uppercase tracking-wider rounded-[2px] cursor-pointer transition-colors"
                >
                  <span className="material-symbols-outlined text-[15px] text-[#8B5A2B]">content_copy</span>
                  <span>Copy Email</span>
                </button>
                <a
                  href={`mailto:${getAdvisorEmail(selectedAdvisor)}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#E5E0D5] hover:border-[#111111] text-[#555555] hover:text-[#111111] text-[11px] font-blanka font-semibold uppercase tracking-wider rounded-[2px] transition-colors"
                >
                  <span className="material-symbols-outlined text-[15px]">mail</span>
                  <span>Email App</span>
                </a>
              </div>

              {inquirySent ? (
                <div className="py-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#EFECE4] border border-[#D5CFBE] flex items-center justify-center mx-auto text-[#8B5A2B]">
                    <span className="material-symbols-outlined text-[24px]">verified</span>
                  </div>
                  <h4 className="font-caslon text-2xl text-[#111111]">Inquiry Received</h4>
                  <p className="text-xs text-[#555555] leading-relaxed max-w-sm mx-auto">
                    Your consultation request for <strong className="text-[#111111]">{selectedAdvisor.name}</strong> has been logged. Our advisory desk will respond shortly at <span className="font-mono">{inquiryForm.email}</span>.
                  </p>
                  <button
                    type="button"
                    onClick={closeContactModal}
                    className="mt-2 px-6 py-2.5 bg-[#111111] text-white text-xs font-blanka font-semibold uppercase tracking-wider rounded-[2px] cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitInquiry} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-blanka uppercase tracking-wider text-[#555555] font-bold mb-1">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={inquiryForm.name}
                        onChange={(e) => setInquiryForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Full name"
                        className="w-full px-3 py-2 rounded border border-[#D5D1C3] text-xs focus:border-[#111111] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-blanka uppercase tracking-wider text-[#555555] font-bold mb-1">
                        Your Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={inquiryForm.email}
                        onChange={(e) => setInquiryForm(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="you@example.com"
                        className="w-full px-3 py-2 rounded border border-[#D5D1C3] text-xs focus:border-[#111111] outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-blanka uppercase tracking-wider text-[#555555] font-bold mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={inquiryForm.phone}
                        onChange={(e) => setInquiryForm(prev => ({ ...prev, phone: e.target.value }))}
                        placeholder="+1 555 000 0000"
                        className="w-full px-3 py-2 rounded border border-[#D5D1C3] text-xs focus:border-[#111111] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-blanka uppercase tracking-wider text-[#555555] font-bold mb-1">
                        Subject
                      </label>
                      <input
                        type="text"
                        value={inquiryForm.subject}
                        onChange={(e) => setInquiryForm(prev => ({ ...prev, subject: e.target.value }))}
                        placeholder="Timepiece sourcing / viewing"
                        className="w-full px-3 py-2 rounded border border-[#D5D1C3] text-xs focus:border-[#111111] outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-blanka uppercase tracking-wider text-[#555555] font-bold mb-1">
                      Message *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={inquiryForm.message}
                      onChange={(e) => setInquiryForm(prev => ({ ...prev, message: e.target.value }))}
                      placeholder="Share reference numbers, preferred appointment dates, or questions..."
                      className="w-full px-3 py-2 rounded border border-[#D5D1C3] text-xs focus:border-[#111111] outline-none resize-none"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={closeContactModal}
                      className="px-4 py-2 border border-[#D5D1C3] text-[#555555] text-xs font-blanka uppercase tracking-wider rounded-[2px] cursor-pointer hover:bg-[#FAF9F5]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2 bg-[#111111] hover:bg-[#2C2A29] text-white text-xs font-blanka font-semibold uppercase tracking-wider rounded-[2px] cursor-pointer disabled:opacity-50"
                    >
                      {submitting ? 'Sending...' : 'Send Inquiry'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Team;

