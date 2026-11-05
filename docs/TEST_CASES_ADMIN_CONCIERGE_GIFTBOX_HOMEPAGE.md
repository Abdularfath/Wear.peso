# Al Sultan Luxe — Admin & Storefront Full Operational Loop Test Cases

## Document Information

- **Scope:** Dynamic Concierge Management, Bespoke Gift Box Atelier, & Homepage Category Showcase
- **Associated Customer Pages:**
  - `/concierge` ([src/pages/customer/Concierge.jsx](file:///d:/AL-Sultan_webstore/src/pages/customer/Concierge.jsx))
  - `/gift-box` ([src/pages/customer/GiftBox.jsx](file:///d:/AL-Sultan_webstore/src/pages/customer/GiftBox.jsx))
  - `/` ([src/pages/customer/Home.jsx](file:///d:/AL-Sultan_webstore/src/pages/customer/Home.jsx))
- **Associated Admin Pages & Hooks:**
  - `/admin/promotions` ([src/pages/admin/StorefrontSettings.jsx](file:///d:/AL-Sultan_webstore/src/pages/admin/StorefrontSettings.jsx))
  - `useConciergeInquiries` ([src/hooks/useConciergeInquiries.js](file:///d:/AL-Sultan_webstore/src/hooks/useConciergeInquiries.js))
  - `useStorefrontSettings` ([src/hooks/useStorefrontSettings.js](file:///d:/AL-Sultan_webstore/src/hooks/useStorefrontSettings.js))

---

## Test Environment

- [ ] Desktop Browser (Chrome / Edge / Safari / Firefox)
- [ ] Mobile View / Tablet View
- [ ] Authenticated Admin Session (`/admin/promotions`)
- [ ] Guest / Authenticated Customer Session (`/concierge`, `/gift-box`, `/`)

---

# Suite 1: Concierge Atelier & VIP Tasting Inquiries (Task 1)

### TC-CG-001 — Sommelier Officer Credentials & Direct Line Sync
- [ ] Navigate to `/admin/promotions` and scroll to **VIP Concierge, Sommelier & Experiences**.
- [ ] Edit **Sommelier Name** (e.g. change to `"H.E. Tariq Al-Nuaimi"`).
- [ ] Edit **Sommelier Title** (e.g. change to `"Chief Honey Sommelier • Abu Dhabi & Dubai"`).
- [ ] Edit **Sommelier Avatar Photo URL** with a valid image URL.
- [ ] Click **"Publish Changes"** in the top action bar.
- [ ] In a new tab, navigate to `/concierge`.
- [ ] Verify that the Sommelier card displays the updated name, title, and avatar photo.

**Expected Result:**
Changes saved in Admin immediately propagate to the live customer concierge banner.

**Priority:** High | **Status:** ⬜ Not Tested

---

### TC-CG-001B — Direct PC File Upload for Sommelier Avatar Photo
- [ ] Navigate to `/admin/promotions` and scroll to **VIP Concierge, Sommelier & Experiences**.
- [ ] In the Sommelier Officer Avatar card, click **"Upload Photo from PC"**.
- [ ] In the native system file dialog, select an image file (e.g. JPG, PNG, WEBP) from your local computer.
- [ ] Verify that an animated loading spinner displays over the circular avatar with text `"Uploading..."`.
- [ ] Verify that a success notification confirms `"Sommelier avatar photo uploaded successfully!"`.
- [ ] Verify that the circular avatar immediately shows the uploaded image preview.
- [ ] Verify that the **Active Photo Web URL** field automatically populates with the newly generated secure Cloudinary URL.
- [ ] Click **"Publish Changes"** in the top action bar.
- [ ] In a new browser window, navigate to `/concierge`.
- [ ] Verify that the live Sommelier consultation card displays your newly uploaded photo from PC with zero distortion.

**Expected Result:**
Admin can upload avatar photos directly from their local computer storage without manually finding, uploading, or pasting external web URLs.

**Priority:** High | **Status:** ⬜ Not Tested

---

### TC-CG-002 — Live Concierge Package Pricing & Information Customization
- [ ] In `/admin/promotions` under **Live Experience Packages**:
  - Locate `concierge_tasting` (Private Honey Tasting Flight).
  - Update Price from `250` to `300`.
  - Update Badge from `FLAGSHIP EXPERIENCE` to `LIMITED HARVEST TASTING`.
- [ ] Click **"Publish Changes"**.
- [ ] Navigate to `/concierge` on the customer side.
- [ ] Verify the tasting flight banner displays **AED 300** and badge **LIMITED HARVEST TASTING**.
- [ ] Click **"Book & Buy Now"** or **"Add To Bag"**; verify the cart reflects AED 300.

**Expected Result:**
All package prices, titles, and descriptions dynamically update across customer booking flows without hardcoding.

**Priority:** Critical | **Status:** ⬜ Not Tested

---

### TC-CG-002B — Direct PC File Upload for Live Experience Packages
- [ ] Navigate to `/admin/promotions` and scroll to **Live Experience Packages (Shown on /concierge)**.
- [ ] Locate any package card (e.g. `#3 concierge_diplomatic` or `#4 concierge_ramadan`).
- [ ] Hover over the package thumbnail image or click the **"Upload from PC"** button on that card.
- [ ] Select an image file (e.g. JPG, PNG, WEBP) from your local computer.
- [ ] Verify the button changes to `"Uploading..."` with an animated spinner during processing.
- [ ] Verify a toast notification confirms `"Photo uploaded for package #N!"`.
- [ ] Verify the package square thumbnail instantly displays the newly uploaded photo.
- [ ] Verify the **Image URL** input automatically populates with the new secure Cloudinary URL.
- [ ] Click **"Publish Changes"** in the top action bar.
- [ ] Open `/concierge` on the customer side in a separate tab.
- [ ] Verify the corresponding package card renders your uploaded photo crisp and clear without distortion.

**Expected Result:**
Admins can upload high-resolution package photos directly from their local computer storage without manually searching for web URLs.

**Priority:** High | **Status:** ⬜ Not Tested

---

### TC-CG-002C — Concierge Package Shipping Charges Configuration & Cart Integration
- [ ] In `/admin/promotions` under **Live Experience Packages**:
  - Locate `#3 concierge_diplomatic` (The Diplomatic Coffret) and ensure Shipping is set to `0` (Complimentary).
  - Locate `#4 concierge_ramadan` (Royal Ramadan & Eid Majlis Hamper) and verify or set **Shipping (AED)** to `50`.
  - Locate or add a custom experience package and set **Shipping (AED)** to `75`.
- [ ] Click **"Publish Changes"**.
- [ ] Navigate to `/concierge` on the customer side.
- [ ] Observe the package cards:
  - Verify that packages with `Shipping: 0` show the badge: `Complimentary White-Glove Dispatch` or `Free Dispatch`.
  - Verify that packages with `Shipping > 0` display: `+ AED 50 Climate-Controlled Dispatch` (or `+ AED 50 Dispatch`).
- [ ] Click **"Add To Bag"** on the Ramadan Hamper (AED 50 shipping).
- [ ] Open the slide-out Cart Drawer and verify itemized shipping shows `+ AED 50` dispatch fee.
- [ ] Proceed to `/cart` and `/checkout`:
  - Verify the order summary displays the subtotal plus the package's `AED 50` shipping charge correctly in the final total.
- [ ] Add the Diplomatic Coffret (`Shipping: 0`) and verify no extra shipping charge is added for that item.

**Expected Result:**
Admin can configure package-specific shipping charges in AED. The storefront visually displays dispatch terms, and the customer cart & checkout calculate the exact shipping charges automatically.

**Priority:** Critical | **Status:** ⬜ Not Tested

---

### TC-CG-003 — Concierge Package Active / Disable Toggle
- [ ] In `/admin/promotions`, toggle package `#2 concierge_calligraphy` to **Disabled**.
- [ ] Click **"Publish Changes"**.
- [ ] In customer `/concierge`, verify whether disabled packages are hidden or marked inactive.
- [ ] Toggle package back to **Active** and verify it restores immediately.

**Expected Result:**
Admin has full granular control to enable or disable seasonal tasting experiences.

**Priority:** Medium | **Status:** ⬜ Not Tested

---

### TC-CG-004 — Customer Private Villa Tasting Reservation Modal & Submission
- [ ] Navigate to `/concierge`.
- [ ] Click **"Request Private Villa Tasting"** (or the **"Book Private Tasting"** button).
- [ ] Verify that the luxury **"Request Private Tasting & Consultation"** modal opens with a smooth backdrop blur.
- [ ] Fill out the reservation form:
  - **Full Name:** `H.E. Mohammed Al-Qasimi`
  - **Mobile / WhatsApp:** `+971 50 999 8888`
  - **Email:** `vip@alqasimi.ae`
  - **Service:** `Private Villa Tasting Flight (AED 250)`
  - **Preferred Date:** Select tomorrow's date
  - **Guests Count:** `4`
  - **Residence Location:** `Emirates Hills Villa 42, Dubai`
  - **Special Requests:** `Prefers unpasteurized Sidr and Samar harvests.`
- [ ] Click **"Submit Reservation"**.
- [ ] Verify that a luxury confirmation card displays with a unique **Reference ID** and green verification crest.
- [ ] Verify the **"Confirm on WhatsApp"** button opens a prefilled WhatsApp message with the reservation reference ID.

**Expected Result:**
Customer experiences a seamless booking flow with real-time feedback and reference tracking.

**Priority:** Critical | **Status:** ⬜ Not Tested

---

### TC-CG-005 — Reservation Modal Form Validation
- [ ] On `/concierge`, open the reservation modal.
- [ ] Leave **Full Name** and **Mobile / WhatsApp** empty.
- [ ] Click **"Submit Reservation"**.
- [ ] Verify form validation prevents submission and requests required contact details.

**Expected Result:**
Invalid or empty submissions are blocked gracefully.

**Priority:** Medium | **Status:** ⬜ Not Tested

---

### TC-CG-006 — Real-Time Admin Inquiries Inbox Synchronization
- [ ] In `/admin/promotions`, scroll to **VIP Tasting & Consultation Inquiries**.
- [ ] Verify that the newly submitted reservation for `H.E. Mohammed Al-Qasimi` appears instantly at the top of the grid.
- [ ] Verify all details are correctly formatted: Guest count (`4 Guests`), Date, Service, Location, and Notes.
- [ ] Verify the initial status defaults to `New` with an amber badge.

**Expected Result:**
Admin has real-time visibility into all customer tasting bookings submitted on the storefront.

**Priority:** Critical | **Status:** ⬜ Not Tested

---

### TC-CG-007 — Inquiry Status Transitions
- [ ] In the Admin inquiries card for the test submission:
  - Change status dropdown from `New` to `Contacted`. Verify blue badge styling.
  - Change status to `Confirmed`. Verify emerald badge styling.
  - Change status to `Completed`. Verify purple badge styling.
- [ ] Filter by status using the filter buttons (`All`, `New`, `Contacted`, `Confirmed`, `Completed`).
- [ ] Verify that inquiries correctly filter based on the active selection.

**Expected Result:**
Status changes save instantly to Firestore and filter buttons isolate entries accordingly.

**Priority:** High | **Status:** ⬜ Not Tested

---

### TC-CG-008 — One-Click Admin WhatsApp Direct Chat
- [ ] In the inquiry card, click the **"WhatsApp"** button.
- [ ] Verify it launches WhatsApp with a prefilled greeting addressed to the patron's name (`"Assalam Alaikum H.E. Mohammed Al-Qasimi, this is Al Sultan Private Concierge regarding your tasting reservation."`).

**Expected Result:**
Concierge officers can initiate instant VIP communication without manually copying numbers.

**Priority:** High | **Status:** ⬜ Not Tested

---

### TC-CG-009 — Inquiry Deletion
- [ ] Click the trash icon on the test inquiry card.
- [ ] Verify a toast confirms `"Inquiry record removed"`.
- [ ] Verify the card is removed from the list immediately.

**Expected Result:**
Completed or obsolete inquiries can be purged cleanly from Firestore.

**Priority:** Medium | **Status:** ⬜ Not Tested

---

### TC-CG-010 — Dynamic Addition of New Concierge Experience Packages in Admin
- [ ] In `/admin/promotions`, scroll to **VIP Concierge, Sommelier & Experiences** $\to$ **Live Experience Packages (Shown on /concierge)**.
- [ ] Verify the header displays the total packages count and a **"+ Add Experience Package"** button.
- [ ] Click **"+ Add Experience Package"**:
  - Verify a new draft package card appears at the end of the grid.
  - Enter:
    - **Package Name (En):** `Royal Honey & Sturgeon Caviar Masterclass`
    - **Package Name (Ar):** `ماستر كلاس العسل الملكي والكافيار الفاخر`
    - **Price (AED):** `1850`
    - **Shipping (AED):** `0`
    - **Badge Text:** `EXCLUSIVE PAIRING`
    - **Description (En):** `Private pairing of 4 vintage mountain honeys with Caspian caviar led by Senior Sommelier.`
    - **Description (Ar):** `جلسة تذوق حصرية تجمع أندر أعسال الجبال مع الكافيار بإشراف كبير السقاة.`
  - Use **"Upload from PC"** to attach a photo or verify an image URL.
- [ ] Test the **1-Click Catalog Import** bar:
  - Select any store product from the dropdown and click **"Import Package"**.
  - Verify an imported package card appears pre-filled with the product's title, price, and image.
- [ ] Click **"Publish Changes"**.
- [ ] Navigate to `/concierge`:
  - Scroll down to the VIP Experience offerings grid.
  - Verify `Royal Honey & Sturgeon Caviar Masterclass` displays with badge `EXCLUSIVE PAIRING`, price `AED 1850`, and `Free Dispatch`.
  - Click **"Add To Bag"**; verify toast confirms addition to cart.
  - Open the **"Request Private Villa Tasting"** modal.
  - Inspect the **Service / Experience** dropdown: verify the new package appears as an option for patrons to book.

**Expected Result:**
Admins can dynamically introduce new VIP Concierge tasting flights, Masterclasses, and Curations with direct photo upload and full synchronization across the customer storefront and booking flows.

**Priority:** Critical | **Status:** ⬜ Not Tested

---

# Suite 2: Bespoke Gift Box Atelier Configuration (Task 2)

### TC-GB-001 — Dynamic Coffret Styles & Pricing Sync (Stage 01)
- [ ] Navigate to `/admin/promotions` and scroll to **Bespoke Gift Box Atelier Configuration**.
- [ ] Locate the **Coffret Box Options**:
  - For `burgundy` (The Royal Burgundy Leatherette), change price from `210` to `230`.
  - For `emerald`, change name to `Imperial Emerald Velvet Coffret`.
- [ ] Click **"Publish Changes"**.
- [ ] In a new tab, open `/gift-box`.
- [ ] Under **Stage 01 • Select Your Imperial Coffret**, verify:
  - The Royal Burgundy Coffret shows **AED 230**.
  - The Emerald Coffret reflects the updated name.
- [ ] Select Burgundy; verify the sticky checkout bar at the bottom computes starting total at **AED 230**.

**Expected Result:**
Coffret box pricing and naming sync dynamically to the customizer canvas.

**Priority:** Critical | **Status:** ⬜ Not Tested

---

### TC-GB-002 — Dynamic Compartment Delicacies & Nectars (Stage 02)
- [ ] In `/admin/promotions` under **Compartment Delicacies & Nectars**:
  - For item `#1` (Sidr Do'ani Honey 250g), change price from `140` to `160`.
  - For item `#2` (Medjool Pistachio & Orange), change price from `135` to `145`.
- [ ] Click **"Publish Changes"**.
- [ ] Refresh `/gift-box`.
- [ ] In **Stage 02 • Compartment Allocation**:
  - Verify inside the **Velvet Tray Berths**, Berth 01 shows Sidr Do'ani Honey at **AED 160** (synced with admin, not old 140).
  - Verify Berth 02 shows Medjool Pistachio at **AED 145** (synced with admin, not old 135).
  - Verify in the **Curated Offerings** carousel below the tray, the pills also display `+ AED 160` and `+ AED 145`.
  - In **Step 4 • Price Breakdown**, verify Berth 1 and Berth 2 itemize at AED 160 and AED 145.
  - Verify that the bottom total recalculates accurately: `Box (230) + Berth 1 (160) + Berth 2 (145) + Berth 3 (135) = AED 670`.

**Expected Result:**
Compartment items and prices in the Velvet Tray, Curated Offerings, and Price Breakdown are fully synchronized with Admin configuration and calculate live totals without stale cached prices.

**Priority:** Critical | **Status:** ⬜ Not Tested

---

### TC-GB-003 — Add New Confectionery Delicacy in Admin
- [ ] In `/admin/promotions` under Gift Box section, click **"+ Add Confectionery Item"**.
- [ ] Verify a new confection card draft appears.
- [ ] Enter:
  - **Name:** `Pistachio Rose Baklava Roll`
  - **Price:** `110`
  - **Berth Type:** `Berth 04 • Pastry`
- [ ] Click **"Publish Changes"**.
- [ ] On `/gift-box`, scroll to **Curated Offerings (Tap to Allocate)**.
- [ ] Verify the new confection `Pistachio Rose Baklava Roll` appears with pill price `+ AED 110`.
- [ ] Remove one compartment item and click the new delicacy pill; verify it allocates into the empty velvet berth.

**Expected Result:**
Admin can introduce new seasonal confections to the customizer without developer intervention.

**Priority:** High | **Status:** ⬜ Not Tested

---

### TC-GB-004 — Personalized Hand Wax-Seal Fee Surcharge Sync (Stage 03)
- [ ] In `/admin/promotions`, update **Personalized Hand Wax-Seal Fee (AED)** from `40` to `65`.
- [ ] Click **"Publish Changes"**.
- [ ] Navigate to `/gift-box` and scroll to **Stage 03 • Calligraphy & Presentation**.
- [ ] Under Stationery Seal Type, verify the **Hand Wax-Sealed Letter** option reads `+ AED 65`.
- [ ] Select Hand Wax-Sealed Letter; verify the bottom total increases by exactly **AED 65**.
- [ ] Select Complimentary Gold Foiled Card; verify the total decreases by **AED 65**.

**Expected Result:**
Wax seal fees are driven by Admin configuration and recalculate cart totals accurately.

**Priority:** High | **Status:** ⬜ Not Tested

---

### TC-GB-005 — End-to-End Bespoke Gift Box Order Creation
- [ ] On `/gift-box`, configure a customized box with custom recipient name and wax seal.
- [ ] Click **"Reserve & Add To Bag"**.
- [ ] Verify navigation to `/cart` with the custom gift box item containing chosen price and details.
- [ ] Proceed through `/checkout` and place order.
- [ ] Navigate to `/admin/orders`; verify the order appears in the Admin Orders Vault with custom box line items.

**Expected Result:**
The complete closed loop from customizer to cart to admin order fulfillment functions seamlessly.

**Priority:** Critical | **Status:** ⬜ Not Tested

---

### TC-GB-006 — One-Click Catalog Collection Import for Offerings (Stage 02)
- [ ] In `/admin/promotions`, scroll to **Bespoke Gift Box Atelier Configuration** $\to$ **Compartment Delicacies & Nectars (Stage 02 Offerings)**.
- [ ] Locate the **1-Click Import from Store Collections** bar.
- [ ] Test the collection filter dropdown:
  - Select **"Nectars & Honey Only"** $\to$ verify the product selector lists honey flacons only.
  - Select **"Dates, Sweets & Confections"** $\to$ verify it lists stuffed dates and sweets.
  - Select **"Gifts & Coffrets"** or **"Spices & Saffron"**.
- [ ] Select a product (e.g., *Royal Yemeni Sidr Honey*) and click **"1-Click Import Delicacy"**.
- [ ] Verify:
  - A toast confirms `"Imported [Product Name] as gift box delicacy"`.
  - A new confectionery card appears populated with the product's English name, Arabic name, price, catalog image, and appropriate berth tag.
- [ ] Click **"Publish Changes"**.
- [ ] On `/gift-box`, verify the imported product appears immediately in **Curated Offerings (Tap to Allocate)**.

**Expected Result:**
Admins can populate gift box delicacies directly from active store inventory without manual typing or URL pasting.

**Priority:** Critical | **Status:** ⬜ Not Tested

---

### TC-GB-007 — Flexible & Odd Coffret Capacities (3, 5, 6, 9 Berth Grids & Dynamic Price Breakdown)
- [ ] In `/admin/promotions` under **Coffret Box Options**:
  - For `emerald` (Imperial Emerald Velvet), verify or change **Capacity (Berths)** to `3` (using the `[3 Slots]` quick preset chip).
  - For `heritage` (Royal Heritage Chest), verify or change **Capacity** to `5` (using the `[5 Slots]` quick preset chip).
  - For `burgundy`, verify or change **Capacity** to `4`.
- [ ] Click **"Publish Changes"**.
- [ ] Open `/gift-box`:
  - Verify each coffret card displays a capacity badge (e.g. `3 Berths`, `4 Berths`, `5 Berths`).
  - Select the **Emerald Coffret (3 Berths)**:
    - Verify the velvet tray updates to a 3-compartment layout (`1 x 3` grid).
    - Verify Stage 02 header counter says `Chosen (X/3)`.
    - Allocate 3 items; verify the tray is full.
    - Check the Step 4 **Price Breakdown**: verify the item row states `(3/3 Allocated)` and itemizes Berth 1, 2, and 3.
  - Switch to the **Heritage Chest (5 Berths)**:
    - Verify the velvet tray dynamically expands to 5 berths without crashing.
    - Verify the header counter updates to `X/5 Chosen`.
    - Verify Step 4 Price Breakdown itemizes Berth 1 through 5 with `(X/5 Allocated)`.
- [ ] Add to Bag and verify the correct capacity and item breakdown transfer to the cart.

**Expected Result:**
Coffret capacities are completely dynamic, supporting odd numbers (3, 5) and arbitrary sizes without breaking visual layout or calculations.

**Priority:** Critical | **Status:** ⬜ Not Tested

---

### TC-GB-008 — Delicacy Portion & Fit Sizing on Offering Cards
- [ ] In `/admin/promotions` under **Compartment Delicacies & Nectars**, check the **Portion / Fit Size** field for any delicacy (e.g., `"250g Glass Flacon"` or `"12-pc Medjool Tray"`).
- [ ] Change or enter a custom portion size: `"180g Royal Jar"`.
- [ ] Click **"Publish Changes"**.
- [ ] On `/gift-box`, scroll to **Curated Offerings (Tap to Allocate)**.
- [ ] Verify the delicacy pill displays its portion size badge (`180g Royal Jar`) alongside its price, confirming fit suitability for customers.

**Expected Result:**
Customers receive clear clarity on product weight and portion fit inside each velvet berth.

**Priority:** High | **Status:** ⬜ Not Tested

---

# Suite 3: Homepage Editorial Category Showcase (Task 3)

### TC-HP-001 — Dynamic Category Title & Subtitle Editorial Sync
- [ ] In `/admin/promotions`, scroll to **Homepage Editorial Category Showcase**.
- [ ] For Tile #1:
  - Update **Title (English):** `"Royal Do'an Sidr Reserve"`
  - Update **Title (Arabic):** `"محصول السدر الدوعني الملكي"`
  - Update **Subtitle (English):** `"Ancient Valleys of Hadramaut"`
  - Update **Badge:** `"Limited 2026 Batch"`
- [ ] Click **"Publish Changes"**.
- [ ] In a new tab, navigate to homepage (`/`).
- [ ] Scroll to the 4 category spotlight cards under the hero section.
- [ ] Verify Tile #1 displays `"Royal Do'an Sidr Reserve"`, `"Ancient Valleys of Hadramaut"`, and badge `"Limited 2026 Batch"`.
- [ ] Switch language to Arabic (using top navbar toggle); verify Arabic titles render properly with RTL layout.

**Expected Result:**
Editorial category spotlight cards reflect custom text and badges in both languages.

**Priority:** High | **Status:** ⬜ Not Tested

---

### TC-HP-002 — Smart Category Tile Destination Picker & Test Link
- [ ] In `/admin/promotions`, scroll to **Homepage Editorial Category Showcase**.
- [ ] For Tile #2:
  - Open the **Target Destination Link** dropdown (`⚡ Select Store Destination...`).
  - Verify destinations are organized cleanly into:
    - *Core Store Collections* (All Collections, Honey & Nectars, Dates, Sweets & Confections, Gift Coffrets, Spices).
    - *Royal Atelier & Concierge* (Bespoke Gift Box Atelier, VIP Sommelier Tasting).
    - *Direct to Specific Product* (Active catalog items).
  - Select **"🍯 Honey & Nectars"** from the dropdown. Verify toast confirms `"Destination link updated!"` and the live path displays `/collections?category=Honey`.
  - Click the **"🌴 Dates"** quick preset chip. Verify toast confirms `"Set destination to 🌴 Dates"` and the path updates to `/collections?category=Dates & Sweets`.
  - Click the **"Test Link ↗"** button beside the label. Verify it opens the selected destination in a new tab for instant visual verification.
- [ ] Click **"Publish Changes"**.
- [ ] On `/`, click Tile #2.
- [ ] Verify navigation directly targets `/collections?category=Dates & Sweets`.

**Expected Result:**
Admins can set, test, and preview valid destinations with 1 click without needing to know or memorize URL paths.

**Priority:** High | **Status:** ⬜ Not Tested

---

### TC-HP-003 — Category Tile Active / Hidden Visibility Toggle
- [ ] In `/admin/promotions`, toggle Tile #4 (Grand Cru Chocolates) to **Hidden**.
- [ ] Click **"Publish Changes"**.
- [ ] Refresh homepage (`/`).
- [ ] Verify that Tile #4 is excluded and the remaining 3 category cards adjust responsively.
- [ ] Toggle Tile #4 back to **Active**; click Publish and verify it reappears.

**Expected Result:**
Admin can show or hide specific category promotional tiles based on seasonality.

**Priority:** Medium | **Status:** ⬜ Not Tested

---

### TC-HP-004 — Dynamic Addition & Deletion of Category Showcase Tiles
- [ ] In `/admin/promotions`, scroll to **Homepage Editorial Category Showcase**.
- [ ] Verify the header displays total configured count and the **"+ Add Showcase Tile"** button.
- [ ] Click **"+ Add Showcase Tile"**:
  - Verify a new tile card appears (e.g. Tile #5).
  - Enter:
    - **Title (En):** `Exotic Mountain Spices`
    - **Title (Ar):** `توابل الجبال النادرة`
    - **Subtitle (En):** `Pure Saffron & Cardamom`
    - **Subtitle (Ar):** `زعفران نقي وهيل جبلي`
    - **Badge (En / Ar):** `Limited Batch` / `دفعة محدودة`
    - Select destination `🌿 Exotic Spices & Saffron` using the dropdown or quick chip.
  - Upload a photo from PC or enter an image URL.
- [ ] Test the **1-Click Create from Store Category** bar:
  - Select any category from the dropdown and click **"Create Showcase Tile"**.
  - Verify a new tile draft appears pre-filled with the category's name and collection link.
- [ ] Test the **Delete Tile** button on any draft card:
  - Click the trash icon or **"Remove Tile"** button.
  - Verify toast confirms `"Category showcase tile removed"` and the card is purged.
- [ ] Click **"Publish Changes"**.
- [ ] Open the homepage (`/`):
  - Verify that the newly added showcase tile renders seamlessly in the Category Spotlight section with its custom photo, badge, titles, and link.
  - Click the new tile and verify it navigates to the target collection.

**Expected Result:**
Admins can dynamically create, import from categories, and delete homepage category spotlight tiles beyond the initial 4 cards with instant live reflection on the storefront.

**Priority:** Critical | **Status:** ⬜ Not Tested

---

# Suite 4: Admin Navigation & Unified Command Center

### TC-NAV-001 — Sticky Section Navigation Pills
- [ ] On `/admin/promotions`, click the sticky navigation pills in the top bar:
  - Click `Urgency Deal` -> smooth scrolls to deal section.
  - Click `Chilled Transit & Perks` -> smooth scrolls to transit fees.
  - Click `Concierge Atelier` -> smooth scrolls to sommelier packages and inquiries inbox.
  - Click `Gift Box Atelier` -> smooth scrolls to coffret and delicacies configuration.
  - Click `Homepage Category Tiles` -> smooth scrolls to category cards.
  - Click `Boutique Salons` -> smooth scrolls to salon listings.

**Expected Result:**
Admin can navigate effortlessly between all 7 configuration sections without excessive scrolling.

**Priority:** Medium | **Status:** ⬜ Not Tested

---

### TC-NAV-002 — Real-Time Unread Inquiries Badge Counter
- [ ] Ensure at least 1 inquiry has status `New`.
- [ ] Verify the `Concierge Atelier` pill in the sticky navigation bar displays a red badge with the count of new unread inquiries.
- [ ] Update all new inquiries to `Contacted` or `Confirmed`.
- [ ] Verify the red badge counter disappears once all new entries are addressed.

**Expected Result:**
Visual alert indicates pending customer reservations at a glance.

**Priority:** Low | **Status:** ⬜ Not Tested

---

### TC-NAV-003 — One-Click Admin & Storefront Switching
- [ ] From `/admin/promotions`, click the top header button **`View Store ↗`**.
- [ ] Verify it opens the customer storefront (`/`) in the same tab.
- [ ] In the admin profile dropdown, verify the **`View Storefront ↗`** link also redirects to `/`.

**Expected Result:**
Admin can test customer-facing changes instantly with a single click.

**Priority:** High | **Status:** ⬜ Not Tested

---

### TC-NAV-004 — Sticky Navigation Bar 84px Header Clearance & Exact Section Alignment
- [ ] Navigate to `/admin/promotions`.
- [ ] Scroll down slowly past the top title banner.
- [ ] Verify the quick navigation pill bar locks smoothly at `top-[84px]` (just below the fixed 80px admin top header) with clear padding and frosted glass backdrop blur.
- [ ] Verify the pills are **never cut off or hidden** behind the fixed header.
- [ ] Click each pill in sequence (`Urgency Deal`, `Chilled Transit & Perks`, `Concierge Atelier`, `Gift Box Atelier`, `Homepage Category Tiles`, `Coupons`, `Boutique Salons`).
- [ ] Verify each section smoothly scrolls with exact clearance (`145px` offset calculation), displaying the section header and title perfectly below the sticky navigation bar without any overlapping or clipping.

**Expected Result:**
Sticky navigation bar never overlaps or hides under the top header, and jumping between sections aligns cleanly in view.

**Priority:** Critical | **Status:** ⬜ Not Tested

---

# Suite 5: Concierge Disabled Package Verification & New Enhancements

### TC-CG-003 — Disabled Concierge Package Full Elimination on `/concierge`
- [ ] Navigate to `/admin/promotions` and scroll to **VIP Concierge, Sommelier & Experiences**.
- [ ] Under **Live Experience Packages (Shown on /concierge)**, locate package #1 (`concierge_tasting` - Private Honey Sommelier Tasting Flight) or package #3 (`concierge_diplomatic`).
- [ ] Uncheck the **Active** checkbox so the badge changes to **Disabled**.
- [ ] Click **"Publish Changes"** in the top action bar.
- [ ] Open a separate tab and navigate to `/concierge` on the customer side.
- [ ] Scroll through the page and verify that the disabled package is **completely removed** from view and is **NOT displayed anywhere**.
- [ ] Return to `/admin/promotions`, re-check the **Active** checkbox for that package, and click **"Publish Changes"**.
- [ ] Refresh `/concierge` and verify the package immediately reappears in its full royal presentation.

**Expected Result:**
Disabled concierge packages are completely hidden from customer view, matching the Admin active/disabled state perfectly.

**Priority:** Critical | **Status:** ⬜ Not Tested

---

# Suite 6: Gift Box Atelier Additions & Price Breakdown

### TC-GB-002 — Add New Bespoke Coffret Box Style with Custom Shipping Charge
- [ ] Navigate to `/admin/promotions` and scroll to **Bespoke Gift Box Atelier Configuration**.
- [ ] In the **Coffret Box Options (Stage 01)** header, click **"+ Add Coffret Box Style"**.
- [ ] Verify a new coffret card draft is added to the grid.
- [ ] Enter:
  - **Box Name (English):** `"Royal Sapphire Leatherette Chest"`
  - **Box Name (Arabic):** `"صندوق الياقوت الملكي الفاخر"`
  - **Price (AED):** `280`
  - **Shipping (AED):** `45`
- [ ] Click **"Upload PC Photo"** on the card thumbnail and pick an image from your computer; verify it uploads to Cloudinary and previews.
- [ ] Click **"Publish Changes"** in the top bar.
- [ ] In a new tab, navigate to `/gift-box`.
- [ ] Under **Stage 01 • Vessel of Honor**, verify `"Royal Sapphire Leatherette Chest"` is displayed with price **AED 280** and shipping badge **"+ AED 45 Dispatch"**.
- [ ] Click to select this new box; verify it highlights with royal ring.

**Expected Result:**
Admins can dynamically create new coffret box styles with independent pricing and shipping dispatch charges.

**Priority:** Critical | **Status:** ⬜ Not Tested

---

### TC-GB-003 — Add Curated Offerings to Compartment Allocation Tray & PC Upload
- [ ] In `/admin/promotions` under **Compartment Delicacies & Nectars (Stage 02 Offerings)**, notice the button **"+ Add Curated Offering"**.
- [ ] Click **"+ Add Curated Offering"**.
- [ ] Verify a new confection item card is added to the offerings grid.
- [ ] Fill in:
  - **Confection Name:** `"Wild Lavender Mountain Sidr (250g)"`
  - **AED Price:** `165`
  - **Berth Type:** `"Berth 04 • Pure Nectar"`
- [ ] Click **"Upload PC Photo"** and select a confection photo from your PC.
- [ ] Click **"Publish Changes"**.
- [ ] Open `/gift-box` on the customer side.
- [ ] Under **Stage 02 • Taste Symphony**, inspect the **Curated Offerings (Tap to Allocate)** scroll ribbon.
- [ ] Verify your newly added delicacy appears with its photo, name, and `+ AED 165`.
- [ ] Tap the item to allocate it into an empty compartment berth; verify it renders in the 2x2 velvet tray canvas.

**Expected Result:**
Admins can add any number of delicacies directly from admin with PC image uploads and see them live in the customer selection tray.

**Priority:** Critical | **Status:** ⬜ Not Tested

---

### TC-GB-004 — Customer Gift Box Itemized Atelier Price Breakdown
- [ ] On `/gift-box`, select:
  - Any coffret box (e.g. Imperial Emerald Coffret - AED 255).
  - Allocate 3 or 4 compartment delicacies.
  - Choose **Hand Wax-Sealed Letter (+ AED 40)** under Stage 03.
  - Choose a presentation ribbon (e.g. Desert Gold Satin).
- [ ] Scroll right above the bottom sticky checkout ribbon to **Atelier Investment & Presentation Breakdown**.
- [ ] Verify the itemized rows display:
  - **Imperial Coffret Vessel:** Name & Base Price (`AED 255`).
  - **4 Velvet Berth Confections:** Subtotal & Itemized list of all 4 berths with names and individual prices.
  - **Calligraphy & Bespoke Stationery:** Hand Wax-Sealed Letter (`+ AED 40`) and recipient dedication.
  - **Silk Satin Hand-Tied Ribbon:** Selected ribbon (`Complimentary`).
  - **Preservation & White-Glove Dispatch:** Coffret shipping charge (`+ AED XX` or `Complimentary`).
  - **Total Bespoke Investment:** The exact computed grand total sum.
- [ ] Change a compartment item or toggle to **Gold Foiled Royal Card (Complimentary)**; verify the price breakdown updates instantly in real time.
- [ ] Click **"Reserve & Add To Bag"**; verify the cart item matches the breakdown total.

**Expected Result:**
Customers receive complete transparency with an itemized royal presentation and cost breakdown before checkout.

**Priority:** Critical | **Status:** ⬜ Not Tested

---

# Suite 7: Direct PC Photo Upload for Homepage Category Showcase

### TC-HP-004 — Direct PC File Upload for Category Spotlight Cards
- [ ] In `/admin/promotions`, scroll to **Homepage Editorial Category Showcase**.
- [ ] For Tile #1 or Tile #2:
  - Hover over the image preview or click **"Upload PC Photo"** on the card thumbnail.
  - Or click the **"Browse PC"** link next to the Image URL label.
  - Pick an image file from your computer.
- [ ] Verify the upload progress indicator appears (`"Uploading..."`).
- [ ] Verify the toast notification confirms photo upload.
- [ ] Verify the **Image URL** field updates with the Cloudinary URL.
- [ ] Click **"Publish Changes"**.
- [ ] Visit the homepage (`/`); verify the category card displays the newly uploaded photo with zero layout distortion.

**Expected Result:**
Admins can upload local photos directly from their PC for all 4 category showcase cards without needing external image URLs.

**Priority:** High | **Status:** ⬜ Not Tested

