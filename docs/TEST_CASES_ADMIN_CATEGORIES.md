# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Admin Categories
- [ ] **Route:** `/admin/categories`
- [ ] **Component:** `Categories.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Authenticated state (Admin Role Required)

---

# 1. Page Load & Rendering

### TC-001 — Loading state

- [ ] Navigate to `/admin/categories` on a slow network connection
- [ ] Verify that a gold pulsing circle (`animate-pulse`) is displayed while products and categories fetch
- [ ] Verify the header components ("Categories", "Add Category" button) render immediately

**Expected Result:**

The page shell renders instantly and provides clear loading feedback.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-002 — Populated state and aggregations

- [ ] Navigate to `/admin/categories`
- [ ] Verify the default system categories (Honey, Granola, Dates & Sweets, Gift Coffrets, Spices) are rendered even if they have 0 products
- [ ] Verify custom categories added to Firestore are rendered
- [ ] Verify the "Products" count accurately reflects the number of products assigned to that category
- [ ] Verify the "Total Stock" accurately reflects the sum of all product stock within that category
- [ ] Verify the categories are sorted by product count descending (highest count first)

**Expected Result:**

The category grid dynamically aggregates data from both the `products` and `categories` collections.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 2. Navigation

### TC-003 — Category "View" deep-link

- [ ] Locate the category card for "Honey"
- [ ] Click the "View ->" link on the bottom right of the card
- [ ] Verify the user is navigated to `/admin/products?category=Honey`
- [ ] Verify the destination page loads with the Honey filter pre-applied

**Expected Result:**

The link correctly URL-encodes the category name and routes the user to a pre-filtered products list.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 3. Add Category Modal (Interactions)

### TC-004 — Open and close modal

- [ ] Click the "Add Category" button in the header
- [ ] Verify the "Add New Category" modal appears centered with a backdrop overlay
- [ ] Click the "X" close button in the top right
- [ ] Verify the modal closes
- [ ] Re-open the modal, click the "Cancel" button
- [ ] Verify the modal closes

**Expected Result:**

The modal state is easily toggled without trapping the user.

**Priority:** Medium

**Status:** ⬜ Not Tested

### TC-005 — Auto-slug generation

- [ ] Open the Add Category modal
- [ ] Type `Royal Saffron 100%` into the "Category Name" input
- [ ] Verify the "Category Slug" input automatically populates with `royal-saffron-100-`
- [ ] Verify that special characters are stripped and spaces are replaced with hyphens

**Expected Result:**

The form assists the user by auto-generating URL-safe slugs.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-006 — Manual slug override

- [ ] Open the Add Category modal
- [ ] Type `Dates` in the Name field (Slug auto-generates to `dates`)
- [ ] Manually type `premium-dates` into the Slug field
- [ ] Type ` Sweets` at the end of the Name field (so it becomes `Dates Sweets`)
- [ ] Verify the Slug field remains `premium-dates` and does not get overwritten because it was manually altered

**Expected Result:**

Once a user manually edits the slug, the auto-generator respects their manual override.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 4. Form Validation & Submissions

### TC-007 — Submit empty modal form

- [ ] Open the Add Category modal
- [ ] Leave the fields empty
- [ ] Click "Save Category"
- [ ] Verify HTML5 required-field validation tooltips prevent submission
- [ ] Verify no backend request is fired

**Expected Result:**

Form submission requires both Name and Slug.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-008 — Successful category creation

- [ ] Open the Add Category modal
- [ ] Enter a unique valid Name (e.g., `Accessories`)
- [ ] Allow the slug to auto-generate (`accessories`)
- [ ] Click "Save Category"
- [ ] Verify the button text changes to "Saving..." and shows a spinner
- [ ] Verify the button and inputs become disabled during submission
- [ ] Verify a success toast appears: "Category added successfully"
- [ ] Verify the modal closes automatically
- [ ] Verify the new category appears immediately in the grid with a count of `0`

**Expected Result:**

The `addCategory` hook successfully pushes to Firestore and the UI updates reactively.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 5. Negative Scenarios

### TC-009 — Category creation failure

- [ ] Force the `addCategory` hook to fail (e.g., throttle network and drop connection)
- [ ] Attempt to create a category
- [ ] Verify a red error toast appears: "Failed to add category" (or specific error)
- [ ] Verify the modal remains open
- [ ] Verify the form elements become re-enabled, allowing the user to retry

**Expected Result:**

The user is notified of the failure and their input is not lost, allowing for a retry.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 6. Responsive / Mobile Testing

### TC-010 — Mobile grid & modal verification

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the category grid collapses from 2 columns (`sm:grid-cols-2`) into a single column (`grid-cols-1`)
- [ ] Verify the header "Add Category" button remains fully visible and tappable
- [ ] Open the modal
- [ ] Verify the modal width spans the mobile screen with appropriate padding and does not cause horizontal scrolling

**Expected Result:**

The category management interface is fully optimized for mobile operations.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 2 | | | 2 |
| Navigation | 1 | | | 1 |
| Modal UI/UX | 3 | | | 3 |
| Form Validation | 2 | | | 2 |
| Negative | 1 | | | 1 |
| Edge Cases | 0 | | | 0 |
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
