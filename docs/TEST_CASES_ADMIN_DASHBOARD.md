# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Admin Dashboard
- [ ] **Route:** `/admin`
- [ ] **Component:** `Dashboard.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Authenticated state (Admin Role Required)

---

# 1. Page Load & Rendering

### TC-001 — Loading skeleton state

- [ ] Open `/admin` on a slow network connection or throttle network speed
- [ ] Verify that while data is fetching, the page displays a grey pulsing skeleton loader
- [ ] Verify the loader structure matches the eventual layout (1 hero block, 4 grid blocks)

**Expected Result:**

The skeleton loader is visible while `loadingOrders`, `loadingProducts`, or `loadingCustomers` is true, providing visual feedback.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-002 — Page loads successfully with KPIs

- [ ] Ensure the admin has authenticated successfully
- [ ] Navigate to `/admin`
- [ ] Verify the announcement ticker ribbon is visible at the top
- [ ] Verify the Hero KPI card correctly displays "Today's Gross Sales"
- [ ] Verify the 4 secondary KPI cards are rendered (Total Orders, Pending Orders, Completed, Customers)
- [ ] Verify the sales amount is formatted correctly with commas (e.g., `AED 1,500`)

**Expected Result:**

The page loads and correctly calculates and displays all aggregate statistics based on Firestore data.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 2. Navigation & Interactions

### TC-003 — Pending Orders shortcut navigation

- [ ] Locate the "Operational Dispatch Queue" section
- [ ] Click the "Pending Orders" card link
- [ ] Verify the user is navigated to `/admin/orders`

**Expected Result:**

The link routes the admin to the full orders list.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-004 — Low Stock "View All" navigation

- [ ] Ensure there is at least one low-stock product so the section renders
- [ ] Locate the "Low Stock Products" header
- [ ] Click the "View All" link
- [ ] Verify the user is navigated to `/admin/products`

**Expected Result:**

The link routes the admin to the full products inventory page.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-005 — Low Stock "Restock" individual navigation

- [ ] In the "Low Stock Products" list, click the "Restock" button on a specific product (e.g., ID: 123)
- [ ] Verify the user is navigated to `/admin/products/edit/123`
- [ ] Verify the destination page loads the correct product

**Expected Result:**

The "Restock" button correctly passes the product ID into the route parameter for the Product Edit page.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 3. Data & State Variations

### TC-006 — Low stock section conditional rendering (Empty)

- [ ] Using the backend/database, ensure all products have a stock level of `10` or higher
- [ ] Refresh the `/admin` page
- [ ] Verify the "Low Stock Products" section does not render at all

**Expected Result:**

The section is completely hidden when `stats.lowStockProducts.length === 0`.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-007 — Low stock section conditional rendering (Populated)

- [ ] Using the backend/database, ensure at least one product has a stock level below `10`
- [ ] Refresh the `/admin` page
- [ ] Verify the "Low Stock Products" section appears
- [ ] Verify the product name, ID snippet, and correct stock count are displayed
- [ ] Verify the fallback image icon is used if `product.imageUrl` is missing

**Expected Result:**

The section lists the correct products and handles missing images gracefully.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 4. Negative Scenarios

### TC-008 — Data fetch failure

- [ ] Disconnect from the internet or force the `fetchOrders` hook to fail
- [ ] Reload the `/admin` page
- [ ] Verify a red toast error message appears displaying the error
- [ ] Verify the page recovers gracefully (e.g., displays `0` for metrics instead of completely crashing the UI)

**Expected Result:**

The application catches the Firestore error, shows a toast notification, and finishes the loading state.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 5. Responsive / Mobile Testing

### TC-009 — Mobile grid verification

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the layout is constrained by `max-w-lg` and centered
- [ ] Verify the secondary KPI grid remains in a `grid-cols-2` layout without breaking or squishing text
- [ ] Verify long product names in the Low Stock list truncate gracefully (`truncate` utility) instead of pushing buttons off-screen

**Expected Result:**

The dashboard remains highly readable and tappable on small screens.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 6. Connected Page Testing

### TC-010 — Verify Back Navigation from connected pages

- [ ] Click the "Pending Orders" shortcut to go to `/admin/orders`
- [ ] Click the browser's "Back" button
- [ ] Verify the Dashboard loads seamlessly without triggering a full-page reload or losing auth state

**Expected Result:**

Navigation between admin routes preserves application state and feels instantaneous.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 2 | | | 2 |
| Navigation | 3 | | | 3 |
| Forms | 0 | | | 0 |
| Positive (Data States) | 2 | | | 2 |
| Negative | 1 | | | 1 |
| Edge Cases | 0 | | | 0 |
| Mobile | 1 | | | 1 |
| Accessibility | 0 | | | 0 |
| Security | 0 | | | 0 |
| Connected Pages | 1 | | | 1 |
| **Total** | **10**| | | **10**|

## Final Status

- [ ] All critical test cases passed
- [ ] All high-priority test cases passed
- [ ] No blocking defects
- [ ] Mobile testing completed
- [ ] Regression testing completed

## Defects Discovered

| ID | Test Case | Severity | Description | Status |
|---|---|---|---|---|
