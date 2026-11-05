# Stripe Payment Gateway Integration — Al Sultan Luxe

This document describes the Stripe payment integration implemented for **Al Sultan Luxe**.

---

## 1. Architecture Overview

The integration follows modern Stripe & React best practices using **Embedded Stripe Elements**:

* **Frontend (`src/components/checkout/StripePaymentSection.jsx`):**
  * Embedded `<Elements>` and `<PaymentElement />` styled to match Al Sultan Luxe's royal burgundy (`#58111A`) and gold theme.
  * Native support for **Apple Pay**, **Google Pay**, **Visa**, **Mastercard**, and **Amex** in **AED**.
  * Dynamic validation of recipient details and address before payment confirmation.
* **Backend Payment Vault (`/api/create-payment-intent`):**
  * **Development:** Handled automatically by the custom Vite middleware plugin in `vite.config.js` when running `npm run dev` (no separate server needed).
  * **Production:** A standalone Node.js server is provided at `server/stripe-server.js` (or can be adapted into Firebase Cloud Functions).
* **Database & Order Storage (`src/pages/customer/Checkout.jsx`):**
  * When payment is authorized, the order is placed in Firestore with full remittance telemetry:
    ```json
    "payment": {
      "method": "stripe",
      "status": "paid",
      "amount": 561.75,
      "currency": "AED",
      "paymentIntentId": "pi_3MtwBwLkdIwHu7ix28a3tqPa",
      "paidAt": "2026-10-20T09:25:00.000Z"
    }
    ```

---

## 2. Setting Up Your Stripe Keys

### Step 1: Get Your Stripe Keys
1. Visit the [Stripe Dashboard](https://dashboard.stripe.com/test/apikeys).
2. Ensure you are in **Test Mode** (toggle in the top right header).
3. Copy:
   * **Publishable key:** Starts with `pk_test_...`
   * **Secret key:** Starts with `sk_test_...`

### Step 2: Add Keys to `.env.local`
Open [.env.local](file:///d:/AL-Sultan_webstore/.env.local) and update the placeholders:

```env
# Stripe Payment Gateway Configuration
VITE_STRIPE_PUBLISHABLE_KEY="pk_test_51Pxxxx..."
STRIPE_SECRET_KEY="sk_test_51Pxxxx..."
```

*(Restart the dev server with `npm run dev` after changing `.env.local`)*

---

## 3. Testing Scenarios

### A. Testing Before Keys Are Added (Simulated Mode)
* If `pk_test_` keys are not yet provided, the checkout automatically presents a **"Stripe Test Environment Active"** vault with a one-click simulation button.
* This allows verifying cart clearance, Firestore order creation, and receipt redirection without waiting for keys.

### B. Testing with Stripe Test Cards (Once Keys Are Added)
Enter any of Stripe's official test credentials:

| Scenario | Card Number | MM/YY | CVC | Expected Result |
| :--- | :--- | :---: | :---: | :--- |
| **Success (AED)** | `4242 4242 4242 4242` | Any future date | Any 3 digits | Order placed immediately with status `PAID` |
| **3D Secure / OTP** | `4000 0027 6000 3184` | Any future date | Any 3 digits | Opens simulated UAE bank SMS verification modal |
| **Card Declined** | `4000 0560 0000 0002` | Any future date | Any 3 digits | Displays graceful card decline error |
| **Insufficient Funds** | `4000 0000 0000 0001` | Any future date | Any 3 digits | Informs user to use another payment method |

---

## 4. Admin Portal Visibility

* In [Admin Order Detail](file:///d:/AL-Sultan_webstore/src/pages/admin/OrderDetail.jsx), managers can review:
  * **Gateway:** `stripe`
  * **Payment Intent ID:** `pi_...`
  * **Remittance Status:** `PAID`

---

## 5. Going Live Checklist

When ready to take real payments in the UAE:
1. Complete company activation on [dashboard.stripe.com](https://dashboard.stripe.com) with your UAE Trade License and IBAN.
2. Replace `pk_test_` with `pk_live_` and `sk_test_` with `sk_live_` in your production environment variables.
3. Configure your production domain in Stripe's **Apple Pay** dashboard settings (Stripe handles verification via `.well-known/apple-developer-merchantid-domain-association`).
