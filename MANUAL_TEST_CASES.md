# ZSW Watches — Manual Test Suite

> **Target Application:** ZSW Watches (`src/App.jsx` React Router SPA + Firebase Auth / Firestore / Cloudinary)  
> **Inspection Basis:** Read-only source inspection of all routes, layouts, contexts, components, and CMS tabs (`src/`). Live browser execution has **not** been performed in this authoring pass; all `Actual result / Status` fields are intentionally left blank for the human QA tester.  
> **Environment Note:** Do **not** execute destructive, order-placing, inventory-mutating, email-sending, or CMS-publishing tests against production. Use an authorized staging/local environment (`zsw-watches-dev1-1` or local emulator) with test accounts and test data.

---

## 1. Test Setup, Roles, Environment, and Reusable Test Data

### 1.1 Roles & Credential Placeholders

| Role | Code / DB Value | Access Scope | Credential Placeholder |
| :--- | :--- | :--- | :--- |
| **Guest (Signed-Out)** | `null` | Public storefront (`/`, `/collections`, `/products/:id`, `/team`, `/about`, `/cart`, `/wishlist`, `/login`, `/signup`), `/admin/login`. Redirected on protected routes and gated at `/checkout` Step 1. | N/A |
| **Customer** | `customer` | All public storefront routes + `/account`, `/account/profile`, `/account/orders`, `/account/orders/:id` (own orders only), `/account/addresses`, `/checkout`. Denied on `/admin/*`. | `TEST_CUSTOMER_EMAIL` / `TEST_CUSTOMER_PASSWORD` (e.g., `qa.customer@example.com`) |
| **Secondary Customer** | `customer` | Used for cross-user ownership checks (e.g., `/account/orders/:id` belonging to Primary Customer). | `TEST_CUSTOMER_B_EMAIL` / `TEST_CUSTOMER_B_PASSWORD` |
| **Store Admin** | `store_admin` or `admin` | Full `/admin/*` portal access + customer storefront. | `TEST_ADMIN_EMAIL` / `TEST_ADMIN_PASSWORD` (e.g., `storeadmin@example.com`) |
| **Master Admin** | `master_admin` | Treated identically to `admin`/`store_admin` in `ProtectedRoute` and `AuthContext` (`isMasterAdmin` aliases `isStoreAdmin`). | `TEST_MASTER_ADMIN_EMAIL` / `TEST_MASTER_ADMIN_PASSWORD` |

### 1.2 Environment & Preconditions

1. **Staging/Local Target:** Authorized staging URL (e.g., `https://zsw-watches-dev1-1.web.app` or `http://localhost:5173`).
2. **Browser Viewports:**
   - **Desktop:** `1440×900` (triggers `lg:` navigation, mega-menu, desktop sidebar filters, admin top nav).
   - **Mobile:** `390×844` (triggers mobile hamburger drawer, mobile bag icon, mobile filter drawer, admin bottom nav).
3. **Stripe State in Current Environment:** `.env` has no `VITE_STRIPE_PUBLISHABLE_KEY` and no `VITE_ENABLE_STRIPE_MOCK`. `DEFAULT_SITE_CONTENT.commerce.enableOnlinePayment` defaults to `false`.
4. **Staging Preview Bypass:** `ProtectedRoute` checks `?adminPreview=true`, `?preview=admin`, `?demo=admin`, and `sessionStorage.admin_preview_active === 'true'` **before** `currentUser` and `requiredRole`. Test preview flags only on authorized staging and clear `sessionStorage` afterward.

### 1.3 Reusable Test Data

- **Sample Product A (In-Stock):** Any active product with `stock >= 3` (obtain `:id` from `/collections` URL `/products/<id>` or `/admin/products`).
- **Sample Product B (Low/Single Stock):** Product with `stock = 1` (for COD stock-deduction & out-of-stock boundary tests).
- **Sample Coupon (Percentage):** Code `QATEST10`, Type `percentage`, Value `10`, Min Spend `100`, Max Cap `500`, Future Expiry.
- **Sample Address:** Label `QA Residence`, City `New York`, Street `711 Fifth Avenue, Suite 400`, Default `false`.
- **Sample Image:** Valid `.jpg` or `.png` `< 2 MB` (for ProfileEdit 2 MB limit) and `< 20 MB` (for Product/Collection/CMS Cloudinary uploads).

---

## 2. P0 Critical Smoke Checklist

- [ ] **Storefront Landing & Navigation** (`HOME-001`, `HDR-001`, `HDR-002`, `HDR-004`) — Home loads, hero CTA works, Patek/Rolex plaques route to `/collections?search=...`, search submits to `/collections?search=...`.
- [ ] **Catalog & Product Detail** (`COL-001`, `COL-004`, `PDP-001`, `PDP-005`) — Catalog loads products, brand/price filters work, PDP loads by `:id`, Add to Bag updates cart.
- [ ] **Cart & Coupon** (`CART-001`, `CART-003`, `CART-004`) — Quantity update recalculates subtotal, valid coupon applies discount, Proceed to Checkout opens `/checkout`.
- [ ] **Customer Auth & Route Guards** (`LOGIN-001`, `SIGNUP-001`, `ACCT-001`, `ORDSUC-002`) — Customer signup/login succeeds, signed-out `/account` redirects to `/login`, order receipt enforces ownership.
- [ ] **Checkout (COD & Stock Guard)** (`CHK-001`, `CHK-004`, `CHK-005`) — Standalone layout (no header/footer), guest gate at Step 1, COD creates 1 unpaid order + deducts stock + clears cart, insufficient stock blocks order & preserves cart.
- [ ] **Admin Auth & Role Isolation** (`ADMLOG-001`, `ADMLOG-003`, `ADMLAY-001`) — Admin login succeeds, customer role is rejected at `/admin/login`, signed-out `/admin` redirects to `/admin/login`.
- [ ] **Admin Catalog, Orders & CMS** (`ADMEDIT-001`, `ADMORDD-001`, `ADMCMS-002`) — Create product persists to storefront, order status update persists, CMS Save & Publish Live updates storefront after reload.
- [ ] **Redirects & Fallback** (`REDIR-001`, `REDIR-006`) — `/profile-edit` redirects to `/account/profile` (or `/login` when signed out), unknown routes redirect to `/`.

---

## 3. Detailed Test Cases by Sitemap Page

### 3.1 Home (`/`)

- [ ] **Test ID:** `HOME-001`
- **Page and route:** Home (`/`)
- **Control and location:** Hero Slider CTA link (e.g. `DISCOVER`, `EXPLORE THE COLLECTION`, `EXPLORE CARTIER`) & slide indicator buttons (`01`, `02`, `03`) in top hero banner
- **Scenario:** Switch hero slides manually and navigate via active slide CTA
- **Priority:** P0
- **Preconditions:** Guest or Customer on `/` (Desktop `1440×900`)
- **Test data:** Default hero slides
- **Steps:**
  1. Hover mouse over the hero banner to pause 7-second autoplay.
  2. Click slide indicator button `02`.
  3. Click the active hero CTA link (default `EXPLORE THE COLLECTION` or CMS-configured label).
- **Expected results:**
  - Step 2: Slide changes to slide 02 with updated headline, background image, and active `02` indicator.
  - Step 3: Navigates to the slide's configured route (default `/collections?category=Rolex%20CPO` for slide 02).
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `HOME-002`
- **Page and route:** Home (`/`)
- **Control and location:** `Explore Curated Selections` 4-tile grid & bottom link `DISCOVER ALL CURATED ATELIER COLLECTIONS`
- **Scenario:** Navigate from curated selection tile and bottom CTA
- **Priority:** P1
- **Preconditions:** Guest on `/`
- **Test data:** N/A
- **Steps:**
  1. Click the first curated selection tile (`EXPLORE COLLECTION`).
  2. Navigate back to `/` and click `DISCOVER ALL CURATED ATELIER COLLECTIONS`.
- **Expected results:**
  - Step 1: Navigates to `/collections?collection=<slug>` (or fallback category route).
  - Step 2: Navigates to `/collections`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `HOME-003`
- **Page and route:** Home (`/`)
- **Control and location:** `Available Now` 50/50 Showcase (`#section-available-now`) — `Prev`/`Next` (`aria-label="Previous Timepiece"` / `"Next Timepiece"`), pagination dots (`aria-label="Slide 1"`..), card links, `EXPLORE AVAILABLE NOW COLLECTION`, `SHOP THE AVAILABLE NOW COLLECTION`
- **Scenario:** Cycle through Available Now carousel and open a timepiece
- **Priority:** P1
- **Preconditions:** Guest on `/`; at least 4 products in `available-now` collection
- **Test data:** N/A
- **Steps:**
  1. Click `Next Timepiece` arrow button.
  2. Click `Previous Timepiece` arrow button.
  3. Click pagination dot `Slide 2`.
  4. Click any visible timepiece card in the carousel.
  5. Go back to `/` and click `SHOP THE AVAILABLE NOW COLLECTION`.
- **Expected results:**
  - Steps 1–3: Carousel advances, rewinds, and jumps to slide 2.
  - Step 4: Opens `/products/<id>` for the clicked watch.
  - Step 5: Opens `/collections?collection=available-now`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `HOME-004`
- **Page and route:** Home (`/`)
- **Control and location:** `Patek Philippe Brand Spotlight` CTA (`DISCOVER PATEK PHILIPPE`)
- **Scenario:** Navigate to Patek Philippe catalog filter
- **Priority:** P1
- **Preconditions:** Guest on `/`
- **Test data:** N/A
- **Steps:**
  1. Scroll to the Patek Philippe spotlight section.
  2. Click `DISCOVER PATEK PHILIPPE`.
- **Expected results:**
  - Navigates to `/collections?search=Patek` (or CMS override) showing matching timepieces.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `HOME-005`
- **Page and route:** Home (`/`)
- **Control and location:** `Discover Something Extraordinary` section — tab buttons (`All Curated` + up to 4 collection/fallback tabs), `Previous Timepieces` / `Next Timepieces`, dots, and `DISCOVER ALL ... TIMEPIECES →`
- **Scenario:** Switch collection tabs and paginate product track
- **Priority:** P1
- **Preconditions:** Guest on `/`
- **Test data:** N/A
- **Steps:**
  1. Click a secondary tab (e.g., `Rolex CPO` or second collection tab).
  2. If more than 4 products display, click `Next Timepieces` arrow button and a pagination dot.
  3. Click `All Curated`.
  4. Click `DISCOVER ALL ... TIMEPIECES →`.
- **Expected results:**
  - Step 1: Product track updates to the selected tab's watches and resets carousel index to 0.
  - Step 2: Track shifts horizontally and active dot updates.
  - Step 3: Track restores all curated watches.
  - Step 4: Navigates to `/collections`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `HOME-006`
- **Page and route:** Home (`/`)
- **Control and location:** `Heritage Interstitial` CTA (`DISCOVER CURATED TIMEPIECES`) & `Authorized Brand Houses` grid cards + `EXPLORE ALL AUTHORIZED BRANDS →`
- **Scenario:** Navigate from Heritage CTA and Brand House card
- **Priority:** P2
- **Preconditions:** Guest on `/`
- **Test data:** N/A
- **Steps:**
  1. Click `DISCOVER CURATED TIMEPIECES`.
  2. Return to `/`, scroll to Authorized Brand Houses, and click a brand card (e.g., `Patek Philippe` or `Rolex`).
  3. Return to `/` and click `EXPLORE ALL AUTHORIZED BRANDS →`.
- **Expected results:**
  - Step 1 & 3: Navigates to `/collections`.
  - Step 2: Navigates to that brand's configured link or `/collections?search=<BrandName>`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `HOME-007`
- **Page and route:** Home (`/`)
- **Control and location:** 4-Panel Parallax Stack (Cartier Spotlight + 3 Seasonal Showcases) — carousel arrows/dots & bottom `SHOP THE ...` links
- **Scenario:** Interact with parallax showcase carousels and CTA links
- **Priority:** P2
- **Preconditions:** Guest on `/`
- **Test data:** N/A
- **Steps:**
  1. Scroll to Cartier Spotlight panel and click `Next Cartier Slide`.
  2. Click `SHOP THE CARTIER COLLECTION`.
  3. Return to `/` and click `SHOP GOLD COLLECTION` on Panel 1.
- **Expected results:**
  - Step 1: Cartier 3-card showcase advances.
  - Step 2: Navigates to Cartier collection or `/collections?search=Cartier`.
  - Step 3: Navigates to `/collections?search=Gold` (or matched collection).
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `HOME-008`
- **Page and route:** Home (`/`)
- **Control and location:** `Salons & Showrooms` section — city tabs (`Philadelphia`, `New York`, `Geneva`, etc.), phone `tel:` link, `SCHEDULE PRIVATE ADVISORY`, `EXPLORE ALL SALONS`
- **Scenario:** Switch salon city tabs and verify advisory links
- **Priority:** P1
- **Preconditions:** Guest on `/`
- **Test data:** N/A
- **Steps:**
  1. Click the `New York` (or second) salon city tab.
  2. Inspect the displayed address, hours, and `tel:` href.
  3. Click `SCHEDULE PRIVATE ADVISORY`.
  4. Return to `/` and click `EXPLORE ALL SALONS`.
- **Expected results:**
  - Step 1–2: Salon card updates to the selected city's details and `tel:` href matches that salon's phone.
  - Step 3: Navigates to `/team`.
  - Step 4: Navigates to `/collections`.
- **Cleanup:** None
- **Actual result / Status:**

---

### 3.2 Collections Catalog (`/collections`)

- [ ] **Test ID:** `COL-001`
- **Page and route:** Collections (`/collections`)
- **Control and location:** Breadcrumb `HOME` link & Quick-Select horizontal scroller (`All Watches` + collection pills + left/right scroll buttons)
- **Scenario:** Scroll and select a curated collection pill
- **Priority:** P0
- **Preconditions:** Guest on `/collections` with at least 2 collections
- **Test data:** N/A
- **Steps:**
  1. Click the right scroll button (`aria-label="Scroll curated collections right"`).
  2. Click a collection pill (e.g., `Available Now`).
  3. Click `View All Collections →` in the header or `All Watches` pill.
- **Expected results:**
  - Step 1: Pill bar scrolls horizontally; left scroll button becomes enabled.
  - Step 2: URL updates to `?collection=<slug>`, product grid filters to that collection, and count badge updates.
  - Step 3: Collection filter clears and all watches display.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `COL-002`
- **Page and route:** Collections (`/collections?search=Rolex`)
- **Control and location:** URL query parameter `?search=` & Search Query Pill clear button (`✕`)
- **Scenario:** Direct URL search query and clearing search pill
- **Priority:** P0
- **Preconditions:** Guest
- **Test data:** Query `?search=Rolex`
- **Steps:**
  1. Navigate directly to `/collections?search=Rolex`.
  2. Verify the pill `Results for "Rolex"` and matching products.
  3. Click the `✕` button on the search pill.
- **Expected results:**
  - Step 1–2: Only products matching `Rolex` are shown.
  - Step 3: `search` parameter is removed from URL and full catalog displays.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `COL-003`
- **Page and route:** Collections (`/collections?brand=Patek%20Philippe`, `/collections?category=Rolex%20CPO`, `/collections?collection=available-now`)
- **Control and location:** URL query parameters `?brand=`, `?category=`, `?collection=`
- **Scenario:** Direct entry with brand, category, and collection query parameters
- **Priority:** P1
- **Preconditions:** Guest
- **Test data:** Valid brand, category, and collection slugs from catalog
- **Steps:**
  1. Open `/collections?brand=<ValidBrand>`.
  2. Open `/collections?category=<ValidCategory>`.
  3. Open `/collections?collection=available-now`.
- **Expected results:**
  - Each URL pre-selects the corresponding facet/collection and filters the grid immediately.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `COL-004`
- **Page and route:** Collections (`/collections`)
- **Control and location:** Desktop Left Facets Sidebar — `Maison / Brand`, `Price Range`, `Provenance & Condition`
- **Scenario:** Combine brand, price range, and condition filters
- **Priority:** P0
- **Preconditions:** Guest on `/collections` (Desktop `1440×900`)
- **Test data:** N/A
- **Steps:**
  1. Select a specific brand under `Maison / Brand`.
  2. Select a price tier (e.g., `$20,000.00 – $50,000.00`).
  3. Select a condition (e.g., `Certified Pre-Owned`).
  4. Click `Clear All (N)` in the top control bar.
- **Expected results:**
  - Steps 1–3: URL updates `?brand=...`, active filter count increments, and grid narrows to matching products.
  - Step 4: All filters reset to `All` and full catalog returns.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `COL-005`
