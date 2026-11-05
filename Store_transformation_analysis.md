# Master Webstore Template Transformation Analysis
**Application:** Al Sultan Luxe (Source Codebase) → Universal Master Webstore Engine  
**Document Version:** 1.0.0  
**Target Architecture:** Multi-Store / Multi-Brand Headless-Ready React E-Commerce Engine  
**Author:** AI Lead Systems Architect  

---

## Executive Summary & Transformation Vision

The current project is a bespoke, luxury e-commerce Single Page Application (SPA) built for **Al Sultan Luxe**, a high-end Dubai boutique specializing in royal honey, gourmet dates, baklava, perfumes, and bespoke gift coffrets. While feature-rich and visually polished, its architecture tightly couples business logic, branding, and visual layouts to this single brand identity.

### Current State
* **Single-Store Hardcoding:** Brand identity ("Al Sultan Luxe", "Est. 1997 Dubai"), color schemes (deep burgundy, gold leaf, parchment creams), typography (`EB Garamond`, `Amiri`, `Manrope`), product attributes (honey decanters, floral sources, tasting flacons), and shipping mechanics (Mercedes Sprinter chilled vans across UAE) are hardcoded across components, CSS, and Tailwind configuration.
* **Hybrid Dynamic Config:** An existing `storefront_settings` document in Firestore stores banners, countdowns, and salon lists, but does not extend to the layout structure, typography, styling tokens, or multi-tenant database isolation.
* **Tight Component Coupling:** Monolithic pages (such as `Home.jsx` with 900+ lines and `StorefrontSettings.jsx` with 3,400+ lines) interleave layout structure, business logic, and specific visual styling.

### Target State: Master Webstore Engine
* **Universal Storefront Engine:** A modular e-commerce template platform capable of spinning up distinct online stores (e.g., Luxury Gourmet, Minimalist Fashion, Modern Electronics, Organic Beauty, Streetwear) from a unified core codebase.
* **Theme Token Engine:** Dynamic CSS variables and Tailwind theme switching allowing full brand restyling (colors, typography, border radii, shadows, and spacing) without touching JSX code.
* **Pluggable Editable Section Modules:** A block-based section engine where pages (Homepage, Catalog, Product Detail) are composed of swappable, configurable UI blocks (Hero, Category Grid, Product Showcase, Urgency Banner, Testimonials, Experience Builders).
* **Multi-Tenant / Multi-Store Schema:** Multi-store data isolation in Firestore (`stores/{storeId}/...`) and store-specific asset/storage configurations.
* **Extensible Service Adapters:** Pluggable payment gateways (Stripe, PayPal, Cash on Delivery, Apple/Google Pay) and customizable fulfillment methods (standard delivery, cold-chain, local pickup).

---

## 2. Complete Application Site Map & Routing Architecture

### 2.1 Architectural Hierarchy

```mermaid
flowchart TD
    App["App.jsx (Root Router & Context Providers)"]
    
    subgraph ContextProviders["Context & State Providers"]
        Localization["LocalizationContext (EN/AR, Currency AED/USD/EUR/SAR)"]
        Auth["AuthContext (Firebase Auth & User Profile)"]
        Cart["CartContext (Local Cart State & Coupons)"]
        Wishlist["WishlistContext (Local Wishlist State)"]
    end
    
    App --> ContextProviders
    
    subgraph CustomerPortal["Customer Facing Portal (CustomerLayout)"]
        Header["Header (3-Tier Nav: Ticker, Main Brand/Search, Quick-Nav)"]
        Footer["Footer (Bio, Salons, Contacts, Policies, Socials)"]
        
        Home["/ (Home.jsx)"]
        Collections["/collections (Collections.jsx)"]
        ProductDetail["/products/:id (ProductDetail.jsx)"]
        CartPage["/cart (Cart.jsx)"]
        CheckoutPage["/checkout (Checkout.jsx)"]
        GiftBoxPage["/gift-box (GiftBox.jsx)"]
        ConciergePage["/concierge (Concierge.jsx)"]
        LoginCust["/login (Login.jsx)"]
        SignupCust["/signup (Signup.jsx)"]
        WishlistPage["/wishlist (Wishlist.jsx)"]
        OrderSuccessPage["/account/orders/:id (OrderSuccess.jsx)"]
        
        subgraph CustomerVault["Protected Patron Vault (ProtectedRoute)"]
            Account["/account (Account.jsx)"]
            ProfileEdit["/account/profile (ProfileEdit.jsx)"]
            OrderHistory["/account/orders (OrderHistory.jsx)"]
            Addresses["/account/addresses (Addresses.jsx)"]
        end
    end
    
    subgraph AdminPortal["Admin Operations Portal (AdminLayout)"]
        AdminLogin["/admin/login (Login.jsx)"]
        
        subgraph AdminProtected["Protected Admin Console (ProtectedRoute role=admin)"]
            AdminDash["/admin (Dashboard.jsx)"]
            AdminProducts["/admin/products (Products.jsx)"]
            AdminProdEdit["/admin/products/edit/:id? (ProductEdit.jsx)"]
            AdminCategories["/admin/categories (Categories.jsx)"]
            AdminPromotions["/admin/promotions (StorefrontSettings.jsx)"]
            AdminReviews["/admin/reviews (Reviews.jsx)"]
            AdminCustomers["/admin/customers (Customers.jsx)"]
            AdminOrders["/admin/orders (Orders.jsx)"]
            AdminOrderDetail["/admin/orders/:id (OrderDetail.jsx)"]
        end
    end
    
    ContextProviders --> CustomerPortal
    ContextProviders --> AdminPortal
```

---

### 2.2 Complete Route Inventory Table

