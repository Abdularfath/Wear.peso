# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Admin Orders List
- [ ] **Route:** `/admin/orders`
- [ ] **Component:** `Orders.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Authenticated state (Admin Role Required)

---

# 1. Page Load & Rendering

### TC-001 — Initial loading state

- [ ] Navigate to `/admin/orders` with a simulated slow network
- [ ] Verify that a primary-colored pulsing circle (`animate-pulse`) is displayed while the `fetchOrders` hook executes
- [ ] Verify the header components ("Orders & Fulfillment", "Live Firestore Connected" badge) render immediately prior to data load

**Expected Result:**

The page frame renders instantly, providing contextual feedback while data loads asynchronously.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-002 — Populated state metrics rendering

- [ ] Navigate to `/admin/orders`
- [ ] Verify the "Total Orders" metric in the top card matches the total array length fetched
- [ ] Verify the "Action Req." (Pending) metric accurately reflects the number of orders with `status === 'pending'`
- [ ] Verify all filter tabs render with their corresponding accurate dynamic counts

**Expected Result:**

The page accurately aggregates macro-level data for the admin.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-003 — Order card data rendering

- [ ] Locate a loaded order card
- [ ] Verify the Order ID is truncated/sliced to 8 characters and uppercase
- [ ] Verify the customer's full name renders, or defaults to "Guest User"
- [ ] Verify the Emirate and Gift Wrap status render
- [ ] Verify the visual Status Badge matches the order's backend state
- [ ] Verify the item summary string concatenates item names and quantities accurately
- [ ] Verify the Net Value formats correctly to 2 decimal places

**Expected Result:**

Each order card successfully deserializes and displays nested data structures (`customerInfo`, `items`, `pricing`).

**Priority:** High

**Status:** ⬜ Not Tested

---

# 2. Search & Filter Interactions

### TC-004 — Search by Order ID

- [ ] Click into the search input
- [ ] Type an exact Order ID (or partial 8-char substring)
- [ ] Verify the order list filters to show the matching exact order
- [ ] Verify the "X" clear button appears

**Expected Result:**

The search efficiently isolates specific orders via their primary key.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-005 — Search by Customer Name

- [ ] Clear any previous search
- [ ] Type the name of a customer (e.g., "Ahmed")
- [ ] Verify the list filters to show all orders belonging to that customer
- [ ] Verify the search is case-insensitive

**Expected Result:**

The admin can quickly locate orders based on human-readable customer identities.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-006 — Clear Search

- [ ] Ensure a search term is present and the "X" button is visible
- [ ] Click the "X" button
- [ ] Verify the input clears and the list returns to its prior unfiltered/full state

**Expected Result:**

The search is easily resettable.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-007 — Status Filter Tabs

- [ ] Click the "pending" filter tab
- [ ] Verify the tab visually indicates an active state (dark background)
- [ ] Verify the list filters to show *only* orders with a "PENDING" status badge
- [ ] Click through "processing", "shipped", "completed", and "cancelled", verifying the list filters accurately for each
- [ ] Click the "all" tab to verify the full list returns

**Expected Result:**

The horizontal filter tabs successfully slice the data array by status.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-008 — Filter and Search combination

- [ ] Click the "completed" filter tab
- [ ] Type a search query for a customer name known to have a "pending" order (but no completed orders)
- [ ] Verify the list returns 0 results
- [ ] Verify the search honors the active filter tab

**Expected Result:**

Filters and searches combine via an `AND` operator (`matchesFilter && matchesSearch`).

**Priority:** High

**Status:** ⬜ Not Tested

---

# 3. Navigation

### TC-009 — Navigate to Order Details

- [ ] Click the "View Order ->" button on a specific order card
- [ ] Verify the user is navigated to `/admin/orders/<ORDER_ID>`
- [ ] Click the browser Back button
- [ ] Verify the user returns to the Orders list

**Expected Result:**

The card cleanly routes the admin to the detailed inspection view of that specific transaction.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 4. Empty States

### TC-010 — No search/filter results state

- [ ] Select a filter with 0 orders, or type a random string in the search box
- [ ] Verify the list disappears
- [ ] Verify the empty state renders: "search_off" icon and text "No orders found"

**Expected Result:**

The user receives clear feedback when local filtering yields zero results.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 5. Error States

### TC-011 — Backend fetch failure

- [ ] Simulate a network drop or force the `fetchOrders` hook to throw an error
- [ ] Reload the page
- [ ] Verify a red error toast appears notifying the user of the failure
- [ ] Verify the loading spinner disappears
- [ ] Verify the list defaults to the empty state or remains blank

**Expected Result:**

The application handles database fetch failures gracefully without crashing.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 6. Responsive / Mobile Testing

### TC-012 — Horizontal scrolling tabs & layout

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the Status Filter Tabs do not wrap, but instead allow smooth horizontal scrolling (`overflow-x-auto no-scrollbar`)
- [ ] Verify the order cards span full width
- [ ] Verify the "View Order" button remains easily tappable and accessible at the bottom of the card

**Expected Result:**

The dense information architecture is effectively managed on narrow screens.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 3 | | | 3 |
| Search/Filters | 5 | | | 5 |
| Navigation | 1 | | | 1 |
| Empty/Error States| 2 | | | 2 |
| Edge Cases | 0 | | | 0 |
| Mobile | 1 | | | 1 |
| Accessibility | 0 | | | 0 |
| Security | 0 | | | 0 |
| Connected Pages | 0 | | | 0 |
| **Total** | **12**| | | **12**|

## Final Status

- [ ] All critical test cases passed
- [ ] All high-priority test cases passed
- [ ] No blocking defects
- [ ] Mobile testing completed
- [ ] Regression testing completed

## Defects Discovered

| ID | Test Case | Severity | Description | Status |
|---|---|---|---|---|
