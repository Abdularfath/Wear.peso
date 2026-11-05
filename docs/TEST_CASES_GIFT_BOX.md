# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Gift Box (Bespoke Atelier)
- [ ] **Route:** `/gift-box`
- [ ] **Component:** `GiftBox.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet

---

# 1. Page Load & Rendering

### TC-001 — Initial Page Render & Default States

- [ ] Navigate to `/gift-box`
- [ ] Verify the page loads without a blank screen
- [ ] Verify the stepper progress ribbon sticks to the top of the screen
- [ ] Verify the default box is selected ("The Royal Burgundy Leatherette" - 210 AED)
- [ ] Verify the default compartments are populated (3 filled, 1 empty)
- [ ] Verify the dynamic price total in the bottom dock is accurately calculated based on default selections
- [ ] Verify there are no console errors

**Expected Result:**

The complex bespoke gift builder initializes with sensible, luxurious defaults.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 2. Navigation & Stepper

### TC-002 — Stepper Anchor Navigation

- [ ] Click the "1 Coffret" stepper button
- [ ] Verify smooth scrolling to `#step-1`
- [ ] Click the "3 Calligraphy" stepper button
- [ ] Verify smooth scrolling to `#step-3`
- [ ] Click the "4 Review" stepper button
- [ ] Verify smooth scrolling to `#step-4`

**Expected Result:**

Users can quickly navigate between long sections of the custom builder.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 3. Builder Interactions (Step 1 & 2)

### TC-003 — Change Box Architecture

- [ ] Scroll to Step 1
- [ ] Click "Heritage Mother-of-Pearl Chest"
- [ ] Verify the visual state changes (burgundy ring appears, checkmark implies selection)
- [ ] Verify the total price in the bottom dock updates instantly to reflect the new box base price (420 AED)

**Expected Result:**

State modification of the parent vessel immediately reflects in the global price.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-004 — Remove Compartment

- [ ] Scroll to Step 2 (Compartment Allocation)
- [ ] Hover over a filled compartment (e.g., "Berth 01")
- [ ] Click the "X" (close) button
- [ ] Verify the compartment slot becomes empty and displays a "Tap To Fill Slot" button
- [ ] Verify the "Chosen" counter (e.g., 2/4) updates
- [ ] Verify the total price in the bottom dock decreases accordingly

**Expected Result:**

Users can modify the internal array of confections, creating empty slots.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-005 — Add Compartment

- [ ] Ensure there is at least one empty compartment slot (e.g., slot 4)
- [ ] Scroll to the "Sommelier Suggestions for Berth 04" tray
- [ ] Click "Ruby Saffron Pralines"
- [ ] Verify the first available empty slot in the 2x2 grid is populated with the praline data
- [ ] Verify the total price in the bottom dock increases by 120 AED

**Expected Result:**

Users can refill empty slots from the quick-add tray.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-006 — Add Compartment (No Empty Slots Edge Case)

- [ ] Fill all 4 slots in the compartment grid
- [ ] Attempt to click an item in the Sommelier Suggestions tray
- [ ] Verify the grid remains unchanged (the `emptyIndex === -1` safety check holds) and the application does not crash

**Expected Result:**

The array bounds (max 4 compartments) are respected.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 4. Personalization Interactions (Step 3)

### TC-007 — Stationery Upgrade

- [ ] Scroll to Step 3
- [ ] Click "Hand Wax-Sealed Letter" (+ AED 40)
- [ ] Verify the total price in the bottom dock increases by 40 AED
- [ ] Click "Gold Foiled Royal Card"
- [ ] Verify the total price decreases by 40 AED

**Expected Result:**

Upsells in the personalization step correctly alter the total price.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-008 — Calligraphy Language Toggle

- [ ] Locate the Calligraphy Hand switch (العربية / English)
- [ ] Verify the default is Arabic, and the simulation text renders RTL
- [ ] Click "English"
- [ ] Verify the simulation text shifts to LTR and the UI labels update
- [ ] Verify the language selection highlights appropriately

**Expected Result:**

The RTL/LTR text direction and font styling dynamically updates for the preview.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-009 — Live Customization Preview

- [ ] Modify the "Distinguished Recipient Title & Name" text input
- [ ] Modify the "Bespoke Message" textarea
- [ ] Verify the Live Parchment Stationary Preview card immediately reflects the exact typed text

**Expected Result:**

The two-way binding provides instant user feedback on their customized gift.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-010 — Ribbon Selection

- [ ] Click the "Desert Gold Satin" radio button
- [ ] Verify the `ribbon` state updates visually
- [ ] Verify this does not affect the price (complimentary)

**Expected Result:**

Free customizations are recorded correctly.

**Priority:** Low

**Status:** ⬜ Not Tested

---

# 5. Purchase Flow

### TC-011 — Add Gift to Bag

- [ ] Ensure all configurations are as desired
- [ ] Note the exact Total Price shown in the bottom dock
- [ ] Click the "Add Gift to Bag" button in the bottom dock
- [ ] Verify a custom product object is passed to `addToCart` containing the dynamic name, total price, and description
- [ ] Verify the user is redirected to `/cart`
- [ ] Verify the Cart page displays the bespoke box at the calculated custom total price

**Expected Result:**

The complex builder state is collapsed into a single cart line item with the accurate composite price.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 6. Responsive / Mobile Testing

### TC-012 — Mobile UX Constraints

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the Step 1 Box Selector carousel (`snap-x`) allows horizontal swiping without breaking the vertical scroll
- [ ] Verify the Step 2 2x2 Bento grid fits without horizontal overflow
- [ ] Verify the Stepper Progress Ribbon remains sticky at the top and readable
- [ ] Verify the bottom Total Dock remains sticky/fixed (if configured as such) or clearly accessible at the bottom of the scroll

**Expected Result:**

The intensive bespoke builder interface remains usable and ergonomic on mobile devices.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 1 | | | 1 |
| Navigation | 1 | | | 1 |
| Builder Grid | 4 | | | 4 |
| Personalization | 4 | | | 4 |
| Purchasing Flow | 1 | | | 1 |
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
