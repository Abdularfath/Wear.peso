import React from 'react';
import { Link } from 'react-router-dom';
import { useSiteContent } from '../../hooks/useSiteContent';

const Team = () => {
  const { content } = useSiteContent();
  const storeName = content?.identity?.name || 'Your Store';
  const portal = content?.clientPortal || {};

  const teamMembers = (content?.team || [])
    .filter(m => m && m.isActive !== false)
    .sort((a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0));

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
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-5">
                    <a
                      href={`mailto:${member.email || content?.contact?.email || 'concierge@yourstore.com'}`}
                      className="w-full py-2 bg-white/90 hover:bg-white text-black text-center text-xs font-blanka font-semibold uppercase tracking-wider rounded-[2px] transition-colors"
                    >
                      Contact Advisor
                    </a>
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
                    <div className="pt-3 border-t border-[#F0ECE1] flex items-center justify-between text-xs text-[#666666] font-mono">
                      <span className="truncate">{member.email}</span>
                      <span className="material-symbols-outlined text-[16px] text-[#8B5A2B]">mail</span>
                    </div>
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
    </div>
  );
};

export default Team;

