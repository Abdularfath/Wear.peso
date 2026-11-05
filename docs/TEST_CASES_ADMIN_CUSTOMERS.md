# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Admin Customers
- [ ] **Route:** `/admin/customers`
- [ ] **Component:** `Customers.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Authenticated state (Admin Role Required)

---

# 1. Page Load & Rendering

### TC-001 — Loading state

- [ ] Navigate to `/admin/customers` on a slow network connection
- [ ] Verify that a gold pulsing circle (`animate-pulse`) is displayed in the center while customer data fetches
- [ ] Verify the header components ("Customers CRM" badge) and the Search/Filter bar render immediately

**Expected Result:**

The page frame renders instantly to provide context, followed by the loading indicator.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-002 — Populated state and list rendering

- [ ] Navigate to `/admin/customers`
- [ ] Verify the list of customer cards is displayed
- [ ] Verify each card displays: an avatar with the first letter of the email, the customer UID, the current Role badge, Email address, and Joined Date
- [ ] Verify the default sort order correctly displays the newest users first

**Expected Result:**

The customer directory correctly lists all users from Firestore.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 2. Search & Filter Interactions

### TC-003 — Search by Email

- [ ] Click into the "Search by email or ID..." input field
- [ ] Type a partial or exact email address of a known customer
- [ ] Verify the customer list instantly filters to show only matching results (case-insensitive)
- [ ] Verify the "X" (clear) icon button appears in the input field

**Expected Result:**

The client-side search efficiently isolates specific users by email.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-004 — Search by UID

- [ ] Clear any previous search
- [ ] Paste a known Firebase UID into the search field
- [ ] Verify the customer list filters to show the exact matching user

**Expected Result:**

The search handles internal identifiers for backend cross-referencing.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-005 — Clear Search

- [ ] Enter a search term so the "X" button appears
- [ ] Click the "X" button
- [ ] Verify the input clears and the list returns to its unfiltered state

**Expected Result:**

Search filter easily resets.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-006 — Role Filter dropdown

- [ ] Click the Role filter dropdown (default: "All Roles")
- [ ] Select "Admins"
- [ ] Verify the list updates to show exclusively users with the "ADMIN" badge
- [ ] Select "Customers"
- [ ] Verify the list updates to show exclusively users with the "CUSTOMER" badge
- [ ] Select "All Roles" to reset

**Expected Result:**

Role filtering isolates the exact user cohorts requested.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-007 — Sort Order permutations

- [ ] Click the Sort Order dropdown (default: "Newest First")
- [ ] Select "Oldest First" and verify the list reverses date order
- [ ] Select "Email (A-Z)" and verify alphabetical sorting
- [ ] Select "Email (Z-A)" and verify reverse alphabetical sorting

**Expected Result:**

All four sort modes correctly order the visible `filteredCustomers` array.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 3. Form Actions & Destructive Operations

### TC-008 — Cancel Role Toggle

- [ ] Locate a user card with the "CUSTOMER" role
- [ ] Click the "CUSTOMER" role badge
- [ ] Verify a native browser `window.confirm` dialog appears asking: "Change role to admin?"
- [ ] Click "Cancel"
- [ ] Verify the user remains a "CUSTOMER" and no backend request is fired

**Expected Result:**

Accidental clicks do not mutate security roles.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-009 — Confirm Role Toggle (Promote/Demote)

- [ ] Click the role badge on a non-critical test user account
- [ ] Click "OK" in the confirmation dialog
- [ ] Verify the `updateCustomerRole` hook executes
- [ ] Verify the UI instantly updates the badge color (e.g., green CUSTOMER to red ADMIN)

**Expected Result:**

The admin can successfully promote or demote users directly from the CRM UI.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-010 — Cancel Customer Deletion

- [ ] Click the delete (trash) icon on a customer card
- [ ] Verify a confirmation dialog appears: "Are you sure you want to remove this customer record?"
- [ ] Click "Cancel"
- [ ] Verify the customer remains in the list

**Expected Result:**

Deletion is safely aborted.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-011 — Confirm Customer Deletion

- [ ] Click the delete (trash) icon on a disposable test user account
- [ ] Click "OK"
- [ ] Verify the `deleteCustomer` hook executes
- [ ] Verify the customer card is permanently removed from the UI

**Expected Result:**

The user is completely deleted from the Firestore registry.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 4. Empty States

### TC-012 — No search results state

- [ ] Type a random string that does not match any user (e.g., `nobody@nonexistent.com`)
- [ ] Verify the list disappears and the "No Customers Found" empty state renders
- [ ] Verify the message states "We could not find any records matching your query."

**Expected Result:**

The user receives clear feedback when a search yields zero matches.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-013 — Completely empty database state

- [ ] Using an empty test database environment
- [ ] Navigate to `/admin/customers`
- [ ] Verify the "Empty Directory" state renders
- [ ] Verify the message states "There are currently no customers in the database."

**Expected Result:**

The component gracefully handles a virgin database state.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 5. Responsive / Mobile Testing

### TC-014 — Mobile layout constraints

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the Search and Filter bar stacks vertically (Input on top, dropdowns below)
- [ ] Verify the two dropdowns (Role, Sort) allow horizontal scrolling if they exceed viewport width (`overflow-x-auto no-scrollbar`)
- [ ] Verify the long email addresses inside the customer cards truncate cleanly without blowing out the card width

**Expected Result:**

The CRM is fully functional on mobile devices for on-the-go management.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 2 | | | 2 |
| Search/Filters | 5 | | | 5 |
| Interactions (Role/Delete)| 4 | | | 4 |
| Empty States | 2 | | | 2 |
| Edge Cases | 0 | | | 0 |
| Mobile | 1 | | | 1 |
| Accessibility | 0 | | | 0 |
| Security | 0 | | | 0 |
| Connected Pages | 0 | | | 0 |
| **Total** | **14**| | | **14**|

## Final Status

- [ ] All critical test cases passed
- [ ] All high-priority test cases passed
- [ ] No blocking defects
- [ ] Mobile testing completed
- [ ] Regression testing completed

## Defects Discovered

| ID | Test Case | Severity | Description | Status |
|---|---|---|---|---|
