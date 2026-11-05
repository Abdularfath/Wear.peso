# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Account (Sovereign Portal)
- [ ] **Route:** `/account`
- [ ] **Component:** `Account.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Authenticated State (Required)
- [ ] Populated User Profile in Firestore (Pre-condition: Complete Signup flow)
- [ ] Missing User Profile Data in Firestore (Fallback testing)

---

# 1. Page Load & Rendering (Authentication Required)

### TC-001 — Secure Page Access (Authenticated)

- [ ] Log in with a valid user account
- [ ] Navigate to `/account`
- [ ] Verify the page loads successfully without a blank screen
- [ ] Verify the "Sovereign VIP Credential Card" renders at the top
- [ ] Verify there are no unexpected console errors

**Expected Result:**

Authenticated users can securely access their private profile dashboard.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-002 — Dynamic Data Injection

- [ ] Log in with an account that has a known `displayName`, `email`, and `uid`
- [ ] Navigate to `/account`
- [ ] Verify the Patron Name on the VIP card matches the `displayName` (fallback: 'Sovereign Patron')
- [ ] Verify the email matches the `email`
- [ ] Verify the Registry No. matches the first 8 characters of the `uid` uppercase (fallback: '000-DXB')

**Expected Result:**

The UI accurately reflects the `currentUser` context from Firebase Auth.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 2. Firestore Data Fetching

### TC-003 — Firestore Document Rendering (Palate & Estate)

- [ ] Ensure the logged-in user has a document in the `users` Firestore collection containing `selectedPalates` (array) and `estate` (string)
- [ ] Navigate to `/account`
- [ ] Verify the `useEffect` hook correctly fetches and sets `userData`
- [ ] Verify the "Curated Palate Parameters" section lists the specific palates from Firestore
- [ ] Verify the "Dynamic Majlis" card appears under Protocol Residences, rendering the `estate` value (with hyphens replaced by spaces)
- [ ] Verify the "Connoisseur Since" date formats correctly from `userData.createdAt`

**Expected Result:**

The component successfully fetches and renders rich demographic data from Firestore.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-004 — Firestore Fallback States

- [ ] Log in with a user that has **no** `users` document in Firestore
- [ ] Navigate to `/account`
- [ ] Verify the Palate section falls back to the 4 hardcoded defaults (e.g., "Smoky Thyme Notes", "Caramelized Butterscotch")
- [ ] Verify the "Dynamic Majlis" estate block does not render, but the default estates (Palm Jumeirah, DIFC, Abu Dhabi) still do
- [ ] Verify "Connoisseur Since" falls back to 'November 2019'

**Expected Result:**

Missing Firestore data does not break the layout, gracefully degrading to luxury placeholders.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 3. Interactive Mocks & Toasts

### TC-005 — Sommelier Call Button

- [ ] Locate the "Private Master Sommelier" card
- [ ] Click the Call (phone icon) button
- [ ] Verify a success toast appears: "Connecting to Master Sommelier via Encrypted Protocol..."

**Expected Result:**

Action is acknowledged via UI feedback.

**Priority:** Low

**Status:** ⬜ Not Tested

### TC-006 — Add Estate Button

- [ ] Locate the "Protocol Residences & Estates" section
- [ ] Click the "Add Estate" button
- [ ] Verify a toast appears: "Estate management coming soon"

**Expected Result:**

Feature flags / WIP functionality is communicated to the user.

**Priority:** Low

**Status:** ⬜ Not Tested

### TC-007 — Payment Card Options Button

- [ ] Locate the "Emirates NBD World Elite" payment row
- [ ] Click the vertical dots icon button
- [ ] Verify a toast appears: "Payment options management coming soon"

**Expected Result:**

Feature flags / WIP functionality is communicated to the user.

**Priority:** Low

**Status:** ⬜ Not Tested

---

# 4. Navigation Links

### TC-008 — Dashboard Action Links

- [ ] Click "Order History & Lab Archive"
- [ ] Verify navigation to `/account/orders`
- [ ] Click the Back button
- [ ] Click "Calligraphy & Monogram Settings"
- [ ] Verify navigation to `/account/profile`
- [ ] Click the Back button
- [ ] Click "Private Harvest Alerts"
- [ ] Verify navigation to `/account/profile`
- [ ] Click the Back button
- [ ] Click "Direct Concierge Protocol Hotline"
- [ ] Verify navigation to `/concierge`

**Expected Result:**

All internal dashboard routes connect to their respective sub-pages accurately.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 5. Authentication Control

### TC-009 — Logout Flow

- [ ] Scroll to the bottom of the page
- [ ] Click "Sign Out of Sovereign Portal (تسجيل الخروج)"
- [ ] Verify the `logout` function from `useAuth` is called
- [ ] Verify the user is navigated to `/login`
- [ ] Verify the session is destroyed (e.g., attempting to go back to `/account` should trigger a route guard redirect if implemented)

**Expected Result:**

Users can safely terminate their session.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 6. Responsive / Mobile Testing

### TC-010 — Mobile Viewport Reflow

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the "24K Sovereign Privileges" 4-card grid (`grid-cols-2`) displays cleanly without text clipping
- [ ] Verify the VIP Credential Card (Burgundy card) text wraps safely and doesn't cause horizontal scroll
- [ ] Verify the Palate Parameters flex wrap behaves correctly, dropping pills to the next line as needed

**Expected Result:**

The heavily stylized dashboard maintains structural integrity on small screens.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load & Rendering | 2 | | | 2 |
| Data Fetching | 2 | | | 2 |
| Interactive Mocks | 3 | | | 3 |
| Navigation Links | 1 | | | 1 |
| Authentication | 1 | | | 1 |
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
