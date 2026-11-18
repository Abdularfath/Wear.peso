# ZSW Watches (`dev1.1`) — Complete File-by-File Guide, Security & Scalability Report

**Repository:** `https://github.com/Abdularfath/zsw_watches.dev.git` (Branch: `dev1.1`)  
**Active Firebase Backend:** `zsw-watches-dev1-1` (`ZSW Watches dev1-1`, Firestore `nam5`)  
**Audit Scope:** All **193** existing project files across root (`16`), `src/` (`66`), `functions/` (`2`), `scripts/` (`25`), `docs/` (`38`), and `public/` (`46`) — read-only code audit with zero application code modifications.

---

## Part 1: High-Level Architecture

```mermaid
flowchart TD
    Browser["Customer & Admin Browser (React 19 + Vite 8 + Tailwind 3.4)"]
    Router["src/App.jsx (React Router 7 + React.lazy Code Splitting)"]
    Contexts["Contexts (StoreConfig, Localization, Auth, Cart, Wishlist)"]
    Hooks["Custom Data Hooks (useProducts, useOrders, useSiteContent, etc.)"]
    FBAuth["Firebase Auth (zsw-watches-dev1-1)"]
    FS["Cloud Firestore (nam5 + Hardened firestore.rules)"]
    FBFunc["Firebase Cloud Functions (functions/index.js)"]
    Stripe["Stripe API (PaymentIntents & Webhooks)"]
    Cloudinary["Cloudinary CDN (f_auto, q_auto Media)"]
    Hosting["Firebase Hosting (Immutable Cache Headers)"]

    Browser --> Router
    Router --> Contexts
    Contexts --> Hooks
    Hooks --> FBAuth
    Hooks --> FS
    Hooks --> Cloudinary
    Browser --> Hosting
    Browser -. "Production Payment Flow" .-> FBFunc
    FBFunc --> FS
    FBFunc --> Stripe
    Stripe -. "Signed Webhook" .-> FBFunc
```

---

## Part 2: How Code Security Has Been Increased

Git history (`0d3221f`, `99b99f0`, `5d7edc9`, `8c1c415`) reveals major, deliberate security upgrades that moved the codebase from an open prototype to a hardened production-oriented architecture.

### 1. Firestore Security Rules Hardening (`5d7edc9`, `8c1c415`)

- **Before (`5d7edc9^:firestore.rules`):** The entire Firestore database was completely open to anonymous internet reads and writes:
  ```javascript
  match /{document=**} {
    allow read, write: if true;
  }
  ```
- **After (`firestore.rules` — 258 lines):**
  - **Role-Based Access Control (RBAC):** Helper functions `isSignedIn()`, `isOwner(userId)`, `getUserData()`, `getUserRole()`, and `isAdmin()` verify roles against both `users/{request.auth.uid}` and Firebase Auth token claims (`admin`, `store_admin`, `master_admin`).
  - **Anti-Privilege-Escalation Guards on `users/{userId}`:**
    - On `create`: Non-admins may only set `role == 'customer'` and `userRole == 'customer'`.
    - On `update`: Non-admins are explicitly blocked from modifying `role` or `userRole` via `!request.resource.data.diff(resource.data).affectedKeys().hasAny(['role', 'userRole'])`.
  - **Strict Tenant / Owner Data Isolation:** `users/{userId}` and nested subcollections (`addresses`, `cart`, `wishlist`, `notifications`) are readable/writable only by `isOwner(userId) || isAdmin()`. `orders/{orderId}` reads are restricted to `isAdmin() || resource.data.userId == request.auth.uid`.
  - **Domain Input Validators:** Rules enforce field types and bounds server-side (`isValidUserDoc` email ≤ 254 / name ≤ 100 / phone ≤ 40; `isValidProduct` non-negative price & stock, name ≤ 200; `isValidReview` rating 1–5, comment ≤ 5000; `isValidOrderCreate` ownership or guest pending order validation).
  - **Private Settings Isolation:** `settings/{settingId}` allows public reads **only** for `site_content` and `storefront`; all other settings documents are admin-only.
  - **Default-Deny Root Fallback:** Any unmatched collection path is blocked (`match /{document=**} { allow read, write: if false; }`).

### 2. Elimination of Hardcoded Credentials & Auto-Promotion Backdoors (`99b99f0`, `091eb6d`)

- **Before (`99b99f0^`):**
  - `src/context/AuthContext.jsx` contained a hardcoded email-prefix whitelist (`normalizedEmail.startsWith('admin@') || normalizedEmail.startsWith('storeadmin') || normalizedEmail.startsWith('devadmin')`) that **automatically promoted** any matching email to `store_admin` in Firestore — even on database read failure.
  - `src/pages/admin/Login.jsx` contained hardcoded 1-click executive login credentials directly in frontend source code.
  - Legacy Super Admin portals (`MasterLogin.jsx`, `MasterTemplatePortal.jsx`) expanded the administrative attack surface.
- **After (`99b99f0`, `091eb6d`):**
  - All email whitelists, auto-promotion fallbacks, and hardcoded admin credentials were completely removed from `AuthContext.jsx`, `ProtectedRoute.jsx`, and `src/pages/admin/Login.jsx`.
  - Roles are resolved strictly from Firestore `users/{uid}`, safely failing closed to `'customer'` if missing or on error.
  - `src/pages/admin/Login.jsx` explicitly verifies the authenticated user's Firestore `role` against `['admin', 'store_admin', 'master_admin']` and immediately signs out mismatched sessions.
  - Legacy Super Admin portals were removed (~19,400 lines purged in `091eb6d`).

### 3. Server-Side Payment Integrity & Webhook Verification (`8c1c415`)

- **Before (`8c1c415^`):** Checkout relied only on client-side pricing and local dev middleware, exposing the store to client-side price tampering or forged payment statuses.
- **After (`functions/index.js` + `functions/package.json`):**
  - **Authoritative Server-Side Pricing (`createPaymentIntent`):** Ignores client-supplied prices and totals; instead queries Firestore `products` and `coupons` directly, validates stock availability (`currentStock >= requestedQty`), recalculates subtotal, discount, 5% UAE VAT, and shipping server-side, and creates the Stripe PaymentIntent using server-only secrets (`functions/package.json` keeps `stripe` and `firebase-admin` completely out of the client bundle).
  - **Cryptographic Webhook Verification (`stripeWebhook`):** Verifies Stripe's `stripe-signature` header against `req.rawBody` via `stripe.webhooks.constructEvent()` before transitioning matching Firestore `orders` to `status: 'paid'` / `paymentStatus: 'captured'`.

### 4. Client Hygiene, Upload Guards & Secret Isolation

- **Environment Isolation:** `src/firebase.js` reads all Firebase config exclusively from `import.meta.env.VITE_FIREBASE_*`; `.gitignore` excludes `.env`, `.env.*`, `*.local`, `backups/`, and `*.zip`.
- **User-Scoped Local Storage Isolation:** `CartContext.jsx` (`store_cart_${uid}`) and `WishlistContext.jsx` (`wishlist_${uid}`) scope browser storage by authenticated UID with an `activeKeyRef` race-condition guard to prevent cross-account data bleed on login/logout switches.
- **Media Upload Validation:** `src/services/cloudinary.js` enforces `image/*` MIME checks and a 10 MB cap (2 MB for avatars in `ProfileEdit.jsx`), and `useProducts.js` intentionally avoids exposing Cloudinary API secrets for frontend image deletion.
- **Automated Pre-Commit Security Gate:** `scripts/test_mathematics_and_ui.js` (27 automated assertions) actively scans source files to guarantee zero hardcoded admin credentials, closed wildcard Firestore rules, atomic order transactions, and serverless payment architecture.

### 5. Remaining Security Observations (Read-Only Findings for Future Hardening)

