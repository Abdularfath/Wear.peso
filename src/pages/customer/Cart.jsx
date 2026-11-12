import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useCoupons } from '../../hooks/useCoupons';
import { useLocalization } from '../../context/LocalizationContext';
import { useStorefrontSettings } from '../../hooks/useStorefrontSettings';
import toast from 'react-hot-toast';

const Cart = () => {
  const {
    cartItems,
    cartTotal,
    updateQuantity,
    removeFromCart,
    appliedCoupon,
    discountAmount,
    finalTotal,
    applyCoupon,
    removeCoupon
  } = useCart();
  const { validateCoupon, coupons } = useCoupons();
  const { formatPrice, t, isRTL } = useLocalization();
  const { settings } = useStorefrontSettings();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Real-time verification: Clear deleted or deactivated coupons
  useEffect(() => {
    if (appliedCoupon?.code && coupons && coupons.length > 0) {
      const validation = validateCoupon(appliedCoupon.code, cartTotal);
      if (!validation.valid) {
        applyCoupon(null);
        toast.error(`Coupon Notice: ${validation.message}`);
      }
    }
  }, [coupons, appliedCoupon?.code, cartTotal]);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setIsValidating(true);
    const res = validateCoupon(couponInput, cartTotal);
    setIsValidating(false);
    if (res.valid) {
      applyCoupon(res.coupon);
      toast.success(res.message);
      setCouponInput('');
    } else {
      toast.error(res.message);
    }
  };

  const FREE_SHIPPING_THRESHOLD = Number(settings?.freeShippingThreshold) || 1000;
  const progressPercent = Math.min(100, (cartTotal / FREE_SHIPPING_THRESHOLD) * 100);
  const affirmMonthly = Math.round(finalTotal / 24);

  return (
    <div className="bg-[#0B0C10] text-[#E8E6E3] min-h-screen pb-32" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Top Advisory Bar */}
      <div className="border-b border-[#1F2228] bg-[#141519] py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs">
          <Link to="/collections" className="text-[#8E8E93] hover:text-[#C5A880] flex items-center gap-2 font-mono uppercase tracking-wider">
            <span className="material-symbols-outlined text-sm">{isRTL ? 'arrow_forward' : 'arrow_back'}</span>
            <span>{isRTL ? 'مواصلة استعراض الساعات' : 'Continue Horological Browsing'}</span>
          </Link>
          <div className="flex items-center gap-1.5 text-[#C5A880] font-mono text-[11px] uppercase tracking-wider">
            <span className="material-symbols-outlined text-sm">lock</span>
            <span>256-Bit Escrow & Armored Transit Guarantee</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Editorial Heading */}
        <div className="text-center pb-8 border-b border-[#1F2228]">
          <span className="text-[#C5A880] font-mono text-xs uppercase tracking-[0.25em] block mb-1">
            THE 1916 COMPANY
          </span>
          <h1 className="font-['Cinzel',serif] text-3xl sm:text-4xl text-white font-normal">
            {isRTL ? 'حقيبة المقتنيات المعتمدة' : 'Your Collector Vault Bag'}
          </h1>
          <p className="text-[#8E8E93] text-xs sm:text-sm mt-2">
            Certified pre-owned timepieces reserved with 2-year warranty and fully insured express delivery.
          </p>
        </div>

        {cartItems.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-start">
            
            {/* Left 8 Cols: Watch Items List */}
            <div className="lg:col-span-8 space-y-4">
              {/* Armored Transit Progress Bar */}
              <div className="bg-[#141519] border border-[#242730] p-4 sm:p-5">
                <div className="flex items-center justify-between text-xs mb-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#C5A880] text-base">local_shipping</span>
                    <span className="text-white font-medium">Fully Insured Armored Courier</span>
                  </div>
                  <span className="text-[#C5A880] font-mono font-bold">
                    {cartTotal >= FREE_SHIPPING_THRESHOLD ? 'COMPLIMENTARY' : `${Math.round(progressPercent)}%`}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#0B0C10] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#C5A880] to-emerald-400 transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
                <div className="flex justify-between items-center text-[11px] text-[#8E8E93] font-mono mt-2">
                  <span>Current Bag: <strong className="text-white">{formatPrice(cartTotal)}</strong></span>
                  <span>
                    {cartTotal >= FREE_SHIPPING_THRESHOLD
                      ? '✓ Fully Insured Overnight Delivery Included'
                      : `Add ${formatPrice(FREE_SHIPPING_THRESHOLD - cartTotal)} for Complimentary Overnight Armored Transit`}
                  </span>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#141519] border border-[#242730] p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-6 items-start sm:items-center justify-between"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <Link
                        to={`/products/${item.baseProductId || item.id}`}
                        className="w-20 h-20 sm:w-24 sm:h-24 bg-[#0B0C10] border border-[#242730] shrink-0 p-2 flex items-center justify-center group"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-contain filter drop-shadow-md group-hover:scale-105 transition-transform"
                        />
                      </Link>

                      <div className="min-w-0">
                        <span className="text-[#C5A880] font-['Cinzel',serif] text-[10px] uppercase tracking-wider block font-bold">
                          {item.brand || 'THE 1916 COMPANY'}
                        </span>
                        <Link
                          to={`/products/${item.baseProductId || item.id}`}
                          className="font-['Cinzel',serif] text-sm text-white hover:text-[#C5A880] transition-colors truncate block"
                        >
                          {isRTL && item.arabicName ? item.arabicName : item.name}
                        </Link>
                        <div className="text-xs text-[#8E8E93] font-mono mt-1 space-x-2">
                          <span>Ref. {item.referenceNumber || item.sku || '1916'}</span>
                          {item.caseSize && <span>• {item.caseSize}</span>}
                          {item.condition && <span className="text-emerald-400">• {item.condition}</span>}
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#242730]">
                      <div className="text-right">
                        <span className="font-['Cinzel',serif] text-lg text-white font-bold block">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                        {item.quantity > 1 && (
                          <span className="text-[11px] font-mono text-[#8E8E93]">
                            ({formatPrice(item.price)} each)
                          </span>
                        )}
                      </div>

                      {/* Quantity Controls & Delete */}
                      <div className="flex items-center gap-3">
                        <div className="flex items-center bg-[#0B0C10] border border-[#242730]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center text-[#8E8E93] hover:text-white"
                          >
                            -
                          </button>
                          <span className="w-8 text-center font-mono text-xs text-white">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center text-[#8E8E93] hover:text-white"
                          >
                            +
                          </button>
                        </div>

                        {confirmDeleteId === item.id ? (
                          <div className="flex items-center gap-1 text-[10px]">
                            <button
                              type="button"
                              onClick={() => {
                                removeFromCart(item.id);
                                setConfirmDeleteId(null);
                                toast.success('Removed from vault bag');
                              }}
                              className="px-2 py-1 bg-rose-900 text-white font-mono uppercase"
                            >
                              Remove
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 bg-[#242730] text-[#8E8E93] font-mono uppercase"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="text-[#8E8E93] hover:text-rose-400 p-1"
                            title="Remove timepiece"
                          >
                            <span className="material-symbols-outlined text-base">delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo Code Voucher Box */}
              <div className="bg-[#141519] border border-[#242730] p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="material-symbols-outlined text-[#C5A880] text-base">loyalty</span>
                  <span className="font-['Cinzel',serif] uppercase tracking-wider text-white">Collector Voucher</span>
                </div>

                {appliedCoupon ? (
                  <div className="flex items-center gap-3 bg-emerald-950/60 border border-emerald-800 px-3 py-1.5 text-xs">
                    <span className="font-mono text-emerald-400 font-bold">{appliedCoupon.code}</span>
                    <span className="text-emerald-300">({appliedCoupon.discountValue}% OFF)</span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-xs text-rose-400 hover:underline ml-2"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2 w-full sm:w-auto">
                    <input
                      type="text"
                      placeholder="e.g. VIP1916"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="bg-[#0B0C10] border border-[#242730] px-3 py-1.5 text-xs text-white font-mono uppercase outline-none focus:border-[#C5A880]"
                    />
                    <button
                      type="submit"
                      disabled={isValidating || !couponInput.trim()}
                      className="px-4 py-1.5 bg-[#C5A880] text-black font-semibold text-xs uppercase tracking-wider hover:bg-[#d8be98] disabled:opacity-50 cursor-pointer"
                    >
                      Apply
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Right 4 Cols: Order Summary & Checkout Call-to-Action */}
            <div className="lg:col-span-4 bg-[#141519] border border-[#242730] p-6 space-y-5 lg:sticky lg:top-28">
              <h3 className="font-['Cinzel',serif] text-base text-white uppercase tracking-wider border-b border-[#242730] pb-3">
                Order Summary
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-[#8E8E93]">
                  <span>Vault Subtotal</span>
                  <span className="text-white font-mono">{formatPrice(cartTotal)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Collector Privilege Discount</span>
                    <span className="font-mono">-{formatPrice(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-[#8E8E93]">
                  <span>Insured Armored Courier</span>
                  <span className="text-emerald-400 font-mono">
                    {cartTotal >= FREE_SHIPPING_THRESHOLD ? 'FREE' : formatPrice(150)}
                  </span>
                </div>

                <div className="flex justify-between text-[#8E8E93]">
                  <span>Estimated Sales Tax / VAT</span>
                  <span className="text-white font-mono">Included</span>
                </div>

                <div className="pt-3 border-t border-[#242730] flex justify-between items-baseline">
                  <span className="font-['Cinzel',serif] text-sm text-white uppercase tracking-wider">Total Due</span>
                  <span className="font-['Cinzel',serif] text-2xl text-white font-bold">
                    {formatPrice(finalTotal)}
                  </span>
                </div>
              </div>

              {/* Affirm Financing Callout */}
              <div className="bg-[#0B0C10] border border-[#242730] p-3 text-center text-xs">
                <span className="text-[#8E8E93]">Starting at <strong className="text-white font-mono">{formatPrice(affirmMonthly)}/mo</strong> with Affirm</span>
              </div>

              {/* Checkout Button */}
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full py-4 bg-[#C5A880] hover:bg-[#d8be98] text-black font-semibold text-xs uppercase tracking-[0.2em] transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg"
              >
                <span className="material-symbols-outlined text-base">lock</span>
                <span>{isRTL ? 'إتمام الشراء الآمن' : 'PROCEED TO CHECKOUT'}</span>
              </button>

              {/* Trust Strip */}
              <div className="pt-4 border-t border-[#242730] space-y-2 text-[11px] text-[#8E8E93]">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#C5A880] text-sm">verified</span>
                  <span>2-Year Global Mechanical Warranty</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#C5A880] text-sm">security</span>
                  <span>100% Insured Against Loss or Damage</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#C5A880] text-sm">replay</span>
                  <span>7-Day Return Policy for Unworn Items</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 max-w-md mx-auto">
            <span className="material-symbols-outlined text-[64px] text-[#C5A880] mb-4">watch</span>
            <h2 className="font-['Cinzel',serif] text-2xl text-white mb-2">Your Vault Bag is Empty</h2>
            <p className="text-xs text-[#8E8E93] mb-6 leading-relaxed">
              Explore our master collection of certified pre-owned timepieces from Rolex, Patek Philippe, Audemars Piguet, and F.P. Journe.
            </p>
            <Link
              to="/collections"
              className="inline-block px-8 py-3.5 bg-[#C5A880] hover:bg-[#d8be98] text-black font-semibold text-xs uppercase tracking-[0.2em] transition-colors"
            >
              Explore Timepieces
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
