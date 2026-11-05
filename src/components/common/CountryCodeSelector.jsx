import React, { useState, useRef, useEffect } from 'react';

export const COUNTRY_CODES = [
  { code: '+971', country: 'United Arab Emirates', nameAr: 'الإمارات', flag: '🇦🇪', iso: 'AE' },
  { code: '+966', country: 'Saudi Arabia', nameAr: 'السعودية', flag: '🇸🇦', iso: 'SA' },
  { code: '+974', country: 'Qatar', nameAr: 'قطر', flag: '🇶🇦', iso: 'QA' },
  { code: '+965', country: 'Kuwait', nameAr: 'الكويت', flag: '🇰🇼', iso: 'KW' },
  { code: '+968', country: 'Oman', nameAr: 'عُمان', flag: '🇴🇲', iso: 'OM' },
  { code: '+973', country: 'Bahrain', nameAr: 'البحرين', flag: '🇧🇭', iso: 'BH' },
  { code: '+44', country: 'United Kingdom', nameAr: 'المملكة المتحدة', flag: '🇬🇧', iso: 'GB' },
  { code: '+1', country: 'United States & Canada', nameAr: 'الولايات المتحدة وكندا', flag: '🇺🇸', iso: 'US' },
  { code: '+91', country: 'India', nameAr: 'الهند', flag: '🇮🇳', iso: 'IN' },
  { code: '+92', country: 'Pakistan', nameAr: 'باكستان', flag: '🇵🇰', iso: 'PK' },
  { code: '+20', country: 'Egypt', nameAr: 'مصر', flag: '🇪🇬', iso: 'EG' },
  { code: '+962', country: 'Jordan', nameAr: 'الأردن', flag: '🇯🇴', iso: 'JO' },
  { code: '+961', country: 'Lebanon', nameAr: 'لبنان', flag: '🇱🇧', iso: 'LB' },
  { code: '+33', country: 'France', nameAr: 'فرنسا', flag: '🇫🇷', iso: 'FR' },
  { code: '+49', country: 'Germany', nameAr: 'ألمانيا', flag: '🇩🇪', iso: 'DE' },
  { code: '+39', country: 'Italy', nameAr: 'إيطاليا', flag: '🇮🇹', iso: 'IT' },
  { code: '+90', country: 'Turkey', nameAr: 'تركيا', flag: '🇹🇷', iso: 'TR' },
  { code: '+61', country: 'Australia', nameAr: 'أستراليا', flag: '🇦🇺', iso: 'AU' },
  { code: '+65', country: 'Singapore', nameAr: 'سنغافورة', flag: '🇸🇬', iso: 'SG' },
  { code: '+41', country: 'Switzerland', nameAr: 'سويسرا', flag: '🇨🇭', iso: 'CH' },
  { code: '+60', country: 'Malaysia', nameAr: 'ماليزيا', flag: '🇲🇾', iso: 'MY' },
  { code: '+212', country: 'Morocco', nameAr: 'المغرب', flag: '🇲🇦', iso: 'MA' },
  { code: '+964', country: 'Iraq', nameAr: 'العراق', flag: '🇮🇶', iso: 'IQ' },
  { code: '+34', country: 'Spain', nameAr: 'إسبانيا', flag: '🇪🇸', iso: 'ES' },
  { code: '+81', country: 'Japan', nameAr: 'اليابان', flag: '🇯🇵', iso: 'JP' },
  { code: '+86', country: 'China', nameAr: 'الصين', flag: '🇨🇳', iso: 'CN' }
];

const CountryCodeSelector = ({
  selectedCode = '+971',
  onChange,
  className = '',
  buttonClassName = '',
  isRTL = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef(null);

  const activeCountry = COUNTRY_CODES.find(c => c.code === selectedCode) || COUNTRY_CODES[0];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const filteredCountries = COUNTRY_CODES.filter(c => 
    c.country.toLowerCase().includes(search.toLowerCase()) ||
    c.nameAr.includes(search) ||
    c.code.includes(search) ||
    c.iso.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={`relative inline-block ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-3 py-2.5 rounded-[14px] border border-gold-border/30 bg-surface-container-low hover:bg-cream-parchment text-charcoal-noir font-body-sm text-sm transition-all shadow-2xs active:scale-[0.98] select-none ${buttonClassName}`}
        title="Select Country Code"
        aria-label="Select Country Code"
      >
        <span className="text-base leading-none">{activeCountry.flag}</span>
        <span className="font-semibold text-charcoal-noir" dir="ltr">{activeCountry.code}</span>
        <span className={`material-symbols-outlined text-[16px] text-charcoal-muted transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
          expand_more
        </span>
      </button>

      {isOpen && (
        <div 
          className={`absolute z-50 top-full mt-1.5 w-72 max-h-80 bg-surface-bright rounded-[14px] shadow-2xl border border-gold-border/40 py-2 flex flex-col animate-in fade-in zoom-in-95 duration-150 ${
            isRTL ? 'right-0' : 'left-0'
          }`}
        >
          {/* Search Input */}
          <div className="px-3 pb-2 border-b border-gold-border/20">
            <div className="flex items-center gap-2 px-2.5 py-1.5 bg-cream-parchment rounded-[10px] border border-gold-border/30 text-xs">
              <span className="material-symbols-outlined text-[16px] text-charcoal-muted">search</span>
              <input
                type="text"
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search country or code..."
                className="w-full bg-transparent focus:outline-none text-charcoal-noir placeholder-charcoal-muted text-xs"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="text-charcoal-muted hover:text-burgundy-royal"
                >
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              )}
            </div>
          </div>

          {/* List of Countries */}
          <div className="overflow-y-auto max-h-60 divide-y divide-gold-border/10">
            {filteredCountries.length === 0 ? (
              <div className="py-4 text-center text-xs text-charcoal-muted">
                No matching country found
              </div>
            ) : (
              filteredCountries.map((c) => {
                const isSelected = c.code === activeCountry.code;
                return (
                  <button
                    key={`${c.iso}-${c.code}`}
                    type="button"
                    onClick={() => {
                      onChange(c.code, c);
                      setIsOpen(false);
                      setSearch('');
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-left hover:bg-gold-fill-soft transition-colors cursor-pointer text-xs ${
                      isSelected ? 'bg-burgundy-royal/10 font-bold' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-base shrink-0">{c.flag}</span>
                      <span className="truncate text-charcoal-noir">{c.country}</span>
                    </div>
                    <span className="font-mono text-xs text-gold-burnished font-semibold ml-2 shrink-0" dir="ltr">
                      {c.code}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CountryCodeSelector;
