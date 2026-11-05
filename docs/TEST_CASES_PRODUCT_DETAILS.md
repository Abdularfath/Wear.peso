# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Product Details
- [ ] **Route:** `/products/:id`
- [ ] **Component:** `ProductDetail.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Unauthenticated state (Guest)

---

# 1. Page Load & Rendering

### TC-001 — Loading state

- [ ] Navigate to `/products/<VALID_ID>` on a slow network connection
- [ ] Verify that a gold pulsing circle (`animate-pulse`) is displayed in the center of the screen while data fetches

**Expected Result:**

Clear loading indicator prevents the user from thinking the page is broken.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-002 — Invalid Product ID (Not Found)

- [ ] Navigate to `/products/INVALID_ID_999`
- [ ] Verify the "Product Not Found" state renders with an `inventory_2` icon
- [ ] Verify the "Return to Collections" button is visible and routes back to `/collections`

**Expected Result:**

The application handles missing or invalid records gracefully without crashing.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-003 — Valid Product Rendering (All Sections)

- [ ] Navigate to `/products/<VALID_ID>`
- [ ] Verify the **Breadcrumbs** render correctly (e.g., `Home / Honey / Royal Do'ani Sidr Honey`)
- [ ] Verify the **Hero Image** renders successfully (or the fallback `image` icon appears)
- [ ] Verify the **Title** and **Arabic Name** (if applicable) render
- [ ] Verify the **Origin** and **Weight** metadata render correctly
- [ ] Verify the **Price** renders correctly
- [ ] Verify the **Description** paragraph renders correctly

**Expected Result:**

All product data is successfully deserialized and mapped to the UI.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-004 — VIP Reserve Badge

- [ ] Navigate to a product where `isVip === true`
- [ ] Verify the "VIP Reserve" badge appears over the top left of the product image
- [ ] Navigate to a product where `isVip === false` (or undefined)
- [ ] Verify the badge does not render

**Expected Result:**

Conditional luxury branding elements display correctly.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 2. Navigation

### TC-005 — Breadcrumb Navigation

- [ ] Click the "Home" link in the breadcrumbs
- [ ] Verify navigation to `/`
- [ ] Navigate Back to the PDP
- [ ] Click the Category link in the breadcrumbs (e.g., "Honey")
- [ ] Verify navigation to `/collections`

**Expected Result:**

User can easily traverse back up the site hierarchy.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 3. Product Interactions

### TC-006 — Wishlist Toggle

- [ ] Click the Heart icon overlaid on the top right of the product image
- [ ] Verify the heart icon changes to a solid filled state (`favorite`) and color turns burgundy
- [ ] Verify the `toggleWishlist` context function is called
- [ ] Click the Heart icon again
- [ ] Verify it toggles back to the outlined state (`favorite_border`)

**Expected Result:**

The user can save items for later directly from the PDP.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-007 — Add to Bag (In Stock)

- [ ] Ensure you are viewing a product with `stock > 0`
- [ ] Verify the "In Stock" emerald badge is displayed
- [ ] Verify the "ADD TO BAG" button is enabled
- [ ] Click "ADD TO BAG"
- [ ] Verify the `addToCart` context function is called (adding 1 item)
- [ ] Verify the user remains on the PDP page

**Expected Result:**

Items can be added to the cart without disrupting the shopping flow.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-008 — Buy Now (1-Tap Checkout)

- [ ] Click the "BUY NOW" button (next to the Apple Pay text)
- [ ] Verify the `addToCart` context function is called
- [ ] Verify the user is immediately navigated to `/checkout`

**Expected Result:**

Frictionless express checkout routes the user directly to payment.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-009 — Out of Stock State

- [ ] Navigate to a product with `stock <= 0` (or artificially set stock to 0 in DB)
- [ ] Verify the "Out of Stock" rose badge is displayed
- [ ] Verify the "BUY NOW" button is disabled and has lower opacity (`opacity-50`)
- [ ] Verify the "ADD TO BAG" button is disabled and has lower opacity
- [ ] Attempt to click both buttons and verify no actions occur

**Expected Result:**

Users cannot add out-of-stock inventory to their cart.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 4. Error Scenarios

### TC-010 — Backend fetch failure

- [ ] Force the network to disconnect or the `getProductById` hook to throw an error
- [ ] Reload the page
- [ ] Verify a red error toast appears notifying the user of the failure (`toast.error`)
- [ ] Verify the "Product Not Found" empty state renders, displaying the specific error message

**Expected Result:**

The application handles database fetch failures gracefully.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 5. Responsive / Mobile Testing

### TC-011 — Mobile Layout

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the main product image scales proportionally (`aspect-[4/5]`)
- [ ] Verify the long product names do not break the layout or cause horizontal scrolling
- [ ] Verify the "Buy Now" and "Add To Bag" buttons span the full width of the screen (`w-full`) for easy tapping
- [ ] Verify the sensory profile grid at the bottom displays correctly

**Expected Result:**

The critical purchase path is fully optimized for mobile thumbs.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 4 | | | 4 |
| Navigation | 1 | | | 1 |
| Interactions | 4 | | | 4 |
| Error States | 1 | | | 1 |
| Edge Cases | 0 | | | 0 |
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
