# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Wishlist
- [ ] **Route:** `/wishlist`
- [ ] **Component:** `Wishlist.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Unauthenticated state (Guest)
- [ ] Populated Wishlist State (Pre-condition: Add items to wishlist)
- [ ] Empty Wishlist State (Pre-condition: Clear wishlist)

---

# 1. Page Load & Rendering

### TC-001 — Initial Load & Top Navigation

- [ ] Navigate to `/wishlist`
- [ ] Verify the page loads without a blank screen
- [ ] Verify the top "Al Sultan Vault" header renders
- [ ] Click the Back Arrow button in the top left
- [ ] Verify the user is navigated to their previous history state (`navigate(-1)`)

**Expected Result:**

The user can easily access and leave the wishlist page organically.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 2. Empty States & Filtering

### TC-002 — Empty Wishlist Message

- [ ] Ensure the global wishlist context is empty
- [ ] Navigate to `/wishlist`
- [ ] Verify the "All Saved" pill shows `0`
- [ ] Verify the list area displays the message: "No items found matching your filters."

**Expected Result:**

The page gracefully handles a zero-item state.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-003 — Gifting Ideas Filter Tab

- [ ] Populate the wishlist with at least one gifting item (e.g., category "Gift Box") and one non-gifting item
- [ ] Click the "Gifting Ideas" toggle pill
- [ ] Verify the product list updates to show *only* the gifting-related items
- [ ] Verify the "Gifting Ideas" counter matches the displayed items
- [ ] Click the "All Saved" toggle pill
- [ ] Verify the full list returns

**Expected Result:**

The `activeTab` state correctly filters items based on the internal `isGiftingIdea` logic.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-004 — Category Dropdown Filter

- [ ] Click the Filter Icon button next to the toggle pills
- [ ] Verify the dropdown menu appears with dynamically derived categories (e.g., "All", "Honey")
- [ ] Click a specific category (e.g., "Honey")
- [ ] Verify the dropdown closes
- [ ] Verify the product list updates to show only items matching that category
- [ ] Reopen the dropdown and select "All" to reset

**Expected Result:**

The UI safely handles and maps dynamic categorization.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 3. Item Interactions

### TC-005 — Remove Item from Wishlist

- [ ] Locate a product card in the wishlist
- [ ] Click the "X" (close) button on the top right of the card
- [ ] Verify the `removeFromWishlist` function fires
- [ ] Verify the item disappears from the DOM
- [ ] Verify the total items counter in the header decrements by 1

**Expected Result:**

Users can explicitly delete saved items.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-006 — Move Single Item to Bag

- [ ] Locate a product card in the wishlist
- [ ] Click the "Move to Royal Bag" button
- [ ] Verify the global cart count increases
- [ ] Verify the custom UI toast appears at the bottom: "Treasures moved to your Royal Bag successfully."
- [ ] Verify the toast disappears after ~3 seconds

**Expected Result:**

Wishlist-to-cart conversion path is frictionless.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-007 — Bulk Add All to Bag

- [ ] Verify there are multiple items visible in the wishlist
- [ ] Click the "Add Available" button in the Bulk Action Bar (or the large CTA at the bottom)
- [ ] Verify the cart receives all currently filtered items
- [ ] Verify the toast appears indicating how many items were moved (e.g., "2 available items moved to your Royal Bag.")

**Expected Result:**

Power users can bulk-transfer their wishlist to checkout quickly.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 4. Social Sharing

### TC-008 — Share Functionality

- [ ] Click the "Share" button in the header banner (or the top right `ios_share` icon)
- [ ] Verify the native Share API triggers (if supported by the browser) OR verify the URL is copied to the clipboard
- [ ] If copied to clipboard, verify the toast appears: "Share link copied to clipboard!"

**Expected Result:**

Social virality and gift-hinting is easily accessible.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 5. Cross-Selling / Curations

### TC-009 — Sommelier Quick Add Micro-interactions

- [ ] Scroll down to the "Curated by Sommelier" horizontal carousel
- [ ] Click the "Quick Add" button on the "24K Gold Dipper Wand"
- [ ] Verify the button text changes to "Added" with a checkmark icon, and its color changes to gold/burgundy
- [ ] Verify the item is added to the global cart
- [ ] Verify the custom toast appears
- [ ] Wait 2 seconds
- [ ] Verify the Quick Add button reverts to its original visual state

**Expected Result:**

The complex DOM manipulation and timeout logic in the quick-add handler executes cleanly without throwing React state warnings.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 6. Responsive / Mobile Testing

### TC-010 — Mobile Layout Constraints

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the Filter Pills ("All Saved", "Gifting Ideas") do not cause horizontal overflow
- [ ] Verify the Sommelier recommendations carousel supports horizontal touch swiping (`overflow-x-auto`)
- [ ] Verify the custom Toast message centers correctly at the bottom of the screen (`fixed bottom-24`)

**Expected Result:**

The Wishlist UI remains pristine and fully functional on narrow screens.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 1 | | | 1 |
| Filtering & Empty | 3 | | | 3 |
| Item Actions | 3 | | | 3 |
| Sharing | 1 | | | 1 |
| Cross-Selling | 1 | | | 1 |
| Mobile | 1 | | | 1 |
| Accessibility | 0 | | | 0 |
| Security | 0 | | | 0 |
| Connected Pages | 0 | | | 0 |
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
