import { loadStripe } from '@stripe/stripe-js';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../backend/firebase/client';

const publishableKey = (import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '').trim();

/**
 * Checks if a real or test publishable key has been configured in env.
 */
export const isStripeConfigured = () => {
  return (
    Boolean(publishableKey) &&
    !publishableKey.includes('your_publishable_key_here') &&
    (publishableKey.startsWith('pk_test_') || publishableKey.startsWith('pk_live_'))
  );
};

/**
 * Mock/simulated payments are ONLY allowed when explicitly enabled
 * via VITE_ENABLE_STRIPE_MOCK=true (never automatically in hosted mode).
 */
export const isExplicitMockMode = () => {
  return import.meta.env.VITE_ENABLE_STRIPE_MOCK === 'true';
};

// Singleton promise for Stripe JS SDK
export const stripePromise = isStripeConfigured() ? loadStripe(publishableKey) : null;

/**
 * Request creation of a server-verified PaymentIntent.
 * Primary path: Firebase Callable `createPaymentIntent` (trusted server pricing).
 * Local Dev fallback: Vite `/api/create-payment-intent` only when `import.meta.env.DEV`
 * and `VITE_USE_VITE_STRIPE_API === 'true'`.
 * Never silently simulates payment in hosted builds.
 */
export const createPaymentIntent = async ({
  items = [],
  couponCode = null,
  amount,
  currency = 'usd',
  customerInfo = {},
  shippingMethod = 'armored_express'
}) => {
  if (isExplicitMockMode()) {
    return {
      isMock: true,
      clientSecret: `mock_sec_${Date.now()}_test_mode`,
      verifiedTotal: Number(amount) || 0,
      message: 'Explicit Stripe demo/mock mode active.'
    };
  }

  try {
    const createIntentCallable = httpsCallable(functions, 'createPaymentIntent');
    const response = await createIntentCallable({
      items: items.map((item) => ({
        id: item.baseProductId || item.id,
        quantity: Number(item.quantity) || 1,
        selectedVariant: item.selectedVariant || null,
        variantLabel: item.variantLabel || null
      })),
      couponCode: couponCode || null,
      currency: String(currency || 'usd').toLowerCase(),
      customerInfo,
      shippingMethod
    });

    const data = response?.data;
    if (!data?.clientSecret) {
      throw new Error('Payment server returned an incomplete response.');
    }

    return {
      isMock: false,
      clientSecret: data.clientSecret,
      paymentIntentId: data.paymentIntentId,
      verifiedTotal: Number(data.verifiedTotal),
      pricing: data.pricing || null,
      currency: data.currency || String(currency || 'USD').toUpperCase()
    };
  } catch (callableErr) {
    // Optional local Vite dev middleware fallback ONLY in DEV when explicitly opted in
    if (import.meta.env.DEV && import.meta.env.VITE_USE_VITE_STRIPE_API === 'true') {
      const res = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(amount) || 0,
          currency: String(currency || 'usd').toLowerCase(),
          customerInfo
        })
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('Local Stripe API middleware did not return JSON.');
      }
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Local payment server error (${res.status}).`);
      }
      const devData = await res.json();
      if (devData.isMock && !isExplicitMockMode()) {
        throw new Error('Stripe secret key is not configured on the local dev server.');
      }
      return {
        ...devData,
        verifiedTotal: Number(amount) || 0
      };
    }

    console.error('[Stripe Service] PaymentIntent creation failed:', callableErr);
    const code = callableErr?.code || '';
    if (code === 'functions/failed-precondition' || code === 'functions/not-found' || code === 'functions/invalid-argument') {
      throw new Error(callableErr.message || 'Unable to verify cart items with the server.');
    }
    throw new Error(
      'Online card payment service is currently unavailable. Please use Cash on Delivery or try again later.'
    );
  }
};
