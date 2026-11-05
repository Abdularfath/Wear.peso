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

  const isChilledTransitActive = settings?.isChilledTransitActive ?? true;
  const FREE_SHIPPING_THRESHOLD = Number(settings?.freeShippingThreshold) || 500;
  const progressPercent = Math.min(100, (cartTotal / FREE_SHIPPING_THRESHOLD) * 100);

  const isGiftActive = settings?.isComplimentaryGiftActive ?? true;
  const giftThreshold = Number(settings?.complimentaryGiftThreshold) || 500;
  const giftName = isRTL
    ? (settings?.complimentaryGiftNameArabic || settings?.complimentaryGiftName || 'هدية ملكية مميزة')
    : (settings?.complimentaryGiftName || "Royal Do'an Sidr Honey Tasting Flacon (50g)");
  const isGiftUnlocked = isGiftActive && cartTotal >= giftThreshold;

  return (
    <>
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-32">
        <div className="w-full py-space-sm flex items-center justify-between bg-cream-parchment rounded-[14px] px-4 text-charcoal-noir my-2">
          <Link to="/collections" className="flex items-center gap-space-2xs text-charcoal-noir hover:text-burgundy-royal transition-colors">
            <span className="material-symbols-outlined text-[18px]">
              {isRTL ? 'arrow_forward' : 'arrow_back'}
            </span>
            <span className="font-label-button text-label-button tracking-wider uppercase">
              {isRTL ? 'مواصلة التصفح' : 'Continue Browsing'}
            </span>
          </Link>
          <div className="flex items-center gap-space-2xs bg-surface-container-lowest px-space-xs py-space-2xs rounded-full shadow-sm">
            <span className="material-symbols-outlined text-[14px] text-primary">lock</span>
            <span className="font-label-caps text-label-caps text-charcoal-muted uppercase tracking-widest">
              {isRTL ? 'خزينة آمنة 256 بت' : '256-Bit Royal Vault'}
            </span>
          </div>
        </div>
        
        <div className="w-full pt-space-md pb-space-xs flex flex-col items-center text-center">
          <span className="font-label-caps text-label-caps text-gold-burnished uppercase tracking-[0.25em]">
            {isRTL ? 'أتيليه الحلويات الملكية الفاخرة' : 'Bespoke Confectionery Atelier'}
          </span>
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-burgundy-royal mt-space-2xs">
            {t('royalShoppingBag')}
          </h1>
          <p className="font-body-sm text-body-sm text-charcoal-muted mt-space-2xs">
            حقيبة التسوق والطلبات الملكية المعتمدة
          </p>
        </div>

        {cartItems.length > 0 ? (
          <>
            {isChilledTransitActive && (
              <div className="w-full py-space-xs">
                <div className="w-full p-space-md bg-gradient-to-r from-cream-parchment via-surface-container-lowest to-cream-parchment rounded-[14px] shadow-sm flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-space-xs">
                      <div className="w-8 h-8 rounded-full bg-burgundy-royal text-primary-fixed flex items-center justify-center">
                        <span className="material-symbols-outlined text-[18px]">ac_unit</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-title-editorial text-title-editorial text-burgundy-royal leading-tight">
                          {isRTL ? 'توصيل مبرد بمركبات مرسيدس مخصصة' : 'Mercedes Sprinter Chilled Delivery'}
                        </span>
                        {cartTotal >= FREE_SHIPPING_THRESHOLD ? (
                          <span className="font-label-caps text-label-caps text-primary uppercase font-semibold">
                            {t('freeShippingQualified')}
                          </span>
                        ) : (
                          <span className="font-label-caps text-label-caps text-charcoal-muted uppercase font-semibold">
                            {t('addText')} {formatPrice(FREE_SHIPPING_THRESHOLD - cartTotal)} {t('addMoreForFreeDelivery')}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="font-title-editorial text-title-editorial text-burgundy-royal font-bold">
                      {Math.round(progressPercent)}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-surface-variant rounded-full overflow-hidden relative">
                    <div className="h-full bg-gradient-to-r from-gold-burnished via-gold-antique to-primary rounded-full transition-all duration-700" style={{ width: `${progressPercent}%` }}></div>
                  </div>
                  <div className="flex justify-between items-center text-charcoal-muted font-body-sm text-body-sm">
                    <span>{isRTL ? 'إجمالي السلة:' : 'Current Bag:'} <strong className="text-charcoal-noir">{formatPrice(cartTotal)}</strong></span>
                    <span className="text-primary font-medium">{isRTL ? 'حد الشحن المجاني:' : 'Threshold:'} {formatPrice(FREE_SHIPPING_THRESHOLD)}</span>
                  </div>

                  {isGiftActive && (
                  <div className="pt-2.5 mt-1 border-t border-gold-border/20 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-gold-burnished text-[16px]">featured_seasonal_and_gifts</span>
                      <span className="font-semibold text-charcoal-noir">
                        {isGiftUnlocked 
                          ? (isRTL ? `هدية إضافية مؤهلة: ${giftName}` : `Complimentary Gift Unlocked: ${giftName}`)
                          : (isRTL 
                              ? `أضف ${formatPrice(giftThreshold - cartTotal)} للحصول على ${giftName}` 
                              : `Add ${formatPrice(giftThreshold - cartTotal)} more to unlock complimentary ${giftName}`)}
                      </span>
                    </div>
                    {isGiftUnlocked ? (
                      <span className="self-start sm:self-auto px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold text-[10px] uppercase tracking-wider">
                        {isRTL ? 'هدية مجانية مؤكدة' : 'Complimentary'}
                      </span>
                    ) : (
                      <span className="text-[10px] text-charcoal-muted font-medium">
                        {isRTL ? `عند طلبات فوق ${formatPrice(giftThreshold)}` : `Orders above ${formatPrice(giftThreshold)}`}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

            <div className="w-full py-space-sm flex flex-col gap-space-md">
              {cartItems.map(item => (
                <div key={item.id} className="w-full bg-surface-container-lowest p-space-md rounded-[14px] shadow-sm flex flex-col gap-space-sm relative">
                  <div className="flex gap-space-md">
                    <Link to={`/products/${item.baseProductId || item.id}`} className="relative w-24 h-24 sm:w-28 sm:h-28 aspect-square rounded-[10px] overflow-hidden shrink-0 bg-cream-alabaster flex items-center justify-center p-2 border border-gold-border/25 hover:opacity-90 transition-opacity">
                      {item.imageUrl ? (
                        <img className="w-full h-full object-contain filter drop-shadow-xs" src={item.imageUrl} alt={item.name} />
                      ) : (
                        <span className="material-symbols-outlined text-gold-burnished">image</span>
                      )}
                    </Link>
                    <div className="flex flex-col flex-1 min-w-0 justify-between">
                      <div className="flex flex-col">
                        <div className="flex items-center justify-between gap-space-xs">
                          <span className="font-label-caps text-label-caps text-gold-burnished uppercase tracking-wider">{item.category}</span>
                          {confirmDeleteId === item.id ? (
                            <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-[10px] text-xs animate-in fade-in duration-150">
                              <span className="text-rose-800 text-[11px] font-semibold">{isRTL ? 'تأكيد الحذف؟' : 'Remove item?'}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  removeFromCart(item.id);
                                  setConfirmDeleteId(null);
                                  toast.success(isRTL ? 'تمت إزالة المنتج من الحقيبة' : 'Item removed from bag');
                                }}
                                className="px-2 py-0.5 bg-rose-700 text-white rounded-[6px] text-[10px] font-bold uppercase hover:bg-rose-800 transition-colors cursor-pointer"
                              >
                                {isRTL ? 'نعم' : 'Yes'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-0.5 bg-gray-200 text-gray-700 rounded-[6px] text-[10px] font-bold uppercase hover:bg-gray-300 transition-colors cursor-pointer"
                              >
                                {isRTL ? 'إلغاء' : 'Cancel'}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="w-8 h-8 rounded-[10px] text-charcoal-muted hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center transition-all cursor-pointer"
                              title={isRTL ? 'حذف المنتج' : 'Delete item'}
                              aria-label="Delete item"
                            >
                              <span className="material-symbols-outlined text-[19px]">delete_outline</span>
                            </button>
                          )}
                        </div>
                        <Link to={`/products/${item.baseProductId || item.id}`} className="hover:text-burgundy-deep transition-colors">
                          <h2 className="font-title-editorial text-title-editorial text-burgundy-royal truncate">
                            {isRTL && item.arabicName ? item.arabicName : item.name}
                          </h2>
                        </Link>
                        <p className="font-body-sm text-body-sm text-charcoal-muted">
                          {item.sku}{item.weight ? ` • ${item.weight}` : ''}
                          {Number(item.shippingCharge) > 0 ? (
                            <span className="text-amber-800 font-semibold ml-2">
                              • {isRTL ? `شحن: ${formatPrice(Number(item.shippingCharge) * item.quantity)}` : `Shipping: ${formatPrice(Number(item.shippingCharge) * item.quantity)}`}
                            </span>
                          ) : (
                            <span className="text-emerald-700 font-semibold ml-2">
                              • {isRTL ? 'شحن مجاني' : 'Free Shipping'}
                            </span>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-space-2xs">
                        <div className="flex items-center bg-cream-parchment rounded-[10px] px-space-xs py-1 gap-space-sm" dir="ltr">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-6 h-6 flex items-center justify-center text-charcoal-noir hover:text-burgundy-royal active:scale-95 font-semibold">-</button>
                          <span className="font-body-md text-body-md font-semibold text-charcoal-noir px-1">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-6 h-6 flex items-center justify-center text-charcoal-noir hover:text-burgundy-royal active:scale-95 font-semibold">+</button>
                        </div>
                        <span className="font-title-editorial text-title-editorial text-charcoal-noir font-bold">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Promo Code Voucher Section */}
            <div className="w-full py-space-xs">
              <div className="w-full p-space-md bg-surface-container-lowest rounded-[14px] shadow-xs border border-surface-variant flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-burgundy-royal uppercase tracking-wider font-label-caps">
                    <span className="material-symbols-outlined text-[16px] text-gold-burnished">loyalty</span>
                    <span>{isRTL ? 'قسيمة الامتياز الملكي' : 'Royal Privilege Voucher'}</span>
                  </div>
                  {appliedCoupon && (
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                      {isRTL ? 'مفعل' : 'APPLIED'}
                    </span>
                  )}
                </div>

                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-[10px] p-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="material-symbols-outlined text-emerald-700 text-[18px]">verified</span>
                      <div className="min-w-0">
                        <span className="font-mono text-xs font-bold text-emerald-900 block">{appliedCoupon.code}</span>
                        <span className="text-[11px] text-emerald-700 truncate block">{appliedCoupon.description || `${appliedCoupon.discountValue}% OFF`}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-xs text-rose-700 hover:text-rose-900 font-semibold px-2 py-1 rounded-[10px] hover:bg-rose-100 transition-colors"
                    >
                      {isRTL ? 'إلغاء' : 'Remove'}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      placeholder={isRTL ? 'أدخل رمز القسيمة (مثال: IMPERIAL20)' : 'Promo Code (e.g. IMPERIAL20)'}
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="flex-1 bg-cream-parchment/60 border border-gold-burnished/30 rounded-[14px] px-3 py-2 text-xs uppercase font-mono text-charcoal-noir focus:outline-none focus:border-burgundy-royal"
                    />
                    <button
                      type="submit"
                      disabled={isValidating || !couponInput.trim()}
                      className="px-4 py-2 bg-burgundy-royal text-white hover:bg-burgundy-deep rounded-[14px] text-xs font-semibold uppercase tracking-wider transition-all disabled:opacity-50 active:scale-95"
                    >
                      {isValidating ? '...' : (isRTL ? 'تطبيق' : 'Apply')}
                    </button>
                  </form>
                )}
              </div>
            </div>

            <div className="fixed bottom-0 left-0 w-full bg-surface-container-lowest border-t border-surface-variant py-space-sm pb-[max(env(safe-area-inset-bottom),1rem)] z-50 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-1 mb-space-sm">
                  {discountAmount > 0 && (
                    <>
                      <div className="flex items-center justify-between text-xs text-charcoal-muted">
                        <span>{isRTL ? 'المجموع الفرعي:' : 'Bag Subtotal:'}</span>
                        <span className="font-mono">{formatPrice(cartTotal)}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-emerald-700 font-semibold">
                        <span>{isRTL ? 'خصم القسيمة الملكية:' : 'Imperial Privilege Discount:'}</span>
                        <span className="font-mono">-{formatPrice(discountAmount)}</span>
                      </div>
                    </>
                  )}
                  <div className="flex items-center justify-between pt-1 border-t border-surface-variant/50">
                    <span className="font-headline-sm text-headline-sm text-charcoal-noir">{t('totalDue')}</span>
                    <span className="font-headline-md text-headline-md text-burgundy-royal font-bold">{formatPrice(finalTotal)}</span>
                  </div>
                </div>
                <button onClick={() => navigate('/checkout')} className="w-full py-3 bg-burgundy-royal text-pure-white rounded-[14px] font-label-button text-label-button shadow-md flex items-center justify-center gap-2 hover:bg-burgundy-deep active:scale-[0.98] transition-all">
                  <span className="material-symbols-outlined text-[18px]">verified_user</span>
                  <span>{t('proceedToCheckout')}</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-cream-parchment text-gold-burnished flex items-center justify-center mb-4 shadow-sm">
              <span className="material-symbols-outlined text-[32px]">shopping_bag</span>
            </div>
            <h2 className="font-headline-sm text-burgundy-royal mb-2">{t('bagEmptyTitle')}</h2>
            <p className="text-charcoal-muted font-body-sm mb-6 max-w-xs">{t('bagEmptyDesc')}</p>
            <Link to="/collections" className="px-6 py-3 bg-burgundy-royal text-pure-white rounded-[14px] font-label-button uppercase shadow-md hover:bg-burgundy-deep transition-colors">
              {t('exploreCollections')}
            </Link>
          </div>
        )}
      </div>
    </>
  );
};

export default Cart;
