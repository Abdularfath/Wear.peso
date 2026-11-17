import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

function stripeApiPlugin(env) {
  return {
    name: 'stripe-api-dev-server',
    configureServer(server) {
      server.middlewares.use('/api/create-payment-intent', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
        }

        let body = '';
        req.on('data', chunk => {
          body += chunk;
        });

        req.on('end', async () => {
          try {
            const secretKey = env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY;
            const payload = JSON.parse(body || '{}');
            const { amount, currency = 'aed', customerInfo } = payload;

            // Check if user has supplied actual Stripe secret key
            const isPlaceholder = !secretKey || 
                                  secretKey.includes('your_secret_key_here') || 
                                  !secretKey.startsWith('sk_');

            let StripeModule = null;
            try {
              const mod = await import('stripe');
              StripeModule = mod.default || mod;
            } catch (importErr) {
              // stripe package is optional in client builds
            }

            if (isPlaceholder || !StripeModule) {
              res.setHeader('Content-Type', 'application/json');
              res.statusCode = 200;
              return res.end(JSON.stringify({
                isMock: true,
                clientSecret: `mock_sec_${Date.now()}_test_mode`,
                message: 'Stripe test mode active.'
              }));
            }

            const stripe = new StripeModule(secretKey);
            // Amount in fils (1 AED = 100 fils)
            const amountInFils = Math.round(Number(amount) * 100);

            const paymentIntent = await stripe.paymentIntents.create({
              amount: amountInFils,
              currency: currency.toLowerCase(),
              automatic_payment_methods: {
                enabled: true
              },
              metadata: {
                customerName: customerInfo?.fullName || 'Valued Guest',
                customerEmail: customerInfo?.email || '',
                customerPhone: customerInfo?.phone || '',
                store: 'ZSW_Watches'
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
            console.error('Stripe Payment Intent Error:', err);
            res.setHeader('Content-Type', 'application/json');
            res.statusCode = 500;
            res.end(JSON.stringify({ error: err.message || 'Payment intent creation failed' }));
          }
        });
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), stripeApiPlugin(env)],
    build: {
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('firebase')) return 'firebase-vendor';
              if (id.includes('@stripe')) return 'stripe-vendor';
              if (id.includes('react') || id.includes('react-dom') || id.includes('react-router-dom')) {
                return 'react-vendor';
              }
            }
          }
        }
      }
    }
  };
});
