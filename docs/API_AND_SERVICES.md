# API & Services

- **Firebase Auth SDK:** User registration, login, logout, password resets.
- **Firestore SDK:** Client-side reads and writes (constrained by security rules).
- **Cloud Functions:**
  - createOrder: Validates prices, checks inventory, securely creates the order document.
  - processPaymentWebhook: Listens for payment gateway callbacks and updates order status securely.
  - ssignAdminClaim: Securely grants admin privileges.
- **Payment Provider:** (To be decided - Stripe / PayTabs / Checkout.com).
