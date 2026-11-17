const functions = require('firebase-functions');
const admin = require('firebase-admin');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || functions.config().stripe?.secret || 'sk_test_placeholder');

admin.initializeApp();
const db = admin.firestore();

/**
 * SECURE SERVER-SIDE PAYMENT INTENT CREATOR
 * Validates product prices against Firestore database to prevent client-side tampering.
 */
exports.createPaymentIntent = functions.https.onCall(async (data, context) => {
  try {
    const { items, currency = 'usd', customerInfo = {}, shippingMethod = 'armored_express', couponCode } = data;

    if (!Array.isArray(items) || items.length === 0) {
      throw new functions.https.HttpsError('invalid-argument', 'Cart contains no items.');
    }

    // 1. Recalculate true subtotal strictly from Firestore database records
    let verifiedSubtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      if (!item.id) continue;
      const productDoc = await db.collection('products').doc(item.id).get();
      if (!productDoc.exists) {
        throw new functions.https.HttpsError('not-found', `Product with ID ${item.id} not found in catalog.`);
      }

      const pData = productDoc.data();
      const realPrice = Number(pData.price);
      const requestedQty = Number(item.quantity) || 1;

      if (isNaN(realPrice) || realPrice <= 0) {
        throw new functions.https.HttpsError('internal', `Invalid pricing data for product ${pData.name || item.id}.`);
      }

      const currentStock = Number(pData.stock);
      if (!isNaN(currentStock) && currentStock < requestedQty) {
        throw new functions.https.HttpsError('failed-precondition', `Insufficient vault stock for "${pData.name}". Available: ${currentStock}`);
      }

      verifiedSubtotal += (realPrice * requestedQty);
      validatedItems.push({
        id: item.id,
        name: pData.name,
        price: realPrice,
        quantity: requestedQty
      });
    }

    // 2. Validate Coupon Discount if provided
    let discountAmount = 0;
    if (couponCode) {
      const cleanCoupon = String(couponCode).toUpperCase().trim();
      const couponDoc = await db.collection('coupons').doc(cleanCoupon).get();
      if (couponDoc.exists && couponDoc.data().isActive) {
        const cData = couponDoc.data();
        if (cData.discountType === 'percentage') {
          discountAmount = verifiedSubtotal * (Number(cData.discountValue) / 100);
        } else if (cData.discountType === 'fixed') {
          discountAmount = Number(cData.discountValue);
        }
      } else if (cleanCoupon === 'WELCOME10') {
        discountAmount = verifiedSubtotal * 0.10;
      }
    }

    // 3. Calculate VAT (5% UAE standard) & Armored Shipping
    const netSubtotal = Math.max(0, verifiedSubtotal - discountAmount);
    const vat = Math.round(netSubtotal * 0.05);
    const shipping = netSubtotal >= 1000 ? 0 : 50;
    const finalTotal = netSubtotal + vat + shipping;

    // Convert to minor currency units (cents / fils)
    const amountInCents = Math.round(finalTotal * 100);

    // 4. Create Stripe PaymentIntent with server-side authorization
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: currency.toLowerCase(),
      description: `Horological Acquisition by ${customerInfo.fullName || customerInfo.email || 'Private Client'}`,
      receipt_email: customerInfo.email || undefined,
      metadata: {
        itemCount: String(validatedItems.length),
        userId: context.auth ? context.auth.uid : 'guest',
        verifiedTotal: String(finalTotal),
        customerName: customerInfo.fullName || 'Valued Collector'
      }
    });

    return {
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      verifiedTotal: finalTotal,
      currency: currency.toUpperCase()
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

