# User Flows

1. **Authentication Flow**
   - Guest -> /login or /signup -> Authenticated User -> Redirected to /account or back to /checkout.

2. **Browsing & Purchasing Flow**
   - / (Home) -> /collections -> /products/:productId -> Add to Cart -> /cart -> Proceed to Checkout -> /checkout (Addresses, Shipping, Payment) -> /checkout/success/:orderId.

3. **Account Management Flow**
   - /account (Dashboard) -> Navigate to /account/profile (Edit Profile), /account/addresses (Manage Addresses), /account/orders (View past orders).

4. **Concierge & Gifting Flow**
   - Guest/User -> /concierge or /gift-box -> Submit requirements -> Request recorded for admin follow-up.
