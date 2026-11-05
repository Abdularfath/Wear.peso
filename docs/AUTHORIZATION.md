# Authorization Strategy

- **Client-Side:** React Router will use Protected Routes based on authentication context. Admin routes will check for 
ole === 'admin'.
- **Backend (Source of Truth):**
  - **Firebase Auth:** Custom Claims will be assigned via a Cloud Function for administrators.
  - **Firestore Security Rules:** 
    - customers: Can only read/write their own document 
equest.auth.uid == userId.
    - orders: Can only read their own orders. Admin can read/write all.
    - products: Public read. Admin write.
    - categories: Public read. Admin write.
