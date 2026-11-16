import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useCoupons } from '../../hooks/useCoupons';
import { useLocalization } from '../../context/LocalizationContext';
import { useStorefrontSettings } from '../../hooks/useStorefrontSettings';
import { useSiteContent } from '../../hooks/useSiteContent';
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
  const { content } = useSiteContent();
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
    <div className="bg-white text-[#111111] min-h-screen pb-32 font-sans" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Top Advisory Bar */}
      <div className="border-b border-[#E5E5E5] bg-[#F6F6F6] py-2.5">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center justify-between text-xs text-[#555555]">
          <Link to="/collections" className="hover:text-black flex items-center gap-1.5 uppercase font-medium">
            <span className="material-symbols-outlined text-sm">{isRTL ? 'arrow_forward' : 'arrow_back'}</span>
            <span>{isRTL ? 'مواصلة استعراض الساعات' : 'Continue Browsing'}</span>
          </Link>
          <div className="flex items-center gap-1 text-[#111827] text-xs font-semibold uppercase">
            <span className="material-symbols-outlined text-sm">lock</span>
            <span>256-Bit Escrow & Armored Transit Guarantee</span>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8">
        {/* Editorial Heading */}
        <div className="text-center pb-6 border-b border-[#E5E5E5]">
          <span className="text-xs uppercase tracking-[0.2em] font-bold text-[#8B5A2B] block mb-1">
            {content?.identity?.name ? content.identity.name.toUpperCase() : '[YOUR STORE]'}
          </span>
          <h1 className="font-caslon text-3xl sm:text-4xl text-[#111111] font-normal">
            {isRTL ? 'حقيبة المقتنيات المعتمدة' : 'Your Vault Bag'}
          </h1>
          <p className="text-[#666666] text-xs sm:text-sm mt-1">
            Certified pre-owned timepieces reserved with 2-year warranty and fully insured express delivery.
          </p>
        </div>

        {cartItems.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-start">
            
            {/* Left 8 Cols: Watch Items List */}
            <div className="lg:col-span-8 space-y-4">
              {/* Armored Transit Progress Bar */}
              <div className="bg-[#F8F8F7] border border-[#EAEAEA] p-4 sm:p-5 rounded-[2px]">
                <div className="flex items-center justify-between text-xs mb-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#111827] text-base">local_shipping</span>
                    <span className="text-[#111111] font-medium">Fully Insured Armored Courier</span>
                  </div>
                  <span className="text-[#111827] font-bold">
                    {cartTotal >= FREE_SHIPPING_THRESHOLD ? 'COMPLIMENTARY' : `${Math.round(progressPercent)}%`}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#E5E5E5] overflow-hidden rounded-full">
                  <div
                    className="h-full bg-[#111827] transition-all duration-500 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
                <div className="flex justify-between items-center text-[11px] text-[#666666] mt-2">
                  <span>Current Bag: <strong className="text-black">{formatPrice(cartTotal)}</strong></span>
                  <span>
                    {cartTotal >= FREE_SHIPPING_THRESHOLD
                      ? '✓ Fully Insured Overnight Delivery Included'
                      : `Add ${formatPrice(FREE_SHIPPING_THRESHOLD - cartTotal)} for Complimentary Courier`}
                  </span>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-[#EAEAEA] p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-6 items-start sm:items-center justify-between rounded-[2px] shadow-2xs"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <Link
                        to={`/products/${item.baseProductId || item.id}`}
                        className="w-20 h-20 sm:w-24 sm:h-24 bg-[#F8F8F8] border border-[#EAEAEA] shrink-0 p-2 flex items-center justify-center group rounded-[2px]"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-contain filter drop-shadow-xs group-hover:scale-105 transition-transform"
                        />
                      </Link>

                      <div className="min-w-0">
                        <span className="text-[#8B5A2B] text-[10px] uppercase tracking-wider block font-bold">
                          {item.brand || content?.identity?.name || '[YOUR STORE]'}
                        </span>
                        <Link
                          to={`/products/${item.baseProductId || item.id}`}
                          className="font-caslon text-base text-[#111111] hover:text-[#8B5A2B] transition-colors truncate block font-medium"
                        >
                          {isRTL && item.arabicName ? item.arabicName : item.name}
                        </Link>
                        <div className="text-xs text-[#666666] mt-1 space-x-2">
                          <span>Ref. {item.referenceNumber || item.sku || '1916'}</span>
                          {item.caseSize && <span>• {item.caseSize}</span>}
                          {item.condition && <span className="text-[#8B5A2B] font-medium">• {item.condition}</span>}
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#EAEAEA]">
                      <div className="text-right">
                        <span className="font-sans text-lg text-[#111111] font-bold block">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                        {item.quantity > 1 && (
                          <span className="text-[11px] text-[#666666]">
                            ({formatPrice(item.price)} each)
                          </span>
                        )}
                      </div>

                      {/* Quantity Controls & Delete */}
                      <div className="flex items-center gap-3">
                        <div className="flex items-center bg-[#F8F8F7] border border-[#D1D5DB] rounded-[2px]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center text-[#555555] hover:text-black"
                          >
                            -
                          </button>
                          <span className="w-8 text-center text-xs font-semibold text-black">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center text-[#555555] hover:text-black"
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
                              className="px-2 py-1 bg-rose-700 text-white uppercase rounded-[2px]"
                            >
                              Remove
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 bg-gray-200 text-gray-700 uppercase rounded-[2px]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="text-gray-400 hover:text-rose-600 p-1"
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
              <div className="bg-[#F8F8F7] border border-[#EAEAEA] p-4 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-[2px]">
                <div className="flex items-center gap-2 text-xs">
                  <span className="material-symbols-outlined text-[#111827] text-base">loyalty</span>
                  <span className="uppercase tracking-wider font-semibold text-[#111111]">Collector Voucher</span>
                </div>

                {appliedCoupon ? (
                  <div className="flex items-center gap-3 bg-[#F4F4F3] border border-[#E5E5E2] px-3 py-1.5 text-xs rounded-[2px]">
                    <span className="text-[#111827] font-bold font-blanka">{appliedCoupon.code}</span>
                    <span className="text-[#64748B]">({appliedCoupon.discountValue}% OFF)</span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-xs text-rose-600 hover:underline ml-2"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2 w-full sm:w-auto">
                    <input
                      type="text"
                      placeholder="e.g. VIP2026"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="bg-white border border-[#D1D5DB] px-3 py-1.5 text-xs text-black uppercase outline-none focus:border-[#111827] rounded-[2px]"
                    />
                    <button
                      type="submit"
                      disabled={isValidating || !couponInput.trim()}
                      className="px-4 py-1.5 bg-[#111111] text-white font-semibold text-xs uppercase tracking-wider hover:bg-[#333333] disabled:opacity-50 cursor-pointer rounded-[2px]"
                    >
                      Apply
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Right 4 Cols: Order Summary & Checkout Call-to-Action */}
            <div className="lg:col-span-4 bg-[#F8F8F7] border border-[#EAEAEA] p-6 space-y-5 lg:sticky lg:top-28 rounded-[2px]">
              <h3 className="font-caslon text-base text-[#111111] uppercase tracking-wider border-b border-[#E5E5E5] pb-3">
                Order Summary
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-[#666666]">
                  <span>Vault Subtotal</span>
                  <span className="text-black font-semibold">{formatPrice(cartTotal)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#8B5A2B] font-semibold">
                    <span>Collector Discount</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-[#666666]">
                  <span>Insured Armored Courier</span>
                  <span className="text-[#111827] font-semibold">
                    {cartTotal >= FREE_SHIPPING_THRESHOLD ? 'FREE' : formatPrice(150)}
                  </span>
                </div>

                <div className="flex justify-between text-[#666666]">
                  <span>Sales Tax / VAT</span>
                  <span className="text-black">Included</span>
                </div>

                <div className="pt-3 border-t border-[#E5E5E5] flex justify-between items-baseline">
                  <span className="text-sm text-[#111111] uppercase tracking-wider font-semibold">Total Due</span>
                  <span className="font-sans text-2xl text-[#111111] font-bold">
                    {formatPrice(finalTotal)}
                  </span>
                </div>
              </div>

              {/* Affirm Financing Callout */}
              <div className="bg-white border border-[#EAEAEA] p-3 text-center text-xs rounded-[2px]">
                <span className="text-[#555555]">Starting at <strong className="text-black font-semibold">{formatPrice(affirmMonthly)}/mo</strong> with Affirm</span>
              </div>

              {/* Checkout Button */}
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full py-3.5 bg-[#111827] hover:bg-black text-white font-semibold text-xs uppercase tracking-[0.16em] transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm rounded-[2px]"
              >
                <span className="material-symbols-outlined text-base">lock</span>
                <span>{isRTL ? 'إتمام الشراء الآمن' : 'PROCEED TO CHECKOUT'}</span>
              </button>

              {/* Trust Strip */}
              <div className="pt-3 border-t border-[#E5E5E5] space-y-2 text-[11px] text-[#666666]">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#111827] text-sm">verified</span>
                  <span>2-Year Global Mechanical Warranty</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#111827] text-sm">security</span>
                  <span>100% Insured Against Loss or Damage</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#111827] text-sm">replay</span>
                  <span>7-Day Return Policy for Unworn Items</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 max-w-md mx-auto">
            <span className="material-symbols-outlined text-[64px] text-gray-400 mb-3">watch</span>
            <h2 className="font-caslon text-2xl text-[#111111] mb-2">Your Vault Bag is Empty</h2>
            <p className="text-xs text-[#666666] mb-6 leading-relaxed">
              Explore our master collection of certified pre-owned timepieces from Rolex, Patek Philippe, Audemars Piguet, and F.P. Journe.
            </p>
            <Link
              to="/collections"
              className="inline-block px-8 py-3.5 bg-[#111111] hover:bg-[#333333] text-white font-semibold text-xs uppercase tracking-[0.16em] transition-colors rounded-[2px]"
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
