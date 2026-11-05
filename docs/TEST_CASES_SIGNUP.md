# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Signup
- [ ] **Route:** `/signup`
- [ ] **Component:** `Signup.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Unauthenticated state (Guest)

---

# 1. Page Load & Rendering

### TC-001 — Initial Page Render

- [ ] Navigate to `/signup`
- [ ] Verify the page loads without a blank screen
- [ ] Verify all input fields, drop-downs, and selectors render
- [ ] Verify there are no console errors

**Expected Result:**

The luxury patron registration form renders correctly with all thematic elements intact.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 2. Navigation

### TC-002 — Authenticate Link

- [ ] Scroll to the bottom of the page
- [ ] Click "Authenticate via Sovereign VIP Pass"
- [ ] Verify navigation to `/login`

**Expected Result:**

Users who already have an account can easily redirect to the login flow.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 3. Form Validation

### TC-003 — Required Fields Validation (Empty Submit)

- [ ] Clear all inputs (Name, Phone, Email, Password)
- [ ] Uncheck the "I agree to the Al Sultan Sovereign House Protocol..." checkbox
- [ ] Click the "Commission Sovereign Membership" submit button
- [ ] Verify the form does not submit and native HTML5 validation highlights the missing required fields

**Expected Result:**

The native browser validation blocks incomplete submissions.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-004 — Terms & Conditions Validation

- [ ] Fill out all text fields with valid data
- [ ] Uncheck the "I agree to the Al Sultan Sovereign House Protocol" checkbox
- [ ] Click the submit button
- [ ] Verify the form does not submit and the checkbox is highlighted as required

**Expected Result:**

The user must explicitly agree to the terms to proceed.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 4. Form Interactions & Custom UI

### TC-005 — Honorific Selector

- [ ] Locate the Honorific Chips (H.E., Sheikh, Excellency, etc.)
- [ ] Click "H.E. معالي"
- [ ] Verify it highlights (turns burgundy) and the previously selected item deselects
- [ ] Click "Sheikh سمو"
- [ ] Verify it highlights and "H.E." deselects

**Expected Result:**

The custom radio-button-like honorific selector securely tracks exactly one string value.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-006 — Palate Archetype Multi-Select

- [ ] Locate the "Connoisseur Palate Archetype" section
- [ ] Click "Smoky Hadramaut Sidr"
- [ ] Verify the card toggles (if it was selected, it deselects; if not, it selects)
- [ ] Click "Aleppo Artisanal Pastry"
- [ ] Verify multiple items can be selected concurrently
- [ ] Verify the checkmark icon appears when an item is selected

**Expected Result:**

The custom multi-select UI correctly modifies the underlying array state.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-007 — Estate Dropdown

- [ ] Click the "Primary Protocol Estate" dropdown
- [ ] Select "Abu Dhabi — Saadiyat Island & Nurai"
- [ ] Verify the selected value updates in the UI

**Expected Result:**

The native `<select>` element behaves correctly.

**Priority:** Low

**Status:** ⬜ Not Tested

### TC-008 — Password Visibility Toggle

- [ ] Enter `LuxuryPass123` in the Vault Passcode input
- [ ] Verify the text is obfuscated
- [ ] Click the visibility (eye) icon
- [ ] Verify the text becomes visible
- [ ] Click it again to obfuscate

**Expected Result:**

Users can check their input for typos before submission.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 5. Authentication (Positive Scenarios)

### TC-009 — Successful Registration

- [ ] Fill out Name (`Test User`), Phone (`501234567`), Email (`newpatron@example.com`), and Password (`ValidPassword123`)
- [ ] Select an Honorific and at least one Palate
- [ ] Ensure the Terms checkbox is checked
- [ ] Click "Commission Sovereign Membership"
- [ ] Verify the submit button disables while processing
- [ ] Verify the Firebase `signup` function succeeds
- [ ] Verify the router redirects the user to `/account` (or previous path)

**Expected Result:**

The account is created in Firebase Auth and the user's metadata is accurately passed into the context.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-010 — Registration Redirect Path Preservation

- [ ] Navigate directly to `/checkout` while unauthenticated
- [ ] Allow the app to redirect you to `/login`, then click to go to `/signup`
- [ ] Complete the registration form
- [ ] Verify the redirect takes you back to `/checkout`

**Expected Result:**

The UX intent is preserved across the registration journey.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 6. Authentication (Negative Scenarios)

### TC-011 — Email Already in Use

- [ ] Enter an email that is already registered in the system
- [ ] Enter valid data in all other required fields
- [ ] Click "Commission Sovereign Membership"
- [ ] Verify a red error message block appears at the top of the form containing the Firebase error (e.g., "email-already-in-use")
- [ ] Verify a red toast error is emitted
- [ ] Verify the button re-enables

**Expected Result:**

Firebase duplicate account errors are caught and rendered gracefully.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 7. Responsive / Mobile Testing

### TC-012 — Mobile Layout Constraints

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the Honorific chips grid adjusts properly without overflow
- [ ] Verify the Palate Multi-select grid (`grid-cols-2`) displays cleanly
- [ ] Verify the Password Strength indicator bars (`grid-cols-4`) resize dynamically
- [ ] Verify touch targets (checkboxes, inputs) are large enough to tap easily

**Expected Result:**

The lengthy registration form remains ergonomic on mobile devices.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 1 | | | 1 |
| Navigation | 1 | | | 1 |
| Form Validation | 2 | | | 2 |
| Form Interactions| 4 | | | 4 |
| Authentication (Pos) | 2 | | | 2 |
| Authentication (Neg) | 1 | | | 1 |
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
