# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Order Success (Dispatch Details)
- [ ] **Route:** `/account/orders/:id`
- [ ] **Component:** `OrderSuccess.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Authenticated State (Recommended for accurate testing of Firestore rules, though context relies entirely on `useOrders` hook implementation)
- [ ] Valid Order ID parameter
- [ ] Invalid Order ID parameter

---

# 1. Page Load & Initial State

### TC-001 — Secure Loading State

- [ ] Throttle network connection
- [ ] Navigate directly to a known valid route (e.g., `/account/orders/TEST_ORDER_ID_123`)
- [ ] Verify the pulsing gold loading spinner appears (`bg-gold-burnished animate-pulse`) while `getOrderById` resolves
- [ ] Verify the UI transitions smoothly from loading to the data state without crashing

**Expected Result:**

The page safely handles asynchronous fetch times without flashing empty states.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 2. Data States (Firestore Integration)

### TC-002 — Populated Order Receipt (Success Path)

- [ ] Navigate to `/account/orders/[VALID_ORDER_ID]`
- [ ] Verify the "Imperial Reference" correctly displays the `id` from the URL parameter/order data
- [ ] Verify the "Consignment Contents" section displays the correct number of items
- [ ] Verify each line item displays:
  - Correct product image (or gold image placeholder if missing)
  - Correct product name
  - Correct product price per unit
  - Correct quantity
- [ ] Verify the Pricing breakdown block correctly displays Subtotal, Shipping, UAE VAT (5%), and Total Billed Amount formatted to 2 decimals
- [ ] Verify the "Order Status" block displays the correct status (e.g., Pending, Processing, Delivered)

**Expected Result:**

The `getOrderById` hook correctly maps a single order's Firebase document to the UI receipt view.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-003 — Missing Order / Invalid ID State

- [ ] Navigate to `/account/orders/NON_EXISTENT_ID_999`
- [ ] Verify the `getOrderById` hook resolves with `null` or throws an error
- [ ] Verify the order detail layout does *not* render
- [ ] Verify the page displays "Order Not Found"
- [ ] Verify the error message text ("Order not found." or similar fallback) is visible
- [ ] Click the "Return to Store" button
- [ ] Verify navigation to `/collections`

**Expected Result:**

Users attempting to view invalid order hashes are gracefully routed to an error state.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-004 — API Error State & Toast

- [ ] Force a failure condition (e.g., revoke Firestore read permissions or disconnect network)
- [ ] Navigate to `/account/orders/[VALID_ORDER_ID]`
- [ ] Verify the loading spinner disappears
- [ ] Verify a `react-hot-toast` error message pops up
- [ ] Verify the page renders the "Order Not Found" empty state containing the technical error message

**Expected Result:**

Failures in data fetching are caught and communicated without crashing the React tree.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 3. Navigation Links

### TC-005 — Continue Shopping Workflow

- [ ] View a successfully loaded Order receipt
- [ ] Scroll to the bottom of the page
- [ ] Click the "Continue Shopping" button (with the shopping basket icon)
- [ ] Verify the route changes correctly to `/collections`

**Expected Result:**

The post-purchase (or post-review) flow smoothly guides the user back to the primary e-commerce loop.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 4. Responsive / Mobile Testing

### TC-006 — Mobile Viewport Reflow

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the "Al Sultan Sovereign Order Confirmed" banner text wraps safely without clipping
- [ ] Verify the line items (`Consignment Contents`) scale down, keeping the image (64x64) proportional without crushing the title and price text
- [ ] Verify the "Continue Shopping" button spans the full width of its grid container (or fits neatly inside the 2-column grid if constrained)

**Expected Result:**

The digital receipt remains perfectly legible on mobile devices, which is critical for post-purchase anxiety reduction.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 1 | | | 1 |
| Data States | 3 | | | 3 |
| Navigation Links | 1 | | | 1 |
| Mobile | 1 | | | 1 |
| Accessibility | 0 | | | 0 |
| Security | 0 | | | 0 |
| Connected Pages | 0 | | | 0 |
| **Total** | **6**| | | **6**|

## Final Status

- [ ] All critical test cases passed
- [ ] All high-priority test cases passed
- [ ] No blocking defects
- [ ] Mobile testing completed
- [ ] Regression testing completed

## Defects Discovered

| ID | Test Case | Severity | Description | Status |
|---|---|---|---|---|