| Area | Location | Current State & Recommendation |
|---|---|---|
| **Demo Admin UI Bypass** | `src/components/ProtectedRoute.jsx` (lines 10–22) | `?adminPreview=true`, `?preview=admin`, `?demo=admin`, or `sessionStorage.admin_preview_active` bypasses client route guards. Firestore rules still block unauthorized reads/writes, but this bypass should be gated behind `import.meta.env.DEV` or removed before production. |
| **Phone Login Email Lookup** | `src/pages/customer/Login.jsx` | Queries Firestore `users` by `phone`/`rawPhone` before sign-in; hardened `firestore.rules` blocks unauthenticated `users` reads (preventing email enumeration), which means phone-based login needs a backend lookup Cloud Function if required in production. |
| **Order Confirmation Route** | `src/App.jsx` (line 82) | `/account/orders/:id` (`OrderSuccess.jsx`) sits outside `<ProtectedRoute />`; authenticated orders remain protected by `firestore.rules`, while guest receipts should use a signed capability token or Cloud Function. |
| **Stock Deduction Under Strict Rules** | `src/hooks/useOrders.js` + `firestore.rules` | `placeOrder` updates `products/{id}.stock` from the client inside `runTransaction`, whereas `firestore.rules` restricts `products` updates to `isAdmin()`. Moving order placement + stock deduction into a Cloud Function (on Blaze plan) closes this gap cleanly. |
| **Wildcard CORS Policy** | `cors.json` | Allows `origin: ["*"]` for all HTTP methods; restrict to `https://zsw-watches-dev1-1.web.app` and production custom domain when Storage/APIs are enabled. |
| **Script Hygiene & Test Hooks** | `scripts/manage_roles.js`, `seed_admin_accounts.js`, `OrderDetail.jsx` (`?simulateError=true`), `Addresses.jsx` | CLI scripts include fallback `Password123!` defaults (override via env vars only); `backup_*.py` / `daily_backup.js` ZIP archives may capture `.env` locally; `Addresses.jsx` invokes `updateAddress` without destructuring it from `useAddresses()`. |

---

## Part 3: How Scalability & Performance Have Been Increased

### 1. Atomic Inventory Concurrency (`5d7edc9`, `8c1c415`)

- **Before:** Order creation and product stock updates ran as independent Firestore writes, allowing concurrent buyers to oversell limited-edition watches.
- **After (`src/hooks/useOrders.js`):** `placeOrder()` executes a Firestore **`runTransaction(db, ...)`** following strict read-before-write semantics — fetching all product stock counts first, rejecting the transaction if `currentStock < requestedQty`, and atomically writing the new order document + deducting stock + flipping `stockStatus` to `'outofstock'` when stock hits `0`.

### 2. Route-Level Code Splitting & Storefront Isolation (`8c1c415`)

- **Before:** All 25 customer and admin pages (including heavy CMS studios like `SiteContentAdmin.jsx` [118 KB] and `ProductEdit.jsx` [101 KB]) were imported synchronously into a single monolithic JavaScript bundle.
- **After (`src/App.jsx`):**
  - Only `Home.jsx` loads synchronously for instant First Contentful Paint (FCP) and Largest Contentful Paint (LCP).
  - All **13 secondary customer pages** and **11 admin pages** load on demand via `React.lazy()` wrapped in `<Suspense fallback={<HorologicalSuspenseLoader />}>`, ensuring shoppers never download admin portal code.

### 3. Rollup Vendor Chunking & Immutable CDN Caching (`8c1c415`, `firebase.json`)

- **`vite.config.js` (`manualChunks`):** Separates heavy third-party libraries into dedicated cacheable bundles:
  - `firebase-vendor` (~554 KB raw / ~162 KB gzip)
  - `react-vendor` (~271 KB raw / ~87 KB gzip)
  - `stripe-vendor` (~12 KB raw / ~4.6 KB gzip)
  - Allows application code updates to deploy without invalidating cached vendor bundles in returning visitors' browsers.
- **`firebase.json` HTTP Cache Headers:**
  - `index.html`: `Cache-Control: no-cache, no-store, must-revalidate` (instant rollout of new builds).
  - `**/*.@(js|css)` and `**/*.@(jpg|jpeg|gif|png|svg|webp|ico)`: `Cache-Control: max-age=31536000` (1-year immutable browser/CDN caching).
  - Hosting ignore rules exclude `1916_files/**` from Hosting upload because media is offloaded to Cloudinary CDN.

### 4. Major Asset & Dead-Code Purge (`091eb6d`, `cb37a5a`)

- **`091eb6d`:** Purged **3.12 MB** of legacy Super Admin portals and redundant settings pages (`19,411` lines deleted).
- **`cb37a5a`:** Purged **17.36 MB** of unused reference HTML mockups, junk assets, and dead components (**20.48 MB total repository bloat removed**).

### 5. Media CDN Offloading & Self-Hosted Preloaded Fonts (`0d3221f`, `0d2bed3`)

- **Cloudinary CDN (`src/data/cloudinaryAssets.js`, `scripts/upload_assets_to_cloudinary.js`):** All 26 high-resolution storefront hero/product/editorial assets are delivered via Cloudinary with `f_auto,q_auto` (automatic WebP/AVIF negotiation and perceptual compression) with local `/1916_files/` fallback.
- **Self-Hosted Preloaded Fonts (`public/fonts/`, `index.html`, `src/index.css`):** Eliminated fragile external font domain dependencies by self-hosting `F37CaslonText` and `F37Blanka` `.woff2`/`.woff` pairs locally with `font-display: swap`, metric-adjusted fallback fonts (reducing Cumulative Layout Shift), and `<link rel="preload">` for the 4 primary weights in `index.html`.

### 6. Multi-Tenant & White-Label Operational Scalability (`bc829c2`, `b48c177`, `99b99f0`)

- **Database-Driven Storefront:** Branding, logos, hero slides, salons, authorized brands, team members, collections, categories, and master base currency are stored in Firestore (`settings/site_content`, `storefront_settings/default`, `collections`, `categories`) with CSS custom properties (`--theme-*`) enabling zero-rebuild rebranding.
- **Real-Time Sync + Local Hydration:** `useSiteContent` and `LocalizationContext` cache CMS state in `localStorage` for zero-flicker startup while synchronizing live updates via Firestore `onSnapshot`.
- **Network Resilience:** `useOrders` and `useProfile` enforce `navigator.onLine` checks and 4-second `Promise.race` timeouts so UI states fail gracefully on poor networks.
- **Provisioning & Backup Automation:** CLI utilities (`init_store.js`, `switch_firebase.js`, `switch_cloudinary.js`, `export_firestore.js`, `import_firestore.js`, `daily_backup.js`) allow spinning up or migrating a new store tenant in minutes.

### 7. Remaining Scalability Observations (Read-Only Findings for Future Growth)

| Area | Location | Observation for High-Volume Growth |
|---|---|---|
| **Full-Collection Client Scans** | `useAdminAlerts.js`, `useProducts.js`, `useOrders.js`, `useCustomers.js` | Queries fetch entire collections without Firestore `limit()` / cursor pagination; fine for dozens/hundreds of docs, but should adopt server-side pagination and indexed queries (e.g., `where('stock', '<=', 5)`) when scaling to thousands of SKUs/orders. |
| **Non-Transactional Stock Restore** | `useOrders.js` (`deleteOrder`) | Restores stock with `Promise.allSettled` outside a transaction; wrapping in `runTransaction` ensures consistency under concurrent edits. |
| **Unused Starter/Legacy Assets** | `src/assets/` (4 files), `public/favicon.png` (585 KB), `public/logo.png` (173 KB), `public/1916_og_logo.png` | `src/assets/*` files are unreferenced (tree-shaken out of builds); legacy PNGs in `public/` are still copied to `dist/` and can be pruned when no longer needed as fallbacks. |

---

## Part 4: Complete File-by-File Project Directory (All 193 Files)

### 4.1 Root Configuration & Entry Files (16 files)

