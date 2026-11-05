# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Checkout
- [ ] **Route:** `/checkout`
- [ ] **Component:** `Checkout.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Authenticated state (Guest vs Logged In)
- [ ] Pre-condition: Cart with items > 500 AED
- [ ] Pre-condition: Cart with items < 500 AED
- [ ] Pre-condition: Empty Cart

---

# 1. Page Load & Empty States

### TC-001 — Empty Cart Guard

- [ ] Clear the global cart state
- [ ] Navigate directly to `/checkout`
- [ ] Verify the standard checkout form is not rendered
- [ ] Verify the "Checkout Unavailable" empty state screen is visible
- [ ] Click the "Return to Store" button
- [ ] Verify navigation to `/collections`

**Expected Result:**

Users cannot proceed to checkout without items.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-002 — Initial Render (Populated Cart)

- [ ] Populate the cart with items
- [ ] Navigate to `/checkout`
- [ ] Verify the top header displays the "1. Delivery, 2. Protocol, 3. Payment" progress tracker
- [ ] Verify the "Order Summary" accordion displays the correct number of items
- [ ] Verify the form sections "1. Dispatch Credentials" and "2. Destination" render
- [ ] Verify there are no console errors

**Expected Result:**

The checkout page loads correctly with all required sections.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 2. Authentication Context

### TC-003 — Authenticated Pre-fill

- [ ] Log in with a test account (e.g., `tariq@example.com`, "Tariq")
- [ ] Navigate to `/checkout`
- [ ] Verify the "Full Name" input is pre-filled with the user's display name
- [ ] Verify the "Digital Dispatch Receipt (Email)" input is pre-filled with the user's email
- [ ] Verify the "Member Sign In" link is hidden

**Expected Result:**

Logged-in users experience a frictionless checkout.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-004 — Guest Checkout

- [ ] Log out
- [ ] Navigate to `/checkout`
- [ ] Verify the name and email fields are empty
- [ ] Verify the "Member Sign In" link is visible
- [ ] Click the "Member Sign In" link
- [ ] Verify navigation to `/login`

**Expected Result:**

Guest users are prompted appropriately but can still check out without an account.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 3. Order Summary & Pricing Logic

### TC-005 — Order Summary Accordion

- [ ] Click the "Order Summary" header bar
- [ ] Verify the accordion expands smoothly
- [ ] Verify all cart items are listed with correct images, names, quantities, and line-item prices
- [ ] Click the header bar again
- [ ] Verify the accordion collapses

**Expected Result:**

Users can review their cart contents without leaving the checkout flow.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-006 — Free Shipping Threshold Calculation (>= 500 AED)

- [ ] Ensure the Cart Subtotal is exactly 500 AED or greater
- [ ] Expand the Order Summary
- [ ] Verify the "Chilled Transit" line item displays "FREE"
- [ ] Verify UAE VAT (5%) is calculated correctly based on the subtotal
- [ ] Verify "Total Payable" equals Subtotal + VAT

**Expected Result:**

High-value orders correctly trigger the free shipping tier.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-007 — Standard Shipping Calculation (< 500 AED)

- [ ] Ensure the Cart Subtotal is less than 500 AED
- [ ] Expand the Order Summary
- [ ] Verify the "Chilled Transit" line item displays "AED 35.00"
- [ ] Verify UAE VAT (5%) is calculated correctly
- [ ] Verify "Total Payable" equals Subtotal + 35 + VAT

**Expected Result:**

Standard shipping fees are applied to lower-value orders.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 4. Form Interactions & Validation

### TC-008 — HTML5 Form Validation (Required Fields)

- [ ] Leave all form fields blank
- [ ] Click "Confirm Order & Pay Securely"
- [ ] Verify the browser prevents submission
- [ ] Verify the first empty required field (Full Name) receives focus with a validation warning

**Expected Result:**

Incomplete orders cannot be submitted to the backend.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-009 — Form Inputs & State Updates

- [ ] Type a name in "Full Name"
- [ ] Type a phone number in "Contact Mobile"
- [ ] Type an email in "Digital Dispatch Receipt"
- [ ] Select "Abu Dhabi" from the Emirate dropdown
- [ ] Type an address in the Textarea
- [ ] Check the "This is an Imperial Gift" checkbox
- [ ] Verify all UI elements reflect the user's input without lagging or losing focus

**Expected Result:**

React controlled components update the local `formData` state reliably.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 5. Submission & Data Flow

### TC-010 — Successful Order Placement

- [ ] Fill out the checkout form with completely valid data
- [ ] Click "Confirm Order & Pay Securely"
- [ ] Verify the button text changes to "Processing Royal Dispatch..." and becomes disabled
- [ ] Verify `useOrders` hook (`placeOrder`) is invoked successfully
- [ ] Verify the global Cart is cleared
- [ ] Verify the user is navigated to `/account/orders/[ORDER_ID]`

**Expected Result:**

The happy-path checkout flow seamlessly creates an order and routes the user to their receipt.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-011 — Order Placement Failure

- [ ] Force a failure condition (e.g., disable network connection before submitting)
- [ ] Submit the form
- [ ] Verify the button returns to its active state ("Confirm Order & Pay Securely")
- [ ] Verify a `react-hot-toast` error message appears
- [ ] Verify a native browser `alert()` appears with the error message
- [ ] Verify the user remains on the Checkout page and the cart is NOT cleared

**Expected Result:**

Failures are handled gracefully, preventing data loss and informing the user.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 6. Navigation

### TC-012 — Back Navigation

- [ ] Click the "Cart" text/arrow button in the top left header
- [ ] Verify navigation to `/cart`
- [ ] Click the browser's Back button to return to Checkout
- [ ] Verify the form state (if any) and cart state are preserved

**Expected Result:**

Users can safely retreat to the cart to modify items.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 7. Responsive / Mobile Testing

### TC-013 — Mobile Viewport Constraints

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the top progress tracker (1. Delivery, 2. Protocol, 3. Payment) scales down correctly without breaking to multiple lines ungracefully
- [ ] Verify the "Contact Mobile" input group (flag/country code + input) does not cause horizontal overflow
- [ ] Verify the bottom "Confirm Order" button remains easily tappable and full-width

**Expected Result:**

The checkout flow remains highly optimized for mobile conversions.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load/Empty | 2 | | | 2 |
| Authentication | 2 | | | 2 |
| Pricing Logic | 3 | | | 3 |
| Form Validation | 2 | | | 2 |
| Order Submission| 2 | | | 2 |
| Navigation | 1 | | | 1 |
| Mobile | 1 | | | 1 |
| Accessibility | 0 | | | 0 |
| Security | 0 | | | 0 |
| Connected Pages | 0 | | | 0 |
| **Total** | **13**| | | **13**|

## Final Status

- [ ] All critical test cases passed
- [ ] All high-priority test cases passed
- [ ] No blocking defects
- [ ] Mobile testing completed
- [ ] Regression testing completed

## Defects Discovered

| ID | Test Case | Severity | Description | Status |
|---|---|---|---|---|
