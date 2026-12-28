import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../../context/CartContext';
import { useLocalization } from '../../context/LocalizationContext';
import { useCoupons } from '../../hooks/useCoupons';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useStorefrontSettings } from '../../hooks/useStorefrontSettings';
import { calculateOrderPricing } from '../../utils/productHelpers';
import { clearPendingBuyNowItem, getCartItemKey } from '../../utils/checkoutSession';

const getEffectiveUnitPrice = (item) => {
  const price = Number(item?.price) || 0;
  const discountPrice = Number(item?.discountPrice);
  if (Number.isFinite(discountPrice) && discountPrice > 0 && discountPrice < price) {
    return discountPrice;
  }
  return price;
};

const Cart = () => {
  const navigate = useNavigate();
  const {
    cartItems,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    updateQuantity,
    removeFromCart,
    clearCart
  } = useCart();
  const { formatPrice } = useLocalization();
  const { validateCoupon } = useCoupons();
  const { content } = useSiteContent();
  const { settings } = useStorefrontSettings();

  const [couponCode, setCouponCode] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const commerce = content?.commerce || {};
  const taxLabel = commerce.taxLabel || 'Estimated Tax';

  const itemsSubtotal = useMemo(() => {
    return (cartItems || []).reduce(
      (sum, item) => sum + getEffectiveUnitPrice(item) * Math.max(1, Number(item.quantity) || 1),
      0
    );
  }, [cartItems]);

  const pricing = useMemo(() => {
    return calculateOrderPricing({
      items: cartItems,
      itemsSubtotal,
      appliedCoupon,
      commerce,
      integrations: content?.integrations?.enableFreeShippingThreshold === false
        ? { ...content?.integrations, freeShippingThreshold: Infinity }
        : content?.integrations,
      settings
    });
  }, [cartItems, itemsSubtotal, appliedCoupon, commerce, content?.integrations, settings]);

  const hasFreeShippingThreshold = Number.isFinite(pricing.freeShippingThreshold) && pricing.freeShippingThreshold > 0;
  const remainingForFreeShipping = hasFreeShippingThreshold
    ? Math.max(0, pricing.freeShippingThreshold - pricing.effectiveSubtotal)
    : 0;
  const freeShippingProgress = hasFreeShippingThreshold
    ? Math.min(100, Math.round((pricing.effectiveSubtotal / pricing.freeShippingThreshold) * 100))
    : 100;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const trimmed = couponCode.trim();
    if (!trimmed) {
      toast.error('Please enter a promo code.');
      return;
    }
    setApplyingCoupon(true);
    try {
      const result = validateCoupon(trimmed, pricing.itemsSubtotal);
      if (result?.valid && result?.coupon) {
        applyCoupon(result.coupon);
        setCouponCode('');
        toast.success(result.message || `Promo code ${result.coupon.code} applied.`);
      } else {
        toast.error(result?.message || 'Invalid or expired promo code.');
      }
    } catch (err) {
      toast.error(err?.message || 'Unable to apply promo code.');
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleProceedToCheckout = () => {
    clearPendingBuyNowItem();
    navigate('/checkout', { state: { fromCart: true, appliedCoupon } });
  };

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="bg-white text-[#111111] font-sans min-h-[65vh] flex flex-col items-center justify-center px-4 py-20 text-center">
        <span className="material-symbols-outlined text-[48px] text-[#999999] mb-4">shopping_bag</span>
        <h1 className="text-2xl font-normal tracking-tight mb-2">Your cart is empty</h1>
        <p className="text-sm text-[#666666] mb-8 max-w-md">
          Explore our latest elevated essentials, heavyweight tees, hoodies, and outerwear.
        </p>
        <Link
          to="/collections"
          className="inline-block bg-black text-white text-xs font-medium uppercase tracking-[0.14em] px-8 py-3.5 hover:bg-[#222222] transition-colors"
        >
          CONTINUE SHOPPING
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white text-[#111111] font-sans min-h-[70vh]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
        {/* Top Bar */}
        <div className="flex items-center justify-between pb-6 mb-8 border-b border-[#EEEEEE]">
          <div>
            <Link
              to="/collections"
              className="text-xs uppercase tracking-[0.12em] text-[#666666] hover:text-black"
            >
              ← Continue Shopping
            </Link>
            <h1 className="text-2xl sm:text-3xl font-normal tracking-tight mt-2">Your Cart</h1>
          </div>
          <button
            type="button"
            onClick={clearCart}
            className="text-xs uppercase tracking-[0.1em] text-[#666666] hover:text-black underline cursor-pointer"
          >
            Clear Cart
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            {cartItems.map((item) => {
              const key = getCartItemKey(item);
              const sizeLabel = item.selectedSize || item.variantLabel || 'M';
              const unitPrice = getEffectiveUnitPrice(item);
              const qty = Math.max(1, Number(item.quantity) || 1);
              const lineTotal = unitPrice * qty;
              return (
                <div
                  key={key}
                  className="flex gap-4 sm:gap-6 p-4 border border-[#EEEEEE] bg-white items-center"
                >
                  <Link
                    to={`/products/${item.baseProductId || item.id}`}
                    className="w-20 h-24 sm:w-24 sm:h-28 bg-[#F9F9F9] shrink-0 overflow-hidden"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/products/${item.baseProductId || item.id}`}
                      className="text-sm sm:text-base font-medium text-[#111111] hover:underline line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-[#666666] mt-1">
                      Size: <span className="font-medium text-[#111111]">{sizeLabel}</span>
                      {item.colorway ? ` • ${item.colorway}` : ''}
                    </p>
                    <div className="flex items-baseline gap-2 mt-2">
                      <p className="text-sm font-medium text-[#111111]">
                        {formatPrice(unitPrice)}
                      </p>
                      {qty > 1 && (
                        <span className="text-xs text-[#666666]">
                          ({formatPrice(lineTotal)} total)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quantity Stepper & Remove */}
                  <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
                    <div className="flex items-center border border-[#D4D4D4] h-9">
                      <button
                        type="button"
                        onClick={() => updateQuantity(key, Math.max(1, qty - 1))}
                        aria-label="Decrease quantity"
                        className="w-8 h-full flex items-center justify-center hover:bg-[#F5F5F5] cursor-pointer"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-xs font-medium">{qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(key, qty + 1)}
                        aria-label="Increase quantity"
                        className="w-8 h-full flex items-center justify-center hover:bg-[#F5F5F5] cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        removeFromCart(key);
                        toast.success(`Removed ${item.name} from cart.`);
                      }}
                      aria-label="Remove item"
                      className="text-[#757575] hover:text-black p-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Promo Code */}
            <div className="pt-2 max-w-md space-y-2.5">
              {appliedCoupon ? (
                <div className="flex items-center justify-between px-3.5 py-2.5 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">local_offer</span>
                    <span>
                      Code <strong className="font-mono uppercase">{appliedCoupon.code}</strong> applied
                      {pricing.effectiveDiscount > 0 ? ` (−${formatPrice(pricing.effectiveDiscount)})` : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="uppercase tracking-[0.08em] font-medium underline hover:text-emerald-700 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Enter promo code"
                    className="flex-1 border border-[#D4D4D4] px-3.5 py-2.5 text-sm focus:outline-none focus:border-black"
                  />
                  <button
                    type="submit"
                    disabled={applyingCoupon}
                    className="bg-black text-white text-xs font-medium uppercase tracking-[0.12em] px-6 py-2.5 hover:bg-[#222222] disabled:opacity-50 cursor-pointer"
                  >
                    {applyingCoupon ? 'Applying...' : 'Apply'}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-4 bg-[#F9F9F9] border border-[#EEEEEE] p-6 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] pb-3 border-b border-[#E5E5E5]">
              Order Summary
            </h2>

            {hasFreeShippingThreshold && (
              <div className="space-y-1.5 pb-1">
                <p className="text-xs text-[#444444]">
                  {remainingForFreeShipping > 0
                    ? <>Add <span className="font-medium text-[#111111]">{formatPrice(remainingForFreeShipping)}</span> more for free shipping.</>
                    : <span className="text-emerald-700 font-medium">You have unlocked free shipping.</span>}
                </p>
                <div className="w-full h-1.5 bg-[#E5E5E5] overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${remainingForFreeShipping > 0 ? 'bg-black' : 'bg-emerald-600'}`}
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#666666]">
                  Subtotal ({pricing.totalItemCount} {pricing.totalItemCount === 1 ? 'item' : 'items'})
                </span>
                <span className="font-medium">{formatPrice(pricing.itemsSubtotal)}</span>
              </div>
              {pricing.effectiveDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo Discount{appliedCoupon?.code ? ` (${appliedCoupon.code})` : ''}</span>
                  <span>−{formatPrice(pricing.effectiveDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#666666]">Shipping</span>
                <span className="font-medium">
                  {pricing.shippingCost > 0 ? formatPrice(pricing.shippingCost) : 'Free'}
                </span>
              </div>
              {pricing.taxEnabled && pricing.vat > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#666666]">
                    {taxLabel}{pricing.taxRatePercent > 0 ? ` (${pricing.taxRatePercent}%)` : ''}
                  </span>
                  <span className="font-medium">{formatPrice(pricing.vat)}</span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#E5E5E5] space-y-1">
              <div className="flex justify-between items-baseline">
                <span className="text-sm font-semibold uppercase tracking-wider">Total</span>
                <span className="text-xl font-medium text-[#111111]">{formatPrice(pricing.totalPayable)}</span>
              </div>
              {pricing.totalSavings > 0 && (
                <p className="text-xs text-emerald-700 text-right">
                  You save {formatPrice(pricing.totalSavings)} on this order
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="w-full h-12 bg-black text-white text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#222222] transition-colors cursor-pointer"
            >
              PROCEED TO CHECKOUT
            </button>

            <div className="pt-3 space-y-1.5 text-xs text-[#666666]">
              <p>✓ {content?.policies?.returnPolicy || '14-day hassle-free size exchange & returns'}</p>
              <p>✓ {content?.policies?.shippingPolicy || 'Dispatched within 24–48 hours with tracked delivery'}</p>
              <p>✓ {content?.policies?.qualityGuarantee || '100% secure encrypted checkout'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