| # | File | Size | Purpose & Role |
|---:|---|---:|---|
| 1 | `.env` | 634 B | Local gitignored environment file holding active `VITE_FIREBASE_*` Web SDK credentials for `zsw-watches-dev1-1` and Stripe key placeholders. |
| 2 | `.env.example` | 579 B | Committed template documenting all required `VITE_FIREBASE_*` and Stripe (`VITE_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`) environment variables. |
| 3 | `.firebaserc` | 166 B | Firebase CLI project alias registry mapping `default` and `dev1-1` to `zsw-watches-dev1-1` (plus `dev` and `dev1` aliases). |
| 4 | `.gitignore` | 341 B | Excludes `node_modules`, `dist`, `backups/`, `*.zip`, `.env`, `.env.*` (except `.env.example`), `.firebase`, logs, and IDE files from Git. |
| 5 | `.oxlintrc.json` | 239 B | Oxlint configuration enabling `react` and `oxc` plugins with `react/rules-of-hooks` (`error`) and `react/only-export-components` (`warn`). |
| 6 | `cors.json` | 125 B | Cloud Storage CORS policy JSON permitting `GET`, `PUT`, `POST`, `DELETE`, `OPTIONS` with `maxAgeSeconds: 3600` (wildcard origin `*`). |
| 7 | `firebase.json` | 1,050 B | Firebase deployment config wiring `firestore.rules`, `functions/` source, Hosting `dist/` SPA rewrites, `1916_files` ignore rules, and 1-year cache headers. |
| 8 | `firestore.rules` | 10,146 B | Hardened Firestore v2 security rules enforcing RBAC, anti-privilege-escalation, ownership isolation, field validators, and default-deny root fallback. |
| 9 | `GEMINI.md` | 2,604 B | Project engineering directives specifying `dev1.1` GitHub synchronization workflow, `zsw-watches-dev1-1` backend target, UI standards, and QA gates. |
| 10 | `index.html` | 4,083 B | Vite SPA HTML entry point containing SEO/OpenGraph/Twitter meta tags, Schema.org JSON-LD (`zsw-watches-dev1-1.web.app`), 4 preloaded `.woff2` fonts, Google Fonts links, and `#root`. |
| 11 | `package.json` | 1,445 B | Frontend manifest (React 19, Vite 8, Tailwind 3.4, React Router 7, Firebase 12, Stripe JS, Playwright, Oxlint) and 15 npm scripts (`dev`, `build`, `deploy`, `test:math`, `backup`, `setup:*`, `db:*`). |
| 12 | `package-lock.json` | 128,578 B | Deterministic npm dependency lockfile pinning exact package versions and integrity hashes across environments. |
| 13 | `postcss.config.js` | 86 B | PostCSS build config enabling `tailwindcss` and `autoprefixer` plugins for Vite CSS compilation. |
| 14 | `README.md` | 2,514 B | Project overview and quick-start onboarding guide detailing the Master Template Engine stack, `.env.local` setup, and dev/build commands. |
| 15 | `tailwind.config.js` | 7,411 B | Tailwind CSS 3 theme defining 1916 luxury editorial colors, CSS-variable `--theme-*` multi-brand tokens, shadows, radii, and Caslon/Blanka font scales. |
| 16 | `vite.config.js` | 3,860 B | Vite 8 configuration adding `@vitejs/plugin-react`, a dev-only `/api/create-payment-intent` Stripe middleware with mock fallback, and Rollup vendor `manualChunks`. |

---

### 4.2 `src/` Core, Assets, Components, Config, Context, Data, Hooks, Layouts, Services & Utils (41 files)

#### Core Entry & Styling (`src/`) — 4 files

| # | File | Purpose & Key Exports / Features |
|---:|---|---|
| 17 | `src/main.jsx` | React 19 entry point importing `src/index.css` and mounting `<App />` inside `<StrictMode>` onto `#root`. |
| 18 | `src/App.jsx` | Root router & provider tree (`StoreConfig` → `Localization` → `Auth` → `Cart` → `Wishlist` → `Router` + `Toaster`). Eagerly loads `Home` for LCP and lazy-loads all 24 other pages behind `<Suspense>`, guarding `/account/*` and `/admin/*` with `ProtectedRoute`. |
| 19 | `src/firebase.js` | Initializes and exports `app`, `auth`, and `db` strictly from `VITE_FIREBASE_*` env vars with `browserLocalPersistence` on Auth. |
| 20 | `src/index.css` | Tailwind layers plus local `@font-face` declarations (`Caslon Text Regular Condensed`, `Blanka`, `Blanka Expanded` + metric-adjusted fallbacks), `--theme-*` variables, dynamic button/card classes, and mobile safe-area helpers. |

#### Bundled Assets (`src/assets/`) — 4 files

| # | File | Purpose & Usage Status |
|---:|---|---|
| 21 | `src/assets/hero.png` | Unused 13 KB Vite starter template graphic; not imported anywhere in `src/`. |
| 22 | `src/assets/logo.png` | Unused 585 KB legacy "Al Sultan" burgundy-and-gold crest PNG; not imported in `src/` (runtime fallbacks load `/logo.png` from `public/`). |
| 23 | `src/assets/react.svg` | Unused 4 KB default React logo SVG from Vite scaffolding; not imported in `src/`. |
| 24 | `src/assets/vite.svg` | Unused 8.7 KB default Vite logo SVG from Vite scaffolding; not imported in `src/`. |

#### UI Components (`src/components/`) — 7 files

| # | File | Purpose & Key Exports / Features |
|---:|---|---|
| 25 | `src/components/Footer.jsx` | CMS-driven luxury footer (`useSiteContent`) with proclamation banner, brand crest, 5-column nav/social/app-store links, newsletter form (toast feedback), legal links, and floating `tel:` concierge button. |
| 26 | `src/components/Header.jsx` | Multi-tier storefront header with utility announcement bar, Patek/Rolex plaques, sticky scrolled category bar (`passive` scroll listener), Pre-Owned mega-menu, instant search overlay, mobile drawer, and role-aware account menu. |
| 27 | `src/components/ProductCard.jsx` | Watch showcase card with hover angle-swap gallery, CPO/stock/box-and-papers badges, Affirm 24-month calculation, localized pricing, wishlist toggle, and stock-gated Add-to-Bag / Buy-Now buttons. |
| 28 | `src/components/ProtectedRoute.jsx` | Enforces Auth presence and Firestore-verified `userRole` checks for customer/admin routes with role-mismatch redirects (note: includes staging `?adminPreview=true` UI bypass). |
| 29 | `src/components/ScrollToTop.jsx` | Smoothly resets scroll position to `(0, 0)` on `pathname` or `search` navigation changes. |
| 30 | `src/components/checkout/StripePaymentSection.jsx` | Exports `isStripeConfigured` and stepped payment widget wrapping Stripe Elements (`CardNumber`, `CardExpiry`, `CardCvc`) + 3DS confirmation and mock fallback; currently has `ENABLE_ONLINE_PAYMENT = false` (Cash on Delivery active) with required address checks. |
| 31 | `src/components/common/CountryCodeSelector.jsx` | Exports `COUNTRY_CODES` (26 countries) and a searchable international dialing-code dropdown with outside-click dismissal. |

#### Configuration (`src/config/`) — 1 file

| # | File | Purpose & Key Exports / Features |
|---:|---|---|
| 32 | `src/config/store.config.js` | Master white-label configuration registry exporting hero/navbar/card style presets, rhythm/shadow/padding maps, `formatButtonText`, 7 full `THEME_PRESETS`, and `DEFAULT_STORE_CONFIG`. |

#### React Context Providers (`src/context/`) — 5 files

