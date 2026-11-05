# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Protocol Residences & Estates (Addresses)
- [ ] **Route:** `/account/addresses`
- [ ] **Component:** `Addresses.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Authenticated State (Required)

---

# 1. Page Load & Initial State

### TC-001 — Secure Loading State

- [ ] Throttle network connection
- [ ] Navigate to `/account/addresses`
- [ ] Verify the pulsing gold loading spinner appears (`bg-gold-burnished animate-pulse`) while `useAddresses` resolves
- [ ] Verify the UI transitions smoothly from loading to the data state without layout shifts

**Expected Result:**

The page safely handles asynchronous fetch times.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-002 — Empty Estates State

- [ ] Log in with an account that has 0 saved addresses
- [ ] Navigate to `/account/addresses`
- [ ] Verify the empty state message "No protocol estates registered yet." is displayed
- [ ] Verify the "Verified Vitrines" metric at the bottom displays "00"
- [ ] Verify the page does not crash when rendering an empty array

**Expected Result:**

New users see a clean, informative empty state.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 2. Registering a New Estate (Modal)

### TC-003 — Open Registration Modal

- [ ] Click the "Register New Estate / Villa" button
- [ ] Verify the modal slide-sheet opens (dimmed background)
- [ ] Verify the title says "Register Estate Destination"
- [ ] Verify the Title, City, Protocol, and Vitrine inputs are reset to their default blank/Dubai/checked states

**Expected Result:**

The UI opens a clean form for data entry.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-004 — Save New Estate (Success)

- [ ] Open the Registration Modal
- [ ] Enter a valid "Estate Designation Title" (e.g., "Jumeirah Royal Villa")
- [ ] Select "Abu Dhabi" for the City
- [ ] Enter a "Detailed Gatehouse Protocol"
- [ ] Toggle the "Has Chilled Vitrine Installed?" checkbox
- [ ] Click "Save & Verify"
- [ ] Verify the button text changes to "Saving..."
- [ ] Verify the modal closes upon success
- [ ] Verify the custom toast notification appears ("Estate protocol added successfully.")
- [ ] Verify the new estate card appears in the list

**Expected Result:**

Users can add new shipping destinations successfully.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-005 — Save New Estate (Validation/Failure)

- [ ] Open the Registration Modal
- [ ] Leave the "Estate Designation Title" and "Protocol" empty
- [ ] Click "Save & Verify"
- [ ] Verify the form does not submit (early return in code) and the modal remains open
- [ ] Fill in valid data but force a network failure before submitting
- [ ] Click "Save & Verify"
- [ ] Verify the button resets from "Saving..." to active
- [ ] Verify a `react-hot-toast` error appears with the failure reason

**Expected Result:**

Invalid inputs are blocked and network failures are handled gracefully.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 3. Managing Existing Estates

### TC-006 — Edit Existing Estate

- [ ] Ensure at least one estate exists in the list
- [ ] Click the "Edit Estate" button on an estate card
- [ ] Verify the modal opens with the title "Edit Estate Destination"
- [ ] Verify the form inputs are accurately pre-filled with the estate's current data
- [ ] Modify the title and click "Save & Verify"
- [ ] Verify the `updateAddress` function is triggered (⚠️ *Note: the code currently calls `updateAddress` but does not destructure it from `useAddresses`. This is a known potential defect to verify.*)
- [ ] Verify the modal closes and the custom success toast appears
- [ ] Verify the estate card reflects the updated title

**Expected Result:**

Users can modify their existing addresses.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-007 — Set as Default Estate

- [ ] Ensure at least two estates exist
- [ ] Locate an estate that is NOT currently the default
- [ ] Click the "Set Default" button on that card
- [ ] Verify the `setDefaultAddress` function is called
- [ ] Verify the card visually updates to show "Primary Majlis" and the "Active Default" pill
- [ ] Verify the previous default estate loses its default styling and the "Set Default" button appears on it

**Expected Result:**

Users can designate their primary shipping destination easily.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 4. Closing & Canceling Interactions

### TC-008 — Close Modal Without Saving

- [ ] Open the Registration Modal
- [ ] Type data into the fields
- [ ] Click the top right "X" close button
- [ ] Verify the modal closes
- [ ] Re-open the modal
- [ ] Verify the data was discarded and the form reset
- [ ] Repeat this process, but use the "Cancel" button at the bottom instead of the "X"

**Expected Result:**

Users can safely abort the estate creation/edit process.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 5. Responsive / Mobile Testing

### TC-009 — Mobile Viewport Modal & Layout

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the Estate cards scale down correctly without text bleeding out of the container
- [ ] Open the Registration modal
- [ ] Verify the modal slide-sheet anchors to the bottom (`items-end`) and takes up a max of 85vh, allowing internal scrolling if the keyboard pushes it up
- [ ] Verify the two City buttons ("Dubai" / "Abu Dhabi") fit side-by-side in their grid

**Expected Result:**

The address management tools remain highly accessible on mobile devices.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 2 | | | 2 |
| New Estate (Modal) | 3 | | | 3 |
| Edit/Manage | 2 | | | 2 |
| Closing/Cancel | 1 | | | 1 |
| Mobile | 1 | | | 1 |
| Accessibility | 0 | | | 0 |
| Security | 0 | | | 0 |
| Connected Pages | 0 | | | 0 |
| **Total** | **9**| | | **9**|

## Final Status

- [ ] All critical test cases passed
- [ ] All high-priority test cases passed
- [ ] No blocking defects
- [ ] Mobile testing completed
- [ ] Regression testing completed

## Defects Discovered

| ID | Test Case | Severity | Description | Status |
|---|---|---|---|---|
| DEF-001 | TC-006 | High | The `updateAddress` function is called in `handleSave` but is not destructured from the `useAddresses` hook (Line 8 vs Line 58). This will likely cause a ReferenceError when attempting to save an edit. | ⚠️ Unverified Code Review Catch |