- **Page and route:** Collections (`/collections`)
- **Control and location:** Sort dropdown (`#collections-sort-select`, `SORT BY:`)
- **Scenario:** Sort catalog by Price High-to-Low, Low-to-High, and Brand A-Z
- **Priority:** P1
- **Preconditions:** Guest on `/collections` with >= 3 differently priced watches
- **Test data:** N/A
- **Steps:**
  1. Select `Price: High to Low` (`price-desc`).
  2. Select `Price: Low to High` (`price-asc`).
  3. Select `Brand: A to Z` (`name-asc`).
  4. Select `Featured` (`featured`).
- **Expected results:**
  - Product cards reorder accurately for each sort option.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `COL-006`
- **Page and route:** Collections (`/collections`)
- **Control and location:** Mobile Filter Drawer (`Filters (N)` button, `Close filters`, `Reset`, `View N Timepieces`)
- **Scenario:** Open, apply, reset, and close mobile filter drawer
- **Priority:** P1
- **Preconditions:** Guest on `/collections` at Mobile viewport (`390×844`)
- **Test data:** N/A
- **Steps:**
  1. Tap `Filters (0)`.
  2. Select a brand and price range inside the modal (`role="dialog"`, `aria-label="Vault Filters"`).
  3. Tap `View N Timepieces`.
  4. Reopen `Filters (2)`, tap `Reset`, then tap `Close filters` (`aria-label="Close filters"`).
- **Expected results:**
  - Step 1: Slide-over drawer opens.
  - Step 2–3: Count updates live on `View N Timepieces`; tapping closes drawer and shows filtered grid.
  - Step 4: Filters reset and drawer closes.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `COL-007`
- **Page and route:** Collections (`/collections?search=NONEXISTENT_XYZ_999`)
- **Control and location:** Empty state `Reset All Filters` button
- **Scenario:** Verify empty search result state and reset recovery
- **Priority:** P1
- **Preconditions:** Guest
- **Test data:** `?search=NONEXISTENT_XYZ_999`
- **Steps:**
  1. Navigate to `/collections?search=NONEXISTENT_XYZ_999`.
  2. Click `Reset All Filters`.
- **Expected results:**
  - Step 1: Displays `"No Matching Timepieces Found"` and `0` count.
  - Step 2: Clears filters/search and restores catalog items.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `COL-008`
- **Page and route:** Collections (`/collections`)
- **Control and location:** `ProductCard` root link & Wishlist Heart icon button (`aria-label="Add to wishlist"` / `"Remove from wishlist"`)
- **Scenario:** Toggle wishlist directly from catalog card without navigating, then open PDP
- **Priority:** P1
- **Preconditions:** Guest on `/collections`
- **Test data:** First visible product card
- **Steps:**
  1. Hover over the first product card (desktop) and click the Wishlist Heart icon button.
  2. Click the same Heart icon button again.
  3. Click the product title/image area of the card.
- **Expected results:**
  - Step 1: Heart turns active (`aria-pressed="true"`), header Wishlist count increments by 1, toast confirms addition; page stays on `/collections`.
  - Step 2: Heart returns to inactive (`aria-pressed="false"`), header Wishlist count decrements.
  - Step 3: Navigates to `/products/<id>`.
- **Cleanup:** None
- **Actual result / Status:**

---

### 3.3 Product Detail (`/products/:id`)

> **How to obtain a valid `:id`:** Open `/collections`, click any timepiece card, and copy the `<id>` segment from `/products/<id>`.

- [ ] **Test ID:** `PDP-001`
- **Page and route:** Product Detail (`/products/<valid-id>`)
- **Control and location:** Left gallery thumbnail strip (`Angle 1`, `Angle 2`...), `360° Video` button (if video exists), and Wishlist toggle button (`Save to Wishlist` / `Remove from Wishlist`)
- **Scenario:** Switch gallery angles, play 360° video, and toggle wishlist
- **Priority:** P1
- **Preconditions:** Guest on `/products/<valid-id>` for a product with >= 2 images (and optional `videoUrl`)
- **Test data:** Valid product ID
- **Steps:**
  1. Click the second gallery thumbnail (`Angle 2`).
  2. If `360° Video` button is present, click it.
  3. Click the Wishlist toggle icon button on the main viewport.
- **Expected results:**
  - Step 1: Main viewport image updates to Angle 2.
  - Step 2: Main viewport switches to `<video>` player.
  - Step 3: `aria-pressed` toggles to `true`, toast appears, and Header Wishlist badge increments.
- **Cleanup:** Click Wishlist toggle again to remove.
- **Actual result / Status:**

- [ ] **Test ID:** `PDP-002`
- **Page and route:** Product Detail (`/products/<valid-id>`)
- **Control and location:** `On the Wrist • Live Story Reel` / `Watch Reel` button & Story Modal (`Mute`/`Unmute`, `Close Story`, tap-to-pause, `Add To Bag`)
- **Scenario:** Open Wrist Reel modal, toggle mute/play, and add to bag from reel
- **Priority:** P2
- **Preconditions:** Product has `storyVideoUrl` or `wristReelUrl` configured
- **Test data:** Valid product ID with story reel
- **Steps:**
  1. Click `On the Wrist • Live Story Reel`.
  2. Click `Mute` / `Unmute` button.
  3. Tap the video viewport to pause/resume.
  4. Click `Add To Bag` inside the modal.
- **Expected results:**
  - Step 1: Full-screen vertical story modal opens and video plays.
  - Step 2–3: Audio mutes/unmutes; video pauses/resumes.
  - Step 4: Modal closes and item is added to Cart.
- **Cleanup:** Remove item from `/cart`.
- **Actual result / Status:**

- [ ] **Test ID:** `PDP-003`
- **Page and route:** Product Detail (`/products/<valid-id>`)
- **Control and location:** `Configuration / Case Size` variant buttons & price display
- **Scenario:** Select a case size variant and verify price update
- **Priority:** P1
- **Preconditions:** Product has >= 2 variants (e.g., `36mm`, `40mm`, `42mm`)
- **Test data:** Valid multi-variant product ID
- **Steps:**
  1. Note the initial displayed price.
  2. Click a different case size variant button (e.g., `42mm`).
- **Expected results:**
  - Selected variant button highlights and the main price updates to that variant's formatted price.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `PDP-004`
- **Page and route:** Product Detail (`/products/<valid-id>`)
- **Control and location:** Displayed price & `LocalizationContext` currency
- **Scenario:** Verify currency conversion display on PDP
- **Priority:** P1
- **Preconditions:** Product with base USD price (e.g., `$25,000`); store currency changed in CMS `identity` / `commerce` or default USD
- **Test data:** Valid product ID
- **Steps:**
  1. Inspect formatted price on PDP under `USD`.
  2. (If testing multi-currency) Change store default currency in `/admin/site-content?tab=identity` to `AED` or `EUR`, save, and reload `/products/<valid-id>`.
- **Expected results:**
  - Price displays with the active currency symbol/code and converted amount (`basePrice * rate`).
- **Cleanup:** Restore base currency to `USD` if changed.
- **Actual result / Status:**

- [ ] **Test ID:** `PDP-005`
- **Page and route:** Product Detail (`/products/<valid-id>`)
- **Control and location:** `ADD TO BAG` button & `BUY NOW` button
- **Scenario:** Add in-stock watch to bag and test Buy Now navigation
- **Priority:** P0
- **Preconditions:** Guest or Customer on `/products/<valid-id>` for an in-stock watch (`stock > 0`)
- **Test data:** Valid in-stock product ID
- **Steps:**
  1. Click `ADD TO BAG`.
  2. Wait 2 seconds and verify Header Bag count.
  3. Click `BUY NOW`.
- **Expected results:**
  - Step 1: Button temporarily shows `ADDED TO BAG`, toast `"Timepiece added to your bag"` appears, Header Bag count increments by 1.
  - Step 3: Navigates directly to `/checkout` with the selected item/variant as the active Buy Now item.
- **Cleanup:** Remove item from `/cart` and clear pending Buy Now by clicking `Back to Cart` on `/checkout`.
- **Actual result / Status:**

- [ ] **Test ID:** `PDP-006`
- **Page and route:** Product Detail (`/products/<out-of-stock-id>`)
- **Control and location:** `ADD TO BAG` & `BUY NOW` buttons on out-of-stock watch
- **Scenario:** Verify purchase buttons are disabled when stock is 0
- **Priority:** P1
- **Preconditions:** Product with `stock = 0` or `stockStatus = 'outofstock'`
- **Test data:** Out-of-stock product ID
- **Steps:**
  1. Open `/products/<out-of-stock-id>`.
  2. Attempt to click `ADD TO BAG` and `BUY NOW`.
- **Expected results:**
  - Both buttons are `disabled` and cannot add the watch to cart or open `/checkout`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `PDP-007`
- **Page and route:** Product Detail (`/products/<valid-id>`)
- **Control and location:** Horological Tabs (`Technical Specifications`, `30-Point Inspection`, `Provenance & History`, `Collector Reviews (N)`) & `Submit Review` modal
- **Scenario:** Switch all 4 tabs and submit a valid collector review
- **Priority:** P1
- **Preconditions:** Guest or Customer on `/products/<valid-id>`
- **Test data:** Rating `5`, Name `QA Collector`, Title `Superb Timekeeping`, Comment `Runs within +1s/day, crisp bezel action.`
- **Steps:**
  1. Click `30-Point Inspection`, then `Provenance & History`, then `Collector Reviews (N)`.
  2. Click `Submit Review`.
  3. Fill `Rating`, `Your Name`, `Review Title`, `Review Comments` and click `Submit Review` inside the modal.
- **Expected results:**
  - Step 1: Each tab renders its respective content panel.
  - Step 2: Review modal opens.
  - Step 3: Modal closes, review submits (check `/admin/reviews` moderation queue if approval is required before public display).
- **Cleanup:** Delete the test review from `/admin/reviews`.
- **Actual result / Status:**

- [ ] **Test ID:** `PDP-008`
- **Page and route:** Product Detail (`/products/<valid-id>`)
- **Control and location:** Review Modal (`Review Comments` required field, `✕` close button)
- **Scenario:** Reject empty review comment and cancel modal via close button
- **Priority:** P2
- **Preconditions:** Review modal open on `/products/<valid-id>`
- **Test data:** Empty `Review Comments`
- **Steps:**
  1. Leave `Review Comments` blank and click `Submit Review`.
  2. Click `✕` to close the modal.
- **Expected results:**
  - Step 1: Browser/form validation prevents submission; no review is created.
  - Step 2: Modal closes cleanly.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `PDP-009`
- **Page and route:** Product Detail (`/products/invalid-nonexistent-id-999`)
- **Control and location:** Not Found state & `Explore Certified Vault` link
- **Scenario:** Handle invalid/non-existent product ID
- **Priority:** P1
- **Preconditions:** Guest
- **Test data:** `/products/invalid-nonexistent-id-999`
- **Steps:**
  1. Navigate directly to `/products/invalid-nonexistent-id-999`.
  2. Click `Explore Certified Vault`.
- **Expected results:**
  - Step 1: Displays `"Timepiece Not Found"` error state without crashing.
  - Step 2: Navigates to `/collections`.
- **Cleanup:** None
- **Actual result / Status:**

---

### 3.4 Team (`/team`) & `/about` Alias

- [ ] **Test ID:** `TEAM-001`
- **Page and route:** Team (`/team`) and About (`/about`)
- **Control and location:** Direct route access to `/team` and `/about`
- **Scenario:** Verify `/about` renders the identical Team page
- **Priority:** P1
- **Preconditions:** Guest
- **Test data:** N/A
- **Steps:**
  1. Navigate directly to `/team`.
  2. Navigate directly to `/about`.
- **Expected results:**
  - Both routes render `Our Horological Specialists` with the same active team member cards and concierge banner; `/about` stays at `/about` (alias, not redirect).
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `TEAM-002`
- **Page and route:** Team (`/team`)
- **Control and location:** Member card `Contact Advisor` button, email button, and `Contact Advisor Consultation Modal` (`WhatsApp`, `Call`, `Copy Email`, `Email App`, `✕`)
- **Scenario:** Open advisor modal and test quick contact actions without sending external messages
- **Priority:** P1
- **Preconditions:** At least 1 active team member in CMS `team`
- **Test data:** N/A
- **Steps:**
  1. Click `Contact Advisor` on the first team card.
  2. Click `Copy Email`.
  3. Inspect `href` attributes of `WhatsApp`, `Call`, and `Email App` links.
  4. Click `Close modal` (`aria-label="Close modal"`).
- **Expected results:**
  - Step 1: Modal opens (`role="dialog"`, `aria-modal="true"`) showing the advisor's name.
  - Step 2: Advisor email is copied to clipboard and toast confirms.
  - Step 3: `WhatsApp` points to `https://wa.me/...`, `Call` to `tel:...`, `Email App` to `mailto:...`.
  - Step 4: Modal closes.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `TEAM-003`
- **Page and route:** Team (`/team`)
- **Control and location:** Advisor Consultation Inquiry Form (`Your Name *`, `Your Email *`, `Phone Number`, `Subject`, `Message *`, `Send Inquiry`, `Cancel`)
- **Scenario:** Submit valid inquiry, reject missing required fields, and test Cancel
- **Priority:** P1
- **Preconditions:** Advisor modal open on `/team`
- **Test data:** Name `QA Client`, Email `qa.client@example.com`, Phone `+1 555 010 2030`, Message `Interested in viewing Daytona 116500LN.`
- **Steps:**
  1. Leave `Your Name *` blank and click `Send Inquiry`.
  2. Click `Cancel`, reopen modal, fill all required fields, and click `Send Inquiry`.
  3. Click `Done` on the `"Inquiry Received"` screen.
- **Expected results:**
  - Step 1: Required field validation blocks submission.
  - Step 2: Submits `advisor_inquiry` notification and displays `"Inquiry Received"`.
  - Step 3: Modal closes.
- **Cleanup:** Dismiss/ignore test inquiry in admin notifications if surfaced.
- **Actual result / Status:**

- [ ] **Test ID:** `TEAM-004`
- **Page and route:** Team (`/team`)
- **Control and location:** Concierge Booking Banner (`Call Concierge: ...` `tel:` link & `Browse Available Pieces` link)
- **Scenario:** Verify concierge phone link and catalog navigation
- **Priority:** P2
- **Preconditions:** Guest on `/team`
- **Test data:** N/A
- **Steps:**
  1. Inspect `Call Concierge` link `href`.
  2. Click `Browse Available Pieces`.
- **Expected results:**
  - Step 1: `href` starts with `tel:` matching CMS contact phone.
  - Step 2: Navigates to `/collections`.
- **Cleanup:** None
- **Actual result / Status:**

---

### 3.5 Shopping Bag / Cart (`/cart`)

- [ ] **Test ID:** `CART-001`
- **Page and route:** Cart (`/cart`)
- **Control and location:** Quantity `-` (`aria-label="Decrease quantity"`) and `+` (`aria-label="Increase quantity"`) buttons
- **Scenario:** Increment and decrement item quantity and verify live totals
- **Priority:** P0
- **Preconditions:** Cart contains 1 unit of Sample Product A (`stock >= 3`)
- **Test data:** N/A
- **Steps:**
  1. Click `+` (`Increase quantity`).
  2. Reload `/cart`.
  3. Click `-` (`Decrease quantity`).
- **Expected results:**
  - Step 1: Quantity updates to `2`; `Vault Subtotal`, `Tax / VAT` (if enabled), and `Total Due` double/recalculate.
  - Step 2: Quantity `2` persists after reload.
  - Step 3: Quantity returns to `1` and totals recalculate.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `CART-002`
- **Page and route:** Cart (`/cart`)
- **Control and location:** Trash icon (`aria-label="Remove timepiece"`), inline `Remove` and `Cancel` buttons
- **Scenario:** Cancel item removal, then confirm removal
- **Priority:** P0
- **Preconditions:** Cart contains Sample Product A
- **Test data:** N/A
- **Steps:**
  1. Click the Trash icon (`Remove timepiece`).
  2. Click `Cancel`.
  3. Click the Trash icon again, then click `Remove`.
- **Expected results:**
  - Step 1: Inline confirmation (`Remove` / `Cancel`) appears.
  - Step 2: Confirmation dismisses; item remains in cart.
  - Step 3: Item is removed, toast `"Removed from vault bag"` displays, Header Bag count updates.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `CART-003`
- **Page and route:** Cart (`/cart`)
- **Control and location:** Collector Voucher input (`placeholder="e.g. VIP2026"`), `Apply` button, `Remove` coupon button
- **Scenario:** Apply valid coupon, reject invalid coupon, and remove coupon
- **Priority:** P0
- **Preconditions:** Cart has subtotal >= `minSpend` of Sample Coupon `QATEST10`
- **Test data:** Valid `QATEST10`, Invalid `INVALID999`
- **Steps:**
  1. Enter `INVALID999` and click `Apply`.
  2. Clear input, enter `qatest10` (lowercase), and click `Apply`.
  3. Click `Remove` next to the applied coupon.
