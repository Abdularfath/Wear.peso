# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Login
- [ ] **Route:** `/login`
- [ ] **Component:** `Login.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Unauthenticated state (Guest)

---

# 1. Page Load & Rendering

### TC-001 — Initial Page Render

- [ ] Navigate to `/login`
- [ ] Verify the page loads without a blank screen
- [ ] Verify the Sovereign Brand Header and emblem render
- [ ] Verify the "Sign in with UAE PASS" button renders in a disabled state
- [ ] Verify the email and password inputs render
- [ ] Verify there are no console errors

**Expected Result:**

The luxury patron portal loads correctly.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 2. Navigation

### TC-002 — Toggle to Signup

- [ ] Locate the segmented toggle tabs below the header
- [ ] Click "Create Pass"
- [ ] Verify navigation to `/signup`

**Expected Result:**

Users can easily switch to the registration flow.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-003 — Protocol Desk Direct Hotline

- [ ] Scroll to the Concierge Assistance Hotline badge at the bottom
- [ ] Click the badge or phone number
- [ ] Verify the browser attempts to execute the `tel:+9714800785826` protocol (prompting the dialer on mobile or default calling app on desktop)

**Expected Result:**

VIPs can trigger a direct phone call for support.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 3. Form Validation

### TC-004 — HTML5 Required Field Validation

- [ ] Leave the Email and Password fields empty
- [ ] Click the "AUTHENTICATE & ENTER PORTAL" button
- [ ] Verify the browser's native HTML5 validation prevents submission and focuses the empty Email field

**Expected Result:**

Empty submissions are blocked natively.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-005 — HTML5 Email Format Validation

- [ ] Enter an invalid email format (e.g., `invalidemail`) in the Email field
- [ ] Enter a valid string in the Password field
- [ ] Click "AUTHENTICATE & ENTER PORTAL"
- [ ] Verify the native browser validation message appears indicating the email format is missing an `@` symbol

**Expected Result:**

Malformed emails are blocked before attempting network requests.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 4. Form Interactions & Mocks

### TC-006 — Toggle Password Visibility

- [ ] Enter a password (e.g., `MySecret123`)
- [ ] Verify the input type is `password` (characters are hidden as dots/asterisks)
- [ ] Click the "eye" icon button inside the input field
- [ ] Verify the input type changes to `text` and the password becomes visible
- [ ] Click the icon again
- [ ] Verify the password hides again

**Expected Result:**

The user can securely verify their typed passcode.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-007 — Forgot Password Mock

- [ ] Click the "استعادة الرمز (Forgot?)" link above the password field
- [ ] Verify a success toast appears: "Password recovery initiated. Check your email."

**Expected Result:**

The UI responds to the recovery request.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-008 — Biometric Verification Mock

- [ ] Click the "Verify" button in the Sovereign Face ID block
- [ ] Verify a success toast appears: "Biometric verification initiated"

**Expected Result:**

The UI acknowledges the biometric trigger.

**Priority:** Low

**Status:** ⬜ Not Tested

### TC-009 — Language Toggle

- [ ] Scroll to the footer Language & Diplomatic Footnote
- [ ] Click "العربية (دبي)"
- [ ] Verify the button highlights, the `language` state changes, and a toast appears: "Language switched to العربية (دبي)"
- [ ] Click "ENGLISH (INTL)"
- [ ] Verify the state toggles back and a toast appears: "Language switched to English (INTL)"

**Expected Result:**

The localized interface toggle works.

**Priority:** Low

**Status:** ⬜ Not Tested

---

# 5. Authentication (Positive Scenarios)

### TC-010 — Successful Login & Redirect

- [ ] Enter a valid registered Email
- [ ] Enter the correct Password
- [ ] Click "AUTHENTICATE & ENTER PORTAL"
- [ ] Verify the submit button disables and opacity drops while loading
- [ ] Verify the Firebase `login` function resolves successfully
- [ ] Verify a custom fixed-bottom banner appears saying "Sovereign Vault Authenticated"
- [ ] Wait ~1.5 seconds
- [ ] Verify the user is redirected to `/account` (or to their previous location if accessed via route guard)

**Expected Result:**

Authorized users are authenticated, greeted via the custom success toast, and routed to their destination.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-011 — Redirect Path Preservation (`from` location state)

- [ ] While logged out, navigate directly to a protected route (e.g., `/checkout` or `/profile-edit`)
- [ ] Verify the router redirects you to `/login` with the location state attached
- [ ] Complete a successful login
- [ ] Verify the redirect takes you back to the protected route (e.g., `/checkout`), *not* the default `/account`

**Expected Result:**

The application remembers where the user was trying to go.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 6. Authentication (Negative Scenarios)

### TC-012 — Invalid Credentials

- [ ] Enter a valid but unregistered Email or an incorrect Password
- [ ] Click "AUTHENTICATE & ENTER PORTAL"
- [ ] Verify the submit button returns to an active state
- [ ] Verify a red error block appears at the top of the form containing the Firebase Auth error message (e.g., "invalid-credential")
- [ ] Verify a red error toast is also emitted

**Expected Result:**

Failed authentication gracefully surfaces actionable feedback to the user.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 7. Responsive / Mobile Testing

### TC-013 — Mobile Viewport Constraints

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the page layout fits without horizontal scrolling
- [ ] Verify the UAE PASS button text and icons align correctly
- [ ] Verify the segmented tab toggle at the top ("VIP Portal" / "Create Pass") sizes proportionally (grid-cols-2)
- [ ] Verify the success toast notification appears correctly aligned at the bottom

**Expected Result:**

The authentication form is legible and easy to operate on narrow mobile screens.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 1 | | | 1 |
| Navigation | 2 | | | 2 |
| Form Validation | 2 | | | 2 |
| Form Interactions| 4 | | | 4 |
| Authentication (Pos) | 2 | | | 2 |
| Authentication (Neg) | 1 | | | 1 |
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
