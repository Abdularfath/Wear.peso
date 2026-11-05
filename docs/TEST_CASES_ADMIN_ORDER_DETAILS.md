# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Admin Order Details
- [ ] **Route:** `/admin/orders/:id`
- [ ] **Component:** `OrderDetail.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Authenticated state (Admin Role Required)

---

# 1. Page Load & Rendering

### TC-001 — Loading state

- [ ] Navigate to `/admin/orders/<VALID_ID>` on a slow network connection
- [ ] Verify a primary-colored pulsing circle (`animate-pulse`) is displayed centered on the screen while data fetches

**Expected Result:**

Clear loading indicator prevents the user from thinking the page is broken.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-002 — Invalid Order ID (Not Found)

- [ ] Navigate to `/admin/orders/INVALID_999`
- [ ] Verify the "Order Not Found" state renders with a `search_off` icon
- [ ] Verify the "Back to Orders" button is visible and routes back to `/admin/orders`

**Expected Result:**

The application handles missing or invalid records gracefully.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-003 — Valid Order Rendering (All Sections)

- [ ] Navigate to `/admin/orders/<VALID_ID>`
- [ ] Verify the **Header** renders the truncated ID (8 chars, uppercase) and the correct creation date
- [ ] Verify the **Consignment Telemetry** section renders the current `Order Status` badge
- [ ] Verify the **Ordered Consignments** section renders all items with images, names, quantities, and correct line-item totals
- [ ] Verify the **Recipient Profile** renders the customer's name, phone, email, emirate, and address
- [ ] Verify the **Financial Ledger** renders Subtotal, Shipping (or "FREE"), VAT, and Net Remittance exactly matching the database values

**Expected Result:**

All nested JSON data (`customerInfo`, `items`, `pricing`) is safely deserialized and presented.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-004 — Gift Wrap Rendering

- [ ] Navigate to an order where `customerInfo.isGift === true`
- [ ] Verify the "Imperial Gift Protocol" block renders in the Recipient Profile section (with the `redeem` icon)
- [ ] Navigate to an order where `customerInfo.isGift === false`
- [ ] Verify the gift protocol block does not render

**Expected Result:**

Conditional UI for warehouse handlers displays correctly.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 2. Navigation

### TC-005 — Back to Orders Queue

- [ ] Click the "<- Back to Orders Queue" link at the top left of the page
- [ ] Verify navigation to `/admin/orders`

**Expected Result:**

User can easily return to the list view.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 3. Status Update Interactions

### TC-006 — Button disabled state (No changes)

- [ ] Load an order page
- [ ] Do not change the status dropdown
- [ ] Verify the "Update Status" button is disabled and has lower opacity (`disabled={statusInput === status}`)

**Expected Result:**

Prevents unnecessary backend writes when no mutation has occurred.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-007 — Successful Status Update

- [ ] Change the status in the dropdown from its current state to a different state (e.g., from "Pending Verification" to "Processing & Vault Packing")
- [ ] Verify the "Update Status" button becomes enabled
- [ ] Click the "Update Status" button
- [ ] Verify the button text changes to "Updating..." and becomes disabled during the transaction
- [ ] Verify the custom inline toast message appears at the top: `Order status updated to <NEW_STATUS>`
- [ ] Verify the "Order Status" badge in the UI updates immediately to reflect the new state
- [ ] Wait 3 seconds and verify the toast message disappears automatically

**Expected Result:**

The `updateOrderStatus` hook successfully mutates the Firestore document, and the UI reactively updates to confirm the state change.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 4. Error Scenarios

### TC-008 — Update Status Failure

- [ ] Change the status dropdown to a new state
- [ ] Force the network to disconnect (or intercept and fail the Firebase request)
- [ ] Click "Update Status"
- [ ] Verify a red error toast appears (from `react-hot-toast`)
- [ ] Verify a native browser `alert()` appears with the error message
- [ ] Verify the "Order Status" badge does *not* change in the UI, remaining in its previous state
- [ ] Verify the button resets to "Update Status" and becomes re-enabled

**Expected Result:**

Optimistic UI updates do not permanently display if the backend transaction fails.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 5. Responsive / Mobile Testing

### TC-009 — Mobile Layout (Grid Collapse)

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the 12-column grid collapses into a single column (`lg:col-span-7` stacks on top of `lg:col-span-5`)
- [ ] Verify the status dropdown and "Update Status" button stack vertically instead of side-by-side (`flex-col sm:flex-row`)
- [ ] Verify long item names truncate or wrap cleanly without horizontal scrolling

**Expected Result:**

The dense data layout remains fully legible and functional on mobile devices.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 4 | | | 4 |
| Navigation | 1 | | | 1 |
| Status Updates | 2 | | | 2 |
| Error States | 1 | | | 1 |
| Edge Cases | 0 | | | 0 |
| Mobile | 1 | | | 1 |
| Accessibility | 0 | | | 0 |
| Security | 0 | | | 0 |
| Connected Pages | 0 | | | 0 |
| **Total** | **9** | | | **9** |

## Final Status

- [ ] All critical test cases passed
- [ ] All high-priority test cases passed
- [ ] No blocking defects
- [ ] Mobile testing completed
- [ ] Regression testing completed

## Defects Discovered

| ID | Test Case | Severity | Description | Status |
|---|---|---|---|---|