- **Expected results:**
  - Step 1: Error toast displays; no discount applied.
  - Step 2: Input auto-uppercases to `QATEST10`, coupon applies, `Collector Discount` row deducts 10% (up to `maxDiscount`), `Total Due` updates.
  - Step 3: Discount clears, toast `"Promo code removed"`, `Total Due` restores.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `CART-004`
- **Page and route:** Cart (`/cart`)
- **Control and location:** `PROCEED TO CHECKOUT` button & `Continue Browsing` link & Empty State `Explore Timepieces` link
- **Scenario:** Proceed to checkout from populated cart and verify empty cart state
- **Priority:** P0
- **Preconditions:** Cart populated with 1 item
- **Test data:** N/A
- **Steps:**
  1. Click `PROCEED TO CHECKOUT`.
  2. On `/checkout`, click `Back to Cart`.
  3. Remove all items from `/cart`, then click `Explore Timepieces`.
- **Expected results:**
  - Step 1: Navigates to `/checkout` (`state: { fromCart: true }`).
  - Step 2: Returns to `/cart` with item intact.
  - Step 3: Empty state displays `"Your Bag is Empty"` and `Explore Timepieces` navigates to `/collections`.
- **Cleanup:** None
- **Actual result / Status:**

---

### 3.6 Wishlist (`/wishlist`)

- [ ] **Test ID:** `WISH-001`
- **Page and route:** Wishlist (`/wishlist`)
- **Control and location:** Back button (`aria-label="Go back"`), Share button (`aria-label="Share wishlist"`), Remove button (`title="Remove from wishlist"`), `Add to Bag` button, `Complementary Selections` cards
- **Scenario:** Add wishlisted item to bag, share wishlist, remove item, and test empty state
- **Priority:** P1
- **Preconditions:** At least 1 in-stock watch saved in Wishlist
- **Test data:** N/A
- **Steps:**
  1. Navigate to `/wishlist`.
  2. Click `Share wishlist`.
  3. Click `Add to Bag` on a wishlisted card.
  4. Click `Remove from wishlist` icon on the card.
  5. When empty, click `Explore Certified Timepieces`.
- **Expected results:**
  - Step 2: Invokes Web Share API or copies URL and shows toast `"Wishlist link copied to clipboard."`.
  - Step 3: Item is added to Cart, Header Bag count increments, and `#action-toast` displays.
  - Step 4: Card is removed; empty state `"Your Wishlist is Empty"` renders if no items remain.
  - Step 5: Navigates to `/collections`.
- **Cleanup:** Clear Cart.
- **Actual result / Status:**

---

### 3.7 Customer Login (`/login`) & Signup (`/signup`)

- [ ] **Test ID:** `LOGIN-001`
- **Page and route:** Login (`/login`)
- **Control and location:** `Email` / `Mobile Phone` toggle, `#login-email`, `#passcode-input`, `#toggle-password`, `#submit-btn`
- **Scenario:** Sign in with valid customer email and password, and test password visibility toggle
- **Priority:** P0
- **Preconditions:** Guest on `/login`
- **Test data:** `TEST_CUSTOMER_EMAIL` / `TEST_CUSTOMER_PASSWORD`
- **Steps:**
  1. Enter `TEST_CUSTOMER_EMAIL` in `#login-email` and `TEST_CUSTOMER_PASSWORD` in `#passcode-input`.
  2. Click `#toggle-password` twice.
  3. Click `#submit-btn`.
- **Expected results:**
  - Step 2: `#passcode-input` toggles between `type="text"` and `type="password"`.
  - Step 3: `#auth-toast` `"Signed In Successfully"` displays and redirects to `/account` (or saved return route).
- **Cleanup:** Sign out after testing.
- **Actual result / Status:**

- [ ] **Test ID:** `LOGIN-002`
- **Page and route:** Login (`/login`)
- **Control and location:** `#login-email`, `#passcode-input`, `#submit-btn`, `<div role="alert">`
- **Scenario:** Reject invalid credentials
- **Priority:** P0
- **Preconditions:** Guest on `/login`
- **Test data:** `TEST_CUSTOMER_EMAIL` / `WrongPassword123!`
- **Steps:**
  1. Enter `TEST_CUSTOMER_EMAIL` and `WrongPassword123!`.
  2. Click `#submit-btn`.
- **Expected results:**
  - Error banner (`role="alert"`) and error toast display; user remains signed out on `/login`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `LOGIN-003`
- **Page and route:** Login (`/login`)
- **Control and location:** `Mobile Phone` toggle, `CountryCodeSelector`, `#login-phone`, `Clear mobile number` button
- **Scenario:** Sign in via registered mobile phone and reject unregistered phone
- **Priority:** P1
- **Preconditions:** Guest on `/login`
- **Test data:** Unregistered `+1 5550009999`, Registered customer phone
- **Steps:**
  1. Click `Mobile Phone`.
  2. Type `5550009999`, click `Clear mobile number`, re-enter `5550009999` + any password, and submit.
  3. Enter the registered customer's phone + password and submit.
- **Expected results:**
  - Step 2: Clear button empties `#login-phone`; submitting unregistered number displays `"No registered account found with mobile number..."`.
  - Step 3: Resolves email via `findUserByPhone` and signs in.
- **Cleanup:** Sign out.
- **Actual result / Status:**

- [ ] **Test ID:** `LOGIN-004`
- **Page and route:** Login (`/login`)
- **Control and location:** `Forgot Password?` button, `#tab-register` (`Link` to `/signup`), `Return to Storefront` (`/`)
- **Scenario:** Validate Forgot Password requires email and test tab/storefront navigation
- **Priority:** P1
- **Preconditions:** Guest on `/login`
- **Test data:** `TEST_CUSTOMER_EMAIL`
- **Steps:**
  1. With `#login-email` blank, click `Forgot Password?`.
  2. Enter `TEST_CUSTOMER_EMAIL` and click `Forgot Password?`.
  3. Click `#tab-register`.
- **Expected results:**
  - Step 1: Toasts `"Please enter your email address above first to receive a password reset link."`.
  - Step 2: Triggers `resetPassword` and shows confirmation toast.
  - Step 3: Navigates to `/signup`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `SIGNUP-001`
- **Page and route:** Signup (`/signup`)
- **Control and location:** `#honorificSelector`, `#signup-name`, `CountryCodeSelector` + `#signup-phone`, `#signup-email`, `#signup-password` + visibility toggle, Terms checkbox, `Create Account` button, `Sign In` link
- **Scenario:** Register a new customer account with valid data
- **Priority:** P0
- **Preconditions:** Guest on `/signup`
- **Test data:** Honorific `Mr.`, Name `QA New Collector`, Phone `+1 5551234567`, Email `qa.new.<timestamp>@example.com`, Password `QaPass123!`, Terms checked
- **Steps:**
  1. Select `Mr.` in `#honorificSelector`.
  2. Fill name, phone, email, and password; ensure Terms checkbox is checked.
  3. Click `Create Account`.
- **Expected results:**
  - Account is created with role `customer`, success toast displays, and user is redirected to `/account` (or return URL).
- **Cleanup:** Delete test user from `/admin/customers` / Firebase Auth if needed.
- **Actual result / Status:**

- [ ] **Test ID:** `SIGNUP-002`
- **Page and route:** Signup (`/signup`)
- **Control and location:** `#signup-password`, Terms checkbox, `Create Account` button
- **Scenario:** Reject short password (< 6 chars) and unchecked terms
- **Priority:** P1
- **Preconditions:** Guest on `/signup`
- **Test data:** Password `12345`
- **Steps:**
  1. Fill valid name, phone, email; enter `12345` in `#signup-password`; click `Create Account`.
  2. Enter `123456` in `#signup-password`, uncheck Terms checkbox, and click `Create Account`.
- **Expected results:**
  - Step 1: Displays `"Password must be at least 6 characters."`; no account created.
  - Step 2: Displays `"Please agree to the terms to proceed."` (or HTML5 required prompt); no account created.
- **Cleanup:** None
- **Actual result / Status:**

---

### 3.8 Order Confirmation & Receipt (`/account/orders/:id`)

- [ ] **Test ID:** `ORDSUC-001`
- **Page and route:** Order Confirmation (`/account/orders/<own-order-id>`)
- **Control and location:** Page content & `Continue Shopping` link (`/collections`)
- **Scenario:** Signed-in order owner views order confirmation and clicks Continue Shopping
- **Priority:** P0
- **Preconditions:** Signed in as `TEST_CUSTOMER_EMAIL` who owns `<own-order-id>`
- **Test data:** Valid order ID owned by `TEST_CUSTOMER_EMAIL`
- **Steps:**
  1. Navigate to `/account/orders/<own-order-id>`.
  2. Verify order ID, items, status, and totals.
  3. Click `Continue Shopping`.
- **Expected results:**
  - Step 1–2: Order confirmation renders cleanly.
  - Step 3: Navigates to `/collections`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `ORDSUC-002`
- **Page and route:** Order Confirmation (`/account/orders/<own-order-id>`)
- **Control and location:** Route access & Firestore ownership rule (`App.jsx` mounts route outside `ProtectedRoute`, `firestore.rules` enforces `isAdmin() || resource.data.userId == request.auth.uid`)
- **Scenario:** Verify signed-out visitor and non-owner customer cannot read another user's order
- **Priority:** P0
- **Preconditions:** (A) Guest signed out; (B) Signed in as `TEST_CUSTOMER_B_EMAIL`
- **Test data:** Order ID owned by `TEST_CUSTOMER_EMAIL`
- **Steps:**
  1. As Guest, navigate directly to `/account/orders/<own-order-id>`.
  2. Sign in as `TEST_CUSTOMER_B_EMAIL` and navigate to `/account/orders/<own-order-id>`.
  3. Click `Return to Store`.
- **Expected results:**
  - Steps 1–2: Router does **not** redirect to `/login` (route is outside `ProtectedRoute`), but Firestore denies the read and the page displays `"Order Not Found"` with no order data exposed.
  - Step 3: Navigates to `/collections`.
- **Cleanup:** Sign out `TEST_CUSTOMER_B_EMAIL`.
- **Actual result / Status:**

- [ ] **Test ID:** `ORDSUC-003`
- **Page and route:** Order Confirmation (`/account/orders/invalid-order-999`)
- **Control and location:** `Return to Store` link
- **Scenario:** Handle invalid/non-existent order ID
- **Priority:** P1
- **Preconditions:** Signed in as `TEST_CUSTOMER_EMAIL`
- **Test data:** `/account/orders/invalid-order-999`
- **Steps:**
  1. Navigate to `/account/orders/invalid-order-999`.
- **Expected results:**
  - Displays `"Order Not Found"` state with `Return to Store` link to `/collections`.
- **Cleanup:** None
- **Actual result / Status:**

---

### 3.9 Protected Customer Portal (`/account`, `/account/profile`, `/account/orders`, `/account/addresses`)

- [ ] **Test ID:** `ACCT-001`
- **Page and route:** Protected Customer Routes (`/account`, `/account/profile`, `/account/orders`, `/account/addresses`)
- **Control and location:** `ProtectedRoute` auth guard
- **Scenario:** Signed-out visitor is redirected to `/login` for all 4 protected customer routes
- **Priority:** P0
- **Preconditions:** Signed out (Guest) and `sessionStorage.admin_preview_active` not set
- **Test data:** N/A
- **Steps:**
  1. Navigate directly to `/account`.
  2. Navigate directly to `/account/profile`.
  3. Navigate directly to `/account/orders`.
  4. Navigate directly to `/account/addresses`.
- **Expected results:**
  - Each URL redirects immediately to `/login` with `state.from` preserved.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `ACCT-002`
- **Page and route:** Account (`/account`)
- **Control and location:** `My Addresses` (`Manage All`, `#addAddressBtn`, `Set Default`, `Delete`), `Account Management` (`Order History`, `Edit User Profile`, Concierge CTA, `Sign Out`)
- **Scenario:** Add, set default, cancel, and delete address from `/account` modal; test account navigation & sign out
- **Priority:** P1
- **Preconditions:** Signed in as `TEST_CUSTOMER_EMAIL` on `/account`
- **Test data:** Label `QA Office`, City `New York`, Street `350 Madison Ave`
- **Steps:**
  1. Click `Add Address` (`#addAddressBtn`), leave fields blank, click `Save Address`.
  2. Click `Cancel`, reopen modal, fill Label/City/Street, click `Save Address`.
  3. Click `Set Default` on the new address card.
  4. Click `Delete` and dismiss `window.confirm`, then click `Delete` and accept `window.confirm`.
  5. Click `Order History` -> Back -> `Edit User Profile` -> Back -> `Manage All` -> Back -> `Sign Out`.
- **Expected results:**
  - Step 1: Validation error `"Please enter an address label or title."` displays; modal stays open.
  - Step 2: Address saves and appears in `My Addresses`.
  - Step 3: Address becomes default.
  - Step 4: Dismissing confirm keeps address; accepting removes it.
  - Step 5: Links navigate to `/account/orders`, `/account/profile`, `/account/addresses`; `Sign Out` logs out and redirects to `/login`.
- **Cleanup:** Ensure no test address remains.
- **Actual result / Status:**

- [ ] **Test ID:** `PROF-001`
- **Page and route:** Profile Edit (`/account/profile`)
- **Control and location:** Portrait file input (`<input type="file" accept="image/*">`), `Title / Honorific` buttons, `Full Name`, `Contact Phone`, `Dispatch & Allocation Alerts` checkboxes, `#saveDossierBtn` (`SAVE PROFILE PREFERENCES`), `Discard Changes`
- **Scenario:** Update profile preferences, persist across reload, and test Discard Changes
- **Priority:** P1
- **Preconditions:** Signed in as `TEST_CUSTOMER_EMAIL` on `/account/profile`
- **Test data:** Honorific `Dr.`, Name `QA Tester`, Phone `+1 555 888 9999`, valid image `< 2 MB`, oversize image `> 2 MB`
- **Steps:**
  1. Upload an image `> 2 MB`.
  2. Upload a valid image `< 2 MB`.
  3. Select `Dr.`, edit `Full Name` and `Contact Phone`, toggle `Insured Shipment Updates` checkbox.
  4. Click `Discard Changes`, then return to `/account/profile` and verify unsaved edits were discarded.
  5. Re-apply edits and click `SAVE PROFILE PREFERENCES` (`#saveDossierBtn`), then reload `/account/profile`.
- **Expected results:**
  - Step 1: Rejects with `"Image must be under 2MB."`.
  - Step 2: Preview updates.
  - Step 4: Navigates to `/account`; edits are not saved.
  - Step 5: `#saveToast` displays; updated fields persist after page reload.
- **Cleanup:** Restore original profile name/phone if needed.
- **Actual result / Status:**

- [ ] **Test ID:** `ORDHIST-001`
- **Page and route:** Order History (`/account/orders`)
- **Control and location:** `All Orders` tab, `View Dispatch Details` link, Empty State `Explore Collections` link
- **Scenario:** View order history list and open an order's dispatch details
- **Priority:** P1
- **Preconditions:** Signed in as `TEST_CUSTOMER_EMAIL` with >= 1 order (also test with a new account that has 0 orders)
- **Test data:** N/A
- **Steps:**
  1. Navigate to `/account/orders`.
  2. Click `View Dispatch Details` on an order card.
  3. (On 0-order account) Open `/account/orders` and click `Explore Collections`.
- **Expected results:**
  - Step 1: Displays order cards with ID, date, status badge, item count, and formatted total.
  - Step 2: Navigates to `/account/orders/<orderId>`.
  - Step 3: Empty state displays and `Explore Collections` navigates to `/collections`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `ADDR-001`
- **Page and route:** Addresses (`/account/addresses`)
- **Control and location:** `Back to My Account`, `Add Address`, per-card `Edit`, `Set Default`, `Delete`, Modal (`#addr-title`, `#addr-city`, `#addr-notes`, `Save Address`, `Cancel`, `Close modal`)
- **Scenario:** Create, validate, edit, set default, and delete an address
- **Priority:** P1
- **Preconditions:** Signed in as `TEST_CUSTOMER_EMAIL` on `/account/addresses`
- **Test data:** Title `QA Villa`, City `Dubai`, Notes `Palm Jumeirah, Villa 12`
- **Steps:**
  1. Click `Add Address`, leave fields blank, click `Save Address`.
  2. Fill `#addr-title`, `#addr-city`, `#addr-notes`, click `Save Address`.
  3. Click `Edit` on `QA Villa`, append ` Apt 2` to `#addr-notes`, click `Save Address`.
  4. Click `Set Default` on `QA Villa` (if not default).
  5. Click `Delete` on `QA Villa` and confirm.
