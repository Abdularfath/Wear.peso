# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Collections
- [ ] **Route:** `/collections`
- [ ] **Component:** `Collections.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Unauthenticated state (Guest)

---

# 1. Page Load & Rendering

### TC-001 — Initial Loading State

- [ ] Navigate to `/collections` on a slow network connection
- [ ] Verify that a gold pulsing circle (`animate-pulse`) is displayed while the `useProducts` hook fetches data
- [ ] Verify the header components ("The Royal Houses & Harvests") render immediately

**Expected Result:**

Clear loading indicator prevents the user from seeing a blank list during network requests.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-002 — Fully Populated State

- [ ] Navigate to `/collections`
- [ ] Verify the list of products renders successfully
- [ ] Verify that *only* products with `status === 'active'` are displayed
- [ ] Verify the "X Items" counter accurately reflects the total number of rendered active products

**Expected Result:**

The storefront correctly surfaces all available active inventory to the customer.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-003 — Product Card Rendering

- [ ] Locate a product card in the collection list
- [ ] Verify the Category badge, English Name, and Arabic Name (if present) render correctly
- [ ] Verify the Product Image renders (or the fallback `image` icon appears if no image URL exists)
- [ ] Verify the Price renders overlaid on the image (e.g., `AED 490`)
- [ ] Verify the Description truncates correctly (`line-clamp-2`)
- [ ] Verify the "VIP Reserve" badge renders *only* if `product.isVip` is true

**Expected Result:**

All product metadata is formatted and displayed accurately.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 2. URL Parameters & Search

### TC-004 — Category URL Parameter Initialization

- [ ] Navigate directly to `/collections?category=Honey`
- [ ] Verify the "Honey" filter tab is visually selected
- [ ] Verify the product list only displays Honey items
- [ ] Verify the description text reads: "From the untouched mountain valleys..."

**Expected Result:**

The page correctly hydrates state from URL search parameters on mount.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-005 — Search Query Filtering

- [ ] Navigate directly to `/collections?search=Sidr`
- [ ] Verify the product list filters to show only products where the name or description contains "Sidr" (case-insensitive)
- [ ] Verify the header description text changes to: `Showing results for "Sidr"`
- [ ] Verify the "Clear Search" button appears

**Expected Result:**

The global search correctly filters the collections view.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-006 — Clear Search

- [ ] Click the "Clear Search" button
- [ ] Verify the `search` parameter is removed from the URL
- [ ] Verify the full product list returns
- [ ] Verify the header description reverts to the default text

**Expected Result:**

The user can easily reset their search context.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 3. Filtering & Navigation

### TC-007 — Category Tabs Interaction

- [ ] Click the "Dates & Sweets" category tab
- [ ] Verify the URL updates to include `?category=Dates%20%26%20Sweets`
- [ ] Verify the product list filters instantly to show only matching items
- [ ] Verify the total items counter updates to reflect the new filtered count
- [ ] Click the "All Houses • [EN]" tab
- [ ] Verify the `category` parameter is stripped from the URL and the full list returns

**Expected Result:**

The horizontal category pills dynamically filter client-side data and sync state to the URL for shareability.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 4. Product Interactions

### TC-008 — Wishlist Toggle

- [ ] Click the Heart icon on a product card
- [ ] Verify the heart icon changes to a solid filled state (`favorite`) and the icon color changes to burgundy
- [ ] Verify the `toggleWishlist` context function is called
- [ ] Verify the user is *not* navigated to the Product Detail Page (event propagation stopped)
- [ ] Click the Heart icon again
- [ ] Verify it toggles back to the outlined state (`favorite_border`)

**Expected Result:**

The user can curate their wishlist seamlessly from the catalog page.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-009 — Add to Bag

- [ ] Click the "ADD TO BAG" button on a product card
- [ ] Verify the `addToCart` context function is called
- [ ] Verify the user remains on the Collections page
- [ ] Verify the global cart state updates (e.g., cart counter in navbar increases)

**Expected Result:**

The user can add multiple items to their cart without being forced out of the shopping experience.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-010 — Buy Now

- [ ] Click the "BUY NOW" button on a product card
- [ ] Verify the product is added to the cart
- [ ] Verify the user is immediately navigated to `/checkout`

**Expected Result:**

The frictionless express checkout flow initiates successfully.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-011 — Navigate to Product Detail Page (PDP)

- [ ] Click the main body/image of a product card
- [ ] Verify navigation to `/products/<PRODUCT_ID>`

**Expected Result:**

The product card acts as a router link to the detailed view.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 5. Empty States

### TC-012 — No Filter Results

- [ ] Navigate to `/collections?category=Spices` (assuming no active Spices are in the DB) or type a random string into the search
- [ ] Verify the product list disappears
- [ ] Verify the empty state message renders: "No items found in this collection."

**Expected Result:**

The user receives clear feedback when their filter/search yields zero matches.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 6. Responsive / Mobile Testing

### TC-013 — Mobile Layout Constraints

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the Category filter buttons allow smooth horizontal swipe scrolling (`overflow-x-auto no-scrollbar`) without wrapping
- [ ] Verify the product cards stack vertically and span full width
- [ ] Verify the "Buy Now" and "Add to Bag" buttons remain side-by-side (`grid-cols-2`) and are easily tappable

**Expected Result:**

The catalog is highly accessible and functional on narrow mobile screens.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 3 | | | 3 |
| URL/Search | 3 | | | 3 |
| Filtering | 1 | | | 1 |
| Interactions| 4 | | | 4 |
| Empty States| 1 | | | 1 |
| Mobile | 1 | | | 1 |
| Accessibility | 0 | | | 0 |
| Security | 0 | | | 0 |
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
