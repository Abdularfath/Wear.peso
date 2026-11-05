import { loadStripe } from '@stripe/stripe-js';

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

/**
 * Checks if a real or test publishable key has been configured in .env.local
 */
export const isStripeConfigured = () => {
  return (
    Boolean(publishableKey) &&
    !publishableKey.includes('your_publishable_key_here') &&
    (publishableKey.startsWith('pk_test_') || publishableKey.startsWith('pk_live_'))
  );
};

// Singleton promise for Stripe JS SDK
export const stripePromise = isStripeConfigured() ? loadStripe(publishableKey) : null;

/**
 * Request creation of a PaymentIntent on the backend
 */
export const createPaymentIntent = async ({ amount, currency = 'aed', customerInfo = {} }) => {
  try {
    const res = await fetch('/api/create-payment-intent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount,
        currency,
        customerInfo
      })
    });

    const contentType = res.headers.get('content-type') || '';
    // If the server returns HTML (e.g. 404 or Vite/SPA fallback index.html) instead of JSON:
    if (!contentType.includes('application/json')) {
      console.warn('[Stripe Service] Endpoint returned HTML instead of JSON. Falling back to test simulation mode.');
      return {
        isMock: true,
        clientSecret: `mock_sec_${Date.now()}_test_mode`,
        message: 'Backend server not responding with JSON. Operating in simulated mode.'
      };
    }

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || `Server responded with status ${res.status}`);
    }

    return await res.json();
  } catch (err) {
    console.error('[Stripe Service] Error creating PaymentIntent:', err);
    // If fetch failed completely or threw a SyntaxError, gracefully fall back to mock test mode
    if (!isStripeConfigured() || err instanceof TypeError || err.name === 'SyntaxError') {
      return {
        isMock: true,
        clientSecret: `mock_sec_${Date.now()}_test_mode`,
        message: 'Operating in simulated mode.'
      };
    }
    throw err;
  }
};