| # | File | Purpose & Key Exports / Features |
|---:|---|---|
| 33 | `src/context/AuthContext.jsx` | Exports `AuthProvider` and `useAuth` (`login`, `signup`, `logout`, `userRole`, `isStoreAdmin`). Resolves role strictly from Firestore `users/{uid}` (with UID migration email-lookup sync) and safely defaults to `'customer'`. |
| 34 | `src/context/CartContext.jsx` | Exports `CartProvider` and `useCart` managing UID-scoped `localStorage` bags (`store_cart_${uid}` / `guest`) with `activeKeyRef` switch guard, stock validation, coupon persistence, and discount cap math. |
| 35 | `src/context/LocalizationContext.jsx` | Exports `LocalizationProvider` and `useLocalization` (`formatPrice`, `convertPrice`, `t`) supporting USD/AED/EUR/GBP/SAR conversions, English LTR enforcement, and real-time master currency sync via `onSnapshot` on `settings/site_content`. |
| 36 | `src/context/StoreConfigContext.jsx` | Exports `StoreConfigProvider` and `useStoreConfig` merging `DEFAULT_STORE_CONFIG`, `localStorage`, and Firestore `storefront_settings/default` to dynamically inject `--theme-*` CSS variables, Google Fonts, `document.title`, and favicon. |
| 37 | `src/context/WishlistContext.jsx` | Exports `WishlistProvider` and `useWishlist` persisting saved watches in UID-scoped `localStorage` (`wishlist_${uid}` / `guest`) with `activeKeyRef` isolation. |

#### Static Data & Fallbacks (`src/data/`) — 3 files

| # | File | Purpose & Key Exports / Features |
|---:|---|---|
| 38 | `src/data/cloudinaryAssets.js` | Exports `CLOUDINARY_1916_ASSETS` (26 Cloudinary `f_auto,q_auto` CDN URLs) and `get1916Asset(fileName, fallbackLocal)` falling back to `/1916_files/`. |
| 39 | `src/data/storeDefaults.js` | Exports `DEFAULT_SITE_CONTENT`, the full baseline white-label CMS schema (identity, branding, 7 lounges, navigation, 3 hero slides, editorial copy, guarantees, footer, integrations, 21 brands, 3 team members). |
| 40 | `src/data/storeProducts.js` | Exports `DEFAULT_PRODUCTS` (`THE_1916_PRODUCTS`), a 12-watch fallback horology catalog with SKUs, stock, specs, and imagery. |

#### Custom Firestore & Data Hooks (`src/hooks/`) — 12 files

| # | File | Purpose & Key Exports / Features |
|---:|---|---|
| 41 | `src/hooks/useAddresses.js` | CRUD on `users/{uid}/addresses` using atomic `writeBatch` to maintain a single `isDefault` delivery address per user. |
| 42 | `src/hooks/useAdminAlerts.js` | Attaches real-time `onSnapshot` listeners to pending `orders` and low-stock `products` (`stock <= minimumStockAlert || 5`) returning an iterable alert summary. |
| 43 | `src/hooks/useCategories.js` | CRUD on `categories` with slug uniqueness checks, `deleted_${slug}` tombstones for suppressed defaults, and cascading category renames on `products`. |
| 44 | `src/hooks/useCollections.js` | CRUD on `collections` plus `assignProductsToCollection` (bi-directional `collections.productIds` ↔ `products.collections` sync); protects permanent `"Available Now"` from deletion. |
| 45 | `src/hooks/useCoupons.js` | Real-time `onSnapshot` CRUD on `coupons` with 4 auto-seeded defaults and `validateCoupon` (active status, expiry, `minSpend`, percentage/fixed + `maxDiscount`). |
| 46 | `src/hooks/useCustomers.js` | Admin CRUD and `updateCustomerRole` on the `users` collection with email normalization. |
| 47 | `src/hooks/useOrders.js` | `orders` + `products` lifecycle hook using atomic `runTransaction` in `placeOrder` for stock validation/deduction, stock restoration in `deleteOrder`, offline checks, and 4s `Promise.race` read timeouts. |
| 48 | `src/hooks/useProducts.js` | Exports `isProductOutOfStock` and `useProducts` for `products` CRUD, SKU uniqueness (`checkSkuUnique`), Cloudinary image uploads, and `DEFAULT_PRODUCTS` fallback merging. |
| 49 | `src/hooks/useProfile.js` | Reads/updates `users/{uid}` with `localStorage` cache hydration (`store_profile_${uid}`), offline guard, 4s write timeout, and Firebase Auth `updateProfile` sync. |
| 50 | `src/hooks/useReviews.js` | Product-filtered and admin moderation CRUD on `reviews` (`submitReview`, `updateReviewStatus`, `deleteReview`) merged with 4 curated `DEFAULT_REVIEWS`. |
| 51 | `src/hooks/useSiteContent.js` | Real-time `onSnapshot` sync on `settings/site_content`, deep-merging `DEFAULT_SITE_CONTENT`, auto-seeding if missing, `localStorage` caching, and JSON import/export/reset. |
| 52 | `src/hooks/useStorefrontSettings.js` | Reads/updates `settings/storefront` merged with defensive `DEFAULT_SETTINGS` fallbacks. |

#### Layouts (`src/layouts/`) — 2 files

| # | File | Purpose & Key Exports / Features |
|---:|---|---|
| 53 | `src/layouts/AdminLayout.jsx` | Responsive admin portal shell (logo-only fixed header, desktop/mobile nav, mobile bottom bar, `<Outlet />`) integrating live `useAdminAlerts` with `localStorage`-tracked read/dismissed states and logout. |
| 54 | `src/layouts/CustomerLayout.jsx` | Storefront shell wrapping `<Header />`, `<main><Outlet /></main>`, and `<Footer />` in a flex-column layout with `overflow-x-clip`. |

#### External Services & Utilities (`src/services/`, `src/utils/`) — 3 files

| # | File | Purpose & Key Exports / Features |
|---:|---|---|
| 55 | `src/services/cloudinary.js` | Exports `getCloudinaryConfig`, `uploadImageToCloudinary` (validates `image/*` MIME and ≤ 10 MB before unsigned FormData upload), and `testCloudinaryConnection` (1×1 PNG probe). |
| 56 | `src/services/stripe.js` | Exports `isStripeConfigured`, singleton `stripePromise` (`loadStripe`), and `createPaymentIntent` POSTing to `/api/create-payment-intent` with automatic sandbox mock fallback if unconfigured. |
| 57 | `src/utils/productHelpers.js` | Exports `getProductGallery` (deduplicates images and pads to ≥ 2 angles), `getLocalizedBadge`, `getLocalizedDescription`, and `getProductWeightVariants`. |

---

### 4.3 `src/pages/admin/` — Admin Portal Pages (11 files)

