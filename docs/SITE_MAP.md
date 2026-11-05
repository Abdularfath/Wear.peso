# AL SULTAN LUXE — COMPLETE APPLICATION SITE MAP

Document Version: 1.0
Generated On: October 6, 2026
Application: Al Sultan Luxe Web Store
Environment Analyzed: Development/Local Repository
Source of Truth: Source Code (`src/`, `package.json`)

> This document represents the application architecture discovered from the current codebase. It should be regenerated/updated when routes, screens, services, or major data flows change.

## Table of Contents
1. Application Overview
2. High-Level Hybrid Architecture
3. Customer-Facing Site Map
4. Customer Route Map
5. Admin Site Map
6. Admin Route Map
7. Authentication Map
8. Commerce Flow Map
9. Firebase Architecture Map
10. Data Architecture Map
11. Component Dependency Map
12. Cross-Page Dependency Map
13. Broken / Suspicious Connections
14. Documentation vs Implementation Differences
15. Architectural Observations

---

## 1. Application Overview
Al Sultan Luxe is a hybrid e-commerce platform built as a Single Page Application (SPA) using React (Vite). It serves both Sovereign Patrons (customers) and Store Operations (admins) from the exact same codebase, utilizing Firebase for backend services (Auth, Firestore) and local context for rapid client state management.

---

## 2. High-Level Hybrid Architecture
```mermaid
flowchart TD
    Customer["Customer"]
    Admin["Admin / Staff"]

    Customer --> Storefront["Customer Storefront"]
    Admin --> AdminPortal["Admin Portal"]

    Storefront --> React["React SPA"]
    AdminPortal --> React

    React --> Auth["Firebase Authentication"]
    React --> Contexts["React Context (Cart, Wishlist, Auth)"]
    
    Contexts --> LocalStorage["Local Storage (Cart, Wishlist)"]
    React --> Hooks["Custom Hooks (Data Access)"]
    
    Hooks --> Firestore["Cloud Firestore"]
```

---

## 3. Customer-Facing Site Map

### Home
- **Route:** `/`
- **Component:** `Home.jsx`
- **Auth Required:** No
- **Major Connections:** `/collections`, `/gift-box`, `/concierge`, `/products/:id`

### Collections / Catalog
- **Route:** `/collections`
- **Component:** `Collections.jsx`
- **Auth Required:** No
- **Data Source:** `useProducts` (Firestore `products`)

### Product Details
- **Route:** `/products/:id`
- **Component:** `ProductDetail.jsx`
- **Auth Required:** No
- **Data Source:** `useProducts` (Firestore `products`)

### Authentication
- **Routes:** `/login`, `/signup`
- **Components:** `Login.jsx`, `Signup.jsx`
- **Auth Required:** No (Redirects to account if already authenticated)
- **Data Source:** `useAuth`, Firebase Auth

### Cart & Checkout
- **Routes:** `/cart`, `/checkout`
- **Components:** `Cart.jsx`, `Checkout.jsx`
- **Auth Required:** Checkout requires Authentication (`ProtectedRoute`)
- **Data Source:** `CartContext` (LocalStorage), `useOrders` (Firestore)

### Account Dashboard
- **Route:** `/account`
- **Component:** `Account.jsx`
- **Auth Required:** Yes
- **Data Source:** `useAuth`, Firestore `users`

---

## 4. Customer Route Map

