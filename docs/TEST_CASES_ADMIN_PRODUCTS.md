# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Admin Products Master
- [ ] **Route:** `/admin/products`
- [ ] **Component:** `Products.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Authenticated state (Admin Role Required)

---

# 1. Page Load & Rendering

### TC-001 — Loading state verification

- [ ] Force a slow network connection
- [ ] Navigate to `/admin/products`
- [ ] Verify that a central gold pulsing circle (`animate-pulse`) is displayed while products fetch
- [ ] Verify that the header components ("IMPERIAL CATALOGUE" badge, Add Product button) render immediately before data finishes loading

**Expected Result:**

The page shell renders instantly and the loading indicator is visible while the hook fetches data.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-002 — Populated state rendering

- [ ] Ensure the database has at least one product
- [ ] Navigate to `/admin/products`
- [ ] Verify the total product count and the "Low Stock" count in the header are accurately calculated
- [ ] Verify product cards render with their respective images (or fallback icon), names, SKUs, and prices
- [ ] Verify status badges (Active, Low Stock, Inactive) render correctly based on product data

**Expected Result:**

The inventory is correctly listed and visually formatted.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 2. Navigation & Actions

### TC-003 — Add Product routing

- [ ] Click the "+ Add Product" button in the top header
- [ ] Verify navigation to `/admin/products/edit`

**Expected Result:**

The user is cleanly routed to the blank product creation form.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-004 — Edit specific product

- [ ] Locate a specific product card in the list (e.g., ID: 123)
- [ ] Click the edit (pencil) icon button on the bottom right of the card
- [ ] Verify navigation to `/admin/products/edit/123`

**Expected Result:**

The user is navigated to the correct edit route containing the product's ID.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 3. Filtering & Search

### TC-005 — Search by name or SKU

- [ ] Click into the search input field
- [ ] Type a known product name or partial SKU
- [ ] Verify the list immediately filters to show only matching products (case-insensitive)
- [ ] Verify the "X" (clear) button appears inside the input field

**Expected Result:**

The client-side filter updates the UI instantly based on the search term.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-006 — Clear search input

- [ ] Enter a search term so the "X" button appears
- [ ] Click the "X" button
- [ ] Verify the input clears
- [ ] Verify the product list resets to its previous unfiltered state

**Expected Result:**

The search filter is successfully cleared.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-007 — Category tab filtering

- [ ] Click the "Honey" category tab
- [ ] Verify the tab visually updates to the selected state (dark background)
- [ ] Verify the list filters to show ONLY products with `category === 'Honey'`
- [ ] Click the "All" tab and verify the full list returns

**Expected Result:**

Category filtering successfully isolates products.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-008 — Initial load with category URL parameter

- [ ] Manually navigate to `/admin/products?category=Gift%20Coffrets`
- [ ] Verify the page loads with the "Gift Coffrets" tab pre-selected
- [ ] Verify the list is pre-filtered

**Expected Result:**

URL parameters successfully drive the initial state of the category filter.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 4. Form Actions (Delete)

### TC-009 — Cancel product deletion

- [ ] Click the delete (trash) icon on a product card
- [ ] Verify a native browser `window.confirm` dialog appears asking: "Are you sure you want to delete this product?"
- [ ] Click "Cancel"
- [ ] Verify the product remains in the list and no backend request is fired

**Expected Result:**

The deletion is safely aborted.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-010 — Confirm product deletion

- [ ] Click the delete (trash) icon on a test product card
- [ ] Click "OK" in the confirmation dialog
- [ ] Verify the `deleteProduct` hook function executes
- [ ] Verify the product card disappears from the list upon successful deletion

**Expected Result:**

The product is permanently deleted from Firestore and removed from the UI.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 5. Empty States

### TC-011 — No search results state

- [ ] Type a string that does not match any product (e.g., `XYZ-999-FAKE`)
- [ ] Verify the list disappears and the "No Confections Found" empty state renders
- [ ] Click the "Reset All Filters" button
- [ ] Verify the search term clears and the product list returns

**Expected Result:**

The user is not stranded and can easily reset their failed search.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-012 — Completely empty database state

- [ ] Using a test database environment with 0 products
- [ ] Navigate to `/admin/products`
- [ ] Verify the "Empty Royal Inventory" state renders
- [ ] Click the "+ Register First Product" button
- [ ] Verify navigation to `/admin/products/edit`

**Expected Result:**

The empty state correctly guides a new admin to populate the catalog.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 6. Responsive / Mobile Testing

### TC-013 — Horizontal scrolling categories

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the category tabs do not wrap or squash, but instead allow smooth horizontal scrolling (`overflow-x-auto no-scrollbar`)
- [ ] Verify the product cards span full width and text wraps/truncates correctly

**Expected Result:**

The UI remains highly functional and aesthetic on mobile devices.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 2 | | | 2 |
| Navigation | 2 | | | 2 |
| Search/Filters | 4 | | | 4 |
| Interactions (Delete) | 2 | | | 2 |
| Empty States | 2 | | | 2 |
| Edge Cases | 0 | | | 0 |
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