| # | File | Route | Purpose, Collections & Security/Scalability Features |
|---:|---|---|---|
| 58 | `src/pages/admin/Categories.jsx` | `/admin/categories` | Category grid and CRUD modals with icon picker, auto-slugs, and live per-category watch/stock aggregations (`categories`, `products`); filters tombstones and guards arrays. |
| 59 | `src/pages/admin/CollectionsAdmin.jsx` | `/admin/collections` | Curated collection CRUD plus watch-assignment modal with brand/status search & bulk select (`collections`, `products`, `settings/site_content`); locks permanent `Available Now` and enforces explicit `productIds`. |
| 60 | `src/pages/admin/Customers.jsx` | `/admin/customers` | Patron CRM directory with search, role filters, sorting, VIP badges, role promotion/demotion, and Add/Edit Client modal (`users`); confirms destructive/role changes. |
| 61 | `src/pages/admin/Dashboard.jsx` | `/admin` | Executive operations hub displaying Today's Sales, Total/Pending Orders, Registered Patrons, priority dispatch banner, and Vault Stock Watcher (`orders`, `products`, `users`, `settings/site_content`) using dynamic currency. |
| 62 | `src/pages/admin/Login.jsx` | `/admin/login` | Standalone admin login terminal verifying Firestore `users/{uid}.role` in `['admin', 'store_admin', 'master_admin']` and signing out unauthorized accounts; zero hardcoded credentials. |
| 63 | `src/pages/admin/OrderDetail.jsx` | `/admin/orders/:id` | Consignment inspector with status progression, courier/waybill/tracking editor, editable recipient info, itemized ledger (subtotal, shipping, 5% VAT, Stripe metadata), and order deletion with stock restoration (`orders`, `products`). |
| 64 | `src/pages/admin/Orders.jsx` | `/admin/orders` | Orders queue with URL-synced status tabs, ID/customer search, deletion, and Manual Concierge Order Creation modal (`orders`, `products`, `users`) with live subtotal/shipping/5% VAT calculation. |
| 65 | `src/pages/admin/ProductEdit.jsx` | `/admin/products/edit/:id?` | Full horology catalog editor covering quick-add brands, multi-collection/category assignment, specs, provenance, scheduled discounts, case-diameter variants, custom spec/provenance rows, pairings, duplicate draft, and Cloudinary uploads (≤ 20 MB validation, promo `<` price check, auto `stockStatus`). |
| 66 | `src/pages/admin/Products.jsx` | `/admin/products` | Master inventory table with total/low-stock metrics, SKU/brand/name search, merged category filters, inline Active/Inactive toggle, edit link, and delete confirmation (`products`, `categories`). |
| 67 | `src/pages/admin/Reviews.jsx` | `/admin/reviews` | Collector review moderation console with keyword, 1–5 star, and status filters plus Approve, Hide/Reject, and Delete actions (`reviews`). |
| 68 | `src/pages/admin/SiteContentAdmin.jsx` | `/admin/site-content` | 10-tab white-label CMS & Brand Studio (`identity`, `branding`, `brands`, `team`, `contact`, `navigation`, `editorial`, `guarantees`, `footer`, `integrations`) with dirty tracking, Cloudinary uploads, JSON Export/Import, Reset to Defaults, and master currency control (`settings/site_content`). |

---

### 4.4 `src/pages/customer/` — Customer Storefront Pages (14 files)

| # | File | Route | Purpose, Collections & Security/Scalability Features |
|---:|---|---|---|
| 69 | `src/pages/customer/Account.jsx` | `/account` *(Protected)* | VIP patron portal showing digital credential card, privileges, horological preferences, inline delivery address CRUD modal, navigation shortcuts, and logout (`users/{uid}`, `users/{uid}/addresses`). |
| 70 | `src/pages/customer/Addresses.jsx` | `/account/addresses` *(Protected)* | Delivery estates management cards with primary/chilled-vitrine badges and add/edit modal (`users/{uid}/addresses`); note: `updateAddress` needs destructuring on line 10 for edit saves. |
| 71 | `src/pages/customer/Cart.jsx` | `/cart` | Shopping bag with free-shipping progress bar, quantity steppers, two-step removal confirmation, live Firestore voucher validation (`coupons`), Affirm financing estimate, and checkout summary. |
| 72 | `src/pages/customer/Checkout.jsx` | `/checkout` | 4-step accordion checkout (Login → Saved/New Address with `CountryCodeSelector` → Order Summary → `StripePaymentSection`) supporting cart and direct `buyNowItem` purchases with live coupon re-validation, 5% VAT, and atomic `placeOrder`. |
| 73 | `src/pages/customer/Collections.jsx` | `/collections` | Filterable catalog with URL-synced search/brand/category queries, mobile filter drawer, Maison/Complication/Price/Condition facets, sorting, and `ProductCard` grid (`products`, `settings/site_content`). |
| 74 | `src/pages/customer/Home.jsx` | `/` *(Eager LCP)* | Multi-section luxury editorial homepage: CMS Hero Slider, 4 Category Tiles, 50/50 permanent `Available Now` carousel, Patek Philippe & Cartier spotlights, tabbed shoppable swiper, Heritage/Seasonal/Golf/Journal blocks, Authorized Brands grid, Global Salons switcher, and cookie consent bar. |
| 75 | `src/pages/customer/Login.jsx` | `/login` | Customer login supporting Email and Phone tabs (`CountryCodeSelector`), password visibility toggle, redirect restoration (`from`), and placeholder UAE PASS / Face ID UI. |
| 76 | `src/pages/customer/OrderHistory.jsx` | `/account/orders` *(Protected)* | Patron's scoped order archive (`where('userId', '==', uid)`) showing order IDs, dates, statuses, dynamic totals, and receipt deep links (`orders`). |
| 77 | `src/pages/customer/OrderSuccess.jsx` | `/account/orders/:id` | Post-checkout confirmation receipt rendering order reference, itemized watches, complimentary gifts, financial breakdown, payment metadata, and live order status (`orders/{id}`). |
| 78 | `src/pages/customer/ProductDetail.jsx` | `/products/:id` | Timepiece PDP with multi-angle gallery, wishlist/Buy-Now/Add-to-Bag CTAs, Affirm estimate, 4 horological tabs (Specs, 30-Point Inspection, Provenance, Collector Reviews), related watches, Lounge Viewing & Review modals, and dynamic Schema.org `Product` JSON-LD SEO injection. |
| 79 | `src/pages/customer/ProfileEdit.jsx` | `/account/profile` *(Protected)* | Patron dossier editor with avatar upload (2 MB cap), honorific/name sync, phone, horological interests, caseback engraving, coffret packaging, and notification toggles (`users/{uid}` + Auth profile). |
| 80 | `src/pages/customer/Signup.jsx` | `/signup` | Membership registration form capturing honorific, name, international phone, email, horological interests, region, password (≥ 6 chars), and terms consent (`AuthContext.signup` → Auth + `users/{uid}`). |
| 81 | `src/pages/customer/Team.jsx` | `/team`, `/about` | CMS-driven Horological Specialists directory sorting active specialists by `displayOrder` with portraits, roles, bios, email links, and concierge booking banner (`settings/site_content`). |
| 82 | `src/pages/customer/Wishlist.jsx` | `/wishlist` | Saved watches view with All Saved / Gifting tabs, category filter, Web Share / clipboard sharing, Add-to-Bag, removal, and memoized Recommended Pairings cross-sell. |

---

### 4.5 `functions/` — Serverless Cloud Functions (2 files)

| # | File | Purpose & Security / Scalability Role |
|---:|---|---|
| 83 | `functions/index.js` | Exports HTTPS callable `createPaymentIntent` (recalculates authoritative prices, stock, active coupons, 5% UAE VAT, and shipping strictly from Firestore before creating Stripe PaymentIntent) and HTTP `stripeWebhook` (cryptographically verifies `stripe-signature` on `req.rawBody` and marks matching `orders` as `'paid'`). |
| 84 | `functions/package.json` | Node 20 Cloud Functions manifest declaring `firebase-admin@^12`, `firebase-functions@^5`, and `stripe@^15` plus emulator/deploy/log scripts, keeping server secrets and SDKs isolated from the frontend bundle. |

---

### 4.6 `scripts/` — Automation, Migration, Seeding, Backup & QA Scripts (25 files)

