import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useOrders } from '../../hooks/useOrders';
import { useCoupons } from '../../hooks/useCoupons';
import { useAuth } from '../../context/AuthContext';
import { useProfile } from '../../hooks/useProfile';
import { useAddresses } from '../../hooks/useAddresses';
import CountryCodeSelector from '../../components/common/CountryCodeSelector';
import StripePaymentSection from '../../components/checkout/StripePaymentSection';
import { useLocalization } from '../../context/LocalizationContext';
import { useStorefrontSettings } from '../../hooks/useStorefrontSettings';
import { useStoreConfig } from '../../context/StoreConfigContext';
import { useSiteContent } from '../../hooks/useSiteContent';
import { calculateOrderPricing } from '../../utils/productHelpers';
import { sendOrderEmails } from '../../services/emailService';
import {
  persistAuthReturnTo,
  persistPendingBuyNowItem,
  readPendingBuyNowItem,
  clearPendingBuyNowItem
} from '../../utils/checkoutSession';
import toast from 'react-hot-toast';

const LAST_CHECKOUT_KEY = 'zsw_watches_last_checkout_details';

const Checkout = () => {
  const location = useLocation();
  const stateBuyNowItem = location.state?.buyNowItem;
  const fromCart = Boolean(location.state?.fromCart);
  const restoredBuyNowItem = !stateBuyNowItem && !fromCart ? readPendingBuyNowItem() : null;
  const buyNowItem = stateBuyNowItem || restoredBuyNowItem;
  const isDirectBuy = Boolean(buyNowItem);

  const { 
    cartItems, 
    cartLoading,
    cartTotal, 
    appliedCoupon, 
    applyCoupon, 
    removeCoupon, 
    discountAmount: globalDiscountAmount, 
    updateQuantity, 
    removeFromCart, 
    clearCart 
  } = useCart();
  
  const { placeOrder, loading: orderHookLoading } = useOrders();
  const { validateCoupon, coupons } = useCoupons();
  const { currentUser, loading: authLoading, logout } = useAuth();
  const { profile } = useProfile();
  const { addresses, addAddress } = useAddresses();
  const { currency, formatPrice } = useLocalization();
  const { settings } = useStorefrontSettings();
  const { storeConfig } = useStoreConfig();
  const { content } = useSiteContent();
  const navigate = useNavigate();

  const storeName = content?.identity?.name || storeConfig?.identity?.name || 'Your Store';
  const storeLogo = content?.branding?.logoUrl || storeConfig?.identity?.logoUrl || 'https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto:best,dpr_auto/v1795597981/mx0ezs955md3otbl9eod.svg';
  const storeTagline = content?.identity?.tagline || storeConfig?.identity?.tagline || 'LUXURY TIMEPIECES';

  const commerce = content?.commerce || {};
  const shippingRegions = Array.isArray(commerce.shippingRegions) && commerce.shippingRegions.length > 0
    ? commerce.shippingRegions
    : ['New York', 'Dubai', 'Abu Dhabi', 'London', 'Geneva', 'Singapore', 'Zurich'];
  const defaultCountryCode = commerce.defaultCountryCode || '+1';
  const defaultCity = commerce.defaultCity || shippingRegions[0] || 'New York';

  // Single-item direct checkout state (isolated from user's regular cart)
  const [directItems, setDirectItems] = useState(() => {
    if (buyNowItem) {
      return [{ ...buyNowItem, quantity: buyNowItem.quantity || 1 }];
    }
    return [];
  });

  const checkoutItems = isDirectBuy ? directItems : cartItems;
  const itemsSubtotal = isDirectBuy
    ? checkoutItems.reduce((acc, it) => acc + (Number(it.price) * (it.quantity || 1)), 0)
    : cartTotal;

  // Sync Buy-Now session persistence
  useEffect(() => {
    if (fromCart) {
      clearPendingBuyNowItem();
    } else if (stateBuyNowItem) {
      persistPendingBuyNowItem(stateBuyNowItem);
    }
  }, [fromCart, stateBuyNowItem]);

  // Step state: 1: Login, 2: Delivery Address, 3: Order Summary, 4: Payment Options
  const [activeStep, setActiveStep] = useState(currentUser ? 2 : 1);

  // Sync active step if auth state changes
  useEffect(() => {
    if (authLoading) return;
    if (!currentUser) {
      setActiveStep(1);
    } else if (activeStep === 1) {
      setActiveStep(2);
    }
  }, [currentUser, authLoading, activeStep]);

  const authReturnState = { from: { pathname: '/checkout', search: location.search || '' } };
  const prepareAuthRedirect = () => {
    persistAuthReturnTo(`/checkout${location.search || ''}`);
    if (isDirectBuy && directItems[0]) {
      persistPendingBuyNowItem(directItems[0]);
    }
  };

  const userSavedAddresses = (addresses || []).map((addr) => ({
    id: addr.id,
    title: addr.title || 'Saved Address',
    tag: addr.isDefault ? 'Default' : (addr.tag || 'Home'),
    address: addr.street || addr.gatehouseProtocol || addr.address || addr.title,
    emirate: addr.city || addr.emirate || 'Dubai',
    isDefault: addr.isDefault
  }));

  const allAvailableAddresses = userSavedAddresses;

  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [isAddingNewAddress, setIsAddingNewAddress] = useState(false);

  const [formData, setFormData] = useState({
    fullName: currentUser?.displayName || '',
    countryCode: defaultCountryCode,
    phone: '',
    email: currentUser?.email || '',
    emirate: defaultCity,
    address: '',
    isGift: false
  });

  const [newAddressForm, setNewAddressForm] = useState({
    fullName: '',
    countryCode: defaultCountryCode,
    phone: '',
    emirate: defaultCity,
    address: '',
    tag: 'Home',
    isDefault: false
  });

  const [errors, setErrors] = useState({});
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [couponInput, setCouponInput] = useState('');

  // Auto-load saved credentials from profile / last checkout
  useEffect(() => {
    try {
      const rawLast = localStorage.getItem(LAST_CHECKOUT_KEY);
      const saved = rawLast ? JSON.parse(rawLast) : null;

      const defaultAddr = (addresses || []).find(a => a.isDefault) || addresses?.[0];
      const initialAddrId = defaultAddr?.id || '';
      setSelectedAddressId(initialAddrId);
      if (!addresses || addresses.length === 0) {
        setIsAddingNewAddress(true);
      } else {
        setIsAddingNewAddress(false);
      }

      let userPhone = profile?.phone || saved?.phone || '';
      let detectedCode = profile?.countryCode || saved?.countryCode || defaultCountryCode;

      if (userPhone.startsWith('+')) {
        const parts = userPhone.split(' ');
        if (parts.length > 1) {
          detectedCode = parts[0];
          userPhone = parts.slice(1).join(' ');
        }
      }

      setFormData({
        fullName: profile?.displayName || currentUser?.displayName || saved?.fullName || '',
        phone: userPhone,
        countryCode: detectedCode,
        email: profile?.email || currentUser?.email || saved?.email || '',
        emirate: defaultAddr?.emirate || defaultAddr?.city || profile?.city || saved?.emirate || defaultCity,
        address: defaultAddr?.address || defaultAddr?.street || saved?.address || '',
        isGift: saved?.isGift || false
      });

      setNewAddressForm(prev => ({
        ...prev,
        fullName: profile?.displayName || currentUser?.displayName || '',
        phone: userPhone,
        countryCode: detectedCode,
        emirate: defaultCity
      }));
    } catch {
      // ignore
    }
  }, [profile, addresses, currentUser, defaultCountryCode, defaultCity]);

  // Real-time verification: Clear deleted or expired coupons based on active checkout subtotal
  useEffect(() => {
    if (appliedCoupon?.code && coupons && coupons.length > 0) {
      const validation = validateCoupon(appliedCoupon.code, itemsSubtotal);
      if (!validation.valid) {
        applyCoupon(null);
        toast.error(`Coupon Notice: ${validation.message}`);
      }
    }
  }, [coupons, appliedCoupon?.code, itemsSubtotal]);

  const {
    itemsSubtotal: _computedSubtotal,
    effectiveDiscount,
    effectiveSubtotal,
    productShippingTotal,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    isTransitActive: isChilledTransitActive,
    transitBaseFee: chilledTransitBaseFee,
    transitDeduction: chilledTransitDeduction,
    effectiveTransitCost: effectiveChilledTransitCost,
    shippingCost,
    taxEnabled,
    taxRatePercent,
    vat,
    totalPayable,
    totalSavings,
    totalItemCount
  } = calculateOrderPricing({
    items: checkoutItems,
    itemsSubtotal,
    appliedCoupon,
    commerce,
    integrations: content?.integrations?.enableFreeShippingThreshold === false
      ? { ...content?.integrations, freeShippingThreshold: Infinity }
      : content?.integrations,
    settings
  });
  const taxLabel = commerce.taxLabel || 'Tax / VAT';

  const isGiftActive = content?.guarantees?.complimentaryGiftEnabled ?? settings?.isComplimentaryGiftActive ?? true;
  const giftThreshold = Number(content?.guarantees?.complimentaryGiftThreshold ?? settings?.complimentaryGiftThreshold) || 1000;
  const giftName = content?.guarantees?.complimentaryGiftName || settings?.complimentaryGiftName || 'Complimentary Horological Care Kit & Leather Travel Pouch';
  const isGiftUnlocked = isGiftActive && effectiveSubtotal >= giftThreshold;

  // Address Selection Handler
  const handleSelectAddressCard = (addr) => {
    setSelectedAddressId(addr.id);
    setFormData(prev => ({
      ...prev,
      address: addr.address,
      emirate: addr.emirate || prev.emirate
    }));
  };

  // Deliver Here button action in Step 2
  const handleDeliverHere = () => {
    if (!formData.fullName.trim()) {
      toast.error('Please enter recipient full name');
      return;
    }
    if (!formData.phone.trim()) {
      toast.error('Please enter contact mobile number');
      return;
    }
    if (!formData.address.trim()) {
      toast.error('Please select or enter a valid delivery address');
      return;
    }
    setActiveStep(3); // Advance to Order Summary
  };

  // Save New Address & Deliver Here
  const handleSaveAndDeliverNewAddress = async (e) => {
    e.preventDefault();
    if (!newAddressForm.fullName.trim() || !newAddressForm.phone.trim() || !newAddressForm.address.trim()) {
      toast.error('Please fill in all required address fields.');
      return;
    }

    try {
      let createdId = `addr_${Date.now()}`;
      if (addAddress && currentUser) {
        createdId = await addAddress({
          title: newAddressForm.fullName,
          street: newAddressForm.address,
          city: newAddressForm.emirate,
          tag: newAddressForm.tag,
          phone: `${newAddressForm.countryCode} ${newAddressForm.phone}`.trim(),
          isDefault: newAddressForm.isDefault
        });
      }

      setFormData(prev => ({
        ...prev,
        fullName: newAddressForm.fullName,
        countryCode: newAddressForm.countryCode,
        phone: newAddressForm.phone,
        emirate: newAddressForm.emirate,
        address: newAddressForm.address
      }));

      setSelectedAddressId(createdId);
      setIsAddingNewAddress(false);
      toast.success('Address saved successfully!');
      setActiveStep(3); // Move to Step 3
    } catch (err) {
      setFormData(prev => ({
        ...prev,
        fullName: newAddressForm.fullName,
        countryCode: newAddressForm.countryCode,
        phone: newAddressForm.phone,
        emirate: newAddressForm.emirate,
        address: newAddressForm.address
      }));
      setIsAddingNewAddress(false);
      setActiveStep(3);
    }
  };

  // Quantity updates in Step 3
  const handleUpdateItemQuantity = (itemKey, newQty) => {
    if (isDirectBuy) {
      if (newQty <= 0) {
        clearPendingBuyNowItem();
        navigate('/collections');
        return;
      }
      setDirectItems(prev => {
        const next = prev.map(it => (it.cartKey || it.id) === itemKey ? { ...it, quantity: newQty } : it);
        if (next[0]) persistPendingBuyNowItem(next[0]);
        return next;
      });
    } else {
      updateQuantity(itemKey, newQty);
    }
  };

  const handleRemoveCheckoutItem = (itemKey) => {
    if (isDirectBuy) {
      clearPendingBuyNowItem();
      navigate('/collections');
    } else {
      removeFromCart(itemKey);
    }
  };

  // Coupon apply
  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = validateCoupon(couponInput, itemsSubtotal);
    if (res.valid) {
      applyCoupon(res.coupon);
      toast.success(res.message);
      setCouponInput('');
    } else {
      toast.error(res.message);
    }
  };

  // Customer validation prior to payment
  const validateCustomerInfo = () => {
    if (!currentUser) {
      toast.error('Please sign in or create an account to place your order.');
      prepareAuthRedirect();
      navigate('/login', { state: authReturnState });
      return false;
    }

    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full Name is required.';
    if (!formData.phone.trim()) newErrors.phone = 'Mobile Number is required.';
    if (!formData.address.trim()) newErrors.address = 'Delivery address is required.';

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setActiveStep(2);
      toast.error('Please complete required delivery address fields first.');
      return false;
    }
    return true;
  };

  // Payment Success Handler
  const handlePaymentSuccess = async (paymentResult) => {
    if (checkoutItems.length === 0) return alert('Your cart is empty');

    if (!currentUser) {
      toast.error('Please sign in to complete your order.');
      prepareAuthRedirect();
      navigate('/login', { state: authReturnState });
      return;
    }

    try {
      const fullPhone = `${formData.countryCode || defaultCountryCode} ${formData.phone}`.trim();
      const customerEmail = (formData.email || currentUser?.email || '').trim();
      const orderPayload = {
        customerEmail,
        customerInfo: {
          ...formData,
          email: customerEmail,
          phone: fullPhone,
          rawPhone: formData.phone,
          countryCode: formData.countryCode || defaultCountryCode
        },
        items: checkoutItems,
        complimentaryGift: isGiftUnlocked ? {
          name: giftName,
          
          threshold: giftThreshold
        } : null,
        pricing: {
          subtotal: paymentResult?.pricing?.itemsSubtotal ?? itemsSubtotal,
          discount: paymentResult?.pricing?.effectiveDiscount ?? (effectiveDiscount || 0),
          couponCode: appliedCoupon?.code || null,
          shipping: paymentResult?.pricing?.shippingCost ?? shippingCost,
          vat: paymentResult?.pricing?.vat ?? vat,
          total: paymentResult?.amount ?? totalPayable,
          currency: currency || 'USD',
          formattedTotal: formatPrice(paymentResult?.amount ?? totalPayable)
        },
        payment: {
          method: paymentResult?.paymentMethod || 'stripe',
          status: paymentResult?.status || 'paid',
          amount: paymentResult?.amount ?? totalPayable,
          currency: currency || 'USD',
          formattedTotal: formatPrice(paymentResult?.amount ?? totalPayable),
          paymentIntentId: paymentResult?.paymentIntentId || `pi_${Date.now()}`,
          paidAt: new Date().toISOString()
        },
        status: paymentResult?.status === 'pending_cod' ? 'pending' : 'paid',
        userId: currentUser?.uid || 'guest'
      };

      const orderId = await placeOrder(orderPayload);

      // Asynchronously trigger customer luxury confirmation & executive admin alert
      const completedOrderData = {
        ...orderPayload,
        id: orderId,
        orderId
      };
      const effectiveStoreConfig = {
        ...storeConfig,
        ...content,
        contact: {
          ...(storeConfig?.contact || {}),
          ...(content?.contact || {})
        },
        integrations: {
          ...(storeConfig?.integrations || {}),
          ...(content?.integrations || {})
        },
        notifications: {
          ...(storeConfig?.notifications || {}),
          ...(content?.integrations || {})
        }
      };
      sendOrderEmails({
        order: completedOrderData,
        storeConfig: effectiveStoreConfig
      }).catch(err => {
        console.warn('[Checkout] Background email dispatch warning:', err?.message || err);
      });

      try {
        localStorage.setItem(LAST_CHECKOUT_KEY, JSON.stringify({
          fullName: formData.fullName,
          phone: formData.phone,
          countryCode: formData.countryCode,
          email: formData.email,
          emirate: formData.emirate,
          address: formData.address,
          isGift: formData.isGift
        }));
      } catch (e) {
        console.warn('Failed to cache last checkout info:', e);
      }

      // ONLY clear the shopping bag if this was a full cart checkout.
      // If the user bought a single item directly via "Buy Now", preserve their existing cart!
      if (!isDirectBuy) {
        clearCart();
      } else {
        clearPendingBuyNowItem();
        if (appliedCoupon) {
          removeCoupon();
        }
      }

      toast.success(paymentResult?.paymentMethod === 'cash_on_delivery' 
        ? 'Order placed successfully with Cash on Delivery!' 
        : 'Payment received! Order placed successfully.'
      );

      navigate(`/account/orders/${orderId}`);
    } catch (err) {
      const errorMessage = err?.message || "An error occurred while placing your order.";
      toast.error(errorMessage);
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Wait for auth and cart hydration before checking empty state
  if (authLoading || (!isDirectBuy && cartLoading)) {
    return (
      <div className="min-h-screen bg-[#F8F8F7] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-9 h-9 border-2 border-[#111827] border-t-[#C5A880] rounded-full animate-spin mb-3"></div>
        <span className="text-[#8B5A2B] font-blanka text-[10px] uppercase tracking-widest font-semibold">
          Securing Your Checkout...
        </span>
      </div>
    );
  }

  // If checkout items is empty
  if (checkoutItems.length === 0) {
    return (
      <div className="min-h-screen bg-[#F1F3F6] flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white p-8 rounded-sm border border-gray-200 max-w-md w-full shadow-xs flex flex-col items-center">
          <span className="material-symbols-outlined text-[54px] text-gray-400 mb-3">shopping_cart</span>
          <h2 className="text-xl font-bold text-gray-800 mb-1">Your Cart is Empty</h2>
          <p className="text-sm text-gray-500 mb-6">Explore our collections and add items to your bag.</p>
          <Link 
            to="/collections" 
            className="w-full py-3 bg-[#111827] hover:bg-[#000000] text-white rounded-sm font-bold text-xs uppercase tracking-wider transition-all shadow-xs text-center"
          >
            Shop Now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div dir="ltr" className="min-h-screen bg-[#F8F8F7] text-gray-800 font-sans antialiased pb-24">
      {/* 1. Flipkart / Amazon Minimal Trust Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link to="/" className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              {content?.branding?.logoType === 'image' && content?.branding?.logoUrl ? (
                <img src={content.branding.logoUrl} alt={storeName} className="h-7 sm:h-8 object-contain shrink-0" />
              ) : (
                <div className="flex flex-col items-center justify-center px-2 py-1 bg-black text-white rounded shrink-0">
                  <span className="font-caslon italic text-[9px] leading-none text-white/90">{content?.branding?.crestPrefix || 'The'}</span>
                  <span className="font-caslon font-bold text-[16px] sm:text-[18px] tracking-tight leading-none text-white my-0.5">{content?.branding?.crestYear || 'Store'}</span>
                  <span className="font-caslon italic text-[8px] leading-none text-white/90">{content?.branding?.crestSuffix || 'Company'}</span>
                </div>
              )}
              <div className="flex flex-col text-left min-w-0">
                <span className="font-caslon text-[1rem] sm:text-[1.2rem] leading-none font-semibold text-[#111111] tracking-tight truncate">{storeName}</span>
                <span className="text-[8.5px] sm:text-[9px] font-bold text-[#8B5A2B] tracking-[0.14em] sm:tracking-[0.16em] uppercase mt-0.5 font-blanka truncate">
                  {commerce.checkoutHeaderSubtitle || 'SECURE CHECKOUT'}
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <Link 
              to="/cart" 
              onClick={clearPendingBuyNowItem}
              className="flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-gray-600 hover:text-[#111827] transition-colors"
            >
              <span className="material-symbols-outlined text-[16px] sm:text-[18px]">shopping_bag</span>
              <span className="hidden sm:inline">Back to Cart</span>
            </Link>
            <div className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 rounded-sm bg-gray-50 border border-gray-200 text-gray-600 text-[10px] sm:text-xs">
              <span className="material-symbols-outlined text-[14px] sm:text-[16px] text-slate-700">verified_user</span>
              <span className="font-semibold whitespace-nowrap">{commerce.checkoutSafeBadge || '100% Safe & Secure'}</span>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Main Desktop 2-Column Responsive Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Direct Buy Banner if checking out a single item */}
        {isDirectBuy && (
          <div className="mb-4 p-3.5 bg-amber-50/70 border border-amber-200 rounded-sm text-xs text-amber-900 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-amber-700 text-lg shrink-0">bolt</span>
              <span className="truncate">
                {'Direct Checkout: You are purchasing this item directly. Any other items in your bag remain safely saved.'}
              </span>
            </div>
            <Link to="/cart" onClick={clearPendingBuyNowItem} className="text-xs font-bold text-[#111827] hover:underline shrink-0">
              {'View Full Bag'}
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT COLUMN: 4 Accordion Strips (68% width) */}
          <div className="lg:col-span-8 flex flex-col gap-3.5">
            
            {/* STEP 1: LOGIN STRIP */}
            {currentUser ? (
              <div className="bg-white border border-gray-200 rounded-sm p-4.5 sm:p-5 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-gray-100 text-gray-700 text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 min-w-0">
                    <span className="font-bold text-xs uppercase text-gray-500 tracking-wider">
                      {'LOGIN'}
                    </span>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="material-symbols-outlined text-slate-700 text-[18px] shrink-0">check_circle</span>
                      <span className="font-semibold text-sm text-gray-800 truncate">
                        {currentUser.displayName || currentUser.email}
                      </span>
                      {currentUser.phoneNumber && (
                        <span className="text-xs text-gray-500 hidden sm:inline">
                          ({currentUser.phoneNumber})
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Do you want to switch accounts or sign out?')) {
                        prepareAuthRedirect();
                        logout();
                        navigate('/login', { state: authReturnState });
                      }
                    }}
                    className="px-3.5 py-1.5 border border-gray-300 text-xs font-bold text-[#111827] hover:bg-gray-50 rounded-sm uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    {'CHANGE'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-sm shadow-xs overflow-hidden">
                <div className="bg-[#111827] text-white px-5 py-3.5 flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-white text-[#111827] text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <h3 className="font-bold text-sm tracking-wider uppercase">
                    {'1. LOGIN OR SIGN UP'}
                  </h3>
                </div>
                <div className="p-5 sm:p-6 flex flex-col gap-4">
                  <div className="flex items-start gap-3 text-sm text-gray-600">
                    <span className="material-symbols-outlined text-amber-700 text-xl shrink-0 mt-0.5">lock</span>
                    <p className="leading-relaxed">
                      {'Sign in or create an account to access saved vault addresses and track your timepiece consignment.'}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <Link
                      to="/login"
                      state={authReturnState}
                      onClick={prepareAuthRedirect}
                      className="px-6 py-2.5 bg-[#111827] hover:bg-[#000000] text-white text-center font-bold text-xs uppercase tracking-wider rounded-sm transition-all shadow-xs"
                    >
                      {'Sign In'}
                    </Link>
                    <Link
                      to="/signup"
                      state={authReturnState}
                      onClick={prepareAuthRedirect}
                      className="px-6 py-2.5 bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 text-center font-bold text-xs uppercase tracking-wider rounded-sm transition-all shadow-xs"
                    >
                      {'Create New Account'}
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: DELIVERY ADDRESS STRIP */}
            {activeStep === 2 ? (
              <div className="bg-white border border-gray-200 rounded-sm shadow-xs overflow-hidden">
                {/* Active Header */}
                <div className="bg-[#111827] text-white px-5 py-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-white text-[#111827] text-xs font-bold flex items-center justify-center shrink-0">
                      2
                    </span>
                    <h3 className="font-bold text-sm tracking-wider uppercase">
                      {'Delivery Address'}
                    </h3>
                  </div>
                </div>

                <div className="p-5 sm:p-6 flex flex-col gap-4">
                  {/* Saved Address Cards */}
                  {!isAddingNewAddress && (
                    <div className="flex flex-col gap-3">
                      {allAvailableAddresses.length > 0 ? (
                        <>
                          <div className="grid grid-cols-1 gap-3">
                            {allAvailableAddresses.map((addr) => {
                              const isSelected = selectedAddressId === addr.id;
                              return (
                                <div
                                  key={addr.id}
                                  onClick={() => handleSelectAddressCard(addr)}
                                  className={`p-4 sm:p-4.5 rounded-sm border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                                    isSelected
                                      ? 'border-[#111827] bg-[#F9F9F8] ring-1 ring-[#111827]'
                                      : 'border-gray-200 bg-white hover:border-gray-300'
                                  }`}
                                >
                                  <div className="flex items-start gap-3 min-w-0">
                                    <input
                                      type="radio"
                                      name="addressChoice"
                                      checked={isSelected}
                                      onChange={() => handleSelectAddressCard(addr)}
                                      className="w-4 h-4 mt-1 text-[#111827] accent-[#111827] cursor-pointer"
                                    />
                                    <div className="flex flex-col min-w-0">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-bold text-sm text-gray-900">
                                          {formData.fullName || addr.title}
                                        </span>
                                        <span className="px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600 border border-gray-200">
                                          {addr.tag || 'Home'}
                                        </span>
                                        <span className="text-xs font-semibold text-gray-700">
                                          {formData.phone ? `${formData.countryCode} ${formData.phone}` : ''}
                                        </span>
                                      </div>
                                      <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                                        {addr.address}, {addr.emirate}
                                      </p>
                                    </div>
                                  </div>

                                  {isSelected && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeliverHere();
                                      }}
                                      className="w-full sm:w-auto px-6 h-10 bg-[#111827] hover:bg-[#000000] text-white rounded-sm font-bold text-xs uppercase tracking-wider transition-all shadow-xs self-end sm:self-center cursor-pointer shrink-0"
                                    >
                                      {'DELIVER HERE'}
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {/* Recipient Details Quick Inputs for Selected Address */}
                          <div className="p-4 sm:p-5 bg-gray-50 border border-gray-200 rounded-sm grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
                            <div className="flex flex-col gap-1">
                              <label className="text-[11px] font-bold text-gray-600 uppercase">
                                {'Recipient Name *'}
                              </label>
                              <input
                                type="text"
                                name="fullName"
                                value={formData.fullName}
                                onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                                placeholder="Full Name"
                                className="w-full px-3 py-2 text-xs bg-white border border-gray-300 rounded-sm focus:outline-none focus:border-[#111827]"
                              />
                            </div>
                            <div className="flex flex-col gap-1">
                              <label className="text-[11px] font-bold text-gray-600 uppercase">
                                {'Mobile Phone *'}
                              </label>
                              <div className="flex gap-2">
                                <CountryCodeSelector
                                  selectedCode={formData.countryCode}
                                  onChange={(code) => setFormData(prev => ({ ...prev, countryCode: code }))}
                                />
                                <input
                                  type="tel"
                                  name="phone"
                                  value={formData.phone}
                                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                                  placeholder="50 123 4567"
                                  className="flex-1 px-3 py-2 text-xs bg-white border border-gray-300 rounded-sm focus:outline-none focus:border-[#111827]"
                                />
                              </div>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="p-6 bg-gray-50 border border-dashed border-gray-300 rounded-sm text-center flex flex-col items-center justify-center gap-2">
                          <span className="material-symbols-outlined text-gray-400 text-3xl">location_city</span>
                          <p className="text-xs font-semibold text-gray-700">No Delivery Addresses Registered</p>
                          <p className="text-[11px] text-gray-500 max-w-sm">Please register your delivery address to enable tailored courier dispatch.</p>
                        </div>
                      )}

                      {/* Option to Add New Address */}
                      <button
                        type="button"
                        onClick={() => setIsAddingNewAddress(true)}
                        className="p-3.5 border border-dashed border-gray-300 hover:border-[#111827] hover:bg-gray-50 rounded-sm text-xs font-bold text-[#111827] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">add</span>
                        <span>+ ADD A NEW ADDRESS</span>
                      </button>
                    </div>
                  )}

                  {/* Add New Address Form */}
                  {isAddingNewAddress && (
                    <form onSubmit={handleSaveAndDeliverNewAddress} className="flex flex-col gap-3.5 bg-gray-50 p-5 rounded-sm border border-gray-200">
                      <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                        <span className="font-bold text-xs uppercase text-gray-700 tracking-wider">
                          {'Add New Delivery Address'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsAddingNewAddress(false)}
                          className="text-xs text-gray-500 hover:text-gray-800 font-semibold cursor-pointer"
                        >
                          {'Cancel'}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-[11px] font-bold text-gray-600 uppercase">
                            {'Full Name *'}
                          </label>
                          <input
                            required
                            type="text"
                            value={newAddressForm.fullName}
                            onChange={(e) => setNewAddressForm(prev => ({ ...prev, fullName: e.target.value }))}
                            placeholder="e.g. Tariq Al Mansoori"
                            className="w-full px-3 py-2 text-xs bg-white border border-gray-300 rounded-sm focus:outline-none focus:border-[#111827]"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[11px] font-bold text-gray-600 uppercase">
                            {'10-digit Mobile Number *'}
                          </label>
                          <div className="flex gap-2">
                            <CountryCodeSelector
                              selectedCode={newAddressForm.countryCode}
                              onChange={(code) => setNewAddressForm(prev => ({ ...prev, countryCode: code }))}
                            />
                            <input
                              required
                              type="tel"
                              value={newAddressForm.phone}
                              onChange={(e) => setNewAddressForm(prev => ({ ...prev, phone: e.target.value }))}
                              placeholder="50 123 4567"
                              className="flex-1 px-3 py-2 text-xs bg-white border border-gray-300 rounded-sm focus:outline-none focus:border-[#111827]"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-[11px] font-bold text-gray-600 uppercase">
                            {'City / Region *'}
                          </label>
                          <select
                            value={newAddressForm.emirate}
                            onChange={(e) => setNewAddressForm(prev => ({ ...prev, emirate: e.target.value }))}
                            className="w-full px-3 py-2 text-xs bg-white border border-gray-300 rounded-sm focus:outline-none focus:border-[#111827]"
                          >
                            {shippingRegions.map((region) => (
                              <option key={region} value={region}>{region}</option>
                            ))}
                          </select>
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[11px] font-bold text-gray-600 uppercase">
                            {'Address Type'}
                          </label>
                          <div className="flex gap-4 pt-1">
                            <label className="flex items-center gap-1.5 text-xs text-gray-700 cursor-pointer">
                              <input
                                type="radio"
                                name="newAddrTag"
                                checked={newAddressForm.tag === 'Home'}
                                onChange={() => setNewAddressForm(prev => ({ ...prev, tag: 'Home' }))}
                                className="accent-[#111827]"
                              />
                              <span>Home</span>
                            </label>
                            <label className="flex items-center gap-1.5 text-xs text-gray-700 cursor-pointer">
                              <input
                                type="radio"
                                name="newAddrTag"
                                checked={newAddressForm.tag === 'Work'}
                                onChange={() => setNewAddressForm(prev => ({ ...prev, tag: 'Work' }))}
                                className="accent-[#111827]"
                              />
                              <span>Work / Office</span>
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-bold text-gray-600 uppercase">
                          {'Detailed Address (Flat, House no., Building, Street) *'}
                        </label>
                        <textarea
                          required
                          rows="2"
                          value={newAddressForm.address}
                          onChange={(e) => setNewAddressForm(prev => ({ ...prev, address: e.target.value }))}
                          placeholder="e.g. Jumeirah 3, Street 14b, Villa 88"
                          className="w-full px-3 py-2 text-xs bg-white border border-gray-300 rounded-sm focus:outline-none focus:border-[#111827] resize-none"
                        ></textarea>
                      </div>

                      <div className="flex items-center gap-3 pt-2">
                        <button
                          type="submit"
                          className="px-6 py-2.5 bg-[#111827] hover:bg-[#000000] text-white rounded-sm font-bold text-xs uppercase tracking-wider transition-all shadow-xs cursor-pointer"
                        >
                          {'SAVE AND DELIVER HERE'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsAddingNewAddress(false)}
                          className="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
                        >
                          {'Cancel'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            ) : (
              /* Completed / Inactive Delivery Address Strip */
              <div className="bg-white border border-gray-200 rounded-sm p-4.5 sm:p-5 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                    activeStep > 2 ? 'bg-gray-100 text-gray-700' : 'bg-gray-100 text-gray-400'
                  }`}>
                    2
                  </span>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 min-w-0">
                    <span className="font-bold text-xs uppercase text-gray-500 tracking-wider">
                      {'DELIVERY ADDRESS'}
                    </span>
                    {activeStep > 2 && (
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="material-symbols-outlined text-slate-700 text-[18px] shrink-0">check_circle</span>
                        <span className="font-semibold text-xs text-gray-800 truncate">
                          {formData.fullName} - {formData.address}, {formData.emirate}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {activeStep > 2 && (
                  <button
                    type="button"
                    onClick={() => setActiveStep(2)}
                    className="px-3.5 py-1.5 border border-gray-300 text-xs font-bold text-[#111827] hover:bg-gray-50 rounded-sm uppercase tracking-wider transition-colors cursor-pointer shrink-0"
                  >
                    {'CHANGE'}
                  </button>
                )}
              </div>
            )}

            {/* STEP 3: ORDER SUMMARY STRIP */}
            {activeStep === 3 ? (
              <div className="bg-white border border-gray-200 rounded-sm shadow-xs overflow-hidden">
                <div className="bg-[#111827] text-white px-5 py-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-white text-[#111827] text-xs font-bold flex items-center justify-center shrink-0">
                      3
                    </span>
                    <h3 className="font-bold text-sm tracking-wider uppercase">
                      {`Order Summary (${totalItemCount} ${totalItemCount === 1 ? 'Item' : 'Items'})`}
                    </h3>
                  </div>
                </div>

                <div className="p-5 sm:p-6 flex flex-col gap-4">
                  {/* Items List */}
                  <div className="divide-y divide-gray-200">
                    {checkoutItems.map((item) => {
                      const itemKey = item.cartKey || item.id;
                      return (
                      <div key={itemKey} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
                        {/* Image */}
                        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-50 border border-gray-200 rounded-sm overflow-hidden flex-shrink-0 flex items-center justify-center p-1.5">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain" />
                          ) : (
                            <span className="material-symbols-outlined text-gray-400">inventory_2</span>
                          )}
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0 flex flex-col gap-1">
                          <h4 className="font-semibold text-sm text-gray-900 leading-snug">
                            {item.name}
                          </h4>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                            <span>{formatPrice(item.price)} each</span>
                            {item.variantLabel && (
                              <span className="font-medium text-[#8B5A2B]">• {item.variantLabel}</span>
                            )}
                          </div>

                          <div className="flex items-center gap-4 mt-1 flex-wrap">
                            {/* Quantity Controls */}
                            <div className="flex items-center border border-gray-300 rounded-sm bg-white">
                              <button
                                type="button"
                                onClick={() => handleUpdateItemQuantity(itemKey, (item.quantity || 1) - 1)}
                                aria-label="Decrease quantity"
                                className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 cursor-pointer font-bold"
                              >
                                -
                              </button>
                              <span className="w-8 text-center text-xs font-bold text-gray-800">
                                {item.quantity || 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleUpdateItemQuantity(itemKey, (item.quantity || 1) + 1)}
                                aria-label="Increase quantity"
                                className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 cursor-pointer font-bold"
                              >
                                +
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveCheckoutItem(itemKey)}
                              className="text-xs font-bold text-gray-500 hover:text-red-700 uppercase tracking-wider cursor-pointer"
                            >
                              {'REMOVE'}
                            </button>

                            {Number(item.shippingCharge) > 0 ? (
                              <span className="text-[11px] text-amber-800 font-semibold bg-amber-50 px-2 py-0.5 rounded-sm border border-amber-200">
                                + {formatPrice(Number(item.shippingCharge) * (item.quantity || 1))} shipping
                              </span>
                            ) : (
                              <span className="text-[11px] text-slate-800 font-semibold bg-[#F8F8F7] px-2 py-0.5 rounded-sm border border-slate-200">
                                {'Free Delivery'}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Line Total */}
                        <div className="text-right shrink-0">
                          <span className="font-bold text-sm text-gray-900">
                            {formatPrice(item.price * (item.quantity || 1))}
                          </span>
                        </div>
                      </div>
                      );
                    })}
                  </div>

                  {/* Gift notification banner if unlocked */}
                  {isGiftUnlocked && (
                    <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-sm flex items-center gap-2.5 text-xs text-amber-900">
                      <span className="material-symbols-outlined text-[20px] text-amber-700">featured_seasonal_and_gifts</span>
                      <div>
                        <span className="font-bold">Complimentary Gift Unlocked: </span>
                        <span>{giftName}</span>
                      </div>
                    </div>
                  )}

                  {/* Confirmation Email Bar */}
                  <div className="p-3.5 bg-gray-50 border border-gray-200 rounded-sm text-xs text-gray-600 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] text-gray-500">mail</span>
                    <span>
                      {`Order confirmation notification will be sent to: ${formData.email || currentUser?.email}`}
                    </span>
                  </div>

                  {/* Continue Button */}
                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setActiveStep(4)}
                      className="w-full sm:w-auto px-10 h-12 bg-[#111827] hover:bg-[#000000] text-white rounded-sm font-bold text-xs uppercase tracking-wider transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>CONTINUE</span>
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Completed / Inactive Order Summary Strip */
              <div className="bg-white border border-gray-200 rounded-sm p-4.5 sm:p-5 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                    activeStep > 3 ? 'bg-gray-100 text-gray-700' : 'bg-gray-100 text-gray-400'
                  }`}>
                    3
                  </span>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 min-w-0">
                    <span className="font-bold text-xs uppercase text-gray-500 tracking-wider">
                      {'ORDER SUMMARY'}
                    </span>
                    {activeStep > 3 && (
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="material-symbols-outlined text-slate-700 text-[18px] shrink-0">check_circle</span>
                        <span className="font-semibold text-xs text-gray-800 truncate">
                          {totalItemCount} {totalItemCount === 1 ? 'Item' : 'Items'} • {formatPrice(totalPayable)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {activeStep > 3 && (
                  <button
                    type="button"
                    onClick={() => setActiveStep(3)}
                    className="px-3.5 py-1.5 border border-gray-300 text-xs font-bold text-[#111827] hover:bg-gray-50 rounded-sm uppercase tracking-wider transition-colors cursor-pointer shrink-0"
                  >
                    {'CHANGE'}
                  </button>
                )}
              </div>
            )}

            {/* STEP 4: PAYMENT OPTIONS STRIP */}
            <StripePaymentSection
              isActive={activeStep === 4}
              stepNumber={4}
              totalPayable={totalPayable}
              items={checkoutItems}
              couponCode={appliedCoupon?.code || null}
              customerInfo={formData}
              onPaymentSuccess={handlePaymentSuccess}
              isProcessing={orderHookLoading || isProcessingPayment}
              setIsProcessing={setIsProcessingPayment}
              validateCustomerInfo={validateCustomerInfo}
            />

          </div>

          {/* RIGHT COLUMN: Sticky Price Details Sidebar (32% width) */}
          <div className="lg:col-span-4 lg:sticky lg:top-20 flex flex-col gap-3.5">
            
            {/* Price Details Card */}
            <div className="bg-white border border-gray-200 rounded-sm shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-200">
                <h3 className="font-bold text-xs uppercase tracking-wider text-gray-500">
                  {'PRICE DETAILS'}
                </h3>
              </div>

              <div className="p-5 flex flex-col gap-3.5 text-xs">
                {/* Items Total */}
                <div className="flex justify-between items-center text-gray-700">
                  <span>{`Price (${totalItemCount} ${totalItemCount === 1 ? 'item' : 'items'})`}</span>
                  <span className="font-semibold">{formatPrice(itemsSubtotal)}</span>
                </div>

                {/* Coupon Discount */}
                {effectiveDiscount > 0 && (
                  <div className="flex justify-between items-center text-slate-800 font-semibold">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px]">sell</span>
                      <span>Discount ({appliedCoupon?.code})</span>
                    </span>
                    <span>- {formatPrice(effectiveDiscount)}</span>
                  </div>
                )}

                {/* Shipping Fee */}
                {productShippingTotal > 0 && (
                  <div className="flex justify-between items-center text-gray-700">
                    <span>Standard Shipping</span>
                    <span className="font-semibold">{formatPrice(productShippingTotal)}</span>
                  </div>
                )}

                {/* Insured Transit Fee */}
                {isChilledTransitActive && (
                  <div className="flex justify-between items-center text-gray-700">
                    <span className="flex items-center gap-1">
                      <span>{commerce.checkoutCourierLabel || 'Insured Armored Courier'}</span>
                      <span className="material-symbols-outlined text-[13px] text-[#C5A880]">security</span>
                    </span>
                    {effectiveChilledTransitCost === 0 ? (
                      <span className="text-slate-800 font-bold uppercase">
                        {'FREE'}
                      </span>
                    ) : (
                      <div className="flex items-center gap-1.5 font-semibold">
                        {chilledTransitDeduction > 0 && (
                          <span className="text-gray-400 line-through text-[11px]">
                            {formatPrice(chilledTransitBaseFee)}
                          </span>
                        )}
                        <span>{formatPrice(effectiveChilledTransitCost)}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Complimentary Gift */}
                {isGiftActive && (
                  <div className="flex justify-between items-center text-gray-700">
                    <span>Complimentary Gift</span>
                    <span className={`font-bold uppercase ${isGiftUnlocked ? 'text-slate-800' : 'text-gray-400'}`}>
                      {isGiftUnlocked ? 'FREE' : `Over ${formatPrice(giftThreshold)}`}
                    </span>
                  </div>
                )}

                {/* Dynamic Tax / VAT */}
                {taxEnabled && (
                  <div className="flex justify-between items-center text-gray-700">
                    <span>{`${taxLabel} (${taxRatePercent}%)`}</span>
                    <span className="font-semibold">{formatPrice(vat)}</span>
                  </div>
                )}

                <div className="border-t border-dashed border-gray-200 my-1"></div>

                {/* Total Amount */}
                <div className="flex justify-between items-center text-sm font-bold text-gray-900 pt-1">
                  <span>Total Amount Payable</span>
                  <span className="text-base text-[#111827]">{formatPrice(totalPayable)}</span>
                </div>

                {/* Savings Callout */}
                {totalSavings > 0 && (
                  <div className="p-3 bg-[#F8F8F7] border border-slate-200 rounded-sm text-slate-900 text-xs font-semibold flex items-center gap-1.5 mt-1">
                    <span className="material-symbols-outlined text-[16px] text-slate-800">savings</span>
                    <span>
                      {`You will save ${formatPrice(totalSavings)} on this order!`}
                    </span>
                  </div>
                )}
              </div>

              {/* Coupon Box */}
              <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-200">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between text-xs bg-white p-2.5 rounded-sm border border-slate-300">
                    <div className="flex items-center gap-1.5 text-slate-900 font-semibold truncate">
                      <span className="material-symbols-outlined text-[15px] text-slate-700">loyalty</span>
                      <span className="font-mono font-bold uppercase">{appliedCoupon.code}</span>
                      <span className="text-gray-500">applied</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        removeCoupon();
                        toast.success('Coupon removed');
                      }}
                      className="text-xs font-bold text-red-600 hover:text-red-800 uppercase tracking-wider cursor-pointer ml-2"
                    >
                      {'REMOVE'}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-1.5">
                    <input
                      type="text"
                      aria-label="Coupon code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder={'Enter Coupon Code'}
                      className="flex-1 px-3 py-2 text-xs bg-white border border-gray-300 rounded-sm focus:outline-none focus:border-[#111827] font-mono uppercase"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#111827] hover:bg-[#000000] text-white text-xs font-bold uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
                    >
                      {'APPLY'}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Trust and Safety Badges */}
            <div className="bg-white border border-gray-200 rounded-sm p-5 shadow-xs flex items-center gap-3">
              <span className="material-symbols-outlined text-[32px] text-gray-400 shrink-0">shield</span>
              <p className="text-xs text-gray-500 leading-relaxed font-medium">
                {commerce.checkoutTrustBanner || 'Safe and Secure Payments. 100% Authentic Products. Easy returns and customer support.'}
              </p>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
};

export default Checkout;
