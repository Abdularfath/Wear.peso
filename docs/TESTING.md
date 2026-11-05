# Testing Strategy

- **E2E Browser Verification:** Manual testing of full customer flow and admin fulfillment flow.
- **Firebase Emulator:** Use local emulators for testing Firestore rules and Cloud Functions safely before deployment.
- **Role Verification:** Test that a customer cannot access /admin and cannot read the orders collection entirely via Firestore console/API.