| ID | Screen / Page | URL Route | Layout / Wrapper | Access Guard | Primary Data Hooks / Sources | Core Functionality |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **C-01** | Flagship Home | `/` | `CustomerLayout` | Public | `useProducts`, `useStorefrontSettings`, `useCoupons` | Merchandising hero, WoodMart side promos, urgency countdown, category grids, sommelier atelier, physical salons, testimonials. |
| **C-02** | Collections / Catalog | `/collections` | `CustomerLayout` | Public | `useProducts`, `useCategories` | Product catalog with category filter pills, stock availability filters, text search, responsive card grid. |
| **C-03** | Product Detail & Dossier | `/products/:id` | `CustomerLayout` | Public | `useProducts`, `useReviews`, `useStorefrontSettings` | Contained multi-angle gallery, weight/size variant pricing, delivery assurances, sensory dossier tabs, customer reviews modal, curated pairings. |
| **C-04** | Shopping Bag | `/cart` | `CustomerLayout` | Public | `CartContext`, `useCoupons`, `useStorefrontSettings` | Chilled delivery progress bar, complimentary gift threshold unlocker, quantity modifier, coupon validation engine, order total breakdown. |
| **C-05** | Luxury Checkout | `/checkout` | `CustomerLayout` | Public / Hybrid Auth | `useOrders`, `useAddresses`, `useProfile`, `useCoupons`, Stripe Service | 4-step accordion: 1. Patron Auth / Guest; 2. Address Vault & Emirate Selector; 3. Order line-item review; 4. Stripe Elements / Apple Pay / COD. |
| **C-06** | Custom Gift Box Atelier | `/gift-box` | `CustomerLayout` | Public | `useCart`, `useProfile`, `useStorefrontSettings` | Interactive coffret casing picker, visual berth grid, confection offerings carousel, gold Diwani calligraphy and wax seal customization. |
| **C-07** | VIP Sommelier & Concierge | `/concierge` | `CustomerLayout` | Public | `useConciergeInquiries`, `useStorefrontSettings` | VIP private tasting reservation modal, diplomatic packages, WhatsApp direct butler link, protocol assurances. |
| **C-08** | Customer Login | `/login` | `CustomerLayout` | Public (Guest only) | `AuthContext` (Firebase Auth) | Email/password login with redirect back to intended route; links to registration. |
| **C-09** | Customer Sign Up | `/signup` | `CustomerLayout` | Public (Guest only) | `AuthContext` (Firebase Auth & Firestore `users`) | New user registration, creation of default patron dossier in Firestore. |
| **C-10** | Saved Wishlist | `/wishlist` | `CustomerLayout` | Public | `WishlistContext`, `CartContext` | Grid of saved luxury items, stock availability badges, quick Add to Bag and batch move actions. |
| **C-11** | Order Success & Live Dispatch | `/account/orders/:id` | `CustomerLayout` | Protected | `useOrders` | Post-purchase confirmation, live 4-milestone cold-chain fulfillment tracker, full order invoice summary. |
| **C-12** | Patron Account Dashboard | `/account` | `CustomerLayout` > `ProtectedRoute` | Authenticated | `AuthContext`, `useProfile` | High-level profile stats, VIP tier badge, quick navigation cards to orders, addresses, and palate preferences. |
| **C-13** | Profile & Taste Dossier | `/account/profile` | `CustomerLayout` > `ProtectedRoute` | Authenticated | `useProfile` | Patron contact details, preferred estates, taste preferences (honey nectar notes), account updates. |
| **C-14** | Address Vault | `/account/addresses` | `CustomerLayout` > `ProtectedRoute` | Authenticated | `useAddresses` | Delivery address book CRUD with default residence selection, gatehouse protocols, and emirate tagging. |
| **C-15** | Order History Archive | `/account/orders` | `CustomerLayout` > `ProtectedRoute` | Authenticated | `useOrders` | Chronological list of historical orders with fulfillment status, line items preview, and tracking links. |
| **A-01** | Admin Secure Login | `/admin/login` | None | Public | `AuthContext` | Secure portal access restricted to users with `role: "admin"` in Firestore `users`. |
| **A-02** | Store Operations Dashboard | `/admin` | `AdminLayout` > `ProtectedRoute` | Admin Only | `useOrders`, `useProducts`, `useCustomers` | Real-time sales KPI cards, today's gross revenue, pending order dispatch queue, low-stock inventory watcher. |
| **A-03** | Products & Inventory Management | `/admin/products` | `AdminLayout` > `ProtectedRoute` | Admin Only | `useProducts` | Filterable catalog table, stock level inline edits, VIP badge toggles, deep link to creation/editing. |
| **A-04** | Product Editor & Creator | `/admin/products/edit/:id?` | `AdminLayout` > `ProtectedRoute` | Admin Only | `useProducts`, `useCategories`, Cloudinary API | Multi-language titles/descriptions, SKU, pricing, weight variants, multi-angle Cloudinary image uploads, curated pairings selection. |
| **A-05** | Category Taxonomy | `/admin/categories` | `AdminLayout` > `ProtectedRoute` | Admin Only | `useCategories`, `useProducts` | Category management: create, edit, reorder, icon assignment, slug generation, product association count. |
| **A-06** | Orders & Dispatch Queue | `/admin/orders` | `AdminLayout` > `ProtectedRoute` | Admin Only | `useOrders` | Real-time orders table with fulfillment status filtering (`pending`, `preparing`, `dispatched`, `delivered`, `cancelled`). |
| **A-07** | Order Fulfillment Detail | `/admin/orders/:id` | `AdminLayout` > `ProtectedRoute` | Admin Only | `useOrders` | Deep order review, cold-chain packing verification checklist, courier tracking input, status updating. |
| **A-08** | Customers & Connoisseur CRM | `/admin/customers` | `AdminLayout` > `ProtectedRoute` | Admin Only | `useCustomers` | Registered patron database, order counts, lifetime value (LTV), taste profiles, VIP status tiering. |
| **A-09** | Visual Storefront & Promotions | `/admin/promotions` | `AdminLayout` > `ProtectedRoute` | Admin Only | `useStorefrontSettings`, `useCoupons`, `useConciergeInquiries` | Visual content CMS: Banners, Ticker, Urgency Countdown, Boutique Salons, Concierge Packages, Gift Box Coffrets, Coupon CRUD, Inquiries table. |
| **A-10** | Reviews & Ratings Moderation | `/admin/reviews` | `AdminLayout` > `ProtectedRoute` | Admin Only | `useReviews` | Patron review queue: approve, reject, delete reviews, star rating filters, product linking. |

---

## 3. Exhaustive Module & Sub-Module Analysis (With Design Element Deep Dive)

### 3.1 Global Architecture & Theme Foundation

