# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Shopping Cart
- [ ] **Route:** `/cart`
- [ ] **Component:** `Cart.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Unauthenticated state (Guest)
- [ ] Populated Cart State (Pre-condition: Add items to cart)
- [ ] Empty Cart State (Pre-condition: Clear cart)

---

# 1. Page Load & Rendering

### TC-001 — Secure Checkout Header

- [ ] Navigate to `/cart`
- [ ] Verify the page loads without a blank screen
- [ ] Verify the top navigation strip renders with the "Continue Browsing" link and the "256-Bit Royal Vault" security badge

**Expected Result:**

The header establishes trust and provides an easy exit path to continue shopping.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 2. Empty Cart State

### TC-002 — Empty Bag View

- [ ] Ensure the global cart state is completely empty
- [ ] Navigate to `/cart`
- [ ] Verify the progress bar and item list do *not* render
- [ ] Verify the empty state renders: `shopping_bag` icon, "Your Bag is Empty", and the description text
- [ ] Click the "Explore Collections" button
- [ ] Verify navigation to `/collections`

**Expected Result:**

The empty state gracefully guides the user back to the storefront.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 3. Populated Cart — Shipping Progress Bar

### TC-003 — Progress Bar (Below Threshold)

- [ ] Add items to the cart so the `cartTotal` is greater than 0 but strictly less than 500 (e.g., AED 250)
- [ ] Navigate to `/cart`
- [ ] Verify the shipping message displays "Add AED 250.00 to unlock" (dynamically calculated as 500 - cartTotal)
- [ ] Verify the progress bar width calculates accurately (e.g., 50%)
- [ ] Verify the percentage text renders accurately (e.g., 50%)

**Expected Result:**

The gamified shipping threshold accurately reflects the math against the 500 AED constant.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-004 — Progress Bar (Threshold Met)

- [ ] Add items to the cart so the `cartTotal` is exactly 500 or greater
- [ ] Navigate to `/cart`
- [ ] Verify the shipping message updates to "Complimentary Milestone Unlocked"
- [ ] Verify the progress bar width maxes out at 100%
- [ ] Verify the percentage text caps at 100%

**Expected Result:**

The progress bar caps correctly and congratulates the user.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 4. Cart Item Interactions

### TC-005 — Item Rendering

- [ ] With items in the cart, navigate to `/cart`
- [ ] Verify each item renders its Image (or fallback icon), Category, Name, SKU, Weight (if present), current Quantity, and multiplied Line Total (`price * quantity`)

**Expected Result:**

All product metadata from the cart context correctly maps to the UI.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-006 — Increment Item Quantity

- [ ] Locate a cart item with quantity 1
- [ ] Click the "+" button
- [ ] Verify the `updateQuantity` context function fires
- [ ] Verify the item's displayed quantity updates to 2
- [ ] Verify the item's line total doubles
- [ ] Verify the global `cartTotal` at the bottom updates accordingly
- [ ] Verify the Shipping Progress bar updates dynamically based on the new total

**Expected Result:**

Quantity increases trigger immediate reactive updates across all derived states.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-007 — Decrement Item Quantity (Above 1)

- [ ] Locate a cart item with quantity 2 (or higher)
- [ ] Click the "-" button
- [ ] Verify the quantity updates to 1
- [ ] Verify the line total and global `cartTotal` decrease accordingly

**Expected Result:**

Quantity reductions correctly subtract from the total.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-008 — Decrement Item Quantity (At 1) / Edge Case

- [ ] Locate a cart item with quantity 1
- [ ] Click the "-" button
- [ ] *Note: The exact behavior here depends on the `CartContext` implementation (whether it removes the item or ignores the click). Test that the application does not crash, and verify the resulting state aligns with the intended context logic.*

**Expected Result:**

The application handles zero-quantity decrementing without fatal errors.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-009 — Remove Item

- [ ] Click the "X" (close) button in the top right corner of an item card
- [ ] Verify the `removeFromCart` context function fires
- [ ] Verify the item is completely removed from the DOM
- [ ] Verify the global `cartTotal` recalculates immediately

**Expected Result:**

Users can explicitly delete items from their bag.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 5. Sticky Checkout Bar

### TC-010 — Proceed to Checkout

- [ ] Verify the fixed bottom bar is visible and stays anchored to the bottom of the viewport while scrolling
- [ ] Verify the "Total Sum (Inc. VAT)" accurately matches the sum of all item line totals
- [ ] Click the "PROCEED TO SECURE CHECKOUT" button
- [ ] Verify navigation to `/checkout`

**Expected Result:**

The checkout flow is easily accessible regardless of how many items are in the cart list.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 6. Responsive / Mobile Testing

### TC-011 — Mobile Viewport & Safe Areas

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the fixed checkout bar at the bottom respects `env(safe-area-inset-bottom)` so it isn't overlapped by iOS home bars
- [ ] Verify the item cards stack cleanly without horizontal overflow
- [ ] Verify the "+" and "-" quantity touch targets are large enough to be easily tappable

**Expected Result:**

The cart page is fully optimized for mobile devices.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 1 | | | 1 |
| Empty States | 1 | | | 1 |
| Progress Bar | 2 | | | 2 |
| Interactions | 5 | | | 5 |
| Checkout Bar | 1 | | | 1 |
| Mobile | 1 | | | 1 |
| Accessibility | 0 | | | 0 |
| Security | 0 | | | 0 |
| Connected Pages | 0 | | | 0 |
| **Total** | **11**| | | **11**|

## Final Status

- [ ] All critical test cases passed
- [ ] All high-priority test cases passed
- [ ] No blocking defects
- [ ] Mobile testing completed
- [ ] Regression testing completed

## Defects Discovered

| ID | Test Case | Severity | Description | Status |
|---|---|---|---|---|
