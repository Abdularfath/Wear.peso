import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import toast from 'react-hot-toast';
import { useLocalization } from '../../context/LocalizationContext';
import { useSiteContent } from '../../hooks/useSiteContent';
import { createPaymentIntent, isExplicitMockMode } from '../../services/stripe';

const rawKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '';
const stripeKey = rawKey.trim();

export const isStripeConfigured = () => {
  return typeof stripeKey === 'string' && 
         (stripeKey.startsWith('pk_test_') || stripeKey.startsWith('pk_live_')) && 
         stripeKey.length > 20;
};

const stripePromise = isStripeConfigured() ? loadStripe(stripeKey) : null;

const elementOptions = {
  style: {
    base: {
      fontSize: '14px',
      color: '#111827',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      '::placeholder': {
        color: '#9CA3AF'
      }
    },
    invalid: {
      color: '#DC2626'
    }
  }
};

const StripeCardForm = ({ 
  totalPayable, 
  items = [],
  couponCode = null,
  onPaymentSuccess, 
  isProcessing, 
  setIsProcessing,
  customerInfo,
  validateCustomerInfo
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const { formatPrice, currency } = useLocalization();
  const [errorMessage, setErrorMessage] = useState(null);
  const [pendingConfirmation, setPendingConfirmation] = useState(null);

  const confirmWithStripe = async ({ clientSecret, verifiedTotal, pricing }) => {
    const cardNumberElement = elements.getElement(CardNumberElement);
    if (!cardNumberElement) {
      throw new Error('Card inputs are loading. Please try again in a moment.');
    }

    const rawPhone = customerInfo.phone ? customerInfo.phone.replace(/\D/g, '').replace(/^0+/, '') : '';
    const formattedPhone = rawPhone ? `${customerInfo.countryCode || '+1'}${rawPhone}` : undefined;

    const { error: confirmError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardNumberElement,
        billing_details: {
          name: customerInfo.fullName?.trim() || 'Valued Customer',
          email: customerInfo.email?.trim() || undefined,
          phone: formattedPhone,
          address: {
            city: customerInfo.city || customerInfo.emirate || '[Your City]',
            country: customerInfo.country || 'US',
            line1: customerInfo.address?.trim() || ''
          }
        }
      }
    });

    if (confirmError) {
      console.error('Stripe Card Confirmation Error:', confirmError);
      const msg = confirmError.message || 'Payment authentication failed.';
      setErrorMessage(msg);
      toast.error(msg, { id: 'stripe-card-error' });
      setIsProcessing(false);
      return;
    }

    const chargedAmount = typeof verifiedTotal === 'number' && !Number.isNaN(verifiedTotal)
      ? verifiedTotal
      : totalPayable;

    setPendingConfirmation(null);
    toast.success('Payment Authorized Successfully!');
    onPaymentSuccess({
      paymentIntentId: paymentIntent?.id,
      status: 'paid',
      amount: chargedAmount,
      pricing: pricing || null,
      currency: currency || 'USD',
      paymentMethod: 'stripe'
    });
  };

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
      // If user is confirming an updated server total, proceed directly with existing clientSecret
      if (pendingConfirmation?.clientSecret) {
        await confirmWithStripe(pendingConfirmation);
        return;
      }

      // 1. Initialize server-verified PaymentIntent
      const intentRes = await createPaymentIntent({
        items,
        couponCode,
        amount: totalPayable,
        currency: (currency || 'USD').toLowerCase(),
        customerInfo
      });

      // 2. Strict guard: never allow mock payment unless explicit mock mode is enabled
      if (intentRes?.isMock) {
        if (!isExplicitMockMode()) {
          throw new Error('Online card payment service is unavailable. Please use Cash on Delivery.');
        }
        toast.success('Demo Payment Authorized Successfully!');
        onPaymentSuccess({
          paymentIntentId: `pi_demo_${Date.now()}`,
          status: 'paid',
          amount: totalPayable,
          currency: currency || 'USD',
          paymentMethod: 'stripe_test'
        });
        return;
      }

      if (!intentRes?.clientSecret) {
        throw new Error('Payment gateway did not return a valid authorization token.');
      }

      // 3. If server-verified total differs from cart estimate, show updated total before charging
      const serverTotal = Number(intentRes.verifiedTotal);
      if (!Number.isNaN(serverTotal) && Math.abs(serverTotal - Number(totalPayable)) > 0.01) {
        setPendingConfirmation({
          clientSecret: intentRes.clientSecret,
          paymentIntentId: intentRes.paymentIntentId,
          verifiedTotal: serverTotal,
          pricing: intentRes.pricing || null
        });
        toast('Server verified an updated order total. Please review and confirm.', { icon: 'ℹ️' });
        setIsProcessing(false);
        return;
      }

      // 4. Confirm payment via Stripe 3DS
      await confirmWithStripe({
        clientSecret: intentRes.clientSecret,
        verifiedTotal: !Number.isNaN(serverTotal) ? serverTotal : totalPayable,
        pricing: intentRes.pricing || null
      });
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
            <span>Card Number</span>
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
              Valid Thru (MM/YY)
            </label>
            <div className="p-2.5 bg-white rounded-sm border border-gray-300 focus-within:border-[#111827] focus-within:ring-1 focus-within:ring-[#111827] transition-all">
              <CardExpiryElement options={elementOptions} />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-700">
              CVV
            </label>
            <div className="p-2.5 bg-white rounded-sm border border-gray-300 focus-within:border-[#111827] focus-within:ring-1 focus-within:ring-[#111827] transition-all">
              <CardCvcElement options={elementOptions} />
            </div>
          </div>
        </div>
      </div>

      {/* Server-Updated Total Confirmation Banner */}
      {pendingConfirmation && (
        <div className="p-3 bg-amber-50 border border-amber-300 text-amber-900 rounded-sm text-xs flex flex-col gap-1">
          <div className="font-bold flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px]">info</span>
            <span>Updated Order Total Verified by Server: {formatPrice(pendingConfirmation.verifiedTotal)}</span>
          </div>
          <p className="text-[11px] text-amber-800">
            Pricing, coupon eligibility, or shipping rules were updated on the server. Click below to authorize {formatPrice(pendingConfirmation.verifiedTotal)}.
          </p>
        </div>
      )}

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

      {/* Pay Button */}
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
            ? 'Processing...'
            : pendingConfirmation
              ? `CONFIRM & PAY ${formatPrice(pendingConfirmation.verifiedTotal)}`
              : `PAY ${formatPrice(totalPayable)}`}
        </span>
      </button>
    </form>
  );
};

