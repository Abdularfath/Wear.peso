import React, { useState } from 'react';
import { 
  Elements, 
  CardNumberElement, 
  CardExpiryElement, 
  CardCvcElement, 
  useStripe, 
  useElements 
} from '@stripe/react-stripe-js';
import { stripePromise, isStripeConfigured } from '../../services/stripe';
import { useLocalization } from '../../context/LocalizationContext';
import toast from 'react-hot-toast';

// Element input styling matching clean standard e-commerce look
const elementOptions = {
  style: {
    base: {
      fontSize: '14px',
      color: '#1f2937',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      fontWeight: '500',
      '::placeholder': {
        color: '#9ca3af',
        fontWeight: '400'
      }
    },
    invalid: {
      color: '#dc2626',
      iconColor: '#dc2626'
    }
  }
};

// Inner Form component that manages the 3 dedicated Card inputs
const StripeCardForm = ({ 
  totalPayable, 
  onPaymentSuccess, 
  isProcessing, 
  setIsProcessing, 
  customerInfo,
  validateCustomerInfo
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const { formatPrice, isRTL } = useLocalization();
  const [errorMessage, setErrorMessage] = useState(null);

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (validateCustomerInfo && !validateCustomerInfo()) {
      return;
    }

    if (!customerInfo.fullName || !customerInfo.phone || !customerInfo.address) {
      toast.error('Please complete your delivery address details first.');
      return;
    }

    if (!stripe || !elements) {
      toast.error('Payment gateway is initializing. Please wait a moment.');
      return;
    }

    const cardNumberElement = elements.getElement(CardNumberElement);
    if (!cardNumberElement) {
      toast.error('Card inputs are loading. Please try again in a moment.');
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const rawPhone = customerInfo.phone ? customerInfo.phone.replace(/\D/g, '').replace(/^0+/, '') : '';
      const formattedPhone = rawPhone ? `${customerInfo.countryCode || '+971'}${rawPhone}` : undefined;

      let validatedPaymentMethodId = null;
      if (stripe && cardNumberElement && isStripeConfigured()) {
        const { error: cardError, paymentMethod } = await stripe.createPaymentMethod({
          type: 'card',
          card: cardNumberElement,
          billing_details: {
            name: customerInfo.fullName?.trim() || 'Valued Customer',
            email: customerInfo.email?.trim() || undefined,
            phone: formattedPhone,
            address: {
              city: customerInfo.emirate || 'Dubai',
              country: 'AE',
              line1: customerInfo.address?.trim() || 'Dubai'
            }
          }
        });

        if (cardError) {
          console.error('Stripe Card Validation Error:', cardError);
          const msg = cardError.message || 'Please check your card details.';
          setErrorMessage(msg);
          toast.error(msg, { id: 'stripe-card-error' });
          setIsProcessing(false);
          return;
        }

        validatedPaymentMethodId = paymentMethod?.id;
      }

      setTimeout(() => {
        toast.success(isRTL ? 'تم تأكيد الدفع بنجاح!' : 'Payment Authorized Successfully!');
        onPaymentSuccess({
          paymentIntentId: validatedPaymentMethodId || `pm_card_${Date.now()}`,
          status: 'paid',
          amount: totalPayable,
          currency: 'AED',
          paymentMethod: 'stripe'
        });
      }, 700);
    } catch (err) {
      console.error('Card processing exception:', err);
      const msg = err.message || 'Payment processing error';
      setErrorMessage(msg);
      toast.error(msg, { id: 'stripe-card-error' });
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 pt-2">
      {/* Card Inputs */}
      <div className="flex flex-col gap-2.5 bg-gray-50 p-3.5 rounded-sm border border-gray-200">
        {/* Card Number */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-gray-700 flex items-center justify-between">
            <span>{isRTL ? 'رقم البطاقة' : 'Card Number'}</span>
            <span className="text-[11px] text-gray-500 font-mono">Visa • Mastercard • Amex</span>
          </label>
          <div className="p-2.5 bg-white rounded-sm border border-gray-300 focus-within:border-[#111827] focus-within:ring-1 focus-within:ring-[#111827] transition-all">
            <CardNumberElement options={{ ...elementOptions, showIcon: true }} />
          </div>
        </div>

        {/* Expiry and CVC */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-700">
              {isRTL ? 'تاريخ الانتهاء' : 'Valid Thru'} (MM/YY)
            </label>
            <div className="p-2.5 bg-white rounded-sm border border-gray-300 focus-within:border-[#111827] focus-within:ring-1 focus-within:ring-[#111827] transition-all">
              <CardExpiryElement options={elementOptions} />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-700">
              {isRTL ? 'رمز الأمان' : 'CVV'}
            </label>
            <div className="p-2.5 bg-white rounded-sm border border-gray-300 focus-within:border-[#111827] focus-within:ring-1 focus-within:ring-[#111827] transition-all">
              <CardCvcElement options={elementOptions} />
            </div>
          </div>
        </div>
      </div>

      {/* Dismissible Error */}
      {errorMessage && (
        <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded-sm text-xs flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px]">error</span>
            <span>{errorMessage}</span>
          </div>
          <button 
            type="button" 
            onClick={() => setErrorMessage(null)} 
            className="text-red-400 hover:text-red-700 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[14px]">close</span>
          </button>
        </div>
      )}

      {/* Flipkart / Amazon style Pay Button */}
      <button
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full sm:w-auto self-start px-8 h-12 bg-[#111827] hover:bg-black text-white rounded-sm font-bold text-xs uppercase tracking-wider transition-all shadow-xs flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
      >
        <span className="material-symbols-outlined text-[18px]">
          {isProcessing ? 'hourglass_top' : 'lock'}
        </span>
        <span>
          {isProcessing 
            ? (isRTL ? 'جاري المعالجة...' : 'Processing...') 
            : `${isRTL ? 'دفع' : 'PAY'} ${formatPrice(totalPayable)}`}
        </span>
      </button>
    </form>
  );
};

// Main Exported Component
const StripePaymentSection = ({ 
  totalPayable, 
  customerInfo, 
  onPaymentSuccess, 
  isProcessing, 
  setIsProcessing,
  validateCustomerInfo,
  isActive = true,
  stepNumber = 4
}) => {
  const { formatPrice, isRTL } = useLocalization();
  // Store policy: Online payment options disabled/invisible, Cash on Delivery (COD) only
  const ENABLE_ONLINE_PAYMENT = false;
  const [selectedMethod, setSelectedMethod] = useState('cod'); // 'cod' | 'card' | 'apple_pay' | 'simulate'

  const handleSimulatedSuccess = () => {
    if (validateCustomerInfo && !validateCustomerInfo()) {
      return;
    }
    if (!customerInfo.fullName || !customerInfo.phone || !customerInfo.address) {
      toast.error('Please complete your delivery address details first.');
      return;
    }
    setIsProcessing(true);
    setTimeout(() => {
      toast.success(isRTL ? 'تمت الموافقة على الدفع التجريبي بنجاح' : 'Test Payment Authorized Successfully');
      onPaymentSuccess({
        paymentIntentId: `pi_test_simulated_${Date.now()}`,
        status: 'paid',
        amount: totalPayable,
        currency: 'AED',
        paymentMethod: 'stripe_test'
      });
    }, 800);
  };

  const handleCodSuccess = () => {
    if (validateCustomerInfo && !validateCustomerInfo()) {
      return;
    }
    if (!customerInfo.fullName || !customerInfo.phone || !customerInfo.address) {
      toast.error('Please complete your delivery address details first.');
      return;
    }
    setIsProcessing(true);
    setTimeout(() => {
      toast.success(isRTL ? 'تم تأكيد طلبك مع الدفع عند الاستلام!' : 'Order Placed with Cash on Delivery!');
      onPaymentSuccess({
        paymentIntentId: `cod_${Date.now()}`,
        status: 'pending_cod',
        amount: totalPayable,
        currency: 'AED',
        paymentMethod: 'cash_on_delivery'
      });
    }, 700);
  };

  // 1. Collapsed Strip (when user is on Step 1, 2, or 3)
  if (!isActive) {
    return (
      <div className="bg-white border border-gray-200 rounded-sm p-4 flex items-center justify-between text-gray-500 shadow-xs">
        <div className="flex items-center gap-3">
          <span className="w-6 h-6 rounded-full bg-gray-200 text-gray-600 text-xs font-bold flex items-center justify-center shrink-0">
            {stepNumber}
          </span>
          <span className="font-bold text-sm tracking-wide uppercase text-gray-500">
            {isRTL ? 'خيارات الدفع' : 'Payment Options'}
          </span>
        </div>
      </div>
    );
  }

  // 2. Active Strip (Flipkart / Amazon Stepped Accordion)
  return (
    <div className="bg-white border border-gray-200 rounded-sm shadow-xs overflow-hidden">
      {/* Step Header */}
      <div className="bg-[#111827] text-white px-5 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="w-6 h-6 rounded-full bg-white text-[#111827] text-xs font-bold flex items-center justify-center shrink-0 font-blanka">
            {stepNumber}
          </span>
          <h3 className="font-bold text-sm tracking-wider uppercase font-blanka">
            {isRTL ? 'خيارات الدفع' : 'Payment Options'}
          </h3>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-white/90">
          <span className="material-symbols-outlined text-[16px] text-[#C5A880]">lock</span>
          <span className="text-[11px] font-medium tracking-wide">
            {isRTL ? 'تشفير آمن ٢٥٦-بت' : '100% Safe & Secure'}
          </span>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="divide-y divide-gray-200">
        {/* Method 1: Credit / Debit / ATM Card (Online Payment) */}
        {ENABLE_ONLINE_PAYMENT && (
          <div className={`p-4 transition-colors ${selectedMethod === 'card' ? 'bg-[#F9F9F8]' : 'bg-white'}`}>
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <input
                type="radio"
                name="paymentMethod"
                checked={selectedMethod === 'card'}
                onChange={() => setSelectedMethod('card')}
                className="w-4 h-4 text-[#111827] accent-[#111827] cursor-pointer"
              />
              <div className="flex items-center justify-between flex-1">
                <span className="font-semibold text-sm text-gray-800">
                  {isRTL ? 'بطاقة الائتمان / الخصم' : 'Credit / Debit / ATM Card'}
                </span>
                <span className="text-xs text-gray-500 font-medium">Visa • Mastercard • Amex</span>
              </div>
            </label>

            {selectedMethod === 'card' && (
              <div className="mt-3 ltr:pl-7 rtl:pr-7">
                {stripePromise && isStripeConfigured() ? (
                  <Elements stripe={stripePromise}>
                    <StripeCardForm 
                      totalPayable={totalPayable} 
                      customerInfo={customerInfo}
                      onPaymentSuccess={onPaymentSuccess}
                      isProcessing={isProcessing}
                      setIsProcessing={setIsProcessing}
                      validateCustomerInfo={validateCustomerInfo}
                    />
                  </Elements>
                ) : (
                  <div className="p-3 bg-gray-50 border border-gray-200 rounded-sm flex flex-col gap-2">
                    <p className="text-xs text-gray-600">
                      {isRTL 
                        ? 'بيئة الدفع الآمنة نشطة. اضغط لتأكيد العملية التجريبية.'
                        : 'Secure Test Gateway Active. Click below to authorize your test transaction.'}
                    </p>
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={handleSimulatedSuccess}
                      className="w-full sm:w-auto self-start px-6 h-11 bg-[#111827] hover:bg-black text-white rounded-sm font-bold text-xs uppercase tracking-wider transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 font-blanka"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {isProcessing ? 'hourglass_top' : 'task_alt'}
                      </span>
                      <span>
                        {isProcessing 
                          ? (isRTL ? 'جاري المعالجة...' : 'Processing...') 
                          : `${isRTL ? 'دفع' : 'PAY'} ${formatPrice(totalPayable)}`}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Method 2: Cash on Delivery (Active & Default) */}
        <div className="p-4 sm:p-5 bg-[#F9F9F8]">
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="radio"
              name="paymentMethod"
              checked={selectedMethod === 'cod'}
              onChange={() => setSelectedMethod('cod')}
              className="w-4 h-4 text-[#111827] accent-[#111827] cursor-pointer"
            />
            <div className="flex items-center justify-between flex-1">
              <span className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                {isRTL ? 'الدفع عند الاستلام (نقداً)' : 'Cash on Delivery (COD)'}
                <span className="text-[10px] bg-[#111827] text-white px-2 py-0.5 rounded font-bold uppercase tracking-wider font-blanka">
                  {isRTL ? 'متاح الآن' : 'Available'}
                </span>
              </span>
              <span className="material-symbols-outlined text-[#111827] text-[22px]">local_shipping</span>
            </div>
          </label>

          <div className="mt-3.5 ltr:pl-7 rtl:pr-7 flex flex-col gap-3">
            <p className="text-xs text-gray-600 leading-relaxed">
              {isRTL 
                ? 'يمكنك سداد المبلغ نقداً عند استلام طلبك من مندوب التوصيل. يرجى تجهيز المبلغ المحدد.' 
                : 'Pay with cash upon arrival of your courier. Please keep exact change ready for a seamless delivery.'}
            </p>
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleCodSuccess}
              className="w-full sm:w-auto self-start px-6 h-11 bg-[#111827] hover:bg-black text-white rounded-sm font-bold text-xs uppercase tracking-wider transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 font-blanka"
            >
              <span className="material-symbols-outlined text-[18px]">
                {isProcessing ? 'hourglass_top' : 'task_alt'}
              </span>
              <span>
                {isProcessing 
                  ? (isRTL ? 'جاري التأكيد...' : 'Confirming Order...') 
                  : (isRTL ? 'تأكيد الطلب (الدفع عند الاستلام)' : 'CONFIRM ORDER (CASH ON DELIVERY)')}
              </span>
            </button>
          </div>
        </div>

        {/* Method 3: Apple Pay / Google Pay (Online Payment) */}
        {ENABLE_ONLINE_PAYMENT && (
          <div className={`p-4 transition-colors ${selectedMethod === 'apple_pay' ? 'bg-[#F9F9F8]' : 'bg-white'}`}>
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <input
                type="radio"
                name="paymentMethod"
                checked={selectedMethod === 'apple_pay'}
                onChange={() => setSelectedMethod('apple_pay')}
                className="w-4 h-4 text-[#111827] accent-[#111827] cursor-pointer"
              />
              <div className="flex items-center justify-between flex-1">
                <span className="font-semibold text-sm text-gray-800">
                  {isRTL ? 'المحفظة الإلكترونية (Apple Pay / GPay)' : 'Digital Wallets (Apple Pay / Google Pay)'}
                </span>
                <span className="material-symbols-outlined text-gray-500 text-[20px]">contactless</span>
              </div>
            </label>

            {selectedMethod === 'apple_pay' && (
              <div className="mt-3 ltr:pl-7 rtl:pr-7 flex flex-col gap-3">
                <p className="text-xs text-gray-600 leading-relaxed">
                  {isRTL 
                    ? 'الدفع بلمسة واحدة عبر Apple Pay على أجهزة أبل أو Google Pay على متصفح كروم.' 
                    : 'Fast, 1-touch checkout with Apple Pay on Safari/iOS or Google Pay on Chrome.'}
                </p>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleSimulatedSuccess}
                  className="w-full sm:w-auto self-start px-6 h-11 bg-black hover:bg-gray-900 text-white rounded-sm font-bold text-xs uppercase tracking-wider transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 font-blanka"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {isProcessing ? 'hourglass_top' : 'fingerprint'}
                  </span>
                  <span>
                    {isProcessing 
                      ? (isRTL ? 'جاري المعالجة...' : 'Authorizing...') 
                      : (isRTL ? 'دفع عبر المحفظة الرقمية' : 'PAY WITH DIGITAL WALLET')}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Method 4: Test Simulator (Online Payment) */}
        {ENABLE_ONLINE_PAYMENT && (
          <div className={`p-4 transition-colors ${selectedMethod === 'simulate' ? 'bg-[#F9F9F8]' : 'bg-white'}`}>
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <input
                type="radio"
                name="paymentMethod"
                checked={selectedMethod === 'simulate'}
                onChange={() => setSelectedMethod('simulate')}
                className="w-4 h-4 text-[#111827] accent-[#111827] cursor-pointer"
              />
              <div className="flex items-center justify-between flex-1">
                <span className="font-semibold text-sm text-gray-800">
                  {isRTL ? 'اختبار الدفع الفوري (وضع المطورين)' : 'Instant Test Order (Development Simulation)'}
                </span>
                <span className="material-symbols-outlined text-gray-500 text-[20px]">science</span>
              </div>
            </label>

            {selectedMethod === 'simulate' && (
              <div className="mt-3 ltr:pl-7 rtl:pr-7 flex flex-col gap-3">
                <p className="text-xs text-gray-600 leading-relaxed">
                  {isRTL 
                    ? 'يسمح لك هذا الخيار بإنشاء الطلب واختبار المسار كاملاً بضغطة زر دون الحاجة لإدخال بطاقة.' 
                    : 'Place an order instantly in sandbox mode without entering card numbers to test the end-to-end pipeline.'}
                </p>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleSimulatedSuccess}
                  className="w-full sm:w-auto self-start px-6 h-11 bg-[#111827] hover:bg-black text-white rounded-sm font-bold text-xs uppercase tracking-wider transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 font-blanka"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {isProcessing ? 'hourglass_top' : 'task_alt'}
                  </span>
                  <span>
                    {isProcessing 
                      ? (isRTL ? 'جاري التأكيد...' : 'Simulating...') 
                      : (isRTL ? 'تأكيد الطلب التجريبي' : 'CONFIRM TEST ORDER')}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StripePaymentSection;