| # | File | Invocation | Purpose & Notes |
|---:|---|---|---|
| 85 | `scripts/backup_to_gdrive.py` | `python scripts/backup_to_gdrive.py` | Zips the workspace into a timestamped backup archive and copies it to hardcoded local (`D:\AL-Sultan_backups`) and Google Drive (`G:\My Drive\AL-Sultan_Backups`) directories. |
| 86 | `scripts/capture_screenshots.js` | `node scripts/capture_screenshots.js` | Launches `vite preview` on port `4173` and drives headless Edge to screenshot `/master-template`, `/admin?adminPreview=true`, and `/`. |
| 87 | `scripts/clear_customers.js` | `npm run db:clear-customers` | Exports `users` to `scripts/customers_backup.json` and deletes all `users` docs via Client SDK (blocked under hardened RBAC rules unless authenticated as admin). |
| 88 | `scripts/clear_dummy_data.js` | `node scripts/clear_dummy_data.js` | Wipes `products`, `categories`, and `coupons` and clears featured IDs in `storefront_settings/default` via Client SDK. |
| 89 | `scripts/clear_products.js` | `npm run db:clear-products` | Sequentially deletes all `products` documents via Client SDK (`scripts/firebase_config.js`). |
| 90 | `scripts/create_custom_backup.js` | `node scripts/create_custom_backup.js` | Creates a tagged PowerShell `Compress-Archive` ZIP backup in `D:\ZSW_Watches Backups\local backup\`. |
| 91 | `scripts/create_local_backup.py` | `python scripts/create_local_backup.py` | Zips the workspace into a timestamped root ZIP and mirrors copies to local and Google Drive backup folders. |
| 92 | `scripts/daily_backup.js` | `npm run backup` / `backup:local` | 3-tier backup pipeline: local ZIP, workspace `./backups/` ZIP, and (unless `--local-only`) Git commit, annotated `backup-YYYY-MM-DD` tag, and push to `origin`. |
| 93 | `scripts/export_firestore.js` | `node scripts/export_firestore.js` | Exports 9 Firestore collections (plus `users/*/addresses`) to a timestamped JSON snapshot in `backups/`. |
| 94 | `scripts/firebase_config.js` | Imported helper | Parses `.env` and exports `firebaseConfig` (defaulting to `zsw-watches-dev1-1`) for database utility scripts. |
| 95 | `scripts/import_firestore.js` | `node scripts/import_firestore.js [file]` | Restores collections and `users/*/addresses` from a JSON backup file into the active `.env` Firebase project with preserved IDs. |
| 96 | `scripts/init_store.js` | `npm run init:store` | Interactive/flag-driven white-label tenant initializer updating `.env*`, `.firebaserc`, `index.html`, and `src/config/store.config.js`. |
| 97 | `scripts/manage_roles.js` | `node scripts/manage_roles.js` | Creates/signs into Firebase Auth accounts and sets `users/{uid}.role` (`master_admin`, `store_admin`, `customer`) in Firestore. |
| 98 | `scripts/restore_customers.js` | `npm run db:restore-customers` | Restores `users` documents from `scripts/customers_backup.json` back into Firestore. |
| 99 | `scripts/restore_products.js` | `npm run db:restore-products` | Seeds/overwrites Firestore `products` from `DEFAULT_PRODUCTS` (`src/data/storeProducts.js`). |
| 100 | `scripts/run_7_users_test.cjs` | `node scripts/run_7_users_test.cjs` | Playwright headless Chromium E2E test suite executing 7 customer/admin personas (checkout, coupons, Affirm math, filters, reviews, RBAC, CMS `/team`) with screenshots and WebM videos. |
| 101 | `scripts/run_multi_user_phase1_test.js` | `node scripts/run_multi_user_phase1_test.js` | Multi-user Auth/Firestore integration script validating 4 personas and cross-user address-vault isolation (`users/{uid}/addresses`). |
| 102 | `scripts/seed_admin_accounts.js` | `node scripts/seed_admin_accounts.js` | Provisions or updates an admin user in Firebase Auth and Firestore `users/{uid}` targeting `zsw-watches-dev1-1`. |
| 103 | `scripts/seed_zsw_storefront.js` | `node scripts/seed_zsw_storefront.js` | Uses local Firebase CLI OAuth token to seed 5 categories, `settings/storefront`, and `storefront_settings/default` via Firestore REST API. |
| 104 | `scripts/setup_firestore.js` | `node scripts/setup_firestore.js` | Uses local Firebase CLI OAuth token to detect source Firestore location (`zsw-watches-dev1-1`) and enable `firestore.googleapis.com` & `firebaserules.googleapis.com`. |
| 105 | `scripts/switch_cloudinary.js` | `npm run setup:cloudinary` | Configures `VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET` across `.env`, `.env.local`, and `src/config/store.config.js`. |
| 106 | `scripts/switch_firebase.js` | `npm run setup:firebase` | Updates `.firebaserc` and `VITE_FIREBASE_*` keys in `.env` and `.env.local` to switch Firebase backend projects. |
| 107 | `scripts/test_mathematics_and_ui.js` | `npm run test:math` | Automated 27-test verification & security gate checking currency/VAT/coupon/Affirm math, zero-Arabic compliance, dynamic currency, zero hardcoded credentials, hardened `firestore.rules`, `runTransaction`, `React.lazy`, Stripe functions, and SEO files. |
| 108 | `scripts/upload_assets_to_cloudinary.js` | `node scripts/upload_assets_to_cloudinary.js` | Batch-uploads all 26 images from `public/1916_files/` to Cloudinary (`zsw_watches/1916`) and generates `src/data/cloudinaryAssets.js` with `f_auto,q_auto` URLs. |
| 109 | `scripts/verify_new_database.js` | `node scripts/verify_new_database.js` | Post-migration smoke test querying Firestore collection counts via Client SDK using `.env`. |

---

### 4.7 `docs/` — Architecture, Migration & QA Documentation (38 existing files)

#### Core Architecture, Operations & Migration Docs (17 files)

| # | File | Purpose |
|---:|---|---|
| 110 | `docs/ADMIN_FLOWS.md` | Base-template spec of the 4 admin operational flows (auth, catalog, fulfillment, CRM). |
| 111 | `docs/API_AND_SERVICES.md` | Base-template overview of Firebase SDKs, planned Cloud Functions, and payment gateway integrations. |
| 112 | `docs/ARCHITECTURE.md` | Base-template single-SPA architecture specification (React + Tailwind + Context + Firebase). |
| 113 | `docs/AUTHORIZATION.md` | Base-template authorization strategy covering role route guards, custom claims, and Firestore rules. |
| 114 | `docs/DATABASE.md` | Base-template Firestore schema reference (`users`, `products`, `categories`, `orders`, `conciergeRequests`). |
| 115 | `docs/DECISIONS.md` | Engineering and business decision log (single SPA, Tailwind tokens, 5% UAE VAT, shipping, coupons). |
| 116 | `docs/DEPLOYMENT.md` | Firebase Hosting deployment strategy separating dev and production Firebase projects. |
| 117 | `docs/IMPLEMENTED_MIGRATION_DEV1_1.md` | Complete post-migration implementation record for cloning `dev1` → `dev1.1` and migrating Firestore (63/63 docs) & Auth (3/3 users) to `zsw-watches-dev1-1`. |
| 118 | `docs/KNOWN_ISSUES.md` | Open base-template limitations (live payment provider activation and external carrier tracking APIs). |
| 119 | `docs/MULTI_USER_TEST_REPORT.md` | Phase 1 multi-user concurrency, session isolation, route-guard, and cross-user sync validation report. |
| 120 | `docs/PRODUCT_REQUIREMENTS.md` | Base-template product requirements defining customer and admin portal scope and design constraints. |
| 121 | `docs/SCREEN_INVENTORY.md` | Complete mapping of customer and admin screens to SPA routes and functional goals. |
| 122 | `docs/SECURITY.md` | High-level security checklist covering Firestore rules, server-side pricing, secret hygiene, and env separation. |
| 123 | `docs/SITE_MAP.md` | 15-section visual application site map (with Mermaid diagrams) detailing routes, auth/commerce flows, and dependencies. |
| 124 | `docs/STRIPE_INTEGRATION.md` | Technical guide for embedded Stripe Elements checkout, dev middleware, sandbox mode, and go-live steps. |
| 125 | `docs/TESTING.md` | QA strategy outlining manual E2E verification, Firebase Emulator testing, and RBAC validation. |
| 126 | `docs/USER_FLOWS.md` | Core customer journey flows (auth, browsing-to-checkout, account management, concierge/gifting). |

#### Page-by-Page QA Test Case Checklists (21 files — inherited from base template)

| # | File | Target Page / Scope |
|---:|---|---|
| 127 | `docs/TEST_CASES_ACCOUNT.md` | `TC-001`–`TC-010` for `/account` (`Account.jsx`) hydration, navigation, logout, and mobile reflow. |
| 128 | `docs/TEST_CASES_ADDRESSES.md` | `TC-001`–`TC-009` for `/account/addresses` (`Addresses.jsx`) estate CRUD, defaults, validation, and layout. |
| 129 | `docs/TEST_CASES_ADMIN_CATEGORIES.md` | `TC-001`–`TC-010` for `/admin/categories` (`Categories.jsx`) CRUD, slugs, aggregations, and mobile grid. |
| 130 | `docs/TEST_CASES_ADMIN_CUSTOMERS.md` | `TC-001`–`TC-014` for `/admin/customers` (`Customers.jsx`) search, role filters, promotion/demotion, and deletion. |
| 131 | `docs/TEST_CASES_ADMIN_DASHBOARD.md` | `TC-001`–`TC-010` for `/admin` (`Dashboard.jsx`) KPIs, pending-order alerts, restock links, and errors. |
| 132 | `docs/TEST_CASES_ADMIN_LOGIN.md` | `TC-001`–`TC-012` for `/admin/login` (`Login.jsx`) validation, auth checks, route guards, and accessibility. |
| 133 | `docs/TEST_CASES_ADMIN_ORDER_DETAILS.md` | `TC-001`–`TC-009` for `/admin/orders/:id` (`OrderDetail.jsx`) status progression, gift info, and error handling. |
| 134 | `docs/TEST_CASES_ADMIN_ORDERS.md` | `TC-001`–`TC-012` for `/admin/orders` (`Orders.jsx`) KPI metrics, status tabs, search, and empty/error states. |
| 135 | `docs/TEST_CASES_ADMIN_PRODUCT_EDIT.md` | `TC-001`–`TC-013` for `/admin/products/edit/:id?` (`ProductEdit.jsx`) create/edit modes, uploads, and discount validation. |
| 136 | `docs/TEST_CASES_ADMIN_PRODUCTS.md` | `TC-001`–`TC-013` for `/admin/products` (`Products.jsx`) SKU search, category tabs, delete confirmations, and layout. |
| 137 | `docs/TEST_CASES_CART.md` | `TC-001`–`TC-011` for `/cart` (`Cart.jsx`) empty state, free-shipping progress, quantity steppers, and safe areas. |
| 138 | `docs/TEST_CASES_CHECKOUT.md` | `TC-001`–`TC-013` for `/checkout` (`Checkout.jsx`) auth pre-fill, shipping math, form validation, and submission. |
| 139 | `docs/TEST_CASES_COLLECTIONS.md` | `TC-001`–`TC-013` for `/collections` (`Collections.jsx`) URL filters, search, tabs, and card interactions. |
| 140 | `docs/TEST_CASES_HOME.md` | `TC-001`–`TC-015` for `/` (`Home.jsx`) hero CTAs, filters, product cards, newsletter, and mobile layout. |
| 141 | `docs/TEST_CASES_LOGIN.md` | `TC-001`–`TC-013` for `/login` (`Login.jsx`) validation, redirects, invalid credentials, and mobile layout. |
| 142 | `docs/TEST_CASES_ORDER_SUCCESS.md` | `TC-001`–`TC-006` for `/account/orders/:id` (`OrderSuccess.jsx`) receipt display, missing ID, and error toasts. |
| 143 | `docs/TEST_CASES_ORDERS.md` | `TC-001`–`TC-006` for `/account/orders` (`OrderHistory.jsx`) order archive loading, empty state, and deep links. |
| 144 | `docs/TEST_CASES_PRODUCT_DETAILS.md` | `TC-001`–`TC-011` for `/products/:id` (`ProductDetail.jsx`) gallery, stock-out states, wishlist, and Buy Now. |
| 145 | `docs/TEST_CASES_PROFILE.md` | `TC-001`–`TC-010` for `/account/profile` (`ProfileEdit.jsx`) hydration, avatar upload checks, save/discard flows. |
| 146 | `docs/TEST_CASES_SIGNUP.md` | `TC-001`–`TC-012` for `/signup` (`Signup.jsx`) field/terms validation, duplicate-email errors, and redirects. |
| 147 | `docs/TEST_CASES_WISHLIST.md` | `TC-001`–`TC-010` for `/wishlist` (`Wishlist.jsx`) tabs, filters, share, move-to-bag, and cross-sell pairings. |

---

### 4.8 `public/` — Every Individual Static Asset, Watch Image & Font File (46 files)

#### A. Root Static, SEO & Branding Files (6 files)

| # | File | Size | Exact Usage & Role |
|---:|---|---:|---|
| 148 | `public/1916_og_logo.png` | 41,245 B | Reference wordmark image ("The 1916 Company"); currently unreferenced in active `src/` or `index.html`. |
| 149 | `public/favicon.png` | 585,206 B | Legacy "Al Sultan" gold-on-burgundy crest PNG referenced only in `scripts/seed_zsw_storefront.js` (active favicon uses Cloudinary `your_store_logo.svg`). |
| 150 | `public/logo.png` | 172,895 B | Legacy fallback logo PNG referenced when `storeConfig.identity.logoUrl` is unset in `Checkout.jsx`, `Login.jsx`, `Signup.jsx`, and `SiteContentAdmin.jsx` placeholder. |
| 151 | `public/robots.txt` | 251 B | Crawler directives allowing `/` and disallowing `/admin*`, `/account*`, `/checkout`, `/cart`, pointing to `https://zsw-watches-dev1-1.web.app/sitemap.xml`. |
| 152 | `public/sitemap.xml` | 687 B | Search-engine XML sitemap listing `/`, `/collections`, `/team`, and `/about` on `https://zsw-watches-dev1-1.web.app`. |
| 153 | `public/your_store_logo.svg` | 1,681 B | Vector master-template brand crest ("YOUR STORE — HAUTE HORLOGERIE & ATELIER"); its Cloudinary copy powers favicons, OG/Twitter tags, JSON-LD Organization logo, and default storefront branding. |

