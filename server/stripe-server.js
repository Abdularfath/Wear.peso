/**
 * Al Sultan Luxe - Standalone Stripe Payment Server
 * 
 * Run with: node server/stripe-server.js
 * Default Port: 4242
 */

import http from 'http';
import Stripe from 'stripe';

const PORT = process.env.PORT || 4242;
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;

const server = http.createServer(async (req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }

  if (req.url === '/api/create-payment-intent' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        const { amount, currency = 'aed', customerInfo } = payload;

        if (!STRIPE_SECRET_KEY || STRIPE_SECRET_KEY.includes('your_secret_key_here')) {
          res.setHeader('Content-Type', 'application/json');
          res.statusCode = 200;
          return res.end(JSON.stringify({
            isMock: true,
            clientSecret: `mock_sec_${Date.now()}_test_mode`,
            message: 'Stripe Secret Key not set in environment.'
          }));
        }

        const stripe = new Stripe(STRIPE_SECRET_KEY);
        const amountInFils = Math.round(Number(amount) * 100);

        const paymentIntent = await stripe.paymentIntents.create({
          amount: amountInFils,
          currency: currency.toLowerCase(),
          automatic_payment_methods: { enabled: true },
          metadata: {
            customerName: customerInfo?.fullName || 'Valued Guest',
            customerEmail: customerInfo?.email || '',
            store: 'Al Sultan Luxe'
          }
        });

        res.setHeader('Content-Type', 'application/json');
        res.statusCode = 200;
        res.end(JSON.stringify({
          isMock: false,
          clientSecret: paymentIntent.client_secret,
          id: paymentIntent.id
        }));
      } catch (err) {
        console.error('Stripe Server Error:', err);
        res.setHeader('Content-Type', 'application/json');
        res.statusCode = 500;
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  res.statusCode = 404;
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`[Al Sultan Luxe] Stripe Payment Server active on port ${PORT}`);
});
