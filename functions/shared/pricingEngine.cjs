/**
 * Canonical Shared Order Pricing Engine
 * Used by both client Cart/Checkout previews (ESM via Vite/Node)
 * and Firebase Cloud Functions (CommonJS) so pricing, coupons,
 * shipping, and VAT are guaranteed identical.
 */

/**
 * Resolves the trusted unit price for a requested cart item using the
 * authoritative product document from Firestore (supporting variants).
 *
 * @param {object} productData - Firestore product document data
 * @param {object} requestedItem - Client-supplied cart item
 * @returns {number}
 */
function resolveTrustedItemPrice(productData, requestedItem = {}) {
  const basePrice = Number(productData?.price);
  if (!Array.isArray(productData?.variants) || productData.variants.length === 0) {
    return basePrice;
  }

  const reqVariantId = requestedItem?.selectedVariant?.id;
  const reqVariantLabel = (
    requestedItem?.selectedVariant?.nameEn ||
    requestedItem?.selectedVariant?.weight ||
    requestedItem?.variantLabel ||
    ''
  ).trim().toLowerCase();

  const matched = productData.variants.find((v, idx) => {
    if (!v) return false;
    const vId = v.id || `var-${idx}`;
    if (reqVariantId && vId === reqVariantId) return true;
    if (reqVariantLabel) {
      const candidates = [v.nameEn, v.label, v.size, v.weight]
        .filter(Boolean)
        .map((s) => String(s).trim().toLowerCase());
      return candidates.includes(reqVariantLabel);
    }
    return false;
  });

  if (matched && matched.price !== undefined && !Number.isNaN(Number(matched.price))) {
    return Number(matched.price);
  }
  return basePrice;
}

/**
 * Checks whether a Firestore coupon document is currently active and unexpired.
 *
 * @param {object|null} couponData
 * @param {number} [nowMs]
 * @returns {boolean}
 */
function isCouponEligible(couponData, nowMs = Date.now()) {
  if (!couponData || couponData.isActive === false) return false;
  if (couponData.expiresAt) {
    const expMs = new Date(couponData.expiresAt).getTime();
    if (!Number.isNaN(expMs) && expMs < nowMs) return false;
  }
  return true;
}

/**
 * Shared cart and checkout pricing engine.
 * Preserves existing discount, shipping threshold, transit fee, and VAT rules.
 */
function calculateOrderPricing({
  items = [],
  itemsSubtotal,
  appliedCoupon = null,
  commerce = {},
  integrations = {},
  settings = {}
} = {}) {
  const safeSubtotal = itemsSubtotal !== undefined
    ? Number(itemsSubtotal) || 0
    : (items || []).reduce((acc, it) => acc + (Number(it.price) || 0) * (Number(it.quantity) || 1), 0);

  let effectiveDiscount = 0;
  if (appliedCoupon && safeSubtotal > 0) {
    if (appliedCoupon.minSpend && safeSubtotal < appliedCoupon.minSpend) {
      effectiveDiscount = 0;
    } else if (appliedCoupon.discountType === 'percentage') {
      effectiveDiscount = (safeSubtotal * (Number(appliedCoupon.discountValue) || 0)) / 100;
      if (appliedCoupon.maxDiscount && effectiveDiscount > appliedCoupon.maxDiscount) {
        effectiveDiscount = Number(appliedCoupon.maxDiscount);
      }
    } else {
      effectiveDiscount = Math.min(safeSubtotal, Number(appliedCoupon.discountValue) || 0);
    }
  }
  effectiveDiscount = Math.round(effectiveDiscount * 100) / 100;

  const productShippingTotal = (items || []).reduce((acc, item) => {
    const charge = Number(item.shippingCharge) || 0;
    return acc + charge * (Number(item.quantity) || 1);
  }, 0);

  const freeShippingThreshold = Number(
    integrations?.freeShippingThreshold ??
    commerce?.freeShippingThreshold ??
    settings?.freeShippingThreshold
  ) || 1000;
  const effectiveSubtotal = Math.max(0, safeSubtotal - effectiveDiscount);

  const isTransitActive = settings?.isChilledTransitActive ?? true;
  const transitBaseFee = Number(settings?.chilledTransitFee !== undefined ? settings.chilledTransitFee : 35);
  const qualifiesForFreeTransit = effectiveSubtotal >= freeShippingThreshold;
  const customDeduction = Number(settings?.chilledTransitDeductionAmount !== undefined ? settings.chilledTransitDeductionAmount : transitBaseFee);
  const transitDeduction = qualifiesForFreeTransit ? Math.min(transitBaseFee, customDeduction) : 0;
  const effectiveTransitCost = isTransitActive ? Math.max(0, transitBaseFee - transitDeduction) : 0;

  const shippingCost = productShippingTotal + effectiveTransitCost;
  const taxEnabled = commerce?.taxEnabled ?? true;
  const taxRatePercent = Number(commerce?.taxRatePercent ?? 5);
  const vat = taxEnabled ? Math.round(effectiveSubtotal * (taxRatePercent / 100) * 100) / 100 : 0;
  const totalPayable = Math.round((effectiveSubtotal + shippingCost + vat) * 100) / 100;
  const totalSavings = Math.round((effectiveDiscount + (transitDeduction || 0)) * 100) / 100;
  const totalItemCount = (items || []).reduce((sum, it) => sum + (Number(it.quantity) || 1), 0);

  return {
    itemsSubtotal: safeSubtotal,
    effectiveDiscount,
    effectiveSubtotal,
    productShippingTotal,
    freeShippingThreshold,
    isTransitActive,
    transitBaseFee,
    transitDeduction,
    effectiveTransitCost,
    shippingCost,
    taxEnabled,
    taxRatePercent,
    vat,
    totalPayable,
    totalSavings,
    totalItemCount
  };
}

module.exports = {
  calculateOrderPricing,
  resolveTrustedItemPrice,
  isCouponEligible
};
