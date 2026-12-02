import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import fs from 'fs'
import path from 'path'

function validateStoreConfigPlugin(env) {
  return {
    name: 'validate-store-config',
    configResolved() {
      const storeId = (env.VITE_STORE_ID || '').trim();
      const fbProjectId = (env.VITE_FIREBASE_PROJECT_ID || '').trim();
      const fbApiKey = (env.VITE_FIREBASE_API_KEY || '').trim();
      const fbAppId = (env.VITE_FIREBASE_APP_ID || '').trim();

      if (!storeId) {
        throw new Error('[Store Config] Missing VITE_STORE_ID. Explicit per-store configuration is required.');
      }
      if (!fbProjectId || !fbApiKey || !fbAppId) {
        throw new Error('[Store Config] Missing required VITE_FIREBASE_* variables (PROJECT_ID, API_KEY, APP_ID).');
      }

      const manifestPath = path.resolve(process.cwd(), 'stores', storeId, 'store.manifest.json');
      if (!fs.existsSync(manifestPath)) {
        throw new Error(`[Store Config] Missing store manifest at stores/${storeId}/store.manifest.json`);
      }

      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
      if (manifest.firebaseProjectId !== fbProjectId) {
        throw new Error(
          `[Store Config] Mismatch: store '${storeId}' manifest expects Firebase project '${manifest.firebaseProjectId}', ` +
          `but VITE_FIREBASE_PROJECT_ID is '${fbProjectId}'.`
        );
      }

      const deployTarget = (env.FIREBASE_DEPLOY_PROJECT || '').trim();
      if (deployTarget && deployTarget !== fbProjectId) {
        throw new Error(
          `[Store Config] Deployment target '${deployTarget}' does not match store '${storeId}' Firebase project '${fbProjectId}'.`
        );
      }
    }
  };
}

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

function sharedCjsToEsmPlugin() {
  return {
    name: 'shared-cjs-to-esm',
    apply: 'serve',
    transform(code, id) {
      const normalizedId = id.split('?')[0].replace(/\\/g, '/');
      if (normalizedId.endsWith('functions/shared/pricingEngine.cjs')) {
        const esmCode = code.replace(
          /module\.exports\s*=\s*\{([\s\S]*?)\};?/,
          'export {$1};\nexport default {$1};'
        );
        return { code: esmCode, map: null };
      }
    }
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), validateStoreConfigPlugin(env), stripeApiPlugin(env), sharedCjsToEsmPlugin()],
    resolve: {
      alias: {
        '@ui': path.resolve(process.cwd(), 'src/ui'),
        '@core': path.resolve(process.cwd(), 'src/core'),
        '@backend': path.resolve(process.cwd(), 'src/backend'),
        '@stores': path.resolve(process.cwd(), 'stores')
      }
    },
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
