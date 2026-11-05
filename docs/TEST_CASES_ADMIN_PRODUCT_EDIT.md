# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Admin Product Edit / Create
- [ ] **Route:** `/admin/products/edit/:id?`
- [ ] **Component:** `ProductEdit.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Authenticated state (Admin Role Required)

---

# 1. Page Load & Rendering

### TC-001 — Load "Create" mode

- [ ] Navigate to `/admin/products/edit` (without ID parameter)
- [ ] Verify the header displays "New Product" and "Create Product"
- [ ] Verify all form fields are initially empty or set to their default values (e.g., status is "Published", VIP is unchecked)
- [ ] Verify the "+ Create Product" buttons are visible

**Expected Result:**

The page loads in creation mode with a clean state.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-002 — Load "Edit" mode (Valid ID)

- [ ] Navigate to `/admin/products/edit/<VALID_PRODUCT_ID>`
- [ ] Verify the initial loading spinner appears while data is fetching
- [ ] Verify the header displays "Edit Mode" and "Edit Product"
- [ ] Verify the SKU badge is visible in the top left header
- [ ] Verify all form fields are populated with the correct data from the database
- [ ] Verify the image preview renders if the product has an `imageUrl`

**Expected Result:**

The page loads in edit mode and successfully populates the form with existing data.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-003 — Load "Edit" mode (Invalid ID)

- [ ] Navigate to `/admin/products/edit/INVALID_ID_999`
- [ ] Verify the initial loading spinner appears
- [ ] Verify a red error banner renders stating "Product not found"
- [ ] Verify form fields remain disabled or empty

**Expected Result:**

The application handles missing records gracefully without crashing.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 2. Navigation

### TC-004 — Discard changes / Back navigation

- [ ] While on the form, click the "Back (Products)" arrow in the top left
- [ ] Verify navigation to `/admin/products`
- [ ] Re-enter the form, click the "Discard" button in the top right
- [ ] Verify navigation to `/admin/products`

**Expected Result:**

Both navigation vectors successfully route the user away from the form without saving.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 3. Image Upload Testing

### TC-005 — Valid image upload

- [ ] Click the "Upload Decanter Photography" zone
- [ ] Select a valid JPG/PNG file under 20MB
- [ ] Verify the local preview appears immediately
- [ ] Verify the spinner overlay appears while the file uploads to Cloudinary
- [ ] Verify a "Image uploaded successfully" toast appears upon completion
- [ ] Verify the spinner disappears and the preview remains

**Expected Result:**

The image is successfully uploaded to the CDN and the URL is captured in state.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-006 — Invalid image upload (File too large)

- [ ] Click the upload zone and select an image larger than 20MB
- [ ] Verify an error toast appears stating "Maximum image size is 20 MB" with a link to compresspng.com
- [ ] Verify the upload to Cloudinary does not trigger

**Expected Result:**

Client-side size validation successfully prevents large file uploads.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 4. Form Validation & Negative Scenarios

### TC-007 — Missing required HTML5 fields

- [ ] Ensure Name, SKU, Category, Selling Price, and Current Stock are empty
- [ ] Click "Create Product"
- [ ] Verify the browser's native HTML5 validation tooltips prevent submission

**Expected Result:**

Form cannot be submitted without core identifying data.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-008 — Discount price greater than selling price

- [ ] Enter all required fields
- [ ] Enter Selling Price: `100`
- [ ] Enter Discount Price: `150`
- [ ] Click submit
- [ ] Verify an error toast appears: "Discount Price must be less than Selling Price"
- [ ] Verify the backend request is not fired

**Expected Result:**

Custom logic prevents illogical discount pricing.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-009 — Invalid discount dates

- [ ] Enter all required fields
- [ ] Enter Discount Price: `90`
- [ ] Set Discount Start Date to tomorrow
- [ ] Set Discount End Date to today (before start date)
- [ ] Click submit
- [ ] Verify an error toast appears: "Discount Start Date must be before or equal to End Date"
- [ ] Verify the backend request is not fired

**Expected Result:**

Custom logic prevents invalid promotional windows.

**Priority:** High

**Status:** ⬜ Not Tested

---

# 5. Positive Scenarios

### TC-010 — Successfully Create Product

- [ ] Load the page in Create mode
- [ ] Fill all required fields with valid data
- [ ] Upload a valid image
- [ ] Click "Create Product"
- [ ] Verify the button text changes to "Saving..." and the form disables
- [ ] Verify a success toast appears: "Product created successfully"
- [ ] Verify automatic navigation to `/admin/products`
- [ ] Check the products list to verify the new product appears

**Expected Result:**

The end-to-end creation flow works seamlessly and writes to Firestore.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-011 — Successfully Update Product

- [ ] Load the page in Edit mode for an existing product
- [ ] Change the Product Title and increase the Selling Price
- [ ] Toggle the VIP Access checkbox
- [ ] Click "Save Changes"
- [ ] Verify a success toast appears: "Product updated successfully"
- [ ] Verify automatic navigation to `/admin/products`
- [ ] Check the products list to verify the changes were saved

**Expected Result:**

The `updateProduct` hook successfully mutates existing data in Firestore.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 6. Edge Cases & States

### TC-012 — Disabled form states during submission

- [ ] Initiate a product creation with valid data
- [ ] While the "Saving..." state is active (or throttle network to observe it)
- [ ] Verify ALL inputs, selects, textareas, and buttons are disabled (`disabled={isFormDisabled}`)
- [ ] Verify the image upload input is disabled

**Expected Result:**

The user cannot modify data or re-trigger actions while a transaction is in progress.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 7. Responsive / Mobile Testing

### TC-013 — Mobile layout & wrapping

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the 12-column grid collapses into a single column (stacking `lg:col-span-7` and `lg:col-span-5`)
- [ ] Verify the top header buttons ("Products", "Discard", "Save Changes") wrap gracefully or remain tappable without horizontal scrolling
- [ ] Verify the bottom "Save Changes" button spans full width on mobile (`w-full`)

**Expected Result:**

The complex form remains fully accessible on mobile devices.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load | 3 | | | 3 |
| Navigation | 1 | | | 1 |
| Image Upload | 2 | | | 2 |
| Form Validation | 3 | | | 3 |
| Positive (CRUD) | 2 | | | 2 |
| Edge Cases | 1 | | | 1 |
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