- **Expected results:**
  - Step 1: Toasts `'Please enter both an address label and street details.'`.
  - Step 2–3: Address is created and updated in the list.
  - Step 4: Address becomes default (`Set Default` button hides on that card).
  - Step 5: Address is removed after confirmation.
- **Cleanup:** None
- **Actual result / Status:**

---

### 3.10 Standalone Checkout (`/checkout`)

- [ ] **Test ID:** `CHK-001`
- **Page and route:** Checkout (`/checkout`)
- **Control and location:** Standalone layout (minimal header with logo & `Back to Cart`), Step 1 `Sign In` / `Create New Account`
- **Scenario:** Verify checkout renders without global Header/Footer and gates guest users at Step 1
- **Priority:** P0
- **Preconditions:** Signed out (Guest) with 1 item in Cart
- **Test data:** `TEST_CUSTOMER_EMAIL` / `TEST_CUSTOMER_PASSWORD`
- **Steps:**
  1. Navigate to `/checkout` from `/cart`.
  2. Verify global storefront header/footer/floating Help Desk are absent.
  3. Click `Sign In` in Step 1 and sign in with `TEST_CUSTOMER_EMAIL`.
- **Expected results:**
  - Step 1–2: Only minimal checkout header (`Back to Cart`, `100% Safe & Secure`) renders; Step 1 (`1. LOGIN OR SIGN UP`) is active.
  - Step 3: After login, user returns to `/checkout` and advances to Step 2.
- **Cleanup:** Sign out or continue to `CHK-002`.
- **Actual result / Status:**

- [ ] **Test ID:** `CHK-002`
- **Page and route:** Checkout (`/checkout`)
- **Control and location:** Step 1 `CHANGE` button, Step 2 saved address `DELIVER HERE` & `+ ADD A NEW ADDRESS` form (`SAVE AND DELIVER HERE`, `Cancel`)
- **Scenario:** Add a new delivery address at Step 2 and advance to Step 3
- **Priority:** P1
- **Preconditions:** Signed in as `TEST_CUSTOMER_EMAIL` on `/checkout` with 1 item in Cart
- **Test data:** Full Name `QA Recipient`, Phone `5552223344`, City `New York`, Type `Work`, Address `500 Park Ave`
- **Steps:**
  1. Click `+ ADD A NEW ADDRESS`.
  2. Click `Cancel`, reopen, leave required fields blank and click `SAVE AND DELIVER HERE`.
  3. Fill all required fields and click `SAVE AND DELIVER HERE`.
- **Expected results:**
  - Step 2: Validation blocks empty submission.
  - Step 3: Address is saved to user's address book and checkout advances to Step 3 (`ORDER SUMMARY`).
- **Cleanup:** Delete `500 Park Ave` from `/account/addresses`.
- **Actual result / Status:**

- [ ] **Test ID:** `CHK-003`
- **Page and route:** Checkout (`/checkout`)
- **Control and location:** Step 3 (`ORDER SUMMARY`) `-` / `+` quantity buttons, `REMOVE` button, `CONTINUE` button, Sidebar Coupon (`Enter Coupon Code`, `APPLY`, `REMOVE`)
- **Scenario:** Adjust item quantity, apply/remove coupon, and advance to Payment Step 4
- **Priority:** P1
- **Preconditions:** Signed in on `/checkout` Step 3 with 1 unit of Sample Product A (`stock >= 3`)
- **Test data:** Coupon `QATEST10`
- **Steps:**
  1. Click `+` on the item row, then `-` back to `1`.
  2. Enter `QATEST10` in sidebar coupon box and click `APPLY`.
  3. Click `CONTINUE`.
- **Expected results:**
  - Step 1: Quantity and sidebar totals update live.
  - Step 2: Discount row appears and `Total Payable` recalculates.
  - Step 3: Advances to Step 4 (`PAYMENT OPTIONS`).
- **Cleanup:** Remove coupon if not placing order.
- **Actual result / Status:**

- [ ] **Test ID:** `CHK-004`
- **Page and route:** Checkout (`/checkout`)
- **Control and location:** Step 4 `CONFIRM ORDER (CASH ON DELIVERY)` button
- **Scenario:** COD order placement succeeds: creates exactly 1 unpaid COD order, deducts stock, and clears cart
- **Priority:** P0
- **Preconditions:** Signed in as `TEST_CUSTOMER_EMAIL` on `/checkout` Step 4; Cart contains `1` unit of Sample Product B (note its initial stock `S`, e.g., `S = 2`)
- **Test data:** Valid delivery address & phone
- **Steps:**
  1. Click `CONFIRM ORDER (CASH ON DELIVERY)` once (do not double-click; verify button disables while submitting).
  2. Wait for redirect to `/account/orders/<new-order-id>`.
  3. Check `/cart` (or Header Bag count).
  4. Check `/admin/orders` and `/admin/products/edit/<product-B-id>`.
- **Expected results:**
  - Step 1–2: Button enters loading/disabled state (preventing duplicate submission); redirects to `/account/orders/<new-order-id>`.
  - Step 3: Cart is empty (`0` items). *(Note: if entered via PDP `BUY NOW`, existing cart is preserved and only `zsw_pending_buy_now_item` is cleared.)*
  - Step 4: Exactly **one** order exists with `paymentMethod: cash_on_delivery`, `paymentStatus: pending_cod`; Product B stock is `S - 1`.
- **Cleanup:** Restore Product B stock to `S` and delete the test order from `/admin/orders` (if staging cleanup is desired).
- **Actual result / Status:**

- [ ] **Test ID:** `CHK-005`
- **Page and route:** Checkout (`/checkout`)
- **Control and location:** Step 4 `CONFIRM ORDER (CASH ON DELIVERY)` button
- **Scenario:** Unavailable stock blocks COD order, displays error, preserves cart, and creates no order
- **Priority:** P0
- **Preconditions:** Signed in on `/checkout` Step 4 with `2` units of Product B in Cart while Product B's Firestore `stock` is reduced to `1` (or `0`) in another tab/admin before clicking confirm
- **Test data:** Product B with `qty = 2` in cart, `stock = 1` in DB
- **Steps:**
  1. Click `CONFIRM ORDER (CASH ON DELIVERY)`.
  2. Navigate back to `/cart` and check `/admin/orders`.
- **Expected results:**
  - Step 1: Error displays (`Insufficient stock for "..."` or `no longer available`); checkout does not redirect to `/account/orders/:id`.
  - Step 2: Cart still contains the item; no new order is created in `/admin/orders`; product stock remains `1`.
- **Cleanup:** Clear Cart and restore Product B stock.
- **Actual result / Status:**

- [ ] **Test ID:** `CHK-006`
- **Page and route:** Checkout (`/checkout`)
- **Control and location:** Step 4 `StripePaymentSection` (`Credit / Debit / ATM Card`, `Digital Wallets`, `Instant Test Order`)
- **Scenario:** Verify Stripe card payment unavailable state when unconfigured (and mark live Stripe payment BLOCKED)
- **Priority:** P1
- **Preconditions:** `commerce.enableOnlinePayment` enabled in `/admin/site-content?tab=commerce`; `.env` has no `VITE_STRIPE_PUBLISHABLE_KEY`
- **Test data:** N/A
- **Steps:**
  1. Proceed to `/checkout` Step 4.
  2. Select `Credit / Debit / ATM Card`.
- **Expected results:**
  - Displays error notice: `"Online card payment is not configured for this environment. Please select Cash on Delivery or contact support."`
  - **BLOCKED:** Successful end-to-end Stripe Card Element payment cannot be executed until `VITE_STRIPE_PUBLISHABLE_KEY` (test mode) and backend PaymentIntent endpoint are configured in an authorized test environment.
- **Cleanup:** Restore `commerce.enableOnlinePayment` to `false` if toggled for this test.
- **Actual result / Status:**

---

### 3.11 Admin Login (`/admin/login`)

- [ ] **Test ID:** `ADMLOG-001`
- **Page and route:** Admin Login (`/admin/login`)
- **Control and location:** `Administrator Email`, `Passcode`, `Show password` / `Hide password` toggle, `Sign In to Operations Console` button, `← Return to Storefront` link
- **Scenario:** Valid admin login redirects to `/admin` and renders outside `AdminLayout`
- **Priority:** P0
- **Preconditions:** Signed out on `/admin/login`
- **Test data:** `TEST_ADMIN_EMAIL` / `TEST_ADMIN_PASSWORD`
- **Steps:**
  1. Verify top admin navbar/drawer is not rendered on `/admin/login`.
  2. Enter `TEST_ADMIN_EMAIL` and `TEST_ADMIN_PASSWORD`, toggle `Show password` once, then click `Sign In to Operations Console`.
- **Expected results:**
  - Step 1: Only the standalone login card and `← Return to Storefront` link render.
  - Step 2: Button shows `Authenticating...`, toast `"Executive identity verified"` displays, and redirects to `/admin`.
- **Cleanup:** Sign out via Admin Profile dropdown when finished.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMLOG-002`
- **Page and route:** Admin Login (`/admin/login`)
- **Control and location:** `Sign In to Operations Console` button & `Authentication Notice` banner
- **Scenario:** Reject invalid administrator credentials
- **Priority:** P0
- **Preconditions:** Signed out on `/admin/login`
- **Test data:** `TEST_ADMIN_EMAIL` / `WrongAdminPass!`
- **Steps:**
  1. Enter `TEST_ADMIN_EMAIL` and `WrongAdminPass!`.
  2. Click `Sign In to Operations Console`.
- **Expected results:**
  - Displays `"Invalid credentials. Please verify your administrator email and password."` and remains on `/admin/login`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `ADMLOG-003`
- **Page and route:** Admin Login (`/admin/login`)
- **Control and location:** Role verification check on submit
- **Scenario:** Customer account is rejected at `/admin/login` and signed out
- **Priority:** P0
- **Preconditions:** Signed out (or signed in as customer) on `/admin/login`
- **Test data:** `TEST_CUSTOMER_EMAIL` / `TEST_CUSTOMER_PASSWORD`
- **Steps:**
  1. Enter `TEST_CUSTOMER_EMAIL` and `TEST_CUSTOMER_PASSWORD`.
  2. Click `Sign In to Operations Console`.
- **Expected results:**
  - Displays `"Access Denied: This account is not registered with administrative privileges in the database."`, signs the user out, and remains on `/admin/login`.
- **Cleanup:** None
- **Actual result / Status:**

---

### 3.12 Admin Layout, Role Isolation & Staging Preview Flags (`AdminLayout` + `ProtectedRoute`)

- [ ] **Test ID:** `ADMLAY-001`
- **Page and route:** Protected Admin Routes (`/admin`, `/admin/products`, `/admin/orders`, `/admin/site-content`, etc.)
- **Control and location:** `ProtectedRoute` guard for `['admin', 'store_admin']`
- **Scenario:** Signed-out visitor and signed-in customer cannot access admin routes directly
- **Priority:** P0
- **Preconditions:** (A) Signed out; (B) Signed in as `TEST_CUSTOMER_EMAIL`; ensure `sessionStorage.admin_preview_active` is cleared
- **Test data:** `/admin`, `/admin/orders`, `/admin/site-content`
- **Steps:**
  1. As Guest, navigate directly to `/admin/orders`.
  2. Sign in as `TEST_CUSTOMER_EMAIL` and navigate directly to `/admin/site-content`.
- **Expected results:**
  - Both Guest and Customer are redirected to `/admin/login`. *(Note: `AdminLogin` does not currently render a role-mismatch banner on arrival when redirected from `ProtectedRoute` with `state.roleMismatch`.)*
- **Cleanup:** Sign out `TEST_CUSTOMER_EMAIL`.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMLAY-002`
- **Page and route:** Admin Layout (`/admin`)
- **Control and location:** Notifications Bell (`aria-label="View notifications"`), `Mark all read`, `Clear`, per-alert `Dismiss alert` (`✕`), alert click, `View All Orders →`
- **Scenario:** Open notifications tray, mark read, dismiss alert, and navigate from alert
- **Priority:** P1
- **Preconditions:** Signed in as Admin with >= 1 active order or low-stock alert
- **Test data:** N/A
- **Steps:**
  1. Click the Notifications Bell icon.
  2. Click `Dismiss alert` (`✕`) on one alert, then click `Mark all read`.
  3. Click an order/stock alert item.
  4. Reopen tray and click `Clear`, then `View All Orders →`.
- **Expected results:**
  - Step 1: Tray opens showing alerts and unread badge count.
  - Step 2: Dismissed alert disappears; `Mark all read` clears unread badge.
  - Step 3: Navigates to `/admin/orders/<id>` or `/admin/products/edit/<id>`.
  - Step 4: `Clear` empties visible alerts; `View All Orders →` opens `/admin/orders`.
- **Cleanup:** Clear `zsw_admin_dismissed_alerts` / `zsw_admin_read_alerts` in `localStorage` if needed.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMLAY-003`
- **Page and route:** Admin Layout (`/admin`)
- **Control and location:** `Storefront` quick button, Admin Profile dropdown (`View Storefront`, `Secure Logout`), Mobile Menu (`Open Menu`, close `✕`) & Mobile Bottom Nav (`Home`, `Watches`, `Categories`, `Collections`, `Orders`)
- **Scenario:** Test Admin header storefront link, mobile drawer/bottom nav, and Secure Logout
- **Priority:** P1
- **Preconditions:** Signed in as Admin
- **Test data:** Desktop (`1440×900`) and Mobile (`390×844`)
- **Steps:**
  1. On Mobile (`390×844`), tap `Open Menu`, verify all 9 admin links, tap `Collections`, then tap `Orders` on bottom nav.
  2. On Desktop, click `Storefront` button (`/`), return to `/admin`, open Admin Profile dropdown, and click `Secure Logout`.
- **Expected results:**
  - Step 1: Mobile drawer lists all 9 admin sections; bottom nav switches between `Home`, `Watches`, `Categories`, `Collections`, `Orders`.
  - Step 2: `Storefront` opens `/`; `Secure Logout` signs out and redirects to `/admin/login`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `ADMLAY-004`
- **Page and route:** Staging Preview Flags (`/admin?adminPreview=true`, `/admin?preview=admin`, `/admin?demo=admin`)
- **Control and location:** `ProtectedRoute` preview flag check
- **Scenario:** Verify staging preview flags only on authorized staging and verify sessionStorage persistence
- **Priority:** P2
- **Preconditions:** **Authorized staging environment only**; signed out
- **Test data:** `?adminPreview=true`, `?preview=admin`, `?demo=admin`
- **Steps:**
  1. Open `/admin?adminPreview=true` on staging.
  2. Navigate to `/admin/products` without query param.
  3. Clear `sessionStorage.removeItem('admin_preview_active')` and reload `/admin/products`.
- **Expected results:**
  - Step 1–2: Staging preview renders `AdminLayout` and persists `admin_preview_active = 'true'` in `sessionStorage`.
  - Step 3: Clearing `sessionStorage` restores normal redirect to `/admin/login`. *(Security note: flag bypasses `ProtectedRoute` on any build where it is enabled; verify intended access rules on target environment.)*
- **Cleanup:** `sessionStorage.removeItem('admin_preview_active')`
- **Actual result / Status:**

---

### 3.13 Admin Dashboard (`/admin`)

- [ ] **Test ID:** `ADMDASH-001`
- **Page and route:** Admin Dashboard (`/admin`)
- **Control and location:** KPI 1 `SALES_RANGE_PRESETS` buttons & `custom` range `#sales-range-start` / `#sales-range-end` (`datetime-local`), KPI links (`Total Orders`, `Pending Orders`, `Patrons`), Quick Management Shortcuts, `Vault Stock Watcher` (`View All`, `Restock`)
- **Scenario:** Switch sales range presets, test custom date-time range, and navigate via KPI/shortcut/restock links
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin`
- **Test data:** Custom range from 7 days ago `00:00` to today `23:59`
- **Steps:**
  1. Click each sales range preset button (e.g., `Today`, `7 Days`, `30 Days`, etc.), then click `Custom`.
  2. Set `#sales-range-start` and `#sales-range-end` to valid dates.
  3. Click `Pending Orders` KPI card, then return to `/admin` and click `Restock` on a low/out-of-stock item in `Vault Stock Watcher`.
- **Expected results:**
  - Step 1–2: Gross sales figure and order count recalculate for each preset and custom range.
  - Step 3: `Pending Orders` opens `/admin/orders?status=pending`; `Restock` opens `/admin/products/edit/<productId>`.
- **Cleanup:** None
- **Actual result / Status:**

---

### 3.14 Admin Products (`/admin/products`)