#### B. Authentic Storefront & Product Images in `public/1916_files/` (26 files)

> All 26 files below are uploaded to Cloudinary (`scripts/upload_assets_to_cloudinary.js`) and mapped in `src/data/cloudinaryAssets.js`; `Home.jsx` loads each via `get1916Asset('<filename>')` (serving optimized Cloudinary `f_auto,q_auto` CDN URLs with `/1916_files/` local fallback).

| # | File | Size | Exact Usage in `src/pages/customer/Home.jsx` |
|---:|---|---:|---|
| 154 | `public/1916_files/202606_Desktop_Homepage_Hero_RCP_Ov2_b3fe1c84b9.png` | 5,066 B | Homepage Hero Slide #1: *"Rolex GMT-Master II — The Quintessential Cosmopolitan Watch"*. |
| 155 | `public/1916_files/202610_Desktop_Rolex_Homepage_Hero_WOM_3abd39542d.png` | 7,069 B | Homepage Hero Slide #2: *"Rolex Certified Pre-Owned"*. |
| 156 | `public/1916_files/202605_Desktop_Homepage_Hero_Cartier_v5_b7557f4ffd.png` | 12,266 B | Homepage Hero Slide #3: *"Cartier — Now Available Online"*. |
| 157 | `public/1916_files/Category_Tiles_New_Watches_1fa8a377b9.jpg` | 7,254 B | Curated Category Tile #1: *"Watches — Authorized & Curated"*. |
| 158 | `public/1916_files/Category_Tiles_Pre_Owned_Watches_c37227bf50.jpg` | 10,116 B | Curated Category Tile #2: *"Pre-Owned Watches — Certified & Inspected"*. |
| 159 | `public/1916_files/Category_Tiles_Jewelry_d8297b961c.jpg` | 9,200 B | Curated Category Tile #3: *"Jewelry — Roberto Coin & Maisons"*. |
| 160 | `public/1916_files/Category_Tiles_Handbags_61fe17cf4c.jpg` | 9,264 B | Curated Category Tile #4: *"Pre-Owned Handbags"*, and product thumbnails for the 3 Chanel handbag items in *"Chanel for the Season"*. |
| 161 | `public/1916_files/Brand_Feature_Blocks_1546_x_1546_d17a568fb0.png` | 17,942 B | Left-column Cartier Panther & Roadster editorial visual in the *"Now Available Online: Cartier Spotlight"* section. |
| 162 | `public/1916_files/20260213_010858_457_PM_WGBA0080.png` | 12,175 B | Cartier **Baignoire Mini Model** (`Ref. WGBA0080`, \$17,800) in Cartier carousel; also reused in *"Wrapped in Gold"* (`Vacheron Constantin Overseas`). |
| 163 | `public/1916_files/20260616_105910_755_AM_WGRD0012_-01.png` | 26,952 B | Cartier **Roadster Large Model** (`Ref. WGRD0012`, \$57,000) in Cartier carousel. |
| 164 | `public/1916_files/20260416_120028_552_PM_W2RD0009.png` | 23,990 B | Cartier **Roadster Medium Model** (`Ref. W2RD0009`, \$18,300) in Cartier carousel. |
| 165 | `public/1916_files/20251120_112404_983_AM_WSPN0013.png` | 18,631 B | Cartier **Panthère Small Model** (`Ref. WSPN0013`, \$5,300) in Cartier carousel. |
| 166 | `public/1916_files/20251208_051153_834_PM_WSTA0117.png` | 16,715 B | Cartier **Tank Americaine Small Model** (`Ref. WSTA0117`, \$4,600) in Cartier carousel; also reused in *"Roberto Coin for the Holidays"* (`Venetian Princess Bracelet`). |
| 167 | `public/1916_files/CRWJBB0069_2.jpg` | 29,742 B | Cartier **Ballon Bleu** (`Ref. WJBB0069`, \$39,900) in Cartier carousel; also reused in *"Wrapped in Gold"* (`Cartier Ballon Bleu`). |
| 168 | `public/1916_files/20251112_051250_296_PM_W2SA0034.png` | 25,167 B | Cartier **Santos-Dumont Extra Large** (`Ref. W2SA0034`, \$10,700) in Cartier carousel; also reused in *"Wrapped in Gold"* (`Cartier Santos Dumont`). |
| 169 | `public/1916_files/20251119_044306_000_PM_WSSA0096.png` | 34,054 B | Cartier **Santos Large Model** (`Ref. WSSA0096`, \$9,200) in Cartier carousel. |
| 170 | `public/1916_files/20251120_010044_957_PM_W3PN0015.png` | 21,804 B | Cartier **Panthère Medium Model** (`Ref. W3PN0015`, \$17,000) in Cartier carousel; also reused in *"Roberto Coin for the Holidays"* (`Navarra Diamond Link Band`). |
| 171 | `public/1916_files/20251121_095058_357_AM_WGTA0342.png` | 18,540 B | Cartier **Tank Louis Small Model** (`Ref. WGTA0342`, \$12,400) in Cartier carousel; also reused in *"Roberto Coin for the Holidays"* (`Pois Moi Square Bangle`). |
| 172 | `public/1916_files/Featured_Collection_Images_Gold_9131d48492.jpg` | 34,856 B | Lead editorial visual for the *"Wrapped in Gold"* seasonal collection showcase. |
| 173 | `public/1916_files/Featured_Collection_Images_Roberto_Coin_e7682c9f7f.jpg` | 15,267 B | Lead editorial visual for the *"Roberto Coin for the Holidays"* seasonal showcase. |
| 174 | `public/1916_files/Featured_Collection_Images_Handbags_84cac033dc.jpg` | 24,744 B | Lead editorial visual for the *"Chanel for the Season"* seasonal showcase. |
| 175 | `public/1916_files/TOCC_FESTIVE_banner_5000x2500px_01_5000x2500_1_0fbb7abfd6.jpg` | 19,300 B | Primary background banner for the permanent *"Available Now"* 50/50 luxury collection card. |
| 176 | `public/1916_files/hero_B02_B09_Breitling-scaled.jpg` | 4,743 B | `onError` fallback image for the permanent *"Available Now"* banner card. |
| 177 | `public/1916_files/Calatrava-Blog-Header-Image.jpg` | 13,248 B | Patek Philippe Masterpiece showcase photo AND featured Journal article header (*"The Strange History of the Word 'Calatrava'"*). |
| 178 | `public/1916_files/PatekPhilippe_authorized_retailer_Large_500pxl.webp` | 3,387 B | Official Patek Philippe Authorized Retailer plaque overlaid on the Patek Philippe showcase card. |
| 179 | `public/1916_files/202506_Walnut_5_3d4ebfef5a.png` | 32,565 B | Philadelphia Flagship Salon photograph (`1528 Walnut Street`) and default fallback image in the Global Salons switcher. |

