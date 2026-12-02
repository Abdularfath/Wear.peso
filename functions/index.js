const functions = require('firebase-functions');
const admin = require('firebase-admin');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || functions.config().stripe?.secret || 'sk_test_placeholder');
const {
  calculateOrderPricing,
  resolveTrustedItemPrice,
  isCouponEligible
} = require('./shared/pricingEngine.cjs');

admin.initializeApp();
const db = admin.firestore();

/**
 * SECURE SERVER-SIDE PAYMENT INTENT CREATOR
 * Validates product prices, variants, coupons, and store settings against Firestore
 * using the shared canonical pricingEngine.
 */
exports.createPaymentIntent = functions.https.onCall(async (data, context) => {
  try {
    const { items, currency = 'usd', customerInfo = {}, shippingMethod = 'armored_express', couponCode } = data;

    if (!Array.isArray(items) || items.length === 0) {
      throw new functions.https.HttpsError('invalid-argument', 'Cart contains no items.');
    }

    // 1. Resolve trusted product prices & stock strictly from Firestore
    const validatedItems = [];
    for (const item of items) {
      if (!item.id) continue;
      const productDoc = await db.collection('products').doc(item.id).get();
      if (!productDoc.exists) {
        throw new functions.https.HttpsError('not-found', `Product with ID ${item.id} not found in catalog.`);
      }

      const pData = productDoc.data();
      const realPrice = resolveTrustedItemPrice(pData, item);
      const requestedQty = Number(item.quantity) || 1;

      if (isNaN(realPrice) || realPrice <= 0) {
        throw new functions.https.HttpsError('internal', `Invalid pricing data for product ${pData.name || item.id}.`);
      }

      const currentStock = Number(pData.stock);
      if (!isNaN(currentStock) && currentStock < requestedQty) {
        throw new functions.https.HttpsError('failed-precondition', `Insufficient vault stock for "${pData.name}". Available: ${currentStock}`);
      }

      validatedItems.push({
        id: item.id,
        name: pData.name,
        price: realPrice,
        shippingCharge: Number(pData.shippingCharge) || 0,
        quantity: requestedQty
      });
    }

    if (validatedItems.length === 0) {
      throw new functions.https.HttpsError('invalid-argument', 'No valid items found in cart.');
    }

    // 2. Validate Coupon Discount from Firestore if provided
    let trustedCoupon = null;
    if (couponCode) {
      const cleanCoupon = String(couponCode).toUpperCase().trim();
      let couponDoc = await db.collection('coupons').doc(cleanCoupon).get();
      if (!couponDoc.exists) {
        const couponQuery = await db.collection('coupons').where('code', '==', cleanCoupon).limit(1).get();
        if (!couponQuery.empty) {
          couponDoc = couponQuery.docs[0];
        }
      }
      if (couponDoc && couponDoc.exists && isCouponEligible(couponDoc.data())) {
        trustedCoupon = couponDoc.data();
      }
    }

    // 3. Load authoritative store commerce & shipping settings from Firestore
    const [siteContentSnap, storefrontSnap] = await Promise.all([
      db.collection('settings').doc('site_content').get(),
      db.collection('settings').doc('storefront').get()
    ]);
    const siteContent = siteContentSnap.exists ? siteContentSnap.data() : {};
    const storefrontSettings = storefrontSnap.exists ? storefrontSnap.data() : {};

    // 4. Calculate canonical totals using shared pricingEngine
    const pricing = calculateOrderPricing({
      items: validatedItems,
      appliedCoupon: trustedCoupon,
      commerce: siteContent?.commerce || {},
      integrations: siteContent?.integrations || {},
      settings: storefrontSettings
    });

    const finalTotal = pricing.totalPayable;
    const amountInCents = Math.round(finalTotal * 100);

    // 5. Create Stripe PaymentIntent with server-side authorization
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: String(currency).toLowerCase(),
      description: `Horological Acquisition by ${customerInfo.fullName || customerInfo.email || 'Private Client'}`,
      receipt_email: customerInfo.email || undefined,
      metadata: {
        itemCount: String(validatedItems.length),
        userId: context.auth ? context.auth.uid : 'guest',
        verifiedTotal: String(finalTotal),
        shippingMethod: String(shippingMethod || 'armored_express'),
        customerName: customerInfo.fullName || 'Valued Collector'
      }
    });

    return {
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      verifiedTotal: finalTotal,
      pricing,
      currency: String(currency).toUpperCase()
    };
  } catch (error) {
    console.error('createPaymentIntent error:', error);
    if (error instanceof functions.https.HttpsError) throw error;
    throw new functions.https.HttpsError('internal', error.message || 'Payment intent creation failed.');
  }
});

/**
 * STRIPE WEBHOOK HANDLER
 * Cryptographically verifies signatures and updates order to 'paid' upon capture.
 */
exports.stripeWebhook = functions.https.onRequest(async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || functions.config().stripe?.webhook_secret;

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, webhookSecret);
  } catch (err) {
    console.error(`Webhook signature verification failed:`, err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle successful payment capture
  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    console.log(`PaymentIntent ${paymentIntent.id} succeeded for amount: ${paymentIntent.amount}`);

    // Update associated orders in Firestore
    const ordersSnapshot = await db.collection('orders')
      .where('paymentIntentId', '==', paymentIntent.id)
      .limit(1)
      .get();

    if (!ordersSnapshot.empty) {
      const orderDoc = ordersSnapshot.docs[0];
      const existingData = orderDoc.data() || {};
      if (existingData.paymentStatus === 'captured' && existingData.status === 'paid') {
        console.log(`Duplicate Stripe webhook for PaymentIntent ${paymentIntent.id}; Order ${orderDoc.id} already captured.`);
        return res.json({ received: true, duplicate: true });
      }
      await orderDoc.ref.update({
        status: 'paid',
        paymentStatus: 'captured',
        paidAt: new Date().toISOString()
      });
      console.log(`Order ${orderDoc.id} transitioned to 'paid'.`);
    }
  }

  res.json({ received: true });
});

/**
 * RESOLVE EMAIL BY PHONE FOR SIGN-IN
 * Runs with Admin SDK privileges so the `users` collection remains private
 * while allowing signed-out users to sign in with their registered/updated phone.
 */
exports.resolveEmailByPhone = functions.https.onCall(async (data) => {
  const fullPhone = String(data?.fullPhone || '').trim();
  const rawPhone = String(data?.rawPhone || '').trim();
  if (!fullPhone && !rawPhone) {
    return { email: null };
  }

  const digitsFull = fullPhone.replace(/\D/g, '');
  const digitsRaw = rawPhone.replace(/\D/g, '');
  const candidates = Array.from(new Set([
    fullPhone,
    rawPhone,
    digitsFull ? `+${digitsFull}` : '',
    digitsFull,
    digitsRaw
  ].filter(Boolean))).slice(0, 10);

  if (candidates.length === 0) {
    return { email: null };
  }

  const snap1 = await db.collection('users').where('phone', 'in', candidates).limit(1).get();
  if (!snap1.empty) {
    return { email: snap1.docs[0].data()?.email || null };
  }

  const snap2 = await db.collection('users').where('rawPhone', 'in', candidates).limit(1).get();
  if (!snap2.empty) {
    return { email: snap2.docs[0].data()?.email || null };
  }

  return { email: null };
});