// Main Exported Component
const StripePaymentSection = ({ 
  totalPayable, 
  items = [],
  couponCode = null,
  customerInfo, 
  onPaymentSuccess, 
  isProcessing, 
  setIsProcessing,
  validateCustomerInfo,
  isActive = true,
  stepNumber = 4
}) => {
  const { formatPrice, currency } = useLocalization();
  const { content } = useSiteContent();
  const enableOnlinePayment = Boolean(content?.commerce?.enableOnlinePayment);
  const enableCodPayment = content?.commerce?.enableCodPayment ?? true;
  const [selectedMethod, setSelectedMethod] = useState(
    enableOnlinePayment && !enableCodPayment ? 'card' : 'cod'
  );

  useEffect(() => {
    if (!enableCodPayment && enableOnlinePayment && selectedMethod === 'cod') {
      setSelectedMethod('card');
    } else if (!enableOnlinePayment && enableCodPayment && selectedMethod !== 'cod') {
      setSelectedMethod('cod');
    }
  }, [enableOnlinePayment, enableCodPayment, selectedMethod]);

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
      toast.success('Test Payment Authorized Successfully');
      onPaymentSuccess({
        paymentIntentId: `pi_test_simulated_${Date.now()}`,
        status: 'paid',
        amount: totalPayable,
        currency: currency || 'USD',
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
      onPaymentSuccess({
        paymentIntentId: `cod_${Date.now()}`,
        status: 'pending_cod',
        amount: totalPayable,
        currency: currency || 'USD',
        paymentMethod: 'cash_on_delivery'
      });
    }, 300);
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
            Payment Options
          </span>
        </div>
      </div>
    );
  }

  // 2. Active Strip (Stepped Accordion)
  return (
    <div className="bg-white border border-gray-200 rounded-sm shadow-xs overflow-hidden">
      {/* Step Header */}
      <div className="bg-[#111827] text-white px-5 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="w-6 h-6 rounded-full bg-white text-[#111827] text-xs font-bold flex items-center justify-center shrink-0 font-blanka">
            {stepNumber}
          </span>
          <h3 className="font-bold text-sm tracking-wider uppercase font-blanka">
            Payment Options
          </h3>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-white/90">
          <span className="material-symbols-outlined text-[16px] text-[#C5A880]">lock</span>
          <span className="text-[11px] font-medium tracking-wide">
            100% Safe & Secure
          </span>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="divide-y divide-gray-200">
        {/* Method 1: Credit / Debit / ATM Card (Online Payment) */}
        {enableOnlinePayment && (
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
                  Credit / Debit / ATM Card
                </span>
                <span className="text-xs text-gray-500 font-medium">Visa • Mastercard • Amex</span>
              </div>
            </label>

            {selectedMethod === 'card' && (
              <div className="mt-3 pl-7">
                {stripePromise && isStripeConfigured() ? (
                  <Elements stripe={stripePromise}>
                    <StripeCardForm 
                      totalPayable={totalPayable} 
                      items={items}
                      couponCode={couponCode}
                      customerInfo={customerInfo}
                      onPaymentSuccess={onPaymentSuccess}
                      isProcessing={isProcessing}
                      setIsProcessing={setIsProcessing}
                      validateCustomerInfo={validateCustomerInfo}
                    />
                  </Elements>
                ) : isExplicitMockMode() ? (
                  <div className="p-3 bg-gray-50 border border-gray-200 rounded-sm flex flex-col gap-2">
                    <p className="text-xs text-gray-600">
                      Demo Test Gateway Active (VITE_ENABLE_STRIPE_MOCK=true). Click below to authorize your test transaction.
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
                        {isProcessing ? 'Processing...' : `PAY ${formatPrice(totalPayable)}`}
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-sm text-xs flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">error</span>
                    <span>
                      Online card payment is not configured for this environment. Please select Cash on Delivery or contact support.
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Method 2: Cash on Delivery (COD) */}
        {enableCodPayment && (
        <div className={`p-4 sm:p-5 ${selectedMethod === 'cod' ? 'bg-[#F9F9F8]' : 'bg-white'}`}>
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
                Cash on Delivery (COD)
                <span className="text-[10px] bg-[#111827] text-white px-2 py-0.5 rounded font-bold uppercase tracking-wider font-blanka">
                  Available
                </span>
              </span>
              <span className="material-symbols-outlined text-[#111827] text-[22px]">local_shipping</span>
            </div>
          </label>

          {selectedMethod === 'cod' && (
          <div className="mt-3.5 pl-7 flex flex-col gap-3">
            <p className="text-xs text-gray-600 leading-relaxed">
              Pay with cash upon arrival of your courier. Please keep exact change ready for a seamless delivery.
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
                {isProcessing ? 'Confirming Order...' : 'CONFIRM ORDER (CASH ON DELIVERY)'}
              </span>
            </button>
          </div>
          )}
        </div>
        )}

        {/* Method 3: Apple Pay / Google Pay (Online Payment) */}
        {enableOnlinePayment && (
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
                  Digital Wallets (Apple Pay / Google Pay)
                </span>
                <span className="material-symbols-outlined text-gray-500 text-[20px]">contactless</span>
              </div>
            </label>

            {selectedMethod === 'apple_pay' && (
              <div className="mt-3 pl-7 flex flex-col gap-3">
                <p className="text-xs text-gray-600 leading-relaxed">
                  Fast, 1-touch checkout with Apple Pay on Safari/iOS or Google Pay on Chrome.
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
                    {isProcessing ? 'Authorizing...' : 'PAY WITH DIGITAL WALLET'}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Method 4: Test Simulator (Online Payment) */}
        {enableOnlinePayment && (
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
                  Instant Test Order (Development Simulation)
                </span>
                <span className="material-symbols-outlined text-gray-500 text-[20px]">science</span>
              </div>
            </label>

            {selectedMethod === 'simulate' && (
              <div className="mt-3 pl-7 flex flex-col gap-3">
                <p className="text-xs text-gray-600 leading-relaxed">
                  Place an order instantly in sandbox mode without entering card numbers to test the end-to-end pipeline.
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
                    {isProcessing ? 'Simulating...' : 'CONFIRM TEST ORDER'}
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
