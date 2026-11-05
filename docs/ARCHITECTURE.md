# Architecture

## Frontend
- **Framework:** React (Vite or Create React App)
- **Styling:** Vanilla CSS & Tailwind (as currently used in HTML)
- **Routing:** React Router DOM (v6)
- **State Management:** React Context (for Cart, Auth, Toast/Notifications) - avoiding Redux if possible to keep it simple.

## Backend (Firebase)
- **Authentication:** Firebase Auth (Email/Password).
- **Database:** Cloud Firestore.
- **Storage:** Firebase Storage (Product images, variants).
- **Serverless Logic:** Firebase Cloud Functions (for payments, secure order validation, admin role management).
- **Hosting:** Firebase Hosting.

## Single Application Strategy
The admin and user portals will be built as a single React SPA with segregated routing (/admin/* and /*). This avoids duplicating the design system, utilities, Firebase initialization, and authentication logic.