- [ ] **Test ID:** `ADMPROD-001`
- **Page and route:** Admin Products (`/admin/products`)
- **Control and location:** Search input & clear `close` button, Category pill tabs (`All`, `Rolex CPO`, etc.), `+ Add Product`, `Active`/`Inactive` status toggle, `Edit Timepiece`, `Delete Timepiece` (`window.confirm`)
- **Scenario:** Search, filter by category, toggle status, cancel/confirm delete, and test empty state
- **Priority:** P0
- **Preconditions:** Signed in as Admin on `/admin/products` with >= 2 products
- **Test data:** Search query matching 1 product SKU/name; non-matching query `ZZZ_NO_MATCH`
- **Steps:**
  1. Type a valid SKU in search input, then click the clear `close` button.
  2. Click a category pill tab (e.g., `Rolex CPO`), then click `All`.
  3. Click `Active`/`Inactive` badge on a test product, reload page, and toggle back.
  4. Click `Delete Timepiece` (`delete` icon), click **Cancel** on `window.confirm`.
  5. Type `ZZZ_NO_MATCH` in search, then click `Reset All Filters`.
- **Expected results:**
  - Step 1–2: List filters accurately and resets on clear/`All`.
  - Step 3: Status toggles immediately without modal and persists after reload.
  - Step 4: Canceling confirm preserves the product.
  - Step 5: Empty state renders and `Reset All Filters` restores products.
- **Cleanup:** Ensure test product status is restored to `Active`.
- **Actual result / Status:**

---

### 3.15 Admin Product Edit (`/admin/products/edit` & `/admin/products/edit/:id`)

> **How to obtain a valid `:id`:** On `/admin/products`, click the `Edit Timepiece` button on any product card to open `/admin/products/edit/<id>`.

- [ ] **Test ID:** `ADMEDIT-001`
- **Page and route:** Admin Product Create (`/admin/products/edit`)
- **Control and location:** Required fields (`Manufacture / Brand *`, `Model Family *`, `Official Listing Title (English) *`, `Reference Number *`, `Vault SKU / Inventory Code *`, `Category *`, `Collection *`, `Selling Price *`, `Available Units *`), `Create Product` button
- **Scenario:** Create a new product with valid required fields and verify it appears in catalog
- **Priority:** P0
- **Preconditions:** Signed in as Admin on `/admin/products/edit` (verify header says `Add Product` and no `Delete`/`Duplicate` buttons appear)
- **Test data:** Brand `Rolex`, Model `Submariner`, Title `QA Submariner Test`, Ref `126610LN-QA`, SKU `QA-SUB-001`, Category `Rolex CPO`, Collection `Available Now`, Price `14500`, Units `3`
- **Steps:**
  1. Fill all required fields with test data.
  2. Click `Create Product`.
  3. Locate `QA Submariner Test` in `/admin/products` and open `/collections?search=QA-SUB-001`.
- **Expected results:**
  - Product saves, navigates/confirms creation, and appears in both `/admin/products` and storefront `/collections?search=QA-SUB-001`.
- **Cleanup:** Delete `QA Submariner Test` from `/admin/products` (or use it in `ADMEDIT-003` first).
- **Actual result / Status:**

- [ ] **Test ID:** `ADMEDIT-002`
- **Page and route:** Admin Product Create (`/admin/products/edit`)
- **Control and location:** `Selling Price *`, `Promotional / Sale Price`, `Start Date`, `End Date`, `Create Product`
- **Scenario:** Reject missing required fields, sale price >= selling price, and invalid discount date range
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin/products/edit`
- **Test data:** Selling Price `10000`, Sale Price `12000`, Start Date `2026-12-10`, End Date `2026-12-01`
- **Steps:**
  1. Leave `Official Listing Title` or `Vault SKU` blank and click `Create Product`.
  2. Fill required fields, set `Selling Price = 10000` and `Promotional / Sale Price = 12000`, click `Create Product`.
  3. Set `Promotional / Sale Price = 9000`, `Start Date = 2026-12-10`, `End Date = 2026-12-01`, click `Create Product`.
- **Expected results:**
  - Step 1: Displays `'Please fill in all required fields (Product Title, Price, Reference/SKU)'`.
  - Step 2: Displays `'Promotional Price must be less than Selling Price'`.
  - Step 3: Displays `'Discount Start Date must precede End Date'`.
- **Cleanup:** Click `Discard` / `Cancel` to exit without saving.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMEDIT-003`
- **Page and route:** Admin Product Edit (`/admin/products/edit/<valid-id>`)
- **Control and location:** Inline `+ Add Brand` (`Register New Brand`), `+ Add Field` (Specifications & Provenance), `Generate Diameters (36mm / 40mm / 42mm)`, `Reset to Standard` (`window.confirm`), `30-Point Inspection` (`Add Column`, `Add Checkpoint`, `Remove`), `Curated Companions`, `Save Changes`, `Duplicate`, `Delete` (`window.confirm`), `Discard`
- **Scenario:** Edit existing product, test inline brand/variants/inspection/companions, duplicate, discard, and delete
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin/products/edit/<valid-id>` (using test product `QA Submariner Test`)
- **Test data:** Valid image `< 20 MB`
- **Steps:**
  1. Click `Generate Diameters (36mm / 40mm / 42mm)`, then click `Reset to Standard` and cancel `window.confirm`.
  2. Click `Add Column` in Inspection Protocol, then try removing all columns to verify minimum-1-column toast (`'Minimum 1 inspection category is required.'`).
  3. Upload a primary image (`< 20 MB`), update `Selling Price`, and click `Save Changes`.
  4. Reopen `/admin/products/edit/<valid-id>`, click `Duplicate` (verify `/admin/products/edit` opens with `(Copy)` and `-COPY`), then click `Discard`.
  5. Reopen `/admin/products/edit/<valid-id>`, click `Delete`, and confirm `window.confirm`.
- **Expected results:**
  - Steps 1–3: Diameters generate (0.95x, 1x, 1.08x), minimum 1 inspection column is enforced, image uploads to Cloudinary, and `Save Changes` persists after reload.
  - Step 4: `Duplicate` pre-fills create form; `Discard` returns to `/admin/products` without creating a copy.
  - Step 5: Product is permanently deleted from `/admin/products`.
- **Cleanup:** Verify `QA Submariner Test` is removed.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMEDIT-004`
- **Page and route:** Admin Product Edit (`/admin/products/edit/invalid-id-999`)
- **Control and location:** Error banner & `Vault Inventory` back link
- **Scenario:** Verify invalid product ID handling on `/admin/products/edit/:id`
- **Priority:** P2
- **Preconditions:** Signed in as Admin
- **Test data:** `/admin/products/edit/invalid-id-999`
- **Steps:**
  1. Navigate directly to `/admin/products/edit/invalid-id-999`.
  2. Click `Vault Inventory` back link.
- **Expected results:**
  - Step 1: Displays error banner `"Timepiece not found in vault registry."` above the form. *(Note: Current code still renders the empty edit form beneath the error banner.)*
  - Step 2: Returns to `/admin/products`.
- **Cleanup:** None
- **Actual result / Status:**

---

### 3.16 Admin Categories (`/admin/categories`)

- [ ] **Test ID:** `ADMCAT-001`
- **Page and route:** Admin Categories (`/admin/categories`)
- **Control and location:** `Add Category`, Modal (`Category Name (English) *`, `Taxonomy Icon`, `Classification Key`, `Feature Description`, `Save Category`, `Cancel`), card `Edit` & `Delete`, Delete Modal (`Delete`, `Cancel`), `Collections` link
- **Scenario:** Create, validate empty title, edit, cancel delete, and delete a category
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin/categories`
- **Test data:** Name `QA Complications`, Key auto-slugified, Description `QA test category`
- **Steps:**
  1. Click `Add Category`, leave `Category Name` blank, click `Save Category`.
  2. Enter `QA Complications` and description, click `Save Category`.
  3. Click `Edit` on `QA Complications`, append ` Updated`, click `Save Category`.
  4. Click `Delete` on `QA Complications`, click `Cancel` in delete modal.
  5. Click `Delete` again and click `Delete` in delete modal.
- **Expected results:**
  - Step 1: Toasts `'Category title is required.'`; modal remains open.
  - Step 2–3: Category creates and updates in the grid.
  - Step 4: Category remains when canceled.
  - Step 5: Category is deleted.
- **Cleanup:** None
- **Actual result / Status:**

---

### 3.17 Admin Collections (`/admin/collections`)

- [ ] **Test ID:** `ADMCOL-001`
- **Page and route:** Admin Collections (`/admin/collections`)
- **Control and location:** `Create Collection`, Modal (`Collection Title *`, `Display Icon`, `URL Slug`, `Curator Subtitle`, cover image upload/preset/URL, `Feature on Home Page`, `Save Collection`, `Cancel`), card `Show on Home`/`On Home`, `Change Image`/`Remove`, `+ Add Products` (Assign Watches Modal: search, `+ Select Filtered`, `- Deselect Filtered`, status tabs, `Brand:`, `Save & Update Collection`), `Edit`, `Delete`
- **Scenario:** Create collection, assign watches, toggle Show on Home, and delete custom collection
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin/collections`
- **Test data:** Title `QA Curated`, Slug `qa-curated`
- **Steps:**
  1. Click `Create Collection`, leave title blank and click `Save Collection` (verify error toast `'Collection name is required.'`).
  2. Enter `QA Curated`, check `Feature on Home Page`, and click `Save Collection`.
  3. Click `+ Add Products` on `QA Curated`, filter by brand, select 1 watch, and click `Save & Update Collection (1)`.
  4. Toggle `On Home` / `Show on Home` on `QA Curated`.
  5. Verify `Delete` button is hidden on `Permanent` collections (e.g., `Available Now`), then click `Delete` on `QA Curated` and confirm.
- **Expected results:**
  - Steps 1–4: Validation blocks blank title; collection creates, assigns 1 watch, and toggles `On Home`.
  - Step 5: Permanent collections cannot be deleted; `QA Curated` is deleted.
- **Cleanup:** None
- **Actual result / Status:**

---

### 3.18 Admin Coupons (`/admin/coupons`)

- [ ] **Test ID:** `ADMCUP-001`
- **Page and route:** Admin Coupons (`/admin/coupons`)
- **Control and location:** `Create Voucher`, `Refresh Registry`, Search input, Status & Type filters, row code copy badge, Active toggle switch, `Edit Voucher`, `Delete Voucher` (`Keep Voucher` / `Confirm Deletion`)
- **Scenario:** Create, validate, search/filter, copy code, toggle active, edit, and delete a voucher
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin/coupons`
- **Test data:** Code `QAVOUCH15`, Type `percentage`, Amount `15`, Min Spend `500`, Max Cap `1000`, Future Expiry `2027-12-31`
- **Steps:**
  1. Click `Create Voucher`, set `Discount Amount = 0`, click `Publish Voucher` (verify `'Discount value must be greater than zero'`).
  2. Enter valid `QAVOUCH15` data and click `Publish Voucher`.
  3. Click the `QAVOUCH15` code badge in the table (verify clipboard copy toast).
  4. Toggle the Active switch off/on, search `QAVOUCH15`, and filter by `Percentage (%) Discount`.
  5. Click `Delete Voucher`, click `Keep Voucher`, then click `Delete Voucher` and `Confirm Deletion`.
- **Expected results:**
  - Validation rejects `<= 0` discount; valid voucher creates, copies to clipboard, filters cleanly, cancels deletion on `Keep Voucher`, and deletes on `Confirm Deletion`.
- **Cleanup:** None
- **Actual result / Status:**

---

### 3.19 Admin Orders (`/admin/orders`) & Order Detail (`/admin/orders/:id`)

> **How to obtain a valid `:id`:** On `/admin/orders`, click `View Order` on any consignment card to open `/admin/orders/<id>`.

- [ ] **Test ID:** `ADMORD-001`
- **Page and route:** Admin Orders (`/admin/orders`)
- **Control and location:** Search input, status filter pills (`all`, `pending`, `processing`, `shipped`, `completed`, `cancelled`), `+ Create Order` modal (`Recipient Dossier`, `Consignment Items`, `Payment & Dispatch Options`, `Create Client Order`, `Cancel`), `View Order`, `Delete Consignment` (`window.confirm`)
- **Scenario:** Filter orders, validate and create a manual VIP consignment order, cancel delete, then delete test order
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin/orders`
- **Test data:** Name `QA VIP Patron`, Phone `+1 555 444 3333`, Territory `New York`, Address `100 Central Park S`, 1 unit of Sample Product A
- **Steps:**
  1. Click status pills `pending`, `shipped`, `all`; search by a partial Order ID.
  2. Click `+ Create Order`, click `Create Client Order` with 0 items (verify error `'Please add at least one product to the consignment.'`).
  3. Select a product, click `Add Item`, fill recipient fields, and click `Create Client Order`.
  4. Click `Delete Consignment` on the new order, click **Cancel** on `window.confirm`, then click `Delete Consignment` and **OK**.
- **Expected results:**
  - Filter pills and search update list; manual order validates items/recipient, creates order, cancels delete cleanly, and deletes on confirm.
- **Cleanup:** Ensure test order is deleted.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMORDD-001`
- **Page and route:** Admin Order Detail (`/admin/orders/<valid-id>`)
- **Control and location:** `Order Status` `<select>` (`pending`, `processing`, `completed`, `cancelled`), `Update Status` button, `Fulfillment & Tracking Form` (`Courier Partner`, `Waybill / Tracking No.`, `Tracking URL`, `Internal Dispatch Notes`, `Update Logistics Details`), `Recipient Profile` (`Save Recipient Details`), `Print Receipt`, `Shipping Receipt (PDF)`, `Delete Consignment`, `Back to Orders Queue`
- **Scenario:** Update order status, save tracking & recipient details, trigger Print/PDF receipts, and verify status reflects in customer history
- **Priority:** P0
- **Preconditions:** Signed in as Admin on `/admin/orders/<valid-id>`
- **Test data:** Status `processing`, Courier `FedEx Priority`, Waybill `QA-WB-1001`, Tracking URL `https://example.com/track/QA-WB-1001`
- **Steps:**
  1. Change status dropdown to `processing` and click `Update Status` (verify `Update Status` is disabled when dropdown matches current status).
  2. Fill `Courier Partner`, `Waybill / Tracking No.`, `Tracking URL`, and click `Update Logistics Details`.
  3. Click `Print Receipt` (verify print dialog opens with `PrintableShippingReceipt` manifest: Ship From/To, itemized table, chain-of-custody signatures) and cancel print dialog.
  4. Click `Shipping Receipt (PDF)` (verify PDF downloads).
  5. Reload page to confirm status & tracking persisted.