| Screen | Route | Component | Required Role | Auth | Parent/Layout |
|---|---|---|---|---|---|
| Home | `/` | `Home.jsx` | None | No | CustomerLayout |
| Collections | `/collections` | `Collections.jsx` | None | No | CustomerLayout |
| Product Details | `/products/:id` | `ProductDetail.jsx`| None | No | CustomerLayout |
| Cart | `/cart` | `Cart.jsx` | None | No | CustomerLayout |
| Login | `/login` | `Login.jsx` | None | No | CustomerLayout |
| Signup | `/signup` | `Signup.jsx` | None | No | CustomerLayout |
| Wishlist | `/wishlist` | `Wishlist.jsx` | None | No | CustomerLayout |
| Concierge | `/concierge` | `Concierge.jsx` | None | No | CustomerLayout |
| Gift Box | `/gift-box` | `GiftBox.jsx` | None | No | CustomerLayout |
| Checkout | `/checkout` | `Checkout.jsx` | None | Yes | ProtectedRoute |
| Account | `/account` | `Account.jsx` | None | Yes | ProtectedRoute |
| Profile | `/account/profile` | `ProfileEdit.jsx`| None | Yes | ProtectedRoute |
| Orders | `/account/orders` | `OrderHistory.jsx`| None | Yes | ProtectedRoute |
| Order Success | `/account/orders/:id`| `OrderSuccess.jsx`| None | Yes | ProtectedRoute |
| Addresses | `/account/addresses`| `Addresses.jsx` | None | Yes | ProtectedRoute |

---

## 5. Admin Site Map

### Admin Dashboard
- **Route:** `/admin`
- **Component:** `Dashboard.jsx`
- **Major Connections:** `/admin/orders`, `/admin/products`

### Products Management
- **Route:** `/admin/products`
- **Component:** `Products.jsx`
- **Connections:** `/admin/products/edit/:id?`

### Order Management
- **Route:** `/admin/orders`
- **Component:** `Orders.jsx`
- **Connections:** `/admin/orders/:id`

---

## 6. Admin Route Map

| Screen | Route | Component | Required Role | Auth | Parent/Layout |
|---|---|---|---|---|---|
| Admin Login | `/admin/login` | `Login.jsx` | None | No | None |
| Dashboard | `/admin` | `Dashboard.jsx` | `admin` | Yes | AdminLayout |
| Products | `/admin/products` | `Products.jsx` | `admin` | Yes | AdminLayout |
| Product Edit | `/admin/products/edit/:id?` | `ProductEdit.jsx`| `admin` | Yes | AdminLayout |
| Categories | `/admin/categories`| `Categories.jsx` | `admin` | Yes | AdminLayout |
| Customers | `/admin/customers` | `Customers.jsx` | `admin` | Yes | AdminLayout |
| Orders | `/admin/orders` | `Orders.jsx` | `admin` | Yes | AdminLayout |
| Order Details | `/admin/orders/:id`| `OrderDetail.jsx` | `admin` | Yes | AdminLayout |

---

## 7. Authentication Map

```mermaid
sequenceDiagram
    participant User
    participant Component
    participant AuthContext
    participant Firebase
    participant Firestore
    
    User->>Component: Submits Form (Login/Signup)
    Component->>AuthContext: login() / signup()
    AuthContext->>Firebase: signInWithEmailAndPassword / createUserWithEmailAndPassword
    Firebase-->>AuthContext: userCredential
    AuthContext->>Firestore: getDoc/setDoc (users collection)
    Firestore-->>AuthContext: user data & role
    AuthContext-->>Component: Session Active
```

---

## 8. Commerce Flow Map

```text
Home / Catalog
 ↓
Product Details
 ↓
Add to Cart (LocalStorage via CartContext)
 ↓
Checkout (Requires Auth)
 ↓
Create Order (Firestore via useOrders)
 ↓
Order Success (/account/orders/:id)
```
*Note: Payment processing is completely localized currently. No external payment provider (Stripe, Razorpay, etc.) was identified in the implementation codebase.*

---

## 9. Firebase Architecture Map

| Feature | Firebase Resource | Operation | Access Layer |
|---|---|---|---|
| Products | Firestore (`products`) | Read/Write | `useProducts` |
| Categories | Firestore (`categories`) | Read/Write | `useCategories` |
| Orders | Firestore (`orders`) | Read/Write | `useOrders` |
| Users | Firestore (`users`) | Read/Write | `AuthContext`, `useCustomers`, `useProfile` |
| Authentication | Firebase Auth | Login/Signup | `AuthContext` |

---

## 10. Data Architecture Map (Firestore)

