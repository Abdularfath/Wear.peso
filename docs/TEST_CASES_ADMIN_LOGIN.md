# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Admin Login
- [ ] **Route:** `/admin/login`
- [ ] **Component:** `Login.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Unauthenticated state (Admin)

---

# 1. Page Load & Rendering

### TC-001 — Page loads successfully

- [ ] Open `/admin/login`
- [ ] Verify the page loads without a blank screen
- [ ] Verify the regal emblem lockup and title "Sovereign Atelier Access" are visible
- [ ] Verify the "CLEARANCE REQUIRED • ADMIN ID ONLY" badge is visible
- [ ] Verify the Vault Identity (Email) and Vault Keycode (Password) inputs are visible
- [ ] Verify there are no unexpected console errors

**Expected Result:**

The Admin Login page loads correctly and all required UI elements are rendered exactly as specified in the component.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 2. UI Component Testing

### TC-002 — Password visibility toggle

- [ ] Enter text into the Vault Keycode (Password) input
- [ ] Verify the input text is masked (dots) by default
- [ ] Click the visibility eye icon inside the password field
- [ ] Verify the input text becomes visible and the icon changes to `visibility_off`
- [ ] Click the eye icon again
- [ ] Verify the text is masked again and the icon changes back to `visibility`

**Expected Result:**

The password visibility toggle successfully changes the input type between `password` and `text`.

**Priority:** Low

**Status:** ⬜ Not Tested

---

# 3. Form Validation

### TC-003 — Submit empty form

- [ ] Leave the Vault Identity (Email) and Vault Keycode fields empty
- [ ] Click the "Authenticate & Enter Portal" button
- [ ] Verify HTML5 validation messages appear preventing submission
- [ ] Verify authentication request is not sent to the backend

**Expected Result:**

Required-field HTML5 validation is displayed and invalid submission is prevented locally.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-004 — Submit invalid email format

- [ ] Enter `admin-at-alsultan.com` (missing `@`) in the Email field
- [ ] Enter any password
- [ ] Click the "Authenticate & Enter Portal" button
- [ ] Verify HTML5 email validation prevents submission

**Expected Result:**

The browser prevents submission due to invalid email format.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 4. Positive Scenarios

### TC-005 — Successful login flow

- [ ] Enter a valid registered admin email in the Email field
- [ ] Enter the correct password
- [ ] Click the "Authenticate & Enter Portal" button
- [ ] Verify the button text changes to "Authenticating..." and becomes disabled
- [ ] Verify the authentication request succeeds
- [ ] Verify the user is successfully navigated to `/admin` (or the previous restricted route)
- [ ] Verify the browser history is replaced so clicking 'Back' does not return to the login screen

**Expected Result:**

The user is authenticated, the loading state is shown, and the user is redirected to the Admin Dashboard.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-006 — Successful login with redirect path

- [ ] Attempt to access a protected admin page (e.g., `/admin/products`) while unauthenticated
- [ ] After being redirected to `/admin/login`, enter valid admin credentials
- [ ] Click the submit button
- [ ] Verify that upon success, the user is redirected back to `/admin/products` rather than the default `/admin`

**Expected Result:**

The `location.state.from.pathname` logic successfully redirects the user to their original intended destination.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 5. Negative Scenarios

### TC-007 — Invalid credentials

- [ ] Enter a valid admin email but an incorrect password
- [ ] Click the "Authenticate & Enter Portal" button
- [ ] Verify the loading state appears temporarily
- [ ] Verify the simulated Alert Banner appears with the text "Authentication Protocol Warning" and "Invalid admin credentials or unauthorized terminal."
- [ ] Verify a toast error message appears
- [ ] Verify the user remains on the `/admin/login` page

**Expected Result:**

The backend rejects the credentials, the custom error banner renders, a toast is shown, and the login fails gracefully.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 6. Edge Cases

### TC-008 — Rapid repeated submission

- [ ] Enter valid credentials
- [ ] Rapidly double-click or multi-click the submit button
- [ ] Verify the button immediately disables on the first click
- [ ] Verify only a single authentication request is sent to the backend

**Expected Result:**

The disabled state on `loadingForm` prevents duplicate authentication requests.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 7. Responsive / Mobile Testing

### TC-009 — Mobile layout verification

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the centralized form container (`max-w-md`) fits within the screen without horizontal scrolling
- [ ] Verify the submit button spans the full width of the container
- [ ] Verify the inputs are easily tappable and font sizes remain legible

**Expected Result:**

The login form degrades gracefully on mobile devices and remains fully usable.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 8. Accessibility Testing

### TC-010 — Keyboard navigation

- [ ] Load the page
- [ ] Press `Tab` to navigate through the form
- [ ] Verify focus moves logically: Email Input → Password Input → Visibility Toggle → Submit Button
- [ ] Press `Enter` while focused on the password input to submit the form

**Expected Result:**

The form is completely usable via keyboard navigation.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 9. Security Testing

### TC-011 — Unauthenticated persistence

- [ ] Verify that navigating directly to `/admin/login` does not expose any secure admin data or bypass authentication.
- [ ] Ensure no cookies or local storage tokens are created prior to successful authentication.

**Expected Result:**

The login page acts as a secure boundary.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 10. Connected Page Testing

### TC-012 — Dashboard navigation

- [ ] Complete a successful login (TC-005)
- [ ] Verify the application correctly loads the Dashboard (`/admin`) component
- [ ] Click the browser 'Back' button
- [ ] Verify the user is not returned to the login screen while authenticated (due to `{ replace: true }` usage).

**Expected Result:**

The connection to `/admin` works flawlessly and routing history is maintained cleanly.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 1 | | | 1 |
| Navigation | 0 | | | 0 |
| Forms | 2 | | | 2 |
| Positive | 2 | | | 2 |
| Negative | 1 | | | 1 |
| Edge Cases | 1 | | | 1 |
| Mobile | 1 | | | 1 |
| Accessibility | 1 | | | 1 |
| Security | 1 | | | 1 |
| Connected Pages | 1 | | | 1 |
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