#### C. Self-Hosted Web Fonts in `public/fonts/` (14 files — 7 `.woff2`/`.woff` pairs)

> Declared via `@font-face` (`font-display: swap`) in `src/index.css` and wired to Tailwind (`font-caslon`, `font-blanka`, `font-blanka-expanded`) in `tailwind.config.js`.

| # | File | Size | Family / Weight / Style & Preload Status |
|---:|---|---:|---|
| 180 | `public/fonts/F37CaslonText-RegularCondensed.woff2` | 61,060 B | Primary WOFF2 for `Caslon Text Regular Condensed` (400, normal); **preloaded in `index.html`** (`--theme-font-headline`, `font-caslon`, `font-serif`). |
| 181 | `public/fonts/F37CaslonText-RegularCondensed.woff` | 67,880 B | Legacy WOFF fallback for `Caslon Text Regular Condensed` (400, normal). |
| 182 | `public/fonts/F37Blanka-Light.woff2` | 48,224 B | Primary WOFF2 for `Blanka` Light (300, normal); **preloaded in `index.html`** (`font-blanka`, `font-sans`). |
| 183 | `public/fonts/F37Blanka-Light.woff` | 59,948 B | Legacy WOFF fallback for `Blanka` Light (300, normal). |
| 184 | `public/fonts/F37Blanka-Regular.woff2` | 48,344 B | Primary WOFF2 for `Blanka` Regular (400, normal); **preloaded in `index.html`** (primary UI & body copy font). |
| 185 | `public/fonts/F37Blanka-Regular.woff` | 59,984 B | Legacy WOFF fallback for `Blanka` Regular (400, normal). |
| 186 | `public/fonts/F37Blanka-Medium.woff2` | 47,208 B | Primary WOFF2 for `Blanka` Medium (500, normal); **preloaded in `index.html`** (navigation, labels, buttons, subheadings). |
| 187 | `public/fonts/F37Blanka-Medium.woff` | 58,476 B | Legacy WOFF fallback for `Blanka` Medium (500, normal). |
| 188 | `public/fonts/F37Blanka-RegularItalic.woff2` | 49,808 B | Primary WOFF2 for `Blanka` Regular Italic (400, italic); loaded on demand via `src/index.css`. |
| 189 | `public/fonts/F37Blanka-RegularItalic.woff` | 61,976 B | Legacy WOFF fallback for `Blanka` Regular Italic (400, italic). |
| 190 | `public/fonts/F37Blanka-RegularExpanded.woff2` | 51,012 B | Primary WOFF2 for `Blanka Expanded` Regular (400, normal); mapped to `font-blanka-expanded` in `tailwind.config.js` (currently unused in JSX). |
| 191 | `public/fonts/F37Blanka-RegularExpanded.woff` | 62,968 B | Legacy WOFF fallback for `Blanka Expanded` Regular (400, normal). |
| 192 | `public/fonts/F37Blanka-MediumExpanded.woff2` | 50,488 B | Primary WOFF2 for `Blanka Expanded` Medium (500, normal); mapped to `font-blanka-expanded` in `tailwind.config.js` (currently unused in JSX). |
| 193 | `public/fonts/F37Blanka-MediumExpanded.woff` | 62,420 B | Legacy WOFF fallback for `Blanka Expanded` Medium (500, normal). |