| Collection | Used By | Purpose |
|---|---|---|
| `users` | Customers, Admins | Stores customer profiles, preferred estates, palate preferences, and admin roles. |
| `products` | Catalog, Admin | Product inventory, pricing, metadata. |
| `categories` | Catalog, Admin | Groupings of products (e.g., Honey, Accessories). |
| `orders` | Checkout, Admin | Records of placed orders and fulfillment status. |

*Note: Carts and Wishlists are entirely local (LocalStorage) and not persisted to Firestore collections.*

---

## 11. Component Dependency Map

**Layouts:**
- `CustomerLayout.jsx` wraps the Navbar and dynamic Outlet contents for all non-admin routes.
- `AdminLayout.jsx` wraps the admin sidebar and dashboard features.

**Hooks Engine:**
- Page components explicitly depend on localized hooks (`useProducts`, `useOrders`, `useCustomers`, `useCategories`) which natively wrap Firestore transactions.

---

## 12. Cross-Page Dependency Map

| Source | Element | Destination | Verified |
|---|---|---|---|
| Home | CTA Buttons | `/collections`, `/gift-box`, `/products/:id` | YES |
| Navbar | Links | `/account`, `/cart`, `/wishlist`, `/concierge` | YES |
| ProductDetail | Add to Cart | Local Context State | YES |
| ProductDetail | Buy Now | `/checkout` | YES |
| Cart | Proceed | `/checkout` | YES |
| Checkout | Place Order | `/account/orders/:id` (Success) | YES |
| Admin Dashboard| Links | `/admin/orders`, `/admin/products` | YES |

---

## 13. Broken / Suspicious Connections

- ⚠️ **Payment Gateway Validation:** No real payment gateway integration exists in `Checkout.jsx`. Orders are created directly on the client side without secure server-side validation.
- ⚠️ **Order Success Routing Overlap:** The customer is routed to `/account/orders/:id` immediately after checkout. This path acts as the 'success' screen, but its namespace collides with the standard 'Order History Detail' flow.
- ⚠️ **Missing Cloud Functions:** There are no `functions/` serverless scripts mapped for secure processing of payments, email dispatches, or inventory reservation. Everything is client-driven.
- ⚠️ **Static Links in Account Dash:** UI buttons inside `Account.jsx` (such as "Add Estate" and "Card Options") do not possess workflows; they only trigger "coming soon" toast alerts.

---

## 14. Documentation vs Implementation Differences

### Route Mismatches
**Documentation:** `SCREEN_INVENTORY.md` lists the admin product edit route as `/admin/products/:productId/edit`.
**Actual Code:** `App.jsx` implements this as `/admin/products/edit/:id?`.

**Documentation:** `SCREEN_INVENTORY.md` lists the order success page as `/checkout/success/:orderId`.
**Actual Code:** `App.jsx` routes this via `/account/orders/:id` pointing to the `OrderSuccess.jsx` component.

### Architecture Mismatches
**Documentation:** Suggests Cloud Functions (`ARCHITECTURE.md`) handle payments and secure order validations.
**Actual Code:** No cloud functions are deployed or mapped in the client logic. Orders are pushed straight from the frontend browser client into Firestore via the `useOrders` hook.

---

## 15. Architectural Observations

### Verified Facts
- The application effectively utilizes a hybrid SPA architecture, completely isolating the Customer and Admin interfaces using `react-router-dom` layouts.
- Role-based security is strictly enforced on the frontend via `ProtectedRoute.jsx` analyzing the Firebase user profile role.
- Data access is cleanly abstracted through custom React hooks.

### Potential Issues
- **Local State Over-Reliance:** `CartContext` and `WishlistContext` rely exclusively on browser `localStorage`. A patron logging in on a different device will not retain their cart or wishlist. This creates friction for a luxury e-commerce brand.
- **Client-Side Ordering Vulnerability:** Trusting the client to push orders directly to Firestore is a severe security risk in an e-commerce context. Order pricing could theoretically be tampered with prior to submission.

### Recommendations
1. **Migrate Cart/Wishlist to Firestore:** Construct `carts` and `wishlists` collections bound to the user's `uid` to ensure persistence across all devices.
2. **Implement Cloud Functions Checkout:** Order creation and payment processing must be offloaded to secure Firebase Cloud Functions.