#### Code Files
* [`tailwind.config.js`](file:///d:/webstore_Projets/Master_Store/tailwind.config.js)
* [`src/index.css`](file:///d:/webstore_Projets/Master_Store/src/index.css)
* [`src/context/LocalizationContext.jsx`](file:///d:/webstore_Projets/Master_Store/src/context/LocalizationContext.jsx)
* [`index.html`](file:///d:/webstore_Projets/Master_Store/index.html)

#### Current Hardcoded Traits
* Color palette revolves around royal burgundy (`#58111A`, `#420A11`, `#4A0D1A`), burnished gold (`#D4AF37`, `#C5A059`, `#E5C158`), alabaster parchment (`#FAF7F2`, `#FCF9F4`), and espresso charcoals (`#1A1414`, `#2D2424`).
* Typography is hardwired to `EB Garamond` for headings and `Manrope` for body/labels, with `Amiri` and `Aref Ruqaa` injected for Arabic RTL.
* Currencies default to AED with fixed exchange ratios for USD, EUR, and SAR.
* Border radius uses `rounded-[14px]` (named `luxury` in tailwind).

#### Design Element Breakdown
* **Color Palette Hierarchy:**
  * Primary / Accent: Burgundy Royal (`#58111A`), Burgundy Deep (`#420A11`), Burgundy Header (`#4A0D1A`)
  * Metallic Accents: Antique Gold (`#D4AF37`), Burnished Gold (`#C5A059`), Radiant Gold (`#E5C158`)
  * Neutral Surfaces: Pure Alabaster (`#FCF9F4`), Warm Parchment (`#FAF7F2`), Card Container Lowest (`#FFFFFF`)
  * Contrast Text: Charcoal Noir (`#1A1414`), Espresso (`#2D2424`), Muted Charcoal (`#6B5E5E`)
* **Typography System:**
  * Hero Display: `EB Garamond` 48px–56px (Desktop), 32px–40px (Mobile), normal weight, relaxed letter-spacing.
  * Section Headers: `EB Garamond` 28px–36px.
  * Product Titles: `EB Garamond` 18px–24px.
  * Technical Meta & Badges: `Manrope` 10px–12px, uppercase, 0.12em letter spacing, bold weight.
  * Body Text: `Manrope` 14px–15px, 1.5 line height.
* **Layout Grid & Spacing Rhythm:**
  * Maximum container width: `max-w-7xl` (`80rem` / `1280px`).
  * Horizontal guttering: `px-4 sm:px-6 lg:px-8`.
  * Mobile safe areas: `pt-safe`, `pb-safe` for iOS viewport fit.
  * Micro-radii: `rounded-lg` (4px), Card radii: `rounded-2xl` / `rounded-[14px]`, Pills: `rounded-full`.

---

### 3.2 Navigation & Header Suite

#### Code Files
* [`src/components/Header.jsx`](file:///d:/webstore_Projets/Master_Store/src/components/Header.jsx)
* [`src/components/Navbar.jsx`](file:///d:/webstore_Projets/Master_Store/src/components/Navbar.jsx) *(Legacy fallback)*
* [`src/layouts/CustomerLayout.jsx`](file:///d:/webstore_Projets/Master_Store/src/layouts/CustomerLayout.jsx)

#### Sub-Module Inventory & Design Elements
1. **Tier 1: Top Utility Ticker Bar (`h-9`, bg: `#420B17`)**
   * *Elements:* Language toggle pill (EN / العربية with active gold background), Currency dropdown (`CURRENCY_LIST`), live announcement marquee (`storefrontSettings.tickerAnnouncement`), and quick-access "My Orders" pill link.
   * *Visual Details:* Subtle bottom border (`#5E1927`), micro-typography (`text-[11px] font-bold`), smooth hover transitions.
2. **Tier 2: Main Brand & Search Navigation (`py-3.5`, bg: `#4A0D1A`)**
   * *Elements:* Mobile hamburger button (`lg:hidden`), Brand emblem & typography (crested square logo container + bilingual luxury sub-caption), centered pill search bar (category dropdown + text input + gold submit icon), right-side utility icons (VIP Account dropdown, Wishlist heart with count badge, Gold Shopping Bag pill button with live price accumulator).
   * *Visual Details:* Shopping bag pill uses vibrant gold (`#E0B74C`), drop shadow, and contrasting badge counter (`#58111A`).
3. **Tier 3: Visual Quick-Nav Bar (Home-only, bg: `#420B17`)**
   * *Elements:* Horizontal scrolling shelf displaying rounded visual thumbnail tiles for top categories (Royal Sidr, Stuffed Dates, Baklava, Prestige Box, VIP Concierge, Limited Reserve).
   * *Visual Details:* Miniature square cards (`w-14 h-14`) with gold border, image hover zoom (`scale-105`), category title, and promotional badges (`HOT`, `SALE`).
4. **Mobile Slide-Out Drawer Overlay**
   * *Elements:* Backdrop blur (`bg-black/60`), dark mahogany slide-in menu (`bg-[#350812]`), full navigation link list with Material symbols, language switchers, and direct WhatsApp concierge access.

---

### 3.3 Flagship Homepage & Merchandising Engine

#### Code File
* [`src/pages/customer/Home.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/customer/Home.jsx)

#### Sub-Module Inventory & Design Elements
1. **WoodMart Hero Stage & Side Promos (12-Column Grid)**
   * *Main Hero Banner (8 Cols):* Immersive full-bleed background imagery, dark gradient overlay (`from-charcoal-noir/95 via-charcoal-noir/65`), floating top badges ("Same-Day Dubai Delivery"), editorial typography, double CTA buttons (Gold filled "Explore Reserve" + glassmorphic "Bespoke Gift Atelier").
   * *Side Promo Stack (4 Cols):* Two vertically stacked promotional cards (Dates & Sweets, Bespoke VIP Coffrets) featuring hover scale background zooms (`duration-700 group-hover:scale-105`) and right-chevron exploration links.
2. **Imperial Royal Privilege & Active Coupons Banner**
   * *Elements:* Gradient banner (`from-[#350812] via-[#480d19] to-[#350812]`), dynamic complimentary gift unlock notification (threshold calculated), and interactive copy-to-clipboard coupon chips with live percentage/fixed savings labels.
3. **4-Pillar Value Proposition Strip**
   * *Elements:* 4-column responsive banner (`bg-cream-alabaster border-y border-gold-border/25`):
     1. Chilled Vans (Mercedes Sprinter refrigeration icon)
     2. Certified Pure Harvests (Certificate verification badge)
     3. Imperial Gifting Atelier (Bespoke ribbons & seals)
     4. Encrypted Payments (Stripe & Apple Pay security icon)
4. **Visual Category Grid (4 Columns)**
   * *Elements:* `aspect-[4/5]` portrait category cards, dark vignette overlay, floating micro badges (`100% Raw Reserve`, `Fresh Baked Daily`, `Custom Calligraphy`), headline typography with gold color transition on hover.
5. **Tabbed Product Showcase & Responsive Product Grid**
   * *Elements:* Centered section header with gold accent rule, filter tab pills (`FEATURED`, `BEST_SELLERS`, `ROYAL_RESERVE`, `SWEETS`), responsive grid (1 col mobile, 2 col tablet, 3-4 col desktop) rendering [`ProductCard`](file:///d:/webstore_Projets/Master_Store/src/components/ProductCard.jsx).
6. **Deal of the Day Urgency Banner with Live Countdown**
   * *Elements:* Dark espresso card (`bg-gradient-to-r from-charcoal-espresso via-charcoal-noir`), gold ambient glow blur, live countdown flip boxes (Hours, Minutes, Seconds), dynamic price comparison (original crossed out vs promo price), stock allocation progress bar (`soldCount` vs `remainingCount`), and "1-Click Reserve" button triggering instant checkout.
7. **Master Sommelier & Concierge Tasting Atelier**
   * *Elements:* Luxury portrait card showcasing sommelier photo with gold circular border, honorary title ("Grand Master Sommelier"), tasting experience description, and action buttons for private tasting bookings and direct WhatsApp concierge chat.
8. **Physical Boutique Salons Grid (3 Columns)**
   * *Elements:* Flagship salon location cards (Dubai Mall Fashion Avenue, Mall of the Emirates VIP Grand Hall, Lulu Mall), pulsing green "Open Today" status badge, daily hours, and one-click telephone call links.
   * **Note:** Lulu Mall entry appears to be a placeholder/test entry. In a master template, this list must be completely dynamic.
9. **Patron Testimonials & Royal Connoisseur Reviews**
   * *Elements:* 3-column parchment cards with 5-star gold ratings, italicized patron feedback, author credentials, and diplomatic estate locations (Palm Jumeirah, DIFC Executive Group, Abu Dhabi).

---

### 3.4 Collections & Product Catalog Module

#### Code Files
* [`src/pages/customer/Collections.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/customer/Collections.jsx)
* [`src/components/ProductCard.jsx`](file:///d:/webstore_Projets/Master_Store/src/components/ProductCard.jsx)

#### Sub-Module Inventory & Design Elements
1. **Catalog Editorial Header**
   * *Elements:* Gold star ornamental dividers, royal heritage badge ("EST. 1997 • DUBAI"), italicized editorial subtitle, and search query feedback with "Clear Search" button.
2. **Vault Stock Availability Indicator**
   * *Elements:* Glassmorphic banner displaying real-time inventory counts ("In Stock" in green vs "Out of Stock" in burgundy) that double as interactive quick-filter toggles.
3. **Category Pill Navigation Shelf**
   * *Elements:* Horizontal scrolling pill bar dynamically combining database categories, hardcoded defaults, and product categories with active state styling (`bg-burgundy-royal text-cream-alabaster`).
4. **Product Card Architecture (`ProductCard.jsx`)**
   * *Image Container:* Square light-alabaster container with contained product photo, secondary angle swap on cursor hover (`imgHovered ? secondaryImage : mainImage`), out-of-stock grayscale filter (`grayscale-[35%] opacity-75`).
   * *Badges:* Top-left VIP Reserve badge (`bg-burgundy-royal text-gold-radiant`), top-right stock badge (pulsing green "In Stock" vs red "Out of Stock").
   * *Wishlist Trigger:* Glassmorphic floating heart button at bottom-right of image container with fill animation.
   * *Card Details:* Secondary subtitle, primary title, star rating snippet, dual pricing (original vs discount), and bottom dual-action buttons: "Buy Now" (direct to checkout) and "Add to Bag" (with toast feedback).

---

### 3.5 Product Detail & Connoisseur Dossier

#### Code File
* [`src/pages/customer/ProductDetail.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/customer/ProductDetail.jsx)

#### Sub-Module Inventory & Design Elements
1. **Sticky Contained Media Gallery**
   * *Elements:* Desktop sticky column (`lg:sticky lg:top-36`), square display frame with gold micro-border, floating VIP badge, wishlist button, and a horizontal thumbnail strip underneath allowing instant angle switching.
2. **Variant & Pricing Buy-Box**
   * *Elements:* Category breadcrumb path, bilingual product titles, interactive rating snippet (clicking smoothly scrolls to reviews tab), formatted price with real-time currency conversion, and interactive weight/size variant chips (e.g., 250g, 500g, 1kg) dynamically recalculating price.
3. **Primary Action Bar**
   * *Elements:* "Add to Shopping Bag" (turns into "Added to Bag" confirmation) and prominent "Instant Checkout / Buy Now" button.
4. **Luxury Delivery Assurance Perks**
   * *Elements:* 3-column micro-perks strip: Chilled Transit, Authenticity Certificate, and White-Glove Hand-delivery.
5. **3-Tab Connoisseur Dossier**
   * *Tab 1: Description & Dossier:* Rich narrative copy, harvest region, extraction methods.
   * *Tab 2: Sensory & Provenance Notes:* Tasting radar/notes (flavor profile, floral notes, palate finish, pairing suggestions).
   * *Tab 3: Connoisseur Reviews:* Full rating metric breakdown (5-star distribution progress bars, average score), customer review cards, and "Write a Review" modal with star selector and form validation.
6. **Curated Royal Pairings Carousel**
   * *Elements:* "Complete the Imperial Experience" recommendation shelf, prioritized first by admin-configured specific pairings, second by storewide default pairings, and third by category fallback.

---

### 3.6 Cart, Shopping Bag & Promotions Engine

#### Code File
* [`src/pages/customer/Cart.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/customer/Cart.jsx)

#### Sub-Module Inventory & Design Elements
1. **Safety & Return Navigation Bar**
   * *Elements:* "Continue Browsing" link paired with "256-Bit Royal Vault" security assurance badge.
2. **Mercedes Chilled Transit Progress Meter**
   * *Elements:* Visual gradient progress bar tracking total spend against the free refrigerated delivery threshold (e.g., AED 500), displaying dynamic percentage and remaining amount needed to qualify.
3. **Complimentary Gift Unlock Tracker**
   * *Elements:* Integrated gift progress indicator informing the customer of free luxury items (e.g., Sidr Tasting Flacon 50g) unlocked once qualifying cart totals are reached.
4. **Cart Line Items Table / List**
   * *Elements:* Item thumbnail, localized name, selected size/weight variant, unit price, quantity increment/decrement controls, item subtotal, and remove confirmation trigger.
5. **Sticky Order Summary Card**
   * *Elements:* Real-time promotional coupon input field with validation, subtotal calculation, coupon discount line, refrigerated courier fee (waived if threshold is met), and final grand total with high-contrast checkout CTA button.

---

### 3.7 Luxury Checkout & Multi-Gateway Payment Suite

#### Code Files
* [`src/pages/customer/Checkout.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/customer/Checkout.jsx)
* [`src/components/checkout/StripePaymentSection.jsx`](file:///d:/webstore_Projets/Master_Store/src/components/checkout/StripePaymentSection.jsx)
* [`src/services/stripe.js`](file:///d:/webstore_Projets/Master_Store/src/services/stripe.js)
* [`server/stripe-server.js`](file:///d:/webstore_Projets/Master_Store/server/stripe-server.js)

#### Sub-Module Inventory & Design Elements
1. **Direct Buy-Now vs Bag Checkout Routing**
   * *Elements:* Automatically detects if the user is purchasing a single item directly from a "Buy Now" CTA or checking out their full shopping bag, preventing regular cart items from being wiped out prematurely.
2. **4-Step Accordion Wizard Layout**
   * *Step 1: Patron Identification:* Detects logged-in status; presents clean login/register inline tabs or guest continuation options.
   * *Step 2: Delivery Residence & Address Vault:* Displays saved patron addresses as selectable cards with tags ("Home", "Office", "Default"), a UAE emirate selector, gatehouse protocol instructions, and a "Send as an Anonymous/Bespoke Gift" toggle.
   * *Step 3: Order Review & Privilege Coupons:* Condensed line-item preview with inline quantity modifiers, coupon code application, and chilled transit fee calculation.
   * *Step 4: Payment Architecture & Security:*
     * Stripe Elements integration with automatic payment methods (Credit/Debit cards, Apple Pay, Google Pay).
     * Cash / Card on Delivery (COD) protocol.
     * Graceful test-mode fallback when Stripe keys are unconfigured.
     * Order placement in Firestore `orders` collection, cart clearing, and immediate redirect to the live dispatch screen.

---

### 3.8 Bespoke Interactive Ateliers: Gift Box & Concierge

#### Code Files
* [`src/pages/customer/GiftBox.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/customer/GiftBox.jsx)
* [`src/pages/customer/Concierge.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/customer/Concierge.jsx)

#### Sub-Module Inventory & Design Elements
1. **Interactive Gift Box Coffret Atelier (`GiftBox.jsx`)**
   * *Casing Selection:* Visual selector of luxury coffrets (e.g., Royal Burgundy Leatherette, Imperial Emerald, Heritage Mother-of-Pearl Chest) with capacity limits (3, 4, or 5 berths) and pricing.
   * *Berth Grid:* Interactive slot visualization showing empty versus occupied slots with item previews, remove icons, and capacity counters.
   * *Confections Carousel:* Shelf of delicacies (Sidr Honey flacons, Stuffed Medjool dates, Damascus Baklava) with "Add to Box" buttons that assign items to vacant berths.
   * *Gifting Personalization Form:* Gold Diwani calligraphy inscription message, gold wax seal stamping preference, recipient name, and live price recalculation.
2. **VIP Concierge & Tasting Inquiry Suite (`Concierge.jsx`)**
   * *Experience Package Cards:* Detailed service cards (Private Honey Tasting Flight, Bespoke Calligraphy missives, Diplomatic Hamper, Royal Ramadan Majlis).
   * *VIP Tasting Reservation Modal:* Interactive booking form capturing guest count, preferred date, venue type (Villa, Yacht, Flagship Salon), and special requests. Data is directly persisted to the Firestore `concierge_inquiries` collection.
   * *Direct Concierge Link:* One-click WhatsApp link formatted with pre-filled diplomatic inquiry messages.

---

### 3.9 Customer Account, Orders Archive & Live Dispatch

#### Code Files
* [`src/pages/customer/Account.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/customer/Account.jsx)
* [`src/pages/customer/ProfileEdit.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/customer/ProfileEdit.jsx)
* [`src/pages/customer/Addresses.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/customer/Addresses.jsx)
* [`src/pages/customer/OrderHistory.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/customer/OrderHistory.jsx)
* [`src/pages/customer/OrderSuccess.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/customer/OrderSuccess.jsx)
* [`src/pages/customer/Wishlist.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/customer/Wishlist.jsx)

#### Sub-Module Inventory & Design Elements
1. **Patron Account Dashboard (`Account.jsx`)**
   * *Elements:* VIP Connoisseur status badge, patron registration date, quick summary grid navigating to Orders Archive, Address Vault, Taste Dossier, and Saved Wishlist.
2. **Profile & Connoisseur Preferences (`ProfileEdit.jsx`)**
   * *Elements:* Editable profile fields (name, phone, email, preferred estate, honey flavor notes, dietary restrictions).
3. **Address Vault (`Addresses.jsx`)**
   * *Elements:* Saved addresses cards with "Default" designation badges, full edit/delete actions, and an "Add New Residence" modal form.
4. **Order History Archive (`OrderHistory.jsx`)**
   * *Elements:* Searchable and filterable list of all previous customer orders displaying order ID, creation timestamp, fulfillment status badges, item summaries, total amount, and quick links to live dispatch tracking.
5. **Live Dispatch Tracker (`OrderSuccess.jsx`)**
   * *Elements:* Post-checkout confirmation featuring a 4-milestone visual stepper:
     1. Order Confirmed & Logged
     2. Cold-Chain Packing & Quality Check
     3. Dispatched in Refrigerated Transit
     4. Delivered & Signed
   * Includes courier contact details, delivery address summary, and downloadable itemized receipt.

---

### 3.10 Admin Operations & Store Management Console

#### Code Files
* [`src/layouts/AdminLayout.jsx`](file:///d:/webstore_Projets/Master_Store/src/layouts/AdminLayout.jsx)
* [`src/pages/admin/Dashboard.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/admin/Dashboard.jsx)
* [`src/pages/admin/Products.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/admin/Products.jsx)
* [`src/pages/admin/ProductEdit.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/admin/ProductEdit.jsx)
* [`src/pages/admin/Categories.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/admin/Categories.jsx)
* [`src/pages/admin/Orders.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/admin/Orders.jsx)
* [`src/pages/admin/OrderDetail.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/admin/OrderDetail.jsx)
* [`src/pages/admin/Customers.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/admin/Customers.jsx)
* [`src/pages/admin/StorefrontSettings.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/admin/StorefrontSettings.jsx)
* [`src/pages/admin/Reviews.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/admin/Reviews.jsx)
* [`src/pages/admin/Login.jsx`](file:///d:/webstore_Projets/Master_Store/src/pages/admin/Login.jsx)

#### Sub-Module Inventory & Design Elements
1. **Admin Layout & Top Operations Bar (`AdminLayout.jsx`)**
   * *Elements:* Dedicated top navigation bar with brand emblem, links to Dashboard, Products, Categories, Orders, Customers, Promotions, and Reviews.
   * *Real-Time Notifications Tray:* Unread orders and low-stock notification bell with persistent read/dismiss tracking in `localStorage`.
   * *Quick "View Store" Button:* Direct link allowing admins to preview the live customer storefront in a new tab.
   * *Mobile Drawer & Bottom Bar:* Comprehensive responsive navigation on mobile/tablet devices.
2. **Operations Dashboard (`Dashboard.jsx`)**
   * *Elements:* 5-column metric cards (Today's Gross Sales with live pulse badge, Total Orders, Pending Orders requiring action, Total Registered Patrons), prominent Pending Dispatch alert card, and an automated Low-Stock Watcher table based on individual product alert thresholds.
3. **Product Catalog & Editor (`Products.jsx`, `ProductEdit.jsx`)**
   * *Elements:* Comprehensive product catalog table with live stock status indicators, quick search, and category filtering.
   * *Editor:* Bilingual name/description inputs, SKU, regular/discount pricing, minimum stock alert number, dynamic weight variant builder, Cloudinary image upload integration for primary and multi-angle gallery photos, VIP Reserve flag, and Curated Royal Pairings selection.
4. **Orders & Cold-Chain Fulfillment (`Orders.jsx`, `OrderDetail.jsx`)**
   * *Elements:* Order list filterable by status. Order detail screen includes cold-chain fulfillment checklists, courier assignment, customer delivery notes, and instant status transition triggers.
5. **Customer Relationship Management (`Customers.jsx`)**
   * *Elements:* Connoisseur patron database displaying contact info, lifetime spend, order history, and recorded palate preferences.
6. **Storefront & Visual Content Management Center (`StorefrontSettings.jsx`)**
   * *Elements:* An all-in-one visual configuration control panel:
     * Header & Ticker announcements (English & Arabic).
     * Deal of the Day Urgency Banner settings (linked product, countdown timer, promotional pricing).
     * Complimentary Gift thresholds and gift item metadata.
     * Flagship Boutique Salons management.
     * Concierge Experience Packages and Sommelier profile editor.
     * Bespoke Gift Box Coffrets & Confections configuration.
     * Coupon Code Management modal (percentage, fixed discount, minimum spend, expiry date).
     * Incoming Concierge Tasting Inquiries moderation table.
7. **Reviews & Testimonials Moderation (`Reviews.jsx`)**
   * *Elements:* Moderation portal to approve, hide, or delete patron ratings and submitted reviews before they appear publicly on product detail pages.

---

## 4. Design System Anatomy & Token Decomposition

To turn this into a master webstore template where custom designs can be built effortlessly, the design system must be separated into **Design Tokens**, **Structural Layouts**, and **Content Components**.

### 4.1 Token Mapping: Current Hardcoded vs Universal Tokenized

| Current Specific Token | Current Hardcoded Value | Universal Design Token Name | Purpose / Role |
| :--- | :--- | :--- | :--- |
| `burgundy-royal` | `#58111A` | `--color-primary` | Primary brand accent, main buttons, active tabs |
| `burgundy-deep` | `#420A11` | `--color-primary-dark` | Hover states, dark card backgrounds |
| `burgundy-header` | `#4A0D1A` | `--color-header-bg` | Main navigation background |
| `gold-burnished` | `#C5A059` | `--color-accent` | Secondary metallic accent, icons, badges |
| `gold-antique` | `#D4AF37` | `--color-accent-light` | Borders, subtle highlights, active badges |
| `cream-alabaster` | `#FAF7F2` | `--color-surface` | Page background, input fields, subtle cards |
| `surface` | `#FCF9F4` | `--color-background` | Global body background |
| `charcoal-noir` | `#1A1414` | `--color-text-primary` | Main titles, high contrast headings |
| `charcoal-muted` | `#6B5E5E` | `--color-text-secondary`| Body text, breadcrumbs, descriptions |
| `font-headline` | `EB Garamond, serif` | `--font-family-display` | Editorial headlines, luxury titles |
| `font-body-md` | `Manrope, sans-serif` | `--font-family-body` | General interface, labels, body copy |
| `borderRadius.luxury`| `14px` | `--radius-card` | Standard card border radius |
| `borderRadius.lg` | `0.25rem` (4px) | `--radius-sm` | Buttons, badges, input fields |

---

## 5. Master Template Engine: Architectural Blueprint & Editable Code Modules

The goal is to transform this single luxury store into a **Master Webstore Template Engine** capable of powering diverse stores. Below is the multi-layered target architecture:

```mermaid
graph TD
    subgraph ConfigLayer["1. Store Configuration Layer"]
        StoreConfig["store.config.json / Firestore 'store_profiles/{storeId}'"]
        ThemeTokens["Theme Tokens (Colors, Typography, Radii, Shadows)"]
        FeatureToggles["Feature Toggles (Bilingual, ColdChain, Ateliers, Reviews)"]
    end

    subgraph ThemeEngine["2. Dynamic Theme Engine"]
        CSSVars["CSS Custom Properties Injection (:root)"]
        TailwindAdapter["Tailwind Dynamic Classes (bg-theme-primary, font-display)"]
    end

    subgraph ComponentRegistry["3. Pluggable Section Registry (Editable Code Modules)"]
        HeaderSuite["Header Modules (Minimal, Standard, 3-Tier Luxury)"]
        HeroModules["Hero Modules (Full Slider, Split Promo, Minimalist Video)"]
        ProductGrids["Product Grid Modules (Cards, Hover Quick-Buy, Density Control)"]
        ExperienceModules["Interactive Ateliers (Gift Box Builder, Booking Concierge)"]
        UrgencyModules["Promotion & Urgency Modules (Countdown Banner, Marquee)"]
        FooterSuite["Footer Modules (Multi-Column, Boutique Locations, Minimal)"]
    end

    subgraph CoreEngine["4. Core E-Commerce Logic (Universal)"]
        CartWishlist["Cart & Wishlist Engine"]
        CheckoutEngine["Multi-Step Checkout & Payment Orchestrator"]
        AuthCRM["Authentication & User Vault"]
        CatalogEngine["Product Catalog, Variants & Search Engine"]
    end

    subgraph Adapters["5. Service Adapters Layer"]
        PaymentAdapters["Payments: Stripe / PayPal / CashOnDelivery / Custom"]
        MediaAdapters["Media Uploads: Cloudinary / Firebase Storage / S3"]
        ShippingAdapters["Shipping: Standard / Chilled Cold-Chain / Flat Rate"]
    end

    ConfigLayer --> ThemeEngine
    ThemeEngine --> ComponentRegistry
    ComponentRegistry --> CoreEngine
    CoreEngine --> Adapters
```

---

### 5.1 The 14 Editable Code Modules

To allow custom storefront designs to be assembled from existing templates, the application will be decomposed into 14 self-contained, editable modules:

#### Module 1: `HeaderModule` (`src/modules/header/`)
* **Variations:**
  1. `Luxury3TierHeader` (Current: Ticker + Brand/Search + Category Visual Bar)
  2. `ModernMinimalHeader` (Single tier, left logo, center links, right cart/profile)
  3. `HighVolumeHeader` (Prominent search bar, multi-category mega menu)
* **Editable Parameters:** Logo URL, navigation links, ticker announcement switch, search visibility, currency selector toggle.

#### Module 2: `HeroModule` (`src/modules/hero/`)
* **Variations:**
  1. `WoodmartSplitHero` (Current: 8-col main banner + 4-col stacked promos)
  2. `FullWidthSliderHero` (Multiple slides with fade/slide transitions)
  3. `MinimalistEditorialHero` (Centered text, clean high-fashion typography, single CTA)
* **Editable Parameters:** Background images, overlay opacity, headline text, subtitle text, badge copy, CTA button labels and destination routes.

#### Module 3: `ValuePropositionBar` (`src/modules/features/`)
* **Variations:**
  1. `FourPillarLuxury` (Cold-chain, Certificate, Gifting, Encryption)
  2. `ThreePillarStandard` (Free Shipping, 30-Day Returns, Secure Payments)
  3. `MinimalTicker` (Single horizontal scrolling marquee)
* **Editable Parameters:** Icon set (Material symbols / SVG), title, description, background color.

#### Module 4: `CategoryShowcase` (`src/modules/categories/`)
* **Variations:**
  1. `AspectPortraitGrid` (Current: 4-column 4:5 cards with bottom gradient)
  2. `CircularCategoryRow` (Minimalist circular icons with text underneath)
  3. `BentoGridShowcase` (Asymmetrical masonry blocks)
* **Editable Parameters:** Category source (Firestore vs manual), layout columns, card aspect ratio, badge display.

#### Module 5: `ProductGridModule` (`src/modules/products/`)
* **Variations:**
  1. `TabbedProductShowcase` (Current: Featured, Bestsellers, Reserve, Sweets)
  2. `StandardGridWithFilters` (Sidebar filters for price, category, stock)
  3. `HorizontalProductCarousel` (Touch-swipeable shelf)
* **Editable Parameters:** Product filter criteria, card design variation (`LuxuryCard`, `MinimalCard`, `HighDensityCard`), columns per screen breakpoint.

#### Module 6: `ProductCardModule` (`src/components/common/ProductCard.jsx`)
* **Variations:**
  1. `LuxuryProductCard` (Current: Contained image, dual angle hover, stock badge, wishlist heart, Buy Now + Add to Bag)
  2. `MinimalProductCard` (Clean borderless image, bottom title & price, hover slide-up quick add)
  3. `CatalogSpecCard` (Shows ratings, SKU, specifications table)
* **Editable Parameters:** Hover action (image swap vs quick-view modal), badge styles, action button layout.

#### Module 7: `UrgencyBannerModule` (`src/modules/promotions/`)
* **Variations:**
  1. `DealOfTheDayCountdown` (Current: Flip clock countdown, progress bar, 1-click buy)
  2. `FlashSaleStrip` (Compact horizontal banner with countdown timer)
  3. `SeasonalCampaignCard` (Festive banner with coupon code copy button)
* **Editable Parameters:** Target deal product, countdown end time, discount labels, inventory claim meters.

#### Module 8: `ProductDetailModule` (`src/modules/pdp/`)
* **Variations:**
  1. `StickyDossierPDP` (Current: Sticky contained gallery, size variants, tabbed sensory dossier, customer reviews, curated pairings)
  2. `FullWidthEditorialPDP` (Large lifestyle imagery interspersed with product specs)
  3. `FastCommercePDP` (Two-column compact layout optimized for rapid repeat orders)
* **Editable Parameters:** Tab configuration (Description, Ingredients/Specs, Reviews), variant selectors (Pills, Dropdown, Swatches), cross-sell pairing logic.

#### Module 9: `CartAndBagModule` (`src/modules/cart/`)
* **Variations:**
  1. `LuxuryBagPage` (Current: Chilled delivery threshold meter, gift unlock tracker, coupon engine)
  2. `SlideOverCartDrawer` (Slide-in drawer from the right, preventing page navigation)
  3. `MinimalistCartPage` (Standard table format)
* **Editable Parameters:** Shipping threshold calculation, complimentary gift logic, coupon input toggle.

#### Module 10: `CheckoutModule` (`src/modules/checkout/`)
* **Variations:**
  1. `AccordionWizardCheckout` (Current: 4-step accordion for Auth, Address, Review, Payment)
  2. `SinglePageExpressCheckout` (Modern Shopify-style single-page 2-column layout)
* **Editable Parameters:** Required fields (Emirate/State, Zip, Gatehouse protocol), enabled payment methods (Stripe, COD, PayPal).

#### Module 11: `InteractiveAtelierModule` (`src/modules/ateliers/`)
* **Variations:**
  1. `GiftBoxBuilder` (Current: Box casing selector, 3/4/5 berth compartment grid, confection offerings picker, calligraphy card)
  2. `BundleBuilder` (Pick 3 items for a fixed discount)
  3. `Disabled / Hidden` (For stores that don't need custom gift packaging)
* **Editable Parameters:** Berth slot counts, casing options, gift packaging upsell charges.

#### Module 12: `ConciergeBookingModule` (`src/modules/concierge/`)
* **Variations:**
  1. `VIPExperienceBooking` (Current: Sommelier tasting reservation modal + protocol packages)
  2. `AppointmentScheduler` (Stylist / Consultant salon booking)
  3. `CustomOrderInquiry` (Simple bespoke quotation request form)
* **Editable Parameters:** Package cards, modal form fields, destination collection in Firestore.

#### Module 13: `CustomerVaultModule` (`src/modules/account/`)
* **Variations:**
  1. `LuxuryPatronVault` (Current: VIP tier badges, palate preferences, address vault, live dispatch tracker)
  2. `StandardCustomerAccount` (Profile, Orders, Addresses)
* **Editable Parameters:** Custom profile fields (e.g., taste preferences vs body measurements vs vehicle model).

#### Module 14: `FooterModule` (`src/modules/footer/`)
* **Variations:**
  1. `FourColumnLuxuryFooter` (Current: Brand biography, Flagship salon addresses, Customer service, Newsletter)
  2. `MinimalEditorialFooter` (Centered logo, horizontal link row, copyright)
  3. `MegaFooter` (Complete site directory, payment badges, app store links)
* **Editable Parameters:** Boutique locations list, social media URLs, legal disclaimers, payment icon badges.

---

### 5.2 Multi-Store Data Isolation Architecture

Currently, Firestore reads directly from root collections:
* `/products/{productId}`
* `/categories/{categoryId}`
* `/orders/{orderId}`
* `/storefront_settings/default`

To support multiple webstores from the same master codebase, we establish two architectural deployment modes:

#### Mode A: Multi-Tenant Sub-Collection Schema (Single Firebase Instance)
All store data is partitioned by `storeId`:
* `/stores/{storeId}/settings/storefront`
* `/stores/{storeId}/products/{productId}`
* `/stores/{storeId}/categories/{categoryId}`
* `/stores/{storeId}/orders/{orderId}`
* `/stores/{storeId}/coupons/{couponId}`
* `/stores/{storeId}/inquiries/{inquiryId}`

#### Mode B: Independent Instance Clones (Multi-Repo / White-Label Deployments)
The codebase acts as a **Master Template Boilerplate**:
* Each store repository connects to its own isolated Firebase project via `.env.local` (`VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_API_KEY`).
* A `store.config.json` file in the project root dictates theme tokens, brand assets, active modules, and feature switches.

---

## 6. Store Transformation Action Plan & Phased Implementation Roadmap

To execute this transition cleanly without breaking the existing store, follow this 5-phase roadmap:

```mermaid
flowchart LR
    Phase1["Phase 1: Config & Token Extraction"]
    Phase2["Phase 2: Theme Engine Creation"]
    Phase3["Phase 3: Module Componentization"]
    Phase4["Phase 4: Store Builder & Section Engine"]
    Phase5["Phase 5: Store Factory & Documentation"]
    
    Phase1 --> Phase2 --> Phase3 --> Phase4 --> Phase5
```

### Phase 1: Config & Token Extraction (Decoupling)
1. **Extract Store Metadata:** Create `src/config/store.config.js` to store all brand-specific text ("Al Sultan Luxe", "Dubai Flagship", "EST. 1997"), contact hotlines, social URLs, and default currency settings.
2. **Abstract Fallback Products & Categories:** Move hardcoded product fallbacks and category arrays out of `Home.jsx` and `Collections.jsx` into mock seed data files (`src/data/seedProducts.json`).
3. **Isolate Hardcoded Images:** Replace Google UserContent / Cloudinary hardcoded URLs with configurable asset paths or admin-managed media library entries.

### Phase 2: Theme Engine Creation (CSS Variables & Tailwind)
1. **Define Semantic CSS Variables:** In `src/index.css`, establish `:root` CSS custom properties:
   ```css
   :root {
     --color-primary: #58111a;
     --color-primary-dark: #420a11;
     --color-accent: #c5a059;
     --color-accent-light: #d4af37;
     --color-bg-surface: #faf7f2;
     --color-bg-main: #fcf9f4;
     --color-text-main: #1a1414;
     --color-text-muted: #6b5e5e;
     --font-display: 'EB Garamond', serif;
     --font-body: 'Manrope', sans-serif;
     --radius-card: 14px;
     --radius-btn: 8px;
   }
   ```
2. **Update Tailwind Config:** Bind Tailwind classes to CSS variables (`bg-primary: "var(--color-primary)"`, `font-display: "var(--font-display)"`).
3. **Preset Themes:** Build 3 starter theme presets:
   * **Preset A: Royal Heritage** (Current Al Sultan luxury gold/burgundy/serif).
   * **Preset B: Minimalist Monochrome** (Clean black, off-white, sans-serif `Inter`, sharp 0px/4px radii).
   * **Preset C: Organic Botanical** (Forest green, warm terracotta, soft beige, rounded curves).

### Phase 3: Module Componentization (Section Decomposition)
1. **Break down `Home.jsx` into Section Modules:**
   * Extract `<HeroSplitSection />`, `<HeroSliderSection />`
   * Extract `<ValuePillarsSection />`
   * Extract `<CategoryGridSection />`
   * Extract `<FeaturedProductsSection />`
   * Extract `<UrgencyDealSection />`
   * Extract `<ExperienceSection />`
   * Extract `<LocationsSection />`
   * Extract `<TestimonialsSection />`
2. **Break down `ProductDetail.jsx`:**
   * Extract `<ProductGallery />`
   * Extract `<ProductBuyBox />`
   * Extract `<ProductDossierTabs />`
   * Extract `<ProductPairings />`
3. **Section Dynamic Composition:** Allow `Home.jsx` to render an array of sections defined in config:
   ```jsx
   const SECTIONS_MAP = {
     hero: HeroSplitSection,
     valuePillars: ValuePillarsSection,
     categories: CategoryGridSection,
     featured: FeaturedProductsSection,
     urgencyDeal: UrgencyDealSection,
     experience: ExperienceSection,
     salons: LocationsSection,
     testimonials: TestimonialsSection,
   };
   ```

### Phase 4: Admin Theme & Storefront Customizer
1. **Enhance `StorefrontSettings.jsx`:** Add a "Theme & Branding" tab allowing store operators to:
   * Upload logo and favicon.
   * Pick primary, accent, and background colors using a color picker.
   * Select heading and body Google Fonts from a curated dropdown.
   * Toggle optional modules (Gift Box Atelier on/off, Concierge on/off, Boutique Salons on/off).
   * Reorder homepage sections via drag-and-drop or rank input.

### Phase 5: Multi-Tenant Ready & Store Factory CLI
1. **Create Setup Script:** Build an interactive node CLI command (`npm run create-store`) that:
   * Prompts for new store name, currency, language, and theme preset.
   * Creates an isolated configuration file.
   * Automatically seeds the new store's Firestore collection with starter categories and template products.
2. **Documentation & Component Catalog:** Maintain detailed developer documentation for creating custom design templates using the editable code modules.

---

## 7. Immediate Actionable Checklist

* [ ] **Save Analysis Document:** File saved as `Store_transformation_analysis.md` in project root.
* [ ] **Review Design Tokens:** Align team on the semantic CSS token naming scheme.
* [ ] **Extract Homepage Sections:** Begin refactoring monolithic `Home.jsx` into `src/modules/home/`.
* [ ] **Abstract Store Constants:** Create `src/config/store.config.js` to decouple "Al Sultan" brand strings.
* [ ] **Create Theme Switcher Prototype:** Test instant theme swapping (Burgundy/Gold vs Minimalist Black/White) using CSS custom properties.
