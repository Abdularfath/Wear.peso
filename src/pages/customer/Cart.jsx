import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useCoupons } from '../../hooks/useCoupons';
import { useLocalization } from '../../context/LocalizationContext';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useStorefrontSettings } from '../../hooks/useStorefrontSettings';
import { DEFAULT_CART_TRUST_ITEMS } from '../../data/storeDefaults';
import { calculateOrderPricing } from '../../utils/productHelpers';
import { getOptimizedImageUrl } from '../../services/cloudinary';
import { clearPendingBuyNowItem } from '../../utils/checkoutSession';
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
  const { formatPrice, t } = useLocalization();
  const { content } = useSiteContent();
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

  const cartTrustItems = (
    Array.isArray(content?.guarantees?.cartTrustItems) && content.guarantees.cartTrustItems.length > 0
      ? content.guarantees.cartTrustItems
      : DEFAULT_CART_TRUST_ITEMS
  ).filter(item => item && item.isActive !== false && item.text);

  const commerce = content?.commerce || {};
  const taxLabel = commerce.taxLabel || 'Tax / VAT';
  const isThresholdEnabled = content?.integrations?.enableFreeShippingThreshold !== false;
  const pricing = calculateOrderPricing({
    items: cartItems,
    itemsSubtotal: cartTotal,
    appliedCoupon,
    commerce,
    integrations: isThresholdEnabled ? content?.integrations : { ...content?.integrations, freeShippingThreshold: Infinity },
    settings
  });
  const {
    taxEnabled,
    taxRatePercent,
    vat: estimatedTax,
    shippingCost: estimatedShipping,
    totalPayable: grandTotal
  } = pricing;

  return (
    <div className="bg-white text-[#111111] min-h-screen pb-32 font-sans" dir="ltr">
      {/* Top Advisory Bar */}
      <div className="border-b border-[#E5E5E5] bg-[#F6F6F6] py-2.5">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center justify-between text-xs text-[#555555]">
          <Link to="/collections" className="hover:text-black flex items-center gap-1.5 uppercase font-medium">
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            <span>Continue Browsing</span>
          </Link>
          <div className="flex items-center gap-1 text-[#111827] text-xs font-semibold uppercase">
            <span className="material-symbols-outlined text-sm">lock</span>
            <span>{commerce.cartTopNotice || '256-Bit Escrow & Insured Delivery Guarantee'}</span>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8">
        {/* Editorial Heading */}
        <div className="text-center pb-6 border-b border-[#E5E5E5]">
          <span className="text-xs uppercase tracking-[0.2em] font-bold text-[#8B5A2B] block mb-1">
            {content?.identity?.name ? content.identity.name.toUpperCase() : 'YOUR STORE'}
          </span>
          <h1 className="font-caslon text-3xl sm:text-4xl text-[#111111] font-normal">
            {commerce.cartTitle || 'Your Bag'}
          </h1>
          <p className="text-[#666666] text-xs sm:text-sm mt-1">
            {commerce.cartSubtitle || 'Certified timepieces reserved with mechanical warranty and insured express delivery.'}
          </p>
        </div>

        {cartItems.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-start">
            
            {/* Left 8 Cols: Watch Items List */}
            <div className="lg:col-span-8 space-y-4">
              {/* Items List */}
              <div className="space-y-3">
                {cartItems.map((item) => {
                  const itemKey = item.cartKey || item.id;
                  return (
                  <div
                    key={itemKey}
                    className="bg-white border border-[#EAEAEA] p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:gap-6 items-start sm:items-center justify-between rounded-[2px] shadow-2xs"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <Link
                        to={`/products/${item.baseProductId || item.id}`}
                        className="w-20 h-20 sm:w-24 sm:h-24 bg-[#F8F8F8] border border-[#EAEAEA] shrink-0 p-2 flex items-center justify-center group rounded-[2px]"
                      >
                        <img
                          src={getOptimizedImageUrl(item.imageUrl)}
                          alt={item.name}
                          style={{ imageRendering: '-webkit-optimize-contrast' }}
                          className="w-full h-full object-contain filter drop-shadow-xs group-hover:scale-105 transition-transform"
                        />
                      </Link>

                      <div className="min-w-0">
                        <span className="text-[#8B5A2B] text-[10px] uppercase tracking-wider block font-bold">
                          {item.brand || content?.identity?.name || 'ZSW Watches'}
                        </span>
                        <Link
                          to={`/products/${item.baseProductId || item.id}`}
                          className="font-caslon text-base text-[#111111] hover:text-[#8B5A2B] transition-colors truncate block font-medium"
                        >
                          {item.name}
                        </Link>
                        <div className="text-xs text-[#666666] mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span>Ref. {item.referenceNumber || item.sku || '1916'}</span>
                          {item.variantLabel && <span className="text-[#111111] font-medium">• {item.variantLabel}</span>}
                          {!item.variantLabel && item.caseSize && <span>• {item.caseSize}</span>}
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
                            onClick={() => updateQuantity(itemKey, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="w-8 h-8 flex items-center justify-center text-[#555555] hover:text-black cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-8 text-center text-xs font-semibold text-black">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(itemKey, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="w-8 h-8 flex items-center justify-center text-[#555555] hover:text-black cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        {confirmDeleteId === itemKey ? (
                          <div className="flex items-center gap-1 text-[10px]">
                            <button
                              type="button"
                              onClick={() => {
                                removeFromCart(itemKey);
                                setConfirmDeleteId(null);
                                toast.success('Removed from vault bag');
                              }}
                              className="px-2 py-1 bg-rose-700 text-white uppercase rounded-[2px] cursor-pointer"
                            >
                              Remove
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 bg-gray-200 text-gray-700 uppercase rounded-[2px] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(itemKey)}
                            aria-label="Remove timepiece"
                            className="text-gray-500 hover:text-rose-600 p-1.5 cursor-pointer"
                            title="Remove timepiece"
                          >
                            <span className="material-symbols-outlined text-base">delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  );
                })}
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
                    <span className="text-[#595959]">
                      ({appliedCoupon.discountType === 'percentage'
                        ? `${appliedCoupon.discountValue}% OFF`
                        : `${formatPrice(appliedCoupon.discountValue)} OFF`})
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-xs text-rose-600 hover:underline ml-2 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2 w-full sm:w-auto">
                    <input
                      type="text"
                      placeholder="e.g. VIP2026"
                      aria-label="Collector promo voucher code"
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

              {isThresholdEnabled && pricing.freeShippingThreshold > 0 && (
                <div className="bg-white border border-[#E5E5E2] rounded px-3.5 py-2.5 text-[11px] space-y-1">
                  {cartTotal >= pricing.freeShippingThreshold ? (
                    <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                      <span className="material-symbols-outlined text-[16px]">verified</span>
                      <span>You&apos;ve unlocked Complimentary Insured Shipping!</span>
                    </div>
                  ) : (
                    <div className="text-[#595959]">
                      Add <strong className="text-[#111111]">{formatPrice(pricing.freeShippingThreshold - cartTotal)}</strong> more for <strong className="text-[#111111]">Complimentary Insured Shipping</strong>
                    </div>
                  )}
                  {content?.integrations?.shippingNotice && (
                    <p className="text-[10px] text-[#64748B]">{content.integrations.shippingNotice}</p>
                  )}
                </div>
              )}

              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-[#595959]">
                  <span>Vault Subtotal</span>
                  <span className="text-black font-semibold">{formatPrice(cartTotal)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#8B5A2B] font-semibold">
                    <span>Collector Discount</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-[#595959]">
                  <span>Insured Transit</span>
                  <span className={estimatedShipping === 0 ? 'text-slate-800 font-bold uppercase' : 'text-black font-semibold'}>
                    {estimatedShipping === 0 ? 'FREE' : formatPrice(estimatedShipping)}
                  </span>
                </div>

                {taxEnabled && (
                  <div className="flex justify-between text-[#595959]">
                    <span>{`${taxLabel} (${taxRatePercent}%)`}</span>
                    <span className="text-black font-semibold">{formatPrice(estimatedTax)}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-[#E5E5E5] flex justify-between items-baseline">
                  <span className="text-sm text-[#111111] uppercase tracking-wider font-semibold">Total Due</span>
                  <span className="font-sans text-2xl text-[#111111] font-bold">
                    {formatPrice(grandTotal)}
                  </span>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                type="button"
                onClick={() => {
                  clearPendingBuyNowItem();
                  navigate('/checkout', { state: { fromCart: true } });
                }}
                className="w-full py-3.5 bg-[#111827] hover:bg-black text-white font-semibold text-xs uppercase tracking-[0.16em] transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm rounded-[2px]"
              >
                <span className="material-symbols-outlined text-base">lock</span>
                <span>{commerce.cartCheckoutCta || 'PROCEED TO CHECKOUT'}</span>
              </button>

              {/* Dynamic Trust Strip (Editable in Admin -> Guarantees & Badges) */}
              {cartTrustItems.length > 0 && (
                <div className="pt-3 border-t border-[#E5E5E5] space-y-2 text-[11px] text-[#666666]">
                  {cartTrustItems.map((item, idx) => (
                    <div key={item.id || idx} className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[#111827] text-sm">{item.icon || 'verified'}</span>
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-20 max-w-md mx-auto">
            <span className="material-symbols-outlined text-[64px] text-gray-400 mb-3">watch</span>
            <h2 className="font-caslon text-2xl text-[#111111] mb-2">{commerce.cartEmptyTitle || 'Your Bag is Empty'}</h2>
            <p className="text-xs text-[#666666] mb-6 leading-relaxed">
              {commerce.cartEmptySubtitle || 'Explore our master collection of certified timepieces and rare horological pieces.'}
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
