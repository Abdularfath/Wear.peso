# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Order History
- [ ] **Route:** `/account/orders`
- [ ] **Component:** `OrderHistory.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Authenticated State (Required)
- [ ] State 1: Account with multiple past orders
- [ ] State 2: Account with zero past orders
- [ ] State 3: Network failure / API Error

---

# 1. Page Load & Initial State

### TC-001 — Secure Loading State

- [ ] Throttle network connection
- [ ] Navigate to `/account/orders` as an authenticated user
- [ ] Verify the header "Order History & Dispatch Archive" renders immediately
- [ ] Verify the pulsing gold loading spinner appears (`bg-gold-burnished animate-pulse`) while `fetchOrders` resolves
- [ ] Verify the UI transitions smoothly from loading to the data state

**Expected Result:**

The page safely handles asynchronous fetch times without flashing empty states.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 2. Data States (Firestore Integration)

### TC-002 — Populated Archive (Success Path)

- [ ] Log in with an account containing at least 2 orders
- [ ] Navigate to `/account/orders`
- [ ] Verify the "All Orders" tab displays the correct total count (`orders.length`)
- [ ] Verify each order card displays:
  - Correct Order ID
  - Correct Order Date (formatted)
  - Correct Item Count
  - Correct Total Price (AED formatted to 2 decimals)
  - Correct Status pill (e.g., "Pending" or "Delivered")
- [ ] Verify "delivered" statuses map to the emerald green pill style, and others to standard styling

**Expected Result:**

The `fetchOrders` hook correctly maps Firebase data to the UI components.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-003 — Empty Archive State

- [ ] Log in with an account containing exactly 0 orders
- [ ] Navigate to `/account/orders`
- [ ] Verify the "All Orders" tab count is `0`
- [ ] Verify the order list is replaced by the empty state view
- [ ] Verify the message "You have no royal dispatches in your archive yet." is displayed
- [ ] Click the "Begin Curating" button
- [ ] Verify navigation to `/collections`

**Expected Result:**

New users are given a friendly empty state with a clear call-to-action to begin shopping.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-004 — Error State & Toast

- [ ] Force a failure condition (e.g., revoke Firestore read permissions or disconnect network)
- [ ] Navigate to `/account/orders`
- [ ] Verify the loading spinner disappears
- [ ] Verify a `react-hot-toast` error message pops up
- [ ] Verify the inline error message displays gracefully within the `bg-surface-container-lowest` block

**Expected Result:**

Failures in data fetching are caught and communicated without crashing the React tree.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 3. Navigation Links

### TC-005 — Order Details Deep Link

- [ ] Navigate to `/account/orders` on an account with orders
- [ ] Click the "View Dispatch Details" button on a specific order card
- [ ] Verify the route changes correctly to `/account/orders/[ORDER_ID]`
- [ ] Click the browser Back button
- [ ] Verify the user returns safely to the Order History list

**Expected Result:**

Users can drill down into specific order receipts.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 4. Responsive / Mobile Testing

### TC-006 — Mobile Viewport Reflow

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the "Vault Navigation Segmented Tabs" container allows horizontal scrolling (`overflow-x-auto`) if it exceeds viewport width
- [ ] Verify the Order cards (`flex-col`) stack cleanly and the "View Dispatch Details" button expands to full width
- [ ] Verify text elements (like long order IDs) truncate or wrap without breaking layout boundaries

**Expected Result:**

The archive scales safely down to mobile proportions.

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
