# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Customer Homepage
- [ ] **Route:** `/`
- [ ] **Component:** `Home.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Unauthenticated state (Guest)

---

# 1. Page Load & Rendering

### TC-001 — Initial Page Load

- [ ] Navigate to `/`
- [ ] Verify the page loads without a blank screen or layout shift
- [ ] Verify the "Same-Day Chilled Delivery" top strip is visible
- [ ] Verify the Hero section renders with the main image and typography
- [ ] Verify there are no console errors

**Expected Result:**

The luxury storefront homepage loads cleanly, establishing the brand aesthetic immediately.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 2. Hero Section Navigation

### TC-002 — Hero CTAs

- [ ] Click "Shop Harvest" button in the Hero section
- [ ] Verify navigation to `/collections?category=Honey`
- [ ] Navigate Back
- [ ] Click "Gift Concierge 🎁" button
- [ ] Verify navigation to `/gift-box`

**Expected Result:**

Primary hero calls-to-action correctly route the user to main conversion funnels.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 3. Signature Collections Quick Rail

### TC-003 — Category quick links

- [ ] Locate the "Signature Collections" horizontal scroll rail
- [ ] Click the "View All" link and verify navigation to `/collections`
- [ ] Navigate Back
- [ ] Click the "Royal Sidr" circle card and verify navigation to `/collections?category=Honey`
- [ ] Click the "Stuffed Dates" circle card and verify navigation to `/collections?category=Dates%20%26%20Sweets`
- [ ] Click the "Prestige Boxes" circle card and verify navigation to `/gift-box`

**Expected Result:**

Visual category shortcuts successfully route to pre-filtered collection pages.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 4. Product Listing & Filtering

### TC-004 — Category Filter Tabs

- [ ] Scroll to the "Curated Royal Harvest" section
- [ ] Verify the default active tab is "All Nectars" and 6 products render
- [ ] Click the "Royal Sidr" tab
- [ ] Verify the product grid updates to show only Sidr products (e.g., Royal Do'ani Sidr Honey)
- [ ] Click the "Samar Flora" tab
- [ ] Verify the grid updates to show only the Emirati Samar Nectar
- [ ] Click the "Honeycomb" tab and verify it shows the Crystal Honeycomb Dish

**Expected Result:**

Client-side filtering instantly updates the rendered product array based on the `filter` state.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-005 — Sort Toggle

- [ ] Locate the "Sort: Curated" text next to the Refine button
- [ ] Click the text
- [ ] Verify the text changes to "Sort: Price"
- [ ] Verify the product grid reorders (e.g., Honeycomb first at AED 240, up to Hamper at AED 650)
- [ ] Click again to revert to "Sort: Curated"

**Expected Result:**

The `sortOrder` state successfully re-flows the flex/grid order of the products via inline styling.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-006 — Refine Dropdown & Tags

- [ ] Click the "Refine" button
- [ ] Verify the dropdown menu appears with checkboxes
- [ ] Click a checkbox (e.g., "Limited Edition")
- [ ] Verify the tag appears as a chip in the active tags area
- [ ] Verify the product grid dynamically filters to only products possessing the selected tag
- [ ] Verify the "Curated Selections" counter updates to the number of matched products
- [ ] Click the "X" on a tag chip
- [ ] Verify the tag is removed from the active tags state and the grid re-evaluates

**Expected Result:**

The `showRefine` toggle and `activeTags` array dynamically filter the rendered product catalog. Active chips allow removing individual filters, and the selection counter updates reactively in real time.

**Priority:** High

**Status:** ✅ Passed

---

# 5. Product Card Interactions

### TC-007 — Add to Cart

- [ ] On a product card (e.g., White Mountain Honey), click the "+ Bag" button
- [ ] Verify the `addToCart` context function fires
- [ ] Verify the user remains on the homepage (no redirection)

**Expected Result:**

The product is added to the global cart state silently.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-008 — Buy Now

- [ ] On a product card, click the "Buy Now" button
- [ ] Verify the product is added to the cart
- [ ] Verify the user is immediately navigated to `/checkout`

**Expected Result:**

Frictionless checkout path works as intended.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-009 — Navigate to PDP

- [ ] Click anywhere on a product card image or title (not the cart buttons)
- [ ] Verify navigation to `/products/<PRODUCT_ID>` (e.g., `/products/home-1`)

**Expected Result:**

Cards link correctly to the Product Detail Page.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 6. Bespoke Gifting Concierge

### TC-010 — Dynamic Gifting Content

- [ ] Scroll to the "Give Something Worth Remembering" section
- [ ] The default tab should be "VIP & Corporate"
- [ ] Verify the dynamic card shows "Bespoke Monogrammed Coffrets" and the button links to `/gift-box`
- [ ] Click the "Eid & Ramadan" tab
- [ ] Verify the card content updates instantly to "Ramadan Crescent Collection" and the button links to `/collections?category=Dates...`
- [ ] Click the "Royal Weddings" tab
- [ ] Verify the card updates to "Nuptial Favors & Hampers" and links to `/concierge`

**Expected Result:**

The `giftingFilter` state dynamically hot-swaps the content dictionary and image background.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 7. Additional CTAs & Banners

### TC-011 — Sommelier Banner

- [ ] Scroll to the "Unsure Which Honey Suits Your Palate?" banner
- [ ] Click "Launch Tasting Guide" and verify navigation to `/concierge`
- [ ] Click "Visit Our Store" and verify navigation to `/collections`

**Expected Result:**

Secondary marketing banners correctly route users.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-012 — Tasting Trio CTA

- [ ] Scroll to the "Flight Profile" sensory block
- [ ] Click "Order Sample Tasting Trio"
- [ ] Verify navigation to `/products/tasting-trio-1`

**Expected Result:**

Deep-linked product CTA works.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 8. Newsletter Form Validation

### TC-013 — Invalid Newsletter Submit

- [ ] Scroll to the footer newsletter form
- [ ] Leave the email input empty or enter an invalid string (`bademail`)
- [ ] Click "Join"
- [ ] Verify the error message "Please enter a valid email." appears
- [ ] Verify the form is not submitted

**Expected Result:**

Client-side regex prevents malformed submissions.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-014 — Simulated Newsletter Submit

- [ ] Enter a valid email (`test@example.com`)
- [ ] Click "Join"
- [ ] Verify the button changes to a loading state (`...`) and input disables
- [ ] Wait ~800ms
- [ ] Verify the simulated error message appears: "Newsletter backend missing. Architectural dependency required."

**Expected Result:**

The UI correctly handles the asynchronous loading and error states of the mock submission handler.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 9. Responsive / Mobile Testing

### TC-015 — Mobile Layout Constraints

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the "Signature Collections" rail allows horizontal swipe scrolling (`overflow-x-auto`)
- [ ] Verify the Product Filter pills allow horizontal scrolling
- [ ] Verify the 2-column product grid fits cleanly (`grid-cols-2`) and text does not overflow the cards
- [ ] Verify the Testimonial cards snap into view horizontally (`snap-x snap-mandatory`)

**Expected Result:**

The dense visual homepage remains navigable and aesthetic on narrow viewports.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 1 | | | 1 |
| Navigation | 5 | | | 5 |
| Filters & Sort | 3 | | | 3 |
| Product Interactions| 3 | | | 3 |
| Forms & Validation | 2 | | | 2 |
| Mobile | 1 | | | 1 |
| Accessibility | 0 | | | 0 |
| Security | 0 | | | 0 |
| **Total** | **15**| | | **15**|

## Final Status

- [ ] All critical test cases passed
- [ ] All high-priority test cases passed
- [ ] No blocking defects
- [ ] Mobile testing completed

## Defects Discovered

| ID | Test Case | Severity | Description | Status |
|---|---|---|---|---|
