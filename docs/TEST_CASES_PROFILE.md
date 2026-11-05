# Al Sultan Luxe — User Test Cases

## Page Information

- [ ] **Page:** Profile Edit
- [ ] **Route:** `/account/profile`
- [ ] **Component:** `ProfileEdit.jsx`

---

## Test Environment

- [ ] Desktop
- [ ] Mobile
- [ ] Tablet
- [ ] Authenticated State (Required)
- [ ] Network connection active (for Cloudinary image upload)

---

# 1. Page Load & Rendering (Authentication Required)

### TC-001 — Initial Render & Loading State

- [ ] Throttle network speed
- [ ] Navigate to `/account/profile`
- [ ] Verify the loading spinner (`bg-gold-burnished animate-pulse`) displays while `profile` data is fetching
- [ ] Verify the page content renders correctly once `loading` is false
- [ ] Verify the "Back to VIP Portal" link routes to `/account`

**Expected Result:**

The page safely handles asynchronous data retrieval before rendering the edit form.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-002 — Form Pre-fill (Data Hydration)

- [ ] Ensure the logged-in user has existing profile data (e.g., `displayName`, `phone`, `honorific`)
- [ ] Navigate to `/account/profile`
- [ ] Verify the "Protocol Honorific" button matching the user's data is highlighted
- [ ] Verify the "Full Protocol Name" input is populated
- [ ] Verify the "Diplomatic Mobile" input is populated
- [ ] Verify the "Private Dossier Email" is populated and marked as disabled
- [ ] Verify the Profile Portrait renders either the `photoURL` image or the correct initials fallback

**Expected Result:**

The React state correctly hydrates from the `useProfile` context hook.

**Priority:** Critical

**Status:** ⬜ Not Tested

---

# 2. Image Upload (Cloudinary Integration)

### TC-003 — Successful Image Upload

- [ ] Locate the "Change Seal / Portrait" camera icon button
- [ ] Select a valid image file (e.g., `.jpg`, < 2MB)
- [ ] Verify the loading spinner appears over the portrait (`uploading` state)
- [ ] Wait for upload to complete
- [ ] Verify the portrait image updates to the new uploaded image
- [ ] Verify the `updateProfileData` hook was called to persist the URL

**Expected Result:**

Users can successfully upload and persist a new profile image.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-004 — Image Upload Validation (Size & Type)

- [ ] Locate the "Change Seal / Portrait" camera icon button
- [ ] Attempt to upload a non-image file (e.g., `.pdf` or `.txt`)
- [ ] Verify the browser `alert` triggers: "Please upload an image file"
- [ ] Attempt to upload an image larger than 2MB
- [ ] Verify the browser `alert` triggers: "Image must be less than 2MB"
- [ ] Verify the `uploading` state does not hang indefinitely

**Expected Result:**

Client-side validation prevents invalid files from hitting the Cloudinary API.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 3. Form Interactions & State Updates

### TC-005 — Text Inputs & Toggles

- [ ] Modify the "Full Protocol Name" input
- [ ] Modify the "Diplomatic Mobile" input
- [ ] Click a different "Protocol Honorific" (e.g., "Sheikh")
- [ ] Click a different "Preferred Calligraphic Hand" (e.g., "Classic Thuluth")
- [ ] Toggle the "Velvet Keepsake Casket" checkbox
- [ ] Toggle the "Sovereign Face ID / Biometric Active" checkbox
- [ ] Verify the UI immediately reflects all changes (e.g., buttons change color, checkboxes slide)

**Expected Result:**

All controlled components successfully bind to their respective React state variables.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-006 — Disabled/Mocked Inputs

- [ ] Attempt to edit the "Private Dossier Email" input
- [ ] Verify the input is disabled and ignores interaction
- [ ] Locate the "Active Sensory Notes" checkboxes
- [ ] Click on them
- [ ] Verify they are purely visual/mocked and do not throw errors (as they lack `onChange` handlers)

**Expected Result:**

Read-only and mocked sections do not disrupt the user experience or throw React warnings.

**Priority:** Low

**Status:** ⬜ Not Tested

---

# 4. Form Submission (Save Profile)

### TC-007 — Successful Save Flow

- [ ] Make modifications to the name, honorific, and calligraphy preferences
- [ ] Scroll to the bottom Action Buttons section
- [ ] Click "SAVE PATRON DOSSIER"
- [ ] Verify the button text changes to "SAVING..." and becomes disabled
- [ ] Verify the custom interactive toast slides up from the bottom ("Patron Dossier Updated")
- [ ] Verify the toast disappears after exactly 3 seconds
- [ ] Refresh the page
- [ ] Verify the changes persisted to the database

**Expected Result:**

The user's profile updates are successfully sent to the backend and visually confirmed.

**Priority:** Critical

**Status:** ⬜ Not Tested

### TC-008 — Save Failure Handling

- [ ] Force a network failure or permission error
- [ ] Click "SAVE PATRON DOSSIER"
- [ ] Verify the button text returns to "SAVE PATRON DOSSIER" (not stuck on loading)
- [ ] Verify a `react-hot-toast` error message appears
- [ ] Verify a native browser `alert()` appears with the error message
- [ ] Verify the custom success toast does *not* appear

**Expected Result:**

Errors are caught, loading states are reset, and the user is informed of the failure.

**Priority:** High

**Status:** ⬜ Not Tested

### TC-009 — Discard Changes

- [ ] Make modifications to the form
- [ ] Scroll to the bottom Action Buttons section
- [ ] Click "Discard Changes • إلغاء التغييرات"
- [ ] Verify the user is navigated back to `/account` without saving

**Expected Result:**

Users can safely abort their editing session.

**Priority:** Medium

**Status:** ⬜ Not Tested

---

# 5. Responsive / Mobile Testing

### TC-010 — Mobile Viewport Reflow

- [ ] Resize viewport to `375px` (Mobile)
- [ ] Verify the "Preferred Calligraphic Hand" grid (`grid-cols-2`) displays clearly; if text wraps, ensure it doesn't break out of the button container
- [ ] Verify the "Protocol Honorific" pill buttons wrap to a new line gracefully (`flex-wrap`)
- [ ] Verify the custom success toast is perfectly centered and visible on a narrow screen

**Expected Result:**

The dense settings dashboard remains legible and interactive on mobile devices.

**Priority:** High

**Status:** ⬜ Not Tested

---

# Test Summary

| Category | Total | Passed | Failed | Not Tested |
|---|---:|---:|---:|---:|
| Page Load/Hydration | 2 | | | 2 |
| Image Upload | 2 | | | 2 |
| Form Interactions | 2 | | | 2 |
| Save Flow | 3 | | | 3 |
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