- **Expected results:**
  - Status updates with banner `"Order status updated to PROCESSING"`, tracking persists across reload, print view and PDF receipt generate accurately. *(Note: `shipped` is missing from OrderDetail's status dropdown despite existing in Orders.jsx filters.)*
- **Cleanup:** Restore original order status if using a shared staging order.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMORDD-002`
- **Page and route:** Admin Order Detail (`/admin/orders/invalid-order-999`)
- **Control and location:** `Order Not Found` state & `Back to Orders` link
- **Scenario:** Handle invalid order ID on `/admin/orders/:id`
- **Priority:** P2
- **Preconditions:** Signed in as Admin
- **Test data:** `/admin/orders/invalid-order-999`
- **Steps:**
  1. Navigate to `/admin/orders/invalid-order-999`.
  2. Click `Back to Orders`.
- **Expected results:**
  - Step 1: Displays `"Order Not Found"`.
  - Step 2: Navigates to `/admin/orders`.
- **Cleanup:** None
- **Actual result / Status:**

---

### 3.20 Admin Customers (`/admin/customers`) & Reviews (`/admin/reviews`)

- [ ] **Test ID:** `ADMCUST-001`
- **Page and route:** Admin Customers (`/admin/customers`)
- **Control and location:** Search input, Role filter (`All Roles`, `Admins`, `Clients`), Sort dropdown, `+ Add Client`, `Edit`, Role pill toggle (`window.confirm`), `Delete Client` (`window.confirm`)
- **Scenario:** Search/sort clients, add/validate client, cancel role toggle, and delete test client
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin/customers`
- **Test data:** Email `qa.crm.client@example.com`, Name `QA CRM Patron`, Tier `Gold`
- **Steps:**
  1. Click `+ Add Client`, leave email blank, click `Create Client` (verify `'Please provide a valid client email.'`).
  2. Enter `qa.crm.client@example.com`, `QA CRM Patron`, `Gold`, click `Create Client`.
  3. Search `qa.crm.client`, click `Edit`, update `Private CRM Notes`, click `Save Changes`.
  4. Click the Role pill on `QA CRM Patron`, click **Cancel** on `window.confirm`.
  5. Click `Delete Client` (`delete` icon) on `QA CRM Patron` and confirm.
- **Expected results:**
  - Validation blocks empty email; client creates, edits, preserves role when confirm is canceled, and deletes on confirm.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `ADMREV-001`
- **Page and route:** Admin Reviews (`/admin/reviews`)
- **Control and location:** Search input, Star Rating filter, Status filter, `Refresh reviews`, product link, `Approve`, `Hide`, `Permanently Delete Review` (`window.confirm`)
- **Scenario:** Filter reviews, approve/hide a review, and delete a test review
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin/reviews` with >= 1 review (e.g., submitted in `PDP-007`)
- **Test data:** N/A
- **Steps:**
  1. Filter by `5` stars and `Pending Moderation`, then reset to `All`.
  2. Click `Approve` on the test review, then click `Hide`.
  3. Click `Permanently Delete Review`, cancel `window.confirm`, then click again and confirm.
- **Expected results:**
  - Filters narrow list; `Approve` publishes review (`approved`), `Hide` sets `rejected`, and delete removes review only after confirmation.
- **Cleanup:** None
- **Actual result / Status:**

---

### 3.21 Admin Site Content & Brand Studio (`/admin/site-content`) — Global Bar & All 13 Tabs

- [ ] **Test ID:** `ADMCMS-001`
- **Page and route:** Site Content (`/admin/site-content`)
- **Control and location:** Global Action Bar (`Export JSON`, `Import JSON`, `Reset Defaults`, `Save & Publish Live`, `"Unsaved Edits"` badge), horizontal tab scroll buttons (`chevron_left`, `chevron_right`), URL `?tab=` sync
- **Scenario:** Verify URL tab sync, Unsaved Edits indicator, Export JSON, and Cancel on Reset/Import confirmations
- **Priority:** P0
- **Preconditions:** Signed in as Admin on `/admin/site-content`
- **Test data:** N/A
- **Steps:**
  1. Click `chevron_right` scroll button, select `footer` tab, and verify URL updates to `?tab=footer`; reload page.
  2. Modify any text field and verify `"Unsaved Edits"` badge appears; reload without saving and verify edit was discarded.
  3. Click `Export JSON`.
  4. Click `Reset Defaults` and click **Cancel** on `window.confirm`.
- **Expected results:**
  - Step 1: Active tab persists across reload via `?tab=`.
  - Step 2: `"Unsaved Edits"` badge indicates dirty local state; reloading without clicking `Save & Publish Live` discards local changes.
  - Step 3: Downloads `{store_name}_content_config.json`.
  - Step 4: Canceling confirm leaves current CMS config untouched.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `ADMCMS-002`
- **Page and route:** Site Content — Tab 1: `Brand & SEO` (`/admin/site-content?tab=identity`)
- **Control and location:** `Primary Brand Store Name`, `Full Legal Entity Name`, `Primary Brand Tagline`, `Anniversary / Heritage Tagline`, `Year Established`, `Origin Cities & Operating Hubs`, `Base Storefront Currency *` (`USD`, `AED`, `EUR`, `GBP`, `SAR`), `Page Title Tag <title>`, `Search Engine Snippet Meta Description`, `Save & Publish Live`
- **Scenario:** Update identity & SEO fields, publish, verify persistence and storefront `<title>` / announcement bar
- **Priority:** P0
- **Preconditions:** Signed in as Admin on `/admin/site-content?tab=identity`
- **Test data:** Anniversary Tagline `QA Heritage 2026`, SEO Title `ZSW Watches QA Staging`
- **Steps:**
  1. Update `Anniversary / Heritage Tagline` and `Page Title Tag <title>`.
  2. Click `Save & Publish Live` and reload `/admin/site-content?tab=identity`.
  3. Open `/` in storefront and inspect browser tab `<title>` and top announcement bar.
- **Expected results:**
  - Values persist after reload; `/` displays `ZSW Watches QA Staging` in `<title>` and `QA Heritage 2026` in header announcement bar.
- **Cleanup:** Restore original `identity` values and click `Save & Publish Live`.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMCMS-003`
- **Page and route:** Site Content — Tab 2: `Logos & Plaques` (`/admin/site-content?tab=branding`)
- **Control and location:** Mode switcher (`Typographic Crest` / `Custom Logo Image`), Crest inputs (`Prefix Text`, `Center Heritage Word`, `Suffix Text`), `Logo URL` + uploader, `Browser Tab Favicon`, `Open Graph Social Share Banner`, `patekPlaque` & `rolexPlaque` (`Show in Header` checkbox, `Title`, `Subtitle`, `Plaque Logo URL`, uploader, `Clear`, `Destination Link`)
- **Scenario:** Toggle Crest vs Image logo, toggle Rolex/Patek header plaques, reject non-image upload, and verify storefront header
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin/site-content?tab=branding`
- **Test data:** Non-image file (e.g., `.txt`), valid crest suffix `QA`
- **Steps:**
  1. Attempt to upload a `.txt` file into `Upload Official Brand Logo` (when `Custom Logo Image` is active).
  2. Switch to `Typographic Crest`, update `Suffix Text`, uncheck `Show in Header` on `rolexPlaque`, and click `Save & Publish Live`.
  3. Reload `/` and inspect header logo and right plaque slot.
- **Expected results:**
  - Step 1: `handleImageUpload` rejects non-image file (`!file.type.startsWith('image/')`).
  - Step 2–3: Header displays updated crest and hides the Rolex plaque on desktop.
- **Cleanup:** Re-enable `rolexPlaque`, restore original `Suffix Text`, and `Save & Publish Live`.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMCMS-004`
- **Page and route:** Site Content — Tab 3: `Brands & Maisons` (`/admin/site-content?tab=brands`)
- **Control and location:** `Add Brand`, `brandSearchQuery` search input, Add Brand Drawer (`Brand Name *`, `Origin / Country`, `Monogram / Initial`, `Official Website`, `Confirm & Add Brand`, `Cancel`, `✕`), per-card `ACTIVE`/`DISABLED` toggle, `delete` icon, inline fields
- **Scenario:** Validate empty brand name, cancel drawer, add brand, toggle active/disabled, search, and delete brand
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin/site-content?tab=brands`
- **Test data:** Brand Name `QA Horology`, Origin `Switzerland`, Initial `Q`
- **Steps:**
  1. Click `Add Brand`, click `Confirm & Add Brand` with blank name (verify `'Brand name is required.'`), then click `Cancel`.
  2. Click `Add Brand`, enter `QA Horology`, click `Confirm & Add Brand`.
  3. Search `QA Horology`, toggle `ACTIVE` -> `DISABLED` -> `ACTIVE`, click `Save & Publish Live`, and verify on `/collections` `Maison / Brand` facet.
  4. Click `delete` icon on `QA Horology` and click `Save & Publish Live`.
- **Expected results:**
  - Empty name is rejected; Cancel closes drawer without adding; saved brand appears in catalog filters; delete removes it after Save.
- **Cleanup:** Ensure `QA Horology` is deleted and saved.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMCMS-005`
- **Page and route:** Site Content — Tab 4: `Team & Leadership` (`/admin/site-content?tab=team`)
- **Control and location:** `Add Team Member`, `teamSearch`, Add Drawer (`Full Name *`, `Role / Title *`, `Direct Email`, `Direct Phone / WhatsApp`, `Biography`, `Portrait Photo URL`, portrait uploader, `Save Member to CMS`, `Cancel`, `✕`), per-card `check_circle`/`do_not_disturb_on` toggle, `delete`, inline inputs, `Order`
- **Scenario:** Validate, add, toggle active, publish to `/team`, and delete a team member
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin/site-content?tab=team`
- **Test data:** Name `QA Specialist`, Role `Senior Horologist`, Email `qa.spec@example.com`
- **Steps:**
  1. Click `Add Team Member`, click `Save Member to CMS` with blank name (verify error toast), then click `Cancel`.
  2. Click `Add Team Member`, fill `QA Specialist` and role/email, click `Save Member to CMS`, then `Save & Publish Live`.
  3. Open `/team` and verify `QA Specialist` appears; return to CMS, toggle inactive, save, and verify hidden on `/team`.
  4. Delete `QA Specialist` and `Save & Publish Live`.
- **Expected results:**
  - Blank name is rejected; active member displays on `/team`; inactive or deleted member is hidden from `/team`.
- **Cleanup:** Ensure `QA Specialist` is deleted and saved.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMCMS-006`
- **Page and route:** Site Content — Tab 5: `Contact & Lounges` (`/admin/site-content?tab=contact`)
- **Control and location:** `Toll-Free Client Hotline`, `Private Advisory / Concierge Phone`, `Client Advisor Email`, `VIP WhatsApp Number`, `Add Boutique` button, per-lounge fields (`City / Name`, `Physical Address`, `Phone`, `Operating Hours`, `Country`, `Lounge Badge Tag`, `Showroom Photography URL`, uploader, `delete` icon)
- **Scenario:** Add a boutique lounge, update contact phone/email, publish, and verify on Home & Footer
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin/site-content?tab=contact`
- **Test data:** City `QA Geneva Salon`, Address `Rue du Rhône 99`, Phone `+41 22 000 0000`, Hours `Mon–Sat 10:00–19:00`
- **Steps:**
  1. Click `Add Boutique`, fill `QA Geneva Salon` details, and click `Save & Publish Live`.
  2. Open `/` -> `Salons & Showrooms` and verify `QA Geneva Salon` tab appears and displays the new address/phone.
  3. Delete `QA Geneva Salon` in CMS and `Save & Publish Live`.
- **Expected results:**
  - New lounge persists and appears in Home `Salons & Showrooms`; deleting and saving removes it.
- **Cleanup:** Ensure `QA Geneva Salon` is removed and saved.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMCMS-007`
- **Page and route:** Site Content — Tab 6: `Header & Search` (`/admin/site-content?tab=navigation`)
- **Control and location:** `Add Navigation Link`, per-link `Menu Label`, `Target Route Path`, `Move Up`/`Move Down`, `Sub-Menus (N)`/`Hide Sub-Menus` (`Load Pre-Owned Template`, `Add Sub-Menu Column`, `+ Quick Add Collection...`, `+ Quick Add Brand...`, `Enable Promo Card`), `Edit Banner`/`Hide Banner`, `delete`, Utility & Mobile Concierge inputs, `Ticker Active` checkbox & `Announcement Message`, `Search Input Placeholder Text`, Search Pills (`Add Chip`, `Enter` key, `close` remove)
- **Scenario:** Add search pill (and reject duplicate), toggle announcement ticker, and verify in Header
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin/site-content?tab=navigation`
- **Test data:** Search pill `QA Chronograph`
- **Steps:**
  1. Type `QA Chronograph` in search pills input and click `Add Chip`; try adding `QA Chronograph` again (verify duplicate is prevented).
  2. Uncheck `Ticker Active`, click `Save & Publish Live`, and verify announcement bar is hidden on `/`.
  3. Open Header Search on `/` and verify `QA Chronograph` appears in trending pills.
  4. Remove `QA Chronograph` pill (`close`), re-check `Ticker Active`, and `Save & Publish Live`.
- **Expected results:**
  - Duplicate search pill is ignored; saved pills and ticker visibility update the storefront Header immediately after publish.
- **Cleanup:** Restore `Ticker Active` and remove `QA Chronograph` pill, then save.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMCMS-008`
- **Page and route:** Site Content — Tab 7: `Hero & Editorial` (`/admin/site-content?tab=editorial`)
- **Control and location:** `Add Hero Slide` / `delete`, `Explore Curated Selections` (`Section Active`, titles, CTA), `Available Now` 50/50 (`Section Active`, titles, image), `Patek Philippe` spotlight (`Section Active`, fields), `Discover Something Extraordinary` (`Section Active`, fields), `Cartier Online Showcase` (`Section Active`, fields), `Parallax Showcase Panels (1–3)` (`Active`), `Heritage Interstitial` (`Section Active`), `Authorized Brands Grid` (`Active`), `Salons / Find a Store` (`Active`)
- **Scenario:** Toggle an editorial section off/on and verify Home page visibility
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin/site-content?tab=editorial`
- **Test data:** N/A
- **Steps:**
  1. Uncheck `Section Active` on `Heritage Interstitial Banner`, click `Save & Publish Live`.
  2. Open `/` and confirm the Heritage banner is not rendered.
  3. Re-check `Section Active` on `Heritage Interstitial Banner` and `Save & Publish Live`.
- **Expected results:**
  - Storefront Home page hides the section when disabled and restores it when re-enabled and published.
- **Cleanup:** Ensure `Heritage Interstitial Banner` is re-enabled and saved.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMCMS-009`
- **Page and route:** Site Content — Tab 8: `Guarantees & Badges` (`/admin/site-content?tab=guarantees`)
- **Control and location:** `Default Ribbon Badge Label`, `Global Mechanical Warranty Title`, `Box & Papers Provenance Boilerplate`, `30-Point Inspection Protocol Description`, `Complimentary Horology Care Gift Name`, `Complimentary Gift Order Threshold ($ USD)`, `Vault Bag / Cart Trust Highlights` (`Reset Defaults`, `Add Item`, icon `<select>`, statement input, `Visible` checkbox, `Move Up`/`Move Down`, `delete`)
- **Scenario:** Add a Cart Trust Highlight, reorder/toggle visibility, publish, and verify on `/cart`
- **Priority:** P2
- **Preconditions:** Signed in as Admin on `/admin/site-content?tab=guarantees`
- **Test data:** Trust item `QA Insured Vault Courier`, Icon `shield`
- **Steps:**
  1. Click `Add Item`, set icon to `shield`, text to `QA Insured Vault Courier`, ensure `Visible` is checked, and click `Move Up`.
  2. Click `Save & Publish Live` and inspect the trust strip on `/cart` (with >= 1 item in cart).
  3. Return to CMS, click `delete` on `QA Insured Vault Courier`, and `Save & Publish Live`.
- **Expected results:**
  - Added trust item renders in `/cart` trust strip; deleting and saving removes it.
- **Cleanup:** Ensure `QA Insured Vault Courier` is removed and saved.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMCMS-010`
- **Page and route:** Site Content — Tab 9: `Catalog & Product Page` (`/admin/site-content?tab=catalog_pdp`)
- **Control and location:** `Default Collections Heading`, `Default Breadcrumb Label`, `Default Collections Subtitle`, `Default Collections Banner URL` + uploader, Facet Headings, `Price Filter Thresholds` (`+ Add Threshold`, number inputs with `onBlur` sort/clean, `close`), `Provenance & Condition Filters` (`+ Add Condition`, `delete`), `PDP Labels` (`Buy Now Button Text`, `Add To Bag Button Text`, `Inspection Stamp Badge`, `Inspection Protocol Section Title`, `Concierge Advisor Prompt`)
- **Scenario:** Validate Price Thresholds sorting/minimum-1 rule and update PDP CTA label
- **Priority:** P2
- **Preconditions:** Signed in as Admin on `/admin/site-content?tab=catalog_pdp`
- **Test data:** Threshold `150000`, `Buy Now Button Text`: `ACQUIRE NOW`
- **Steps:**
  1. Click `+ Add Threshold`, enter `0` or `-5` and blur (verify invalid `<= 0` is cleaned/sorted); enter `150000` and blur.
  2. Update `Buy Now Button Text` to `ACQUIRE NOW`, click `Save & Publish Live`, and inspect `/products/<valid-id>`.
  3. Restore `Buy Now Button Text` to `BUY NOW`, remove `150000` threshold, and `Save & Publish Live`.
- **Expected results:**
  - Step 1: Invalid `<= 0` thresholds are stripped on blur and remaining values sort ascending; last remaining threshold/condition cannot be deleted.
  - Step 2: PDP displays `ACQUIRE NOW` button label.
- **Cleanup:** Restore original `Buy Now Button Text` and `Price Filter Thresholds`, then save.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMCMS-011`
- **Page and route:** Site Content — Tab 10: `Checkout, Tax & Rates` (`/admin/site-content?tab=commerce`)
- **Control and location:** `Enable Checkout Tax / VAT`, `Tax / VAT Label`, `Tax Rate (%)`, `Enable Online Card Payment (Stripe)`, `Enable Cash on Delivery (COD)`, `Default Phone Country Dial Code`, `Default City / Region`, `Supported Delivery Cities / Regions`, `Cart Heading Title`, `Checkout Trust Banner Copy`, `Currency Conversion Multipliers`
- **Scenario:** Toggle tax/VAT and verify `/cart` & `/checkout` tax calculation updates
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin/site-content?tab=commerce`; note current `taxEnabled` & `taxRatePercent`
- **Test data:** `Tax / VAT Label`: `QA VAT`, `Tax Rate (%)`: `10`
- **Steps:**
  1. Ensure `Enable Checkout Tax / VAT` is checked, set `Tax / VAT Label` to `QA VAT` and `Tax Rate (%)` to `10`, and click `Save & Publish Live`.
  2. Open `/cart` with 1 item and verify `QA VAT` calculates at 10%.
  3. Restore original tax settings and `Save & Publish Live`.
- **Expected results:**
  - `/cart` and `/checkout` dynamically reflect the published tax label and rate.
- **Cleanup:** Restore original `commerce` tax settings and save.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMCMS-012`
- **Page and route:** Site Content — Tab 11: `Auth, Account & Team` (`/admin/site-content?tab=client_portal`)
- **Control and location:** `Team Page Heading`, `Team Page Eyebrow`, `Team Page Subtitle`, `Wishlist Heading`, `Wishlist Subtitle`, `Login Portal Subtitle`, `Signup Heading`, `Account Tier Badge Label`, `Customer Honorifics (comma-separated)`
- **Scenario:** Update Client Portal honorifics & Wishlist heading, publish, and verify on `/signup` & `/wishlist`
- **Priority:** P2
- **Preconditions:** Signed in as Admin on `/admin/site-content?tab=client_portal`
- **Test data:** `Wishlist Heading`: `QA Curated Vault`, `Customer Honorifics`: `Mr., Mrs., Ms., Dr., Sir`
- **Steps:**
  1. Update `Wishlist Heading` and append `, Sir` to `Customer Honorifics`.
  2. Click `Save & Publish Live`.
  3. Verify `/wishlist` displays `QA Curated Vault` and `/signup` `#honorificSelector` includes `Sir`.
  4. Restore original values and `Save & Publish Live`.
- **Expected results:**
  - Published copy and honorific list render on `/wishlist` and `/signup`.
- **Cleanup:** Restore original `client_portal` values and save.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMCMS-013`
- **Page and route:** Site Content — Tab 12: `Footer & Legal` (`/admin/site-content?tab=footer`)
- **Control and location:** `Newsletter Circle Club Title`, `Newsletter Subtitle`, `Copyright Declaration`, `Legal Disclaimer`, `Official Social Media Profiles`, `Top Footer Proclamation Statement`, `Newsletter CTA Button Label`, `Show Floating Help Desk Button` + `Help Desk Label`, `Footer Navigation Columns` (`+ Add Column`, `+ Add Link`, `delete`, `close`), `Bottom Legal Bar Links` (`+ Add Legal Link`, `delete`)
- **Scenario:** Toggle Floating Help Desk button and update Newsletter Title, then verify in Footer
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin/site-content?tab=footer`
- **Test data:** `Newsletter Title`: `QA COLLECTORS CLUB`
- **Steps:**
  1. Uncheck `Show Floating Help Desk Button`, change `Newsletter Circle Club Title` to `QA COLLECTORS CLUB`, and click `Save & Publish Live`.
  2. Open `/` and scroll to Footer: verify `QA COLLECTORS CLUB` displays and floating `HELP DESK` button is hidden.
  3. Re-check `Show Floating Help Desk Button`, restore original title, and `Save & Publish Live`.
- **Expected results:**
  - Footer reflects published newsletter title and Help Desk visibility.
- **Cleanup:** Restore original `footer` settings and save.
- **Actual result / Status:**

- [ ] **Test ID:** `ADMCMS-014`
- **Page and route:** Site Content — Tab 13: `Cloud & Shipping` (`/admin/site-content?tab=integrations`)
- **Control and location:** `Cloudinary Cloud Name`, `Cloudinary Unsigned Upload Preset`, `Base Storefront Currency`, `Complimentary Insured Shipping Threshold ($)`, `Insured Delivery Notice Text`, `Admin Dispatch Notification Email`, `Email Delivery Architecture` (`firebase_mail_queue`, `google_webhook`, `resend_free`), `Google Apps Script Webhook URL`, `Resend API Key`, 3 email toggle checkboxes (`Customer Order Confirmation Receipts`, `Executive Admin Dispatch Alerts`, `Customer Status Update Notifications`), `Send Live Test Email` button
- **Scenario:** Update Free Shipping Threshold and test `Send Live Test Email` action
- **Priority:** P1
- **Preconditions:** Signed in as Admin on `/admin/site-content?tab=integrations` with valid staging `adminNotificationEmail`
- **Test data:** `Complimentary Insured Shipping Threshold`: `5000`
- **Steps:**
  1. Update `Complimentary Insured Shipping Threshold ($)` to `5000` and click `Save & Publish Live`.
  2. Click `Send Live Test Email` (verify button disables while `sendingTestEmail` and displays status toast).
  3. Restore original shipping threshold and `Save & Publish Live`.
- **Expected results:**
  - Shipping threshold updates Cart/Checkout free-shipping calculation; `Send Live Test Email` dispatches test email via configured provider without crashing.
- **Cleanup:** Restore original `freeShippingThreshold` and save.
- **Actual result / Status:**

---

## 4. Cross-Page Workflows, Redirects, and Shared Header / Footer Cases

### 4.1 Shared Header (`Header.jsx` — applies to all `CustomerLayout` routes except `/login`, `/signup` where Tier 1 & Part 2 nav hide)

- [ ] **Test ID:** `HDR-001`
- **Page and route:** Any `CustomerLayout` page (e.g., `/`)
- **Control and location:** Desktop left partner plaque (`PATEK PHILIPPE`) and right partner plaque (`ROLEX`) in Tier 2 Main Brand Header
- **Scenario:** Verify Patek Philippe and Rolex header plaques route to their exact search URLs
- **Priority:** P0
- **Preconditions:** Guest on `/` (Desktop `1440×900`); both plaques enabled in CMS `branding`
- **Test data:** N/A
- **Steps:**
  1. Click the left `PATEK PHILIPPE` plaque.
  2. Return to `/` and click the right `ROLEX` plaque.
- **Expected results:**
  - Step 1: Navigates to `/collections?search=Patek`.
  - Step 2: Navigates to `/collections?search=Rolex`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `HDR-002`
- **Page and route:** Any `CustomerLayout` page (e.g., `/`)
- **Control and location:** Header `Search` button, Desktop/Mobile Search Overlay input, `TRENDING SEARCHES` pills, close button `✕`
- **Scenario:** Submit header search query, use trending pill, and close overlay with `✕`
- **Priority:** P0
- **Preconditions:** Guest on `/` (test both Desktop `1440×900` and Mobile `390×844`)
- **Test data:** Query `Daytona`
- **Steps:**
  1. Click `Search` button, click `✕` to close without searching.
  2. Reopen `Search`, type `Daytona`, and press `Enter` (or submit).
  3. Open `Search` again and click a `TRENDING` pill (e.g., `Patek Philippe Nautilus`).
- **Expected results:**
  - Step 1: Search overlay closes.
  - Step 2: Navigates to `/collections?search=Daytona` and closes overlay.
  - Step 3: Navigates to `/collections?search=Patek%20Philippe%20Nautilus`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `HDR-003`
- **Page and route:** Any `CustomerLayout` page (e.g., `/`)
- **Control and location:** Tier 1 Utility Bar — Announcement Bar link & `Dismiss` (`✕`) button, CMS `Contact Us` link, `Sell & Trade` WhatsApp link
- **Scenario:** Verify announcement link/dismissal, Contact link, and Sell & Trade external WhatsApp link without sending a message
- **Priority:** P1
- **Preconditions:** Guest on `/` (Desktop `1440×900`)
- **Test data:** N/A
- **Steps:**
  1. Click the announcement bar link (`anniversaryTagline`).
  2. Return to `/` and click the `✕` (`title="Dismiss"`) button next to the announcement.
  3. Click `Contact Us` (CMS `navigation.contactLabel`).
  4. Return to `/` and inspect `Sell & Trade` link attributes (`href`, `target`, `rel`).
- **Expected results:**
  - Step 1: Navigates to `navigation.announcementLink` (default `/collections`).
  - Step 2: Announcement bar hides.
  - Step 3: Navigates to `navigation.contactPath` (default `/team`).
  - Step 4: `href` starts with `https://wa.me/` with URL-encoded inquiry text, `target="_blank"`, `rel="noopener noreferrer"`. (Do not send a WhatsApp message.)
- **Cleanup:** Reload `/` if needed to restore announcement bar.
- **Actual result / Status:**

- [ ] **Test ID:** `HDR-004`
- **Page and route:** Any `CustomerLayout` page (e.g., `/`)
- **Control and location:** Account link/dropdown (`Account`, `My Account`, `Admin Dashboard`, `Sign Out`), `Wishlist` link + badge, `Shopping Bag` link + badge
- **Scenario:** Verify Account menu differences across Guest, Customer, and Admin roles
- **Priority:** P0
- **Preconditions:** Test sequentially as (A) Guest, (B) Customer, (C) Admin on `/`
- **Test data:** `TEST_CUSTOMER_EMAIL`, `TEST_ADMIN_EMAIL`
- **Steps:**
  1. As Guest: click `Account` (verifies `/login`), `Wishlist` (`/wishlist`), `Shopping Bag` (`/cart`).
  2. As Customer: click display name dropdown, verify `Admin Dashboard` link is **absent**, click `My Account` (`/account`), reopen and click `Sign Out`.
  3. As Admin: click display name dropdown, verify `Admin Dashboard` link **is present** and routes to `/admin`.
- **Expected results:**
  - Role-specific links render accurately; `Sign Out` logs out the user.
- **Cleanup:** Sign out.
- **Actual result / Status:**

- [ ] **Test ID:** `HDR-005`
- **Page and route:** Any `CustomerLayout` page (e.g., `/`)
- **Control and location:** Part 2 Sticky Desktop Nav (`navLinks`, hover mega-menu `activeMegaMenu`, scrolled docked logo/search/bag) & Mobile Drawer (`Toggle Navigation`, `Toggle ... sub-menus`, `Book Lounge Appointment`, `tel:` phone)
- **Scenario:** Test desktop mega-menu, sticky scroll dock, and mobile drawer sub-menus
- **Priority:** P1
- **Preconditions:** Guest on `/`
- **Test data:** Desktop (`1440×900`) and Mobile (`390×844`)
- **Steps:**
  1. On Desktop, hover over `Pre-Owned` in sticky nav and click a sub-menu link (e.g., `Available Now`).
  2. Scroll down `> 80px` on `/` and verify docked left logo, right `Search`, and `Shopping Bag` icons appear.
  3. On Mobile (`390×844`), tap `Toggle Navigation`, expand `Pre-Owned` sub-menus, inspect `tel:` href, and tap `Book Lounge Appointment`.
- **Expected results:**
  - Step 1: Mega-menu opens on hover and navigates to `/collections?collection=available-now`.
  - Step 2: Sticky nav docks logo and quick icons when `scrollY > 80`.
  - Step 3: Mobile drawer opens, expands sub-menus, shows valid `tel:` link, and navigates to `/team` (or CMS `mobileAppointmentPath`).
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `HDR-006`
- **Page and route:** Auth routes (`/login`, `/signup`)
- **Control and location:** `Header.jsx` `isAuthRoute` conditional rendering
- **Scenario:** Verify Tier 1 utility bar and Part 2 sticky nav are hidden on `/login` and `/signup`
- **Priority:** P2
- **Preconditions:** Guest
- **Test data:** N/A
- **Steps:**
  1. Navigate to `/login` and `/signup` on Desktop (`1440×900`).
- **Expected results:**
  - Tier 1 utility bar and Part 2 sticky navigation are hidden; Tier 2 brand logo remains centered.
- **Cleanup:** None
- **Actual result / Status:**

---

### 4.2 Shared Footer (`Footer.jsx` — applies to all `CustomerLayout` routes)

- [ ] **Test ID:** `FTR-001`
- **Page and route:** Any `CustomerLayout` page (e.g., `/`)
- **Control and location:** Newsletter form (`#footer-newsletter-email`, `SUBSCRIBE` button)
- **Scenario:** Subscribe with valid email and reject invalid/empty email
- **Priority:** P1
- **Preconditions:** Guest on `/` scrolled to Footer
- **Test data:** Valid `qa.newsletter@example.com`, Invalid `not-an-email`
- **Steps:**
  1. Leave `#footer-newsletter-email` blank and click `SUBSCRIBE`.
  2. Enter `not-an-email` and click `SUBSCRIBE`.
  3. Enter `qa.newsletter@example.com` and click `SUBSCRIBE`.
- **Expected results:**
  - Steps 1–2: HTML5 `required` / `type="email"` validation blocks submission.
  - Step 3: Button briefly shows `SUBSCRIBING...` and `subscribeNewsletter` completes with confirmation toast.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `FTR-002`
- **Page and route:** Any `CustomerLayout` page (e.g., `/`)
- **Control and location:** Footer navigation columns (`ABOUT US`, `SERVICES`, `SUPPORT`), `Meet Our Team →`, Legal bar links, Social icons (`Instagram`, `YouTube`, `Facebook`, `LinkedIn`, `X`, `Pinterest`), `tel:` & `mailto:` links, Floating `HELP DESK` button
- **Scenario:** Verify footer internal routes, external social links (`target="_blank"`), `tel:`/`mailto:` hrefs, and Help Desk button
- **Priority:** P1
- **Preconditions:** Guest on `/` scrolled to Footer (configure at least 1 social URL in CMS if empty)
- **Test data:** N/A
- **Steps:**
  1. Click `Our Story` (`/about`), `My Account` (`/account`), and `Meet Our Team →` (`/team`).
  2. Inspect `href`, `target="_blank"`, and `rel="noopener noreferrer"` on visible social links and `tel:`/`mailto:` links without triggering an external call/email.
  3. Inspect the floating `HELP DESK` button (`aria-label="Help Desk Concierge"`) on `/`, then verify it is **hidden** on `/login`, `/signup`, and `/checkout`.
- **Expected results:**
  - Internal links route to their exact targets; social links open safely in new tab; `tel:` and `mailto:` use configured contact details; floating Help Desk is hidden on auth and checkout pages.
- **Cleanup:** None
- **Actual result / Status:**

---

### 4.3 Redirects & Legacy Routes (`src/App.jsx`)

- [ ] **Test ID:** `REDIR-001`
- **Page and route:** `/profile-edit`
- **Control and location:** `<Navigate to="/account/profile" replace />`
- **Scenario:** Direct entry to `/profile-edit` redirects to `/account/profile` (for signed-in customer) or `/login` (for signed-out visitor)
- **Priority:** P1
- **Preconditions:** Test both (A) Signed-in Customer and (B) Signed-out Guest
- **Test data:** `/profile-edit`
- **Steps:**
  1. As Customer, enter `/profile-edit` directly in browser address bar.
  2. Sign out, then enter `/profile-edit` directly in browser address bar.
- **Expected results:**
  - Step 1: Redirects to `/account/profile`.
  - Step 2: Redirects through `/account/profile` -> `/login`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `REDIR-002`
- **Page and route:** `/admin/content`, `/admin/brand`, `/admin/store-settings`, `/admin/theme-studio`, `/admin/storefront-settings`
- **Control and location:** `<Navigate to="/admin/site-content" replace />` inside `ProtectedRoute`
- **Scenario:** Direct entry to all 5 Site Content alias routes for Admin vs Guest
- **Priority:** P1
- **Preconditions:** Test as (A) Signed-in Admin and (B) Signed-out Guest
- **Test data:** All 5 source URLs
- **Steps:**
  1. As Admin, navigate directly to each of the 5 URLs.
  2. As Guest, navigate directly to `/admin/content`.
- **Expected results:**
  - Step 1: Every URL redirects to `/admin/site-content`.
  - Step 2: Redirects to `/admin/login`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `REDIR-003`
- **Page and route:** `/admin/promotions`
- **Control and location:** `<Navigate to="/admin/coupons" replace />` inside `ProtectedRoute`
- **Scenario:** Direct entry to `/admin/promotions` for Admin vs Guest
- **Priority:** P1
- **Preconditions:** Test as (A) Signed-in Admin and (B) Signed-out Guest
- **Test data:** `/admin/promotions`
- **Steps:**
  1. As Admin, navigate directly to `/admin/promotions`.
  2. As Guest, navigate directly to `/admin/promotions`.
- **Expected results:**
  - Step 1: Redirects to `/admin/coupons`.
  - Step 2: Redirects to `/admin/login`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `REDIR-004`
- **Page and route:** `/master-login`
- **Control and location:** `<Navigate to="/admin/login" replace />`
- **Scenario:** Direct entry to `/master-login` redirects to `/admin/login`
- **Priority:** P1
- **Preconditions:** Guest
- **Test data:** `/master-login`
- **Steps:**
  1. Navigate directly to `/master-login`.
- **Expected results:**
  - Redirects to `/admin/login`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `REDIR-005`
- **Page and route:** `/master-template`, `/master-studio`, `/template-portal`
- **Control and location:** `<Navigate to="/admin" replace />` (outside `ProtectedRoute`, redirects into protected `/admin`)
- **Scenario:** Direct entry to legacy studio paths for Admin vs Guest
- **Priority:** P1
- **Preconditions:** Test as (A) Signed-in Admin and (B) Signed-out Guest
- **Test data:** `/master-template`, `/master-studio`, `/template-portal`
- **Steps:**
  1. As Admin, navigate directly to each of the 3 URLs.
  2. As Guest, navigate directly to `/master-template`.
- **Expected results:**
  - Step 1: Redirects to `/admin`.
  - Step 2: Redirects `/master-template` -> `/admin` -> `/admin/login`.
- **Cleanup:** None
- **Actual result / Status:**

- [ ] **Test ID:** `REDIR-006`
- **Page and route:** Unmatched URL (e.g., `/nonexistent-page-xyz`)
- **Control and location:** `<Route path="*" element={<Navigate to="/" replace />} />`
- **Scenario:** Unknown route redirects cleanly to `/`
- **Priority:** P0
- **Preconditions:** Guest
- **Test data:** `/nonexistent-page-xyz`
- **Steps:**
  1. Navigate directly to `/nonexistent-page-xyz`.
- **Expected results:**
  - Redirects to `/` (Home) without error boundary crash.
- **Cleanup:** None
- **Actual result / Status:**

---

### 4.4 Cross-Page End-to-End Workflows

- [ ] **Test ID:** `FLOW-001`
- **Page and route:** `/` -> `/collections` -> `/products/:id` -> `/cart` -> `/checkout` -> `/account/orders/:id` -> `/account/orders`
- **Control and location:** Full customer purchase funnel (Search -> Filter -> PDP -> Cart + Coupon -> COD Checkout -> Order History)
- **Scenario:** End-to-end happy path from storefront search to COD order confirmation and order history
- **Priority:** P0
- **Preconditions:** Signed in as `TEST_CUSTOMER_EMAIL` with a saved default address; Sample Product A (`stock >= 2`); Coupon `QATEST10` active
- **Test data:** Search `Rolex`, Coupon `QATEST10`
- **Steps:**
  1. On `/`, open Header Search, type `Rolex`, submit.
  2. On `/collections`, sort `Price: Low to High` and click Sample Product A.
  3. On `/products/:id`, click `ADD TO BAG`, then open `/cart`.
  4. On `/cart`, apply `QATEST10`, click `PROCEED TO CHECKOUT`.
  5. On `/checkout`, confirm saved address (`DELIVER HERE`), click `CONTINUE`, click `CONFIRM ORDER (CASH ON DELIVERY)`.
  6. On `/account/orders/:id`, note the order ID, then navigate to `/account/orders`.
- **Expected results:**
  - Order completes with discounted total, cart clears, `/account/orders/:id` shows confirmation, and `/account/orders` lists the new order.
- **Cleanup:** Delete test order and restore Product A stock from `/admin`.
- **Actual result / Status:**

- [ ] **Test ID:** `FLOW-002`
- **Page and route:** `/admin/orders/:id` -> `/account/orders` & `/account/orders/:id`
- **Control and location:** Admin status update -> Customer order tracking sync
- **Scenario:** Admin updates order status to `processing` and `completed`, customer sees updated status
- **Priority:** P1
- **Preconditions:** Existing test order owned by `TEST_CUSTOMER_EMAIL`
- **Test data:** Order ID from `FLOW-001`
- **Steps:**
  1. As Admin on `/admin/orders/<id>`, update status to `processing`, then `completed`.
  2. As Customer on `/account/orders` and `/account/orders/<id>`, reload and inspect status badge.
- **Expected results:**
  - Customer order history and detail views reflect `completed` status.
- **Cleanup:** None
- **Actual result / Status:**

---

## 5. Coverage Matrix

| Route | Page State or Control | Role | Test IDs | Coverage Status |
| :--- | :--- | :--- | :--- | :--- |
| `/` | Hero carousel, Curated Selections, Available Now, Patek Spotlight, Extraordinary tabs, Heritage, Parallax Stack, Brand Grid, Salons | Guest / Customer | `HOME-001` – `HOME-008` | Covered (Source-verified) |
| `/collections` | Query params (`?search=`, `?brand=`, `?category=`, `?collection=`), Scroller, Desktop Facets, Sort, Mobile Drawer, Empty State, `ProductCard` | Guest / Customer | `COL-001` – `COL-008`, `FLOW-001` | Covered (Source-verified) |
| `/products/:id` | Gallery, 360° Video, Wrist Reel Modal, Variants, Currency, Add to Bag, Buy Now, Out-of-Stock, 4 Tabs, Review Modal, Invalid ID | Guest / Customer | `PDP-001` – `PDP-009`, `FLOW-001` | Covered (Source-verified) |
| `/team` | Team grid, Contact Advisor Modal, Quick Channels, Inquiry Form, Concierge Banner | Guest / Customer | `TEAM-001` – `TEAM-004` | Covered (Source-verified) |
| `/about` | Alias rendering `Team` component | Guest / Customer | `TEAM-001` | Covered (Source-verified) |
| `/cart` | Quantity `+/-`, 2-step Remove/Cancel, Coupon Apply/Invalid/Remove, Checkout CTA, Empty State | Guest / Customer | `CART-001` – `CART-004`, `FLOW-001` | Covered (Source-verified) |
| `/wishlist` | Back, Share, Remove, Add to Bag, Complementary Selections, Empty State | Guest / Customer | `WISH-001` | Covered (Source-verified) |
| `/login` | Email/Phone toggle, Password toggle, Valid/Invalid Login, Forgot Password, Signup Tab | Guest | `LOGIN-001` – `LOGIN-004` | Covered (Source-verified) |
| `/signup` | Honorifics, Phone, Password >= 6, Terms, Create Account, Sign In link | Guest | `SIGNUP-001`, `SIGNUP-002` | Covered (Source-verified) |
| `/account/orders/:id` | Owner view, Guest/Other-User Firestore block, Invalid ID | Guest / Customer | `ORDSUC-001` – `ORDSUC-003`, `FLOW-001`, `FLOW-002` | Covered (Source-verified) |
| `/account` | Unauth redirect, Address modal, Set Default, Delete, Nav links, Sign Out | Guest / Customer | `ACCT-001`, `ACCT-002` | Covered (Source-verified) |
| `/account/profile` | Unauth redirect, Photo upload (<2MB / >2MB), Honorifics, Alerts, Save, Discard | Guest / Customer | `ACCT-001`, `PROF-001` | Covered (Source-verified) |
| `/account/orders` | Unauth redirect, All Orders tab, Empty state, View Dispatch Details | Guest / Customer | `ACCT-001`, `ORDHIST-001`, `FLOW-002` | Covered (Source-verified) |
| `/account/addresses` | Unauth redirect, Add/Edit modal, Validation, Set Default, Delete | Guest / Customer | `ACCT-001`, `ADDR-001` | Covered (Source-verified) |
| `/checkout` | Standalone layout, Guest Step 1 gate, Address select/add, Qty/Coupon, COD success, Out-of-stock block | Guest / Customer | `CHK-001` – `CHK-005`, `FLOW-001` | Covered (Source-verified) |
| `/checkout` | Live Stripe Card Element payment success | Customer | `CHK-006` | **BLOCKED** (No `VITE_STRIPE_PUBLISHABLE_KEY` / test-mode endpoint) |
| `/admin/login` | Standalone login, Password toggle, Valid Admin, Invalid creds, Customer role rejection | Guest / Customer / Admin | `ADMLOG-001` – `ADMLOG-003` | Covered (Source-verified) |
| `/admin/*` (Layout & Guards) | Role isolation, Notifications tray, Storefront link, Mobile drawer/bottom nav, Logout, Staging preview flags | Guest / Customer / Admin | `ADMLAY-001` – `ADMLAY-004` | Covered (Source-verified) |
| `/admin` | Sales KPI presets & custom range, KPI links, Shortcuts, Vault Stock Watcher | Admin | `ADMDASH-001` | Covered (Source-verified) |
| `/admin/products` | Search/clear, Category tabs, Status toggle, Delete confirm/cancel, Empty state | Admin | `ADMPROD-001` | Covered (Source-verified) |
| `/admin/products/edit` | Create product, Required/Price/Date validations | Admin | `ADMEDIT-001`, `ADMEDIT-002` | Covered (Source-verified) |
| `/admin/products/edit/:id` | Edit product, Inline brand, Variants, Media, Inspection, Companions, Duplicate, Delete, Invalid ID | Admin | `ADMEDIT-003`, `ADMEDIT-004` | Covered (Source-verified) |
| `/admin/categories` | Create, Validation, Edit, Cancel Delete, Delete | Admin | `ADMCAT-001` | Covered (Source-verified) |
| `/admin/collections` | Create, Validation, Cover image, Show on Home, Assign Watches modal, Permanent guard, Delete | Admin | `ADMCOL-001` | Covered (Source-verified) |
| `/admin/coupons` | Search/Filters, Copy code, Toggle Active, Create/Validation, Edit, Delete/Keep | Admin | `ADMCUP-001` | Covered (Source-verified) |
| `/admin/orders` | Search, Status pills, Manual VIP Order modal/validation, Delete confirm/cancel | Admin | `ADMORD-001` | Covered (Source-verified) |
| `/admin/orders/:id` | Status update, Logistics tracking, Recipient save, Print Receipt, PDF Receipt, Delete, Invalid ID | Admin | `ADMORDD-001`, `ADMORDD-002`, `FLOW-002` | Covered (Source-verified) |
| `/admin/customers` | Search/Filter/Sort, Add/Validation, Edit, Role toggle confirm/cancel, Delete | Admin | `ADMCUST-001` | Covered (Source-verified) |
| `/admin/reviews` | Search/Rating/Status filters, Approve, Hide, Delete confirm/cancel | Admin | `ADMREV-001` | Covered (Source-verified) |
| `/admin/site-content` | Global Bar (`Export`, `Import`, `Reset`, `Save`, `?tab=` sync) | Admin | `ADMCMS-001` | Covered (Source-verified) |
| `/admin/site-content?tab=identity` | Tab 1: `Brand & SEO` | Admin | `ADMCMS-002` | Covered (Source-verified) |
| `/admin/site-content?tab=branding` | Tab 2: `Logos & Plaques` | Admin | `ADMCMS-003` | Covered (Source-verified) |
| `/admin/site-content?tab=brands` | Tab 3: `Brands & Maisons` | Admin | `ADMCMS-004` | Covered (Source-verified) |
| `/admin/site-content?tab=team` | Tab 4: `Team & Leadership` | Admin | `ADMCMS-005` | Covered (Source-verified) |
| `/admin/site-content?tab=contact` | Tab 5: `Contact & Lounges` | Admin | `ADMCMS-006` | Covered (Source-verified) |
| `/admin/site-content?tab=navigation` | Tab 6: `Header & Search` | Admin | `ADMCMS-007` | Covered (Source-verified) |
| `/admin/site-content?tab=editorial` | Tab 7: `Hero & Editorial` | Admin | `ADMCMS-008` | Covered (Source-verified) |
| `/admin/site-content?tab=guarantees` | Tab 8: `Guarantees & Badges` | Admin | `ADMCMS-009` | Covered (Source-verified) |
| `/admin/site-content?tab=catalog_pdp` | Tab 9: `Catalog & Product Page` | Admin | `ADMCMS-010` | Covered (Source-verified) |
| `/admin/site-content?tab=commerce` | Tab 10: `Checkout, Tax & Rates` | Admin | `ADMCMS-011` | Covered (Source-verified) |
| `/admin/site-content?tab=client_portal` | Tab 11: `Auth, Account & Team` | Admin | `ADMCMS-012` | Covered (Source-verified) |
| `/admin/site-content?tab=footer` | Tab 12: `Footer & Legal` | Admin | `ADMCMS-013` | Covered (Source-verified) |
| `/admin/site-content?tab=integrations` | Tab 13: `Cloud & Shipping` | Admin | `ADMCMS-014` | Covered (Source-verified) |
| `/profile-edit` | Redirect to `/account/profile` (or `/login`) | Guest / Customer | `REDIR-001` | Covered (Source-verified) |
| `/admin/content`, `/admin/brand`, `/admin/store-settings`, `/admin/theme-studio`, `/admin/storefront-settings` | Redirects to `/admin/site-content` (or `/admin/login`) | Guest / Admin | `REDIR-002` | Covered (Source-verified) |
| `/admin/promotions` | Redirect to `/admin/coupons` (or `/admin/login`) | Guest / Admin | `REDIR-003` | Covered (Source-verified) |
| `/master-login` | Redirect to `/admin/login` | Guest | `REDIR-004` | Covered (Source-verified) |
| `/master-template`, `/master-studio`, `/template-portal` | Redirects to `/admin` (or `/admin/login`) | Guest / Admin | `REDIR-005` | Covered (Source-verified) |
| `*` (Any unmatched URL) | Fallback redirect to `/` | Guest | `REDIR-006` | Covered (Source-verified) |
| Shared `Header.jsx` | Plaques, Search, Trending pills, Announcement, Contact, WhatsApp, Account menu, Mega-menu, Mobile drawer | Guest / Customer / Admin | `HDR-001` – `HDR-006` | Covered (Source-verified) |
| Shared `Footer.jsx` | Newsletter, Nav columns, Social links, `tel:`/`mailto:`, Legal bar, Floating Help Desk | Guest / Customer | `FTR-001`, `FTR-002` | Covered (Source-verified) |

---

## 6. Blocked Items, Sitemap Discrepancies, and Open Questions

### 6.1 Blocked Items
1. **Live / Test-Mode Stripe Card Payment (`CHK-006`):** `.env` does not define `VITE_STRIPE_PUBLISHABLE_KEY` or `VITE_ENABLE_STRIPE_MOCK`, and `DEFAULT_SITE_CONTENT.commerce.enableOnlinePayment` defaults to `false`. Selecting Credit/Debit Card when enabled displays an unconfigured error. Successful Stripe Card Element payment testing is **BLOCKED** until an authorized Stripe test-mode environment is configured.
2. **Live Browser Execution:** All cases in this document were authored from read-only source inspection; actual execution results (`Actual result / Status`) must be recorded by the human QA tester in the running staging app.

### 6.2 Sitemap & Implementation Discrepancies
1. **`/account/orders/:id` Route vs Ownership:** Mounted outside `<ProtectedRoute />` in `src/App.jsx`, so signed-out visitors are **not** redirected to `/login`; instead, `firestore.rules` blocks the read (`isAdmin() || resource.data.userId == request.auth.uid`) and `OrderSuccess.jsx` renders `"Order Not Found"`.
2. **Home `"Pre-Owned Watches"` Tile Query Param:** `Home.jsx` `CATEGORY_TILES` links `"Pre-Owned Watches"` to `/collections?filter=preowned`, but `Collections.jsx` only parses `?collection=`, `?category=`, `?brand=`, and `?search=` (ignoring `?filter=`).
3. **`OrderDetail.jsx` Missing `shipped` Status:** `Orders.jsx` includes `shipped` in filter pills and manual order creation, but `OrderDetail.jsx`'s status `<select>` only offers `pending`, `processing`, `completed`, and `cancelled`.
4. **`AdminLogin` Role Mismatch Banner:** `ProtectedRoute` passes `state={{ roleMismatch: true, currentEmail }}` when redirecting an unauthorized signed-in user to `/admin/login`, but `src/pages/admin/Login.jsx` does not read `location.state.roleMismatch` to auto-display a banner on arrival.
5. **`ProductEdit.jsx` Invalid `:id` Rendering:** Navigating to `/admin/products/edit/<invalid-id>` displays `"Timepiece not found in vault registry."` but still renders the full edit form below the banner.
6. **`AdminLayout.jsx` Mobile Bottom Nav:** Only exposes 5 routes (`Dashboard`, `Products`, `Categories`, `Collections`, `Orders`); `Coupons`, `Site Content`, `Customers`, and `Reviews` require the mobile slide-out drawer.
7. **`public/sitemap.xml` Scope:** Lists only 4 static URLs (`/`, `/collections`, `/team`, `/about`), omitting `/products/:id`, `/wishlist`, `/cart`, etc.

### 6.3 Open Questions
1. Should `/account/orders/:id` be moved inside `<ProtectedRoute />` so signed-out visitors are redirected to `/login` instead of seeing `"Order Not Found"`?
2. Should `OrderDetail.jsx` include `shipped` in its status `<select>` to match `Orders.jsx`?
3. Should `ProtectedRoute` staging preview flags (`?adminPreview=true`, `?preview=admin`, `?demo=admin`) be gated behind `import.meta.env.DEV` or an explicit staging flag so they cannot be invoked in production?
4. Should `Home.jsx`'s `/collections?filter=preowned` and `Header.jsx`'s `/collections?filter=gold` promo card links be updated to supported `?collection=` / `?search=` query parameters?
