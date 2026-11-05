# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Concierge
- [ ] **Route:** `/concierge`
- [ ] **Component:** `Concierge.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet

---

# 1. Page Load & Rendering

### TC-001 — Initial Page Render

- [ ] Navigate to `/concierge`
- [ ] Verify the page loads without a blank screen
- [ ] Verify the Sommelier Availability Card renders with the WhatsApp direct link
- [ ] Verify all three major sections (Services, Curations, Direct Channels) render
- [ ] Verify there are no console errors

**Expected Result:**

The luxury Concierge landing page renders correctly and highlights exclusive services.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 2. Add to Bag / Purchase Flows

### TC-002 — Add To Bag (Toast Notification)

- [ ] Locate the "Private Honey Tasting Flight Reservation" service card
- [ ] Click "Add To Bag"
- [ ] Verify the global cart count increments by 1
- [ ] Verify the custom interactive toast appears at the top center of the screen with the message: "Added Private Honey Tasting Flight to Bag"
- [ ] Verify the toast disappears after exactly 3 seconds

**Expected Result:**

Users can add concierge services directly to their cart and receive immediate visual feedback.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-003 — Buy Now (Express Checkout)

- [ ] Locate "The Diplomatic Coffret" in the Curations section
- [ ] Click "Buy Now"
- [ ] Verify the item is added to the global cart context
- [ ] Verify the router immediately redirects the user to `/checkout`

**Expected Result:**

The express "Buy Now" path bypasses intermediate steps and forces checkout flow.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 3. Wishlist Interactions

### TC-004 — Toggle Wishlist (Add/Remove)

- [ ] Locate the heart icon button overlay on "The Diplomatic Coffret" image
- [ ] Click the heart icon
- [ ] Verify the icon changes from `favorite_border` (empty) to `favorite` (filled)
- [ ] Verify the item is added to the global Wishlist context
- [ ] Click the heart icon again
- [ ] Verify the icon reverts to `favorite_border`
- [ ] Verify the item is removed from the Wishlist

**Expected Result:**

Concierge-exclusive items can be saved and unsaved seamlessly.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 4. Direct Consultation Channels

### TC-005 — WhatsApp Protocol Links

- [ ] Locate the "Direct Sommelier WhatsApp Desk" block at the bottom
- [ ] Click the block
- [ ] Verify the browser opens a new tab (`target="_blank"`)
- [ ] Verify the URL points to `https://wa.me/971500000000` with the correct pre-filled text parameter (`?text=I%20would%20like...`)

**Expected Result:**

VIP users are successfully routed to the WhatsApp API for white-glove chat support.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-006 — Lookbook Download Mock

- [ ] Locate the "Seasonal Gifting Lookbook (PDF)" button
- [ ] Click the button
- [ ] Verify the custom interactive toast appears with the message: "Lookbook downloading..."
- [ ] Verify the toast disappears after 3 seconds

**Expected Result:**

The UI acknowledges the download request. (Note: Actual file download is currently mocked via toast).

**Priority:** Low

**Status:** ⬜ Not Tested

---

# 5. Responsive / Mobile Testing

### TC-007 — Mobile Layout & Grids

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the "Sommelier Curated Protocol Hampers" section switches from a 2-column grid to a 1-column stack
- [ ] Verify the "White-Glove Fleet & Integrity" guarantee blocks at the bottom stack vertically
- [ ] Verify the custom Toast message centers correctly at the top of the screen (`fixed top-24`)

**Expected Result:**

The image-heavy luxury concierge layout reorganizes cleanly for small screens.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 1 | | | 1 |
| Purchasing Flows| 2 | | | 2 |
| Wishlist | 1 | | | 1 |
| Direct Channels | 2 | | | 2 |
| Mobile | 1 | | | 1 |
| Accessibility | 0 | | | 0 |
| Security | 0 | | | 0 |
| Connected Pages | 0 | | | 0 |
| **Total** | **7** | | | **7** |

## Final Status

- [ ] All critical test cases passed
- [ ] All high-priority test cases passed
- [ ] No blocking defects
- [ ] Mobile testing completed
- [ ] Regression testing completed

## Defects Discovered

| ID | Test Case | Severity | Description | Status |
|---|---|---|---|---|
