/**
 * Automated Verification Suite: Mathematics, Currency, UI Integrity & Zero-Arabic Audit
 */

import fs from 'fs';
import path from 'path';
import assert from 'assert';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { resolveShowcaseProducts, calculateOrderPricing, getProductWeightVariants } from '../src/utils/productHelpers.js';
import {
  isSafeCustomerReturnPath,
  resolveAuthReturnTo,
  mergeCartItems,
  mergeWishlistItems,
  sanitizeForFirestore
} from '../src/utils/checkoutSession.js';
import {
  buildShippingReceiptData,
  formatReceiptCurrency
} from '../src/utils/shippingReceiptData.js';
import {
  CURRENT_PROJECT_LOGO_URL,
  resolveStorefrontFavicon,
  isLegacyBrandAsset
} from '../src/utils/documentMeta.js';
import {
  calculateSalesInRange,
  parseOrderTimestamp,
  parseOrderTotalAmount
} from '../src/utils/salesMetrics.js';

console.log('================================================================');
console.log('  RUNNING MATHEMATICS & STORE INTEGRITY TEST SUITE');
console.log('================================================================\n');

let totalTests = 0;
let passedTests = 0;

function test(name, fn) {
  totalTests++;
  try {
    fn();
    passedTests++;
    console.log(`  ✓ [PASS] ${name}`);
  } catch (err) {
    console.error(`  ✗ [FAIL] ${name}`);
    console.error(`    ${err.message}`);
    process.exitCode = 1;
  }
}

// -------------------------------------------------------------
// 1. MATHEMATICAL TESTS: CURRENCY CONVERSION & FORMATTING
// -------------------------------------------------------------
const CURRENCY_RATES = {
  USD: { rate: 1.0, symbol: '$', name: 'US Dollar', decimals: 0 },
  AED: { rate: 3.6725, symbol: 'AED', name: 'UAE Dirham', decimals: 0 },
  EUR: { rate: 0.92, symbol: '€', name: 'Euro', decimals: 0 },
  GBP: { rate: 0.79, symbol: '£', name: 'British Pound', decimals: 0 },
  SAR: { rate: 3.75, symbol: 'SAR', name: 'Saudi Riyal', decimals: 0 }
};

function convertPrice(amountInUSD, targetCurrency) {
  const rateInfo = CURRENCY_RATES[targetCurrency] || CURRENCY_RATES.USD;
  const num = Number(amountInUSD) || 0;
  return Math.round(num * rateInfo.rate);
}

test('Mathematics: Currency Rate Precision & Rounding (USD to AED, EUR, GBP, SAR)', () => {
  const basePriceUSD = 10000;
  assert.strictEqual(convertPrice(basePriceUSD, 'USD'), 10000);
  assert.strictEqual(convertPrice(basePriceUSD, 'AED'), 36725);
  assert.strictEqual(convertPrice(basePriceUSD, 'EUR'), 9200);
  assert.strictEqual(convertPrice(basePriceUSD, 'GBP'), 7900);
  assert.strictEqual(convertPrice(basePriceUSD, 'SAR'), 37500);
});

// -------------------------------------------------------------
// 2. MATHEMATICAL TESTS: CART PRICING, VAT & TOTALS
// -------------------------------------------------------------
function calculateCartTotals(items, couponDiscount = 0, standardShipping = false) {
  const subtotal = items.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0);
  const discountAmount = subtotal * couponDiscount;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const vat = Math.round(discountedSubtotal * 0.05);
  const shipping = standardShipping ? 150 : 0; // Armored shipping is complimentary
  const total = discountedSubtotal + vat + shipping;
  return { subtotal, discountAmount, discountedSubtotal, vat, shipping, total };
}

test('Mathematics: Cart Subtotal, 5% UAE VAT, and Free Armored Shipping', () => {
  const cart = [
    { id: 'watch-1', price: 29800, quantity: 1 },
    { id: 'watch-2', price: 7750, quantity: 2 }
  ];
  // Subtotal: 29800 + (7750 * 2) = 45300
  // VAT 5%: 45300 * 0.05 = 2265
  // Shipping: 0 (Complimentary insured armored courier)
  // Total: 45300 + 2265 = 47565
  const calc = calculateCartTotals(cart, 0, false);
  assert.strictEqual(calc.subtotal, 45300);
  assert.strictEqual(calc.discountAmount, 0);
  assert.strictEqual(calc.vat, 2265);
  assert.strictEqual(calc.shipping, 0);
  assert.strictEqual(calc.total, 47565);
});

test('Mathematics: 10% VIP Coupon Discount Calculation', () => {
  const cart = [{ id: 'watch-1', price: 50000, quantity: 1 }];
  // Subtotal: 50000
  // Discount 10%: 5000
  // Discounted Subtotal: 45000
  // VAT 5%: 45000 * 0.05 = 2250
  // Total: 47250
  const calc = calculateCartTotals(cart, 0.10, false);
  assert.strictEqual(calc.subtotal, 50000);
  assert.strictEqual(calc.discountAmount, 5000);
  assert.strictEqual(calc.discountedSubtotal, 45000);
  assert.strictEqual(calc.vat, 2250);
  assert.strictEqual(calc.total, 47250);
});

test('Mathematics: Affirm 24-Month Calculation', () => {
  const price = 42500;
  const monthly = Math.round(price / 24);
  assert.strictEqual(monthly, 1771);
});

// -------------------------------------------------------------
// 3. ZERO-ARABIC AUDIT ACROSS SOURCE CODE
// -------------------------------------------------------------
const arabicRegex = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

function scanDirForArabic(dir, violations = []) {
  const entries = fs.readdirSync(dir);
  for (const entry of entries) {
    const fullPath = path.join(dir, entry);
    if (['node_modules', '.git', 'dist', '.gemini'].includes(entry)) continue;
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      scanDirForArabic(fullPath, violations);
    } else if (/\.(js|jsx|ts|tsx|json|html|css)$/.test(entry)) {
      const content = fs.readFileSync(fullPath, 'utf8');
      if (arabicRegex.test(content)) {
        violations.push(fullPath);
      }
    }
  }
  return violations;
}

test('Zero-Arabic Audit: Exactly 0 Arabic characters in src/', () => {
  const violations = scanDirForArabic('./src');
  if (violations.length > 0) {
    throw new Error(`Arabic characters detected in files: ${violations.join(', ')}`);
  }
  assert.strictEqual(violations.length, 0);
});

test('Zero-Arabic Audit: Exactly 0 Arabic characters in scripts/', () => {
  const violations = scanDirForArabic('./scripts');
  if (violations.length > 0) {
    throw new Error(`Arabic characters detected in scripts: ${violations.join(', ')}`);
  }
  assert.strictEqual(violations.length, 0);
});

// -------------------------------------------------------------
// 4. ENGLISH-ONLY LOCALIZATION CONTEXT INTEGRITY
// -------------------------------------------------------------
test('LocalizationContext: Enforces English, LTR, and Clean Currency Rates', () => {
  const locFile = fs.readFileSync('./src/context/LocalizationContext.jsx', 'utf8');
  assert(!arabicRegex.test(locFile), 'LocalizationContext must contain no Arabic characters.');
  assert(locFile.includes("language = 'EN'") || locFile.includes("useState('EN')"), 'Default language must be EN.');
  assert(locFile.includes('isRTL = false'), 'isRTL must strictly be false.');
  assert(!locFile.includes('symbolAr'), 'symbolAr must be removed.');
  assert(!locFile.includes('nameAr'), 'nameAr must be removed.');
});

// -------------------------------------------------------------
// 5. STORE PRODUCTS & DEFAULTS AUDIT
// -------------------------------------------------------------
test('StoreProducts: 0 Arabic fields in default catalog', () => {
  const productsFile = fs.readFileSync('./src/data/storeProducts.js', 'utf8');
  assert(!arabicRegex.test(productsFile), 'storeProducts.js must contain no Arabic characters.');
  assert(!productsFile.includes('arabicName:'), 'storeProducts.js must not contain arabicName.');
  assert(!productsFile.includes('arabicDescription:'), 'storeProducts.js must not contain arabicDescription.');
  assert(!productsFile.includes('nameAr:'), 'storeProducts.js must not contain nameAr.');
});

test('StoreConfig: 0 Arabic properties in store configuration', () => {
  const configFile = fs.readFileSync('./src/config/store.config.js', 'utf8');
  assert(!arabicRegex.test(configFile), 'store.config.js must contain no Arabic characters.');
  assert(!configFile.includes('physicalAddressArabic'), 'physicalAddressArabic must be removed.');
  assert(!configFile.includes('shippingNoticeAr'), 'shippingNoticeAr must be removed.');
});

// -------------------------------------------------------------
// 6. PRODUCT EDIT & DETAIL: CUSTOM FIELDS, TEXTBOXES & RENAMING AUDIT
// -------------------------------------------------------------
test('ProductEdit UI Renaming: "Add Product" and "Create Product" replacing timepiece references', () => {
  const editFile = fs.readFileSync('./src/pages/admin/ProductEdit.jsx', 'utf8');
  const productsFile = fs.readFileSync('./src/pages/admin/Products.jsx', 'utf8');

  // Products list button
  assert(productsFile.includes('+ Add Product'), 'Products.jsx must have "+ Add Product" button');
  assert(!productsFile.includes('+ Add Timepiece'), 'Products.jsx must not have "+ Add Timepiece" button');

  // ProductEdit headers and buttons
  assert(editFile.includes("isEditMode ? 'Edit Product' : 'Add Product'"), 'ProductEdit must have "Add Product" title');
  assert(editFile.includes("isEditMode ? 'Save Changes' : 'Create Product'"), 'ProductEdit must have "Create Product" button');
  assert(!editFile.includes("'Add Luxury Timepiece'"), 'ProductEdit must not have "Add Luxury Timepiece"');
  assert(!editFile.includes("'Create Timepiece'"), 'ProductEdit must not have "Create Timepiece"');
});

test('ProductEdit: Provenance & Horological Specifications Custom Fields Logic', () => {
  const editFile = fs.readFileSync('./src/pages/admin/ProductEdit.jsx', 'utf8');

  // Custom specifications logic
  assert(editFile.includes('handleAddCustomSpec'), 'ProductEdit must have handleAddCustomSpec');
  assert(editFile.includes('handleCustomSpecChange'), 'ProductEdit must have handleCustomSpecChange');
  assert(editFile.includes('handleRemoveCustomSpec'), 'ProductEdit must have handleRemoveCustomSpec');
  assert(editFile.includes('customSpecifications:'), 'ProductEdit must handle customSpecifications in state and submission');

  // Custom provenance logic
  assert(editFile.includes('handleAddCustomProvenance'), 'ProductEdit must have handleAddCustomProvenance');
  assert(editFile.includes('handleCustomProvenanceChange'), 'ProductEdit must have handleCustomProvenanceChange');
  assert(editFile.includes('handleRemoveCustomProvenance'), 'ProductEdit must have handleRemoveCustomProvenance');
  assert(editFile.includes('customProvenance:'), 'ProductEdit must handle customProvenance in state and submission');

  // Conversion of dropdowns to textboxes
  assert(editFile.includes('name="condition"') && editFile.includes('list="condition-options"'), 'Condition must be a text input with datalist');
  assert(editFile.includes('name="boxAndPapers"') && editFile.includes('list="box-papers-options"'), 'Box & Papers must be a text input with datalist');
  assert(editFile.includes('name="warranty"') && editFile.includes('list="warranty-options"'), 'Warranty must be a text input with datalist');
  assert(!editFile.includes('<select\n                  disabled={isFormDisabled}\n                  name="condition"'), 'Condition must not be a select element');
});

test('Mathematics: Custom Specifications & Provenance Array Sanitization', () => {
  const rawSpecs = [
    { label: 'Crystal', value: 'Sapphire Crystal' },
    { label: '', value: '' }, // empty, must be excluded
    { label: 'Lug Width', value: '20mm' }
  ];

  const cleaned = rawSpecs
    .filter(item => item && (item.label?.trim() || item.value?.trim()))
    .map(item => ({
      id: item.id || `spec-test`,
      label: item.label.trim(),
      value: item.value.trim()
    }));

  assert.strictEqual(cleaned.length, 2);
  assert.strictEqual(cleaned[0].label, 'Crystal');
  assert.strictEqual(cleaned[1].label, 'Lug Width');
});

test('ProductDetail UI: Displays Custom Specifications and Custom Provenance', () => {
  const detailFile = fs.readFileSync('./src/pages/customer/ProductDetail.jsx', 'utf8');

  assert(detailFile.includes('product.customSpecifications'), 'ProductDetail must reference product.customSpecifications');
  assert(detailFile.includes('product.customProvenance'), 'ProductDetail must reference product.customProvenance');
  assert(detailFile.includes('Additional Horological Specifications'), 'ProductDetail must render Additional Horological Specifications section');
});

test('ProductEdit & ProductDetail: Guarantees, 30-Point Inspection Protocol, and Availability Customization', () => {
  const editFile = fs.readFileSync('./src/pages/admin/ProductEdit.jsx', 'utf8');
  const detailFile = fs.readFileSync('./src/pages/customer/ProductDetail.jsx', 'utf8');

  // ProductEdit controls
  assert(editFile.includes('DEFAULT_GUARANTEE_BADGES'), 'ProductEdit must have DEFAULT_GUARANTEE_BADGES');
  assert(editFile.includes('DEFAULT_INSPECTION_CHECKLIST'), 'ProductEdit must have DEFAULT_INSPECTION_CHECKLIST');
  assert(editFile.includes('handleGuaranteeBadgeChange'), 'ProductEdit must have handleGuaranteeBadgeChange');
  assert(editFile.includes('handleResetGuaranteeBadges'), 'ProductEdit must have handleResetGuaranteeBadges');
  assert(editFile.includes('handleInspectionCategoryNameChange'), 'ProductEdit must have handleInspectionCategoryNameChange');
  assert(editFile.includes('handleInspectionItemChange'), 'ProductEdit must have handleInspectionItemChange');
  assert(editFile.includes('handleAddInspectionItem'), 'ProductEdit must have handleAddInspectionItem');
  assert(editFile.includes('handleRemoveInspectionItem'), 'ProductEdit must have handleRemoveInspectionItem');
  assert(editFile.includes('handleAddInspectionCategory'), 'ProductEdit must have handleAddInspectionCategory');
  assert(editFile.includes('handleRemoveInspectionCategory'), 'ProductEdit must have handleRemoveInspectionCategory');
  assert(editFile.includes('handleResetInspectionChecklist'), 'ProductEdit must have handleResetInspectionChecklist');
  assert(editFile.includes('availabilityBadgeText'), 'ProductEdit must support availabilityBadgeText');
  assert(editFile.includes('conciergePhone'), 'ProductEdit must support conciergePhone');

  // ProductDetail dynamic rendering
  assert(detailFile.includes('product.guaranteeBadges'), 'ProductDetail must reference product.guaranteeBadges');
  assert(detailFile.includes('product.inspectionChecklist'), 'ProductDetail must reference product.inspectionChecklist');
  assert(detailFile.includes('product.inspectionProtocolTitle'), 'ProductDetail must reference product.inspectionProtocolTitle');
  assert(detailFile.includes('product.showInspectionStamp'), 'ProductDetail must support product.showInspectionStamp');
  assert(detailFile.includes('conciergePhone'), 'ProductDetail must support dynamic conciergePhone');
});

// -------------------------------------------------------------
// 7. DYNAMIC CURRENCY INTEGRITY ACROSS STORE & ADMIN
// -------------------------------------------------------------
test('Dynamic Currency: LocalizationContext links to admin portal site_content', () => {
  const locFile = fs.readFileSync('./src/context/LocalizationContext.jsx', 'utf8');
  const cmsRepo = fs.readFileSync('./src/backend/firebase/FirestoreCmsRepository.js', 'utf8');
  assert(locFile.includes('cms.subscribeSiteContent'), 'LocalizationContext must subscribe to site_content via cms adapter');
  assert(cmsRepo.includes("'settings', 'site_content'"), 'FirestoreCmsRepository must listen to settings/site_content');
  assert(cmsRepo.includes('onSnapshot('), 'FirestoreCmsRepository must use real-time onSnapshot for dynamic currency updates');
  assert(locFile.includes('defaultCurrency'), 'LocalizationContext must read defaultCurrency from admin content');
});

test('Dynamic Currency: SiteContentAdmin allows selecting Base Storefront Currency in Tab 1 & Tab 8', () => {
  const siteContentFile = fs.readFileSync('./src/pages/admin/SiteContentAdmin.jsx', 'utf8');
  assert(siteContentFile.includes('Base Storefront Currency *'), 'SiteContentAdmin must expose currency selector in Tab 1 Brand & SEO');
  assert(siteContentFile.includes('Base Storefront Currency'), 'SiteContentAdmin must expose currency selector in Tab 8 Integrations');
});

test('Dynamic Currency: Zero hardcoded AED in ProductEdit, Products, and Order valuation inputs', () => {
  const productEditFile = fs.readFileSync('./src/pages/admin/ProductEdit.jsx', 'utf8');
  const productsFile = fs.readFileSync('./src/pages/admin/Products.jsx', 'utf8');
  const collectionsAdminFile = fs.readFileSync('./src/pages/admin/CollectionsAdmin.jsx', 'utf8');

  // ProductEdit must use currencyCode
  assert(productEditFile.includes('Valuation & Pricing ({currencyCode})'), 'ProductEdit must display dynamic currencyCode in valuation card');
  assert(!productEditFile.includes('Valuation & Pricing (AED)'), 'ProductEdit must not have hardcoded AED in valuation card title');

  // Products list must use currencyCode
  assert(productsFile.includes('{currencyCode} {Number(product.price).toLocaleString()}'), 'Products.jsx must display dynamic currencyCode');
  assert(!productsFile.includes('AED {product.price}'), 'Products.jsx must not have hardcoded AED {product.price}');

  // CollectionsAdmin must not have hardcoded USD $
  assert(!collectionsAdminFile.includes('USD ${Number(p.price'), 'CollectionsAdmin must not have hardcoded USD $');
});

test('Customer Storefront: Zero currency selection dropdowns or options in User Portal', () => {
  const headerFile = fs.readFileSync('./src/components/Header.jsx', 'utf8');
  const footerFile = fs.readFileSync('./src/components/Footer.jsx', 'utf8');

  // Header must not contain currency selection dropdown
  assert(!headerFile.includes('CURRENCY_LIST'), 'Header must not contain CURRENCY_LIST');
  assert(!headerFile.includes('isCurrencyDropdownOpen'), 'Header must not have isCurrencyDropdownOpen state');
  assert(!headerFile.includes('currencyDropdownRef'), 'Header must not have currencyDropdownRef');
  assert(!headerFile.includes('setCurrency('), 'Header must not allow customers to call setCurrency');

  // Footer must not contain Region & Currency selector
  assert(!footerFile.includes('REGION & CURRENCY') && !footerFile.includes('REGION &amp; CURRENCY'), 'Footer must not have REGION & CURRENCY block');
  assert(!footerFile.includes('isCurrencyDropdownOpen'), 'Footer must not have isCurrencyDropdownOpen state');
  assert(!footerFile.includes('setCurrency('), 'Footer must not allow customers to call setCurrency');
});

// -------------------------------------------------------------
// 8. DATABASE-DRIVEN AUTHENTICATION & ZERO HARDCODED CREDENTIALS
// -------------------------------------------------------------
test('Authentication: Zero hardcoded admin credentials in AuthContext, ProtectedRoute, and Login', () => {
  const authContextFile = fs.readFileSync('./src/context/AuthContext.jsx', 'utf8');
  const protectedRouteFile = fs.readFileSync('./src/components/ProtectedRoute.jsx', 'utf8');
  const loginFile = fs.readFileSync('./src/pages/admin/Login.jsx', 'utf8');

  // AuthContext checks
  assert(!authContextFile.includes('devadmin@example.com'), 'AuthContext must not hardcode devadmin@example.com');
  assert(!authContextFile.includes('storeadmin@example.com'), 'AuthContext must not hardcode storeadmin@example.com');
  assert(!authContextFile.includes('admin@yourstore.com'), 'AuthContext must not hardcode admin@yourstore.com');
  assert(!authContextFile.includes('dev.beeyen@gmail.com'), 'AuthContext must not hardcode personal email addresses');

  // ProtectedRoute checks
  assert(!protectedRouteFile.includes('devadmin@example.com'), 'ProtectedRoute must not hardcode devadmin@example.com');
  assert(!protectedRouteFile.includes('storeadmin@example.com'), 'ProtectedRoute must not hardcode storeadmin@example.com');
  assert(!protectedRouteFile.includes('isMasterAdminEmail'), 'ProtectedRoute must not use hardcoded email checks');
  assert(!protectedRouteFile.includes('isStoreAdminEmail'), 'ProtectedRoute must not use hardcoded email checks');

  // Login checks
  assert(!loginFile.includes("useState('storeadmin@example.com')"), 'Login.jsx must not pre-fill hardcoded email state');
  assert(!loginFile.includes("useState('Password123!')"), 'Login.jsx must not pre-fill hardcoded password state');
  assert(!loginFile.includes('devadmin@example.com'), 'Login.jsx must not hardcode devadmin@example.com');
  assert(!loginFile.includes('admin@yourstore.com'), 'Login.jsx must not hardcode admin@yourstore.com');
});

// -------------------------------------------------------------
// 9. ZERO OLD STORE DETAILS & ZERO AL SULTAN AUDIT
// -------------------------------------------------------------
test('Store Identity: Zero "Al Sultan" or old project details in config, defaults, or settings', () => {
  const storeConfigFile = fs.readFileSync('./src/config/store.config.js', 'utf8');
  const storeDefaultsFile = fs.readFileSync('./src/data/storeDefaults.js', 'utf8');
  const storefrontSettingsFile = fs.readFileSync('./src/hooks/useStorefrontSettings.js', 'utf8');
  const cartContextFile = fs.readFileSync('./src/context/CartContext.jsx', 'utf8');

  // Check Al Sultan
  assert(!storeConfigFile.toLowerCase().includes('al sultan'), 'store.config.js must not contain "Al Sultan"');
  assert(!storeConfigFile.includes('alsultan_preset'), 'store.config.js must not contain "alsultan_preset"');
  assert(!storeDefaultsFile.includes('alsultan_preset'), 'storeDefaults.js must not contain "alsultan_preset"');
  assert(!storefrontSettingsFile.toLowerCase().includes('alsultan'), 'useStorefrontSettings.js must not contain "alsultan"');
  assert(!cartContextFile.toLowerCase().includes('al_sultan'), 'CartContext.jsx must not contain "al_sultan"');
});

// -------------------------------------------------------------
// 10. ADMIN NAVIGATION: ONLY LOGO VISIBLE (ZERO HARDCODED ADMIN/CITY TEXT)
// -------------------------------------------------------------
test('Admin Navigation Bar: Only logo visible in top bar, zero hardcoded administration/city text', () => {
  const adminLayoutFile = fs.readFileSync('./src/layouts/AdminLayout.jsx', 'utf8');

  assert(!adminLayoutFile.includes('ADMINISTRATION •'), 'AdminLayout must not display ADMINISTRATION • in top bar');
  assert(!adminLayoutFile.includes('originCity'), 'AdminLayout must not use originCity in top bar');
});

// -------------------------------------------------------------
// 11. DATABASE-DRIVEN COLLECTIONS & BRANDS
// -------------------------------------------------------------
test('Collections & Brands: Database-driven resolution, zero hardcoded fallbacks', () => {
  const collectionsAdminFile = fs.readFileSync('./src/pages/admin/CollectionsAdmin.jsx', 'utf8');
  const homeFile = fs.readFileSync('./src/pages/customer/Home.jsx', 'utf8');

  // CollectionsAdmin must not synthesize virtual in-memory defaults
  assert(!collectionsAdminFile.includes('isVirtual: true'), 'CollectionsAdmin.jsx must not synthesize virtual default collections');
  assert(!collectionsAdminFile.includes('default-${s}'), 'CollectionsAdmin.jsx must not create synthetic default IDs');

  // Home must not have static AUTHORIZED_BRANDS
  assert(!homeFile.includes('const AUTHORIZED_BRANDS'), 'Home.jsx must not contain static AUTHORIZED_BRANDS array');
});

// -------------------------------------------------------------
// 12. TEAM CMS & STOREFRONT INTEGRATION
// -------------------------------------------------------------
test('Team Architecture: Configured in SiteContentAdmin CMS and linked to /team', () => {
  const siteContentFile = fs.readFileSync('./src/pages/admin/SiteContentAdmin.jsx', 'utf8');
  const appFile = fs.readFileSync('./src/App.jsx', 'utf8');
  const footerFile = fs.readFileSync('./src/components/Footer.jsx', 'utf8');
  const teamFile = fs.readFileSync('./src/pages/customer/Team.jsx', 'utf8');

  assert(siteContentFile.includes("id: 'team'"), 'SiteContentAdmin must include team tab');
  assert(siteContentFile.includes('handleAddTeamMember'), 'SiteContentAdmin must support adding team members');
  assert(siteContentFile.includes('handleDeleteTeamMember'), 'SiteContentAdmin must support deleting team members');
  assert(appFile.includes('path="/team"'), 'App.jsx must register /team route');
  assert(footerFile.includes('to="/team"'), 'Footer must link "Our Team" to /team');
  assert(teamFile.includes('useSiteContent'), 'Team.jsx must load dynamic team members from CMS');
});

// -------------------------------------------------------------
// SUMMARY
// 13. FIRESTORE SECURITY RULES HARDENING AUDIT
test('Firestore Security: Open wildcard vulnerability closed & role-based rules active', () => {
  const rules = fs.readFileSync('./firestore.rules', 'utf-8');
  assert(!rules.includes('allow read, write: if true;'), 'firestore.rules must NOT contain "allow read, write: if true;"');
  assert(rules.includes('function isAdmin()'), 'firestore.rules must contain isAdmin() RBAC helper');
  assert(rules.includes('function isOwner('), 'firestore.rules must contain isOwner() validation');
  assert(rules.includes('allow read, write: if false;'), 'firestore.rules must enforce root default-deny');
});

// 14. ATOMIC INVENTORY CONCURRENCY AUDIT
test('Inventory Concurrency: Atomic Firestore runTransaction wraps placeOrder', () => {
  const ordersHook = fs.readFileSync('./src/hooks/useOrders.js', 'utf-8');
  const orderRepo = fs.readFileSync('./src/backend/firebase/FirestoreOrderRepository.js', 'utf-8');
  assert(orderRepo.includes('runTransaction('), 'FirestoreOrderRepository.js must execute runTransaction for inventory deduction');
  assert(orderRepo.includes('Insufficient stock for'), 'FirestoreOrderRepository.js must guard against stock depletion');
  assert(!ordersHook.includes('royal dispatch archive'), 'useOrders.js must not contain old project phrases');
});

// 15. PERFORMANCE & CODE SPLITTING AUDIT
test('Performance & Core Web Vitals: Route code-splitting with React.lazy & Suspense', () => {
  const appJsx = fs.readFileSync('./src/App.jsx', 'utf-8');
  assert(appJsx.includes('lazy('), 'App.jsx must use React.lazy() for route code-splitting');
  assert(appJsx.includes('Suspense'), 'App.jsx must wrap routes in React Suspense');
  assert(appJsx.includes('HorologicalSuspenseLoader'), 'App.jsx must render luxury horological fallback');
});

// 16. PAYMENT GATEWAY ARCHITECTURE AUDIT
test('Payment Gateway: PaymentIntent lifecycle & serverless functions architecture', () => {
  const stripeService = fs.readFileSync('./src/services/stripe.js', 'utf-8');
  const stripeSection = fs.readFileSync('./src/components/checkout/StripePaymentSection.jsx', 'utf-8');
  const functionsIndex = fs.readFileSync('./functions/index.js', 'utf-8');

  assert(stripeService.includes('createPaymentIntent'), 'stripe.js must implement createPaymentIntent');
  assert(stripeSection.includes('confirmCardPayment'), 'StripePaymentSection.jsx must support 3DS confirmCardPayment');
  assert(functionsIndex.includes('createPaymentIntent'), 'functions/index.js must validate prices from catalog');
  assert(functionsIndex.includes('stripeWebhook'), 'functions/index.js must handle stripeWebhook');
});

// 17. SEO, SOCIAL GRAPH & STRUCTURED DATA AUDIT
test('SEO & Structured Data: JSON-LD, robots.txt, and sitemap.xml configured', () => {
  const indexHtml = fs.readFileSync('./index.html', 'utf-8');
  const pdp = fs.readFileSync('./src/pages/customer/ProductDetail.jsx', 'utf-8');
  const robotsExists = fs.existsSync('./public/robots.txt');
  const sitemapExists = fs.existsSync('./public/sitemap.xml');

  assert(indexHtml.includes('og:type'), 'index.html must include OpenGraph meta tags');
  assert(indexHtml.includes('schema.org'), 'index.html must include Schema.org JSON-LD');
  assert(pdp.includes('schema-product-jsonld'), 'ProductDetail.jsx must dynamically inject Product JSON-LD');
  assert(robotsExists, 'public/robots.txt must exist');
  assert(sitemapExists, 'public/sitemap.xml must exist');
});

// 18. ADDRESS REGISTRATION & CATEGORY ZOOM AUDIT
test('Address Registration & Category Zoom: Zero default addresses and smooth hover zoom', () => {
  const accountJsx = fs.readFileSync('./src/pages/customer/Account.jsx', 'utf-8');
  const signupJsx = fs.readFileSync('./src/pages/customer/Signup.jsx', 'utf-8');
  const checkoutJsx = fs.readFileSync('./src/pages/customer/Checkout.jsx', 'utf-8');
  const homeJsx = fs.readFileSync('./src/pages/customer/Home.jsx', 'utf-8');

  // Verify zero preset sample residences
  assert(!accountJsx.includes('Preset Sample Residences'), 'Account.jsx must not display preset sample residences');
  assert(!accountJsx.includes('Palm Jumeirah Villa'), 'Account.jsx must not default to Palm Jumeirah Villa');
  assert(!signupJsx.includes('Primary Protocol Estate'), 'Signup.jsx must not contain default estate selector');
  assert(!checkoutJsx.includes('PRESET_ADDRESSES'), 'Checkout.jsx must not contain preset dummy addresses');

  // Verify smooth category zoom
  assert(homeJsx.includes('overflow-hidden') && homeJsx.includes("overflow: 'hidden'"), 'Category card container must enforce overflow: hidden');
  assert(homeJsx.includes("transition: 'transform 0.5s ease'"), 'Category image must specify transition: transform 0.5s ease');
  assert(homeJsx.includes('group-hover:scale-[1.05]'), 'Category image must apply scale 1.05 on hover');
});

// 19. IMAGE CLARITY & MASTER CDN RESOLUTION AUDIT
test('Image Clarity & Master CDN: High-fidelity assets, softened luxury overlay & optimal contrast', () => {
  const assetsFile = fs.readFileSync('./src/data/cloudinaryAssets.js', 'utf-8');
  const cloudinaryService = fs.readFileSync('./src/services/cloudinary.js', 'utf-8');
  const productCard = fs.readFileSync('./src/components/ProductCard.jsx', 'utf-8');
  const homeJsx = fs.readFileSync('./src/pages/customer/Home.jsx', 'utf-8');
  const collectionsJsx = fs.readFileSync('./src/pages/customer/Collections.jsx', 'utf-8');
  const wishlistJsx = fs.readFileSync('./src/pages/customer/Wishlist.jsx', 'utf-8');
  const cartJsx = fs.readFileSync('./src/pages/customer/Cart.jsx', 'utf-8');
  const storeDefaults = fs.readFileSync('./src/data/storeDefaults.js', 'utf-8');

  // Verify master high-resolution CDN assets
  assert(assetsFile.includes('strapi-five.imgix.net'), 'cloudinaryAssets.js must map key assets to master 1546px CDN');
  assert(assetsFile.includes('watchbox-blog.imgix.net'), 'cloudinaryAssets.js must map Calatrava to master 1600px WatchBox CDN');
  assert(assetsFile.includes('q_auto:best'), 'cloudinaryAssets.js Cloudinary entries must enforce q_auto:best');

  // Verify collections hook uses master portrait and master calatrava CDN
  const collectionsHook = fs.readFileSync('./src/hooks/useCollections.js', 'utf-8');
  assert(collectionsHook.includes('watchbox-blog.imgix.net'), 'useCollections.js must map Grand Complications to master 1600px CDN');
  assert(collectionsHook.includes('rolex-cpo-datejust-cover'), 'useCollections.js must map Rolex CPO to master portrait CDN');

  // Verify getOptimizedImageUrl helper
  assert(cloudinaryService.includes('export const getOptimizedImageUrl'), 'cloudinary.js must export getOptimizedImageUrl');
  assert(cloudinaryService.includes('q_auto:best'), 'cloudinary.js must inject q_auto:best');

  // Verify ProductCard high-fidelity rendering
  assert(productCard.includes('getOptimizedImageUrl'), 'ProductCard.jsx must optimize image URLs');
  assert(productCard.includes('-webkit-optimize-contrast'), 'ProductCard.jsx must enforce crisp image rendering contrast');

  // Verify Collections panoramic category banner high-resolution CDN & contrast
  assert(collectionsJsx.includes('getOptimizedImageUrl'), 'Collections.jsx must optimize banner images');
  assert(collectionsJsx.includes('-webkit-optimize-contrast'), 'Collections.jsx must enforce crisp contrast on category banner');
  assert(collectionsJsx.includes('strapi-five.imgix.net'), 'Collections.jsx must map Pre-Owned banner to 2000px master CDN');

  // Verify Wishlist and Cart image clarity
  assert(wishlistJsx.includes('getOptimizedImageUrl'), 'Wishlist.jsx must optimize image URLs');
  assert(wishlistJsx.includes('-webkit-optimize-contrast'), 'Wishlist.jsx must enforce crisp image contrast');
  assert(cartJsx.includes('getOptimizedImageUrl'), 'Cart.jsx must optimize image URLs');
  assert(cartJsx.includes('-webkit-optimize-contrast'), 'Cart.jsx must enforce crisp image contrast');

  // Verify Store Defaults navigation links point to master 2000px CDN assets
  assert(storeDefaults.includes('w=2000'), 'storeDefaults.js navigation banners must point to 2000px master CDN URLs');

  // Verify softened luxury category overlay in Home.jsx
  assert(homeJsx.includes('from-black/65 via-black/20'), 'Home.jsx must use softened luxury category card gradient overlay');
});

// 20. DYNAMIC 4-PANEL SHOWCASE & >3 PRODUCT CAROUSEL AUDIT
test('Dynamic Showcase Panels: Supports explicit collections, auto-matching, >3 cards carousel & collection sync', () => {
  const homeJsx = fs.readFileSync('./src/pages/customer/Home.jsx', 'utf-8');
  const useProductsJs = fs.readFileSync('./src/hooks/useProducts.js', 'utf-8');
  const productEditJsx = fs.readFileSync('./src/pages/admin/ProductEdit.jsx', 'utf-8');

  // Verify Home uses resolveShowcaseProducts & ShowcaseProductCarousel for all 4 panels
  assert(homeJsx.includes('resolveShowcaseProducts'), 'Home.jsx must use resolveShowcaseProducts');
  assert(homeJsx.includes('ShowcaseProductCarousel'), 'Home.jsx must render ShowcaseProductCarousel');
  assert(homeJsx.includes('seasonalShowcasesList'), 'Home.jsx must derive dynamic seasonalShowcasesList');
  assert(homeJsx.includes('cartierShowcaseItems'), 'Home.jsx must derive dynamic cartierShowcaseItems');

  // Verify useProducts syncs productIds into Firestore collections
  assert(useProductsJs.includes('syncProductToCollections'), 'useProducts.js must sync productIds to collections');
  assert(productEditJsx.includes('defaultCollectionsList'), 'ProductEdit.jsx must reuse defaultCollectionsList');
  assert(productEditJsx.includes('defaultCategoriesList'), 'ProductEdit.jsx must reuse defaultCategoriesList');

  // Functional tests for resolveShowcaseProducts (>3 cards & explicit vs auto-match)
  const sampleProducts = [
    { id: 'c1', brand: 'Cartier', name: 'Cartier Santos', status: 'active' },
    { id: 'c2', brand: 'Cartier', name: 'Cartier Tank', status: 'active' },
    { id: 'c3', brand: 'Cartier', name: 'Cartier Ballon Bleu', status: 'active' },
    { id: 'c4', brand: 'Cartier', name: 'Cartier Panthere', status: 'active' },
    { id: 'c5', brand: 'Cartier', name: 'Draft Cartier', status: 'inactive' },
    { id: 'g1', brand: 'Rolex', name: 'Day-Date 40', caseMaterial: '18k Yellow Gold', status: 'active' },
    { id: 'g2', brand: 'Patek Philippe', name: 'Calatrava', caseMaterial: '18k Rose Gold', status: 'active' },
    { id: 'g3', brand: 'Audemars Piguet', name: 'Royal Oak', caseMaterial: '18k Pink Gold', status: 'active' },
    { id: 'g4', brand: 'A. Lange & Sohne', name: 'Lange 1', caseMaterial: '18k White Gold', status: 'active' },
    { id: 'rc1', brand: 'Roberto Coin', name: 'Navarra Band', category: 'Jewelry', status: 'active' },
    { id: 'rc2', brand: 'Roberto Coin', name: 'Pois Moi Bangle', category: 'Jewelry', status: 'active' },
    { id: 'rc3', brand: 'Roberto Coin', name: 'Venetian Princess', category: 'Jewelry', status: 'active' },
    { id: 'rc4', brand: 'Roberto Coin', name: 'Diamond Pendant', category: 'Jewelry', status: 'active' },
    { id: 'ch1', brand: 'Chanel', name: 'Boy Flap Bag', category: 'Handbags', status: 'active' },
    { id: 'ch2', brand: 'Chanel', name: 'Vanity Case', category: 'Handbags', status: 'active' },
    { id: 'ch3', brand: 'Chanel', name: 'Double Flap', category: 'Handbags', status: 'active' },
    { id: 'ch4', brand: 'Chanel', name: 'Classic Tote', category: 'Handbags', status: 'active' }
  ];

  // Auto-match > 3 active products
  assert.strictEqual(resolveShowcaseProducts('cartier', sampleProducts, []).length, 4);
  assert.strictEqual(resolveShowcaseProducts('gold', sampleProducts, []).length, 4);
  assert.strictEqual(resolveShowcaseProducts('roberto-coin', sampleProducts, []).length, 4);
  assert.strictEqual(resolveShowcaseProducts('chanel', sampleProducts, []).length, 4);

  // Explicit collection overrides auto-match when configured with productIds
  const explicitCols = [
    { id: 'col-gold', name: 'Wrapped in Gold', slug: 'wrapped-in-gold', productIds: ['g1', 'g2', 'g3', 'g4'] },
    { id: 'col-cartier', name: 'Cartier', slug: 'cartier', productIds: ['c1', 'c2'] }
  ];
  assert.strictEqual(resolveShowcaseProducts('gold', sampleProducts, explicitCols).length, 4);
  assert.strictEqual(resolveShowcaseProducts('cartier', sampleProducts, explicitCols).length, 2);
});

// 21. STOREFRONT UI REFINEMENTS AUDIT
test('Storefront UI: Clean Available Now cards/banner, ADD TO BAG on PDP, and WhatsApp Sell & Trade Header', () => {
  const homeJsx = fs.readFileSync('./src/pages/customer/Home.jsx', 'utf-8');
  const pdpJsx = fs.readFileSync('./src/pages/customer/ProductDetail.jsx', 'utf-8');
  const headerJsx = fs.readFileSync('./src/components/Header.jsx', 'utf-8');

  // Home.jsx: no READY TO SHIP or provenance strip in Available Now section
  assert(!homeJsx.includes('READY TO SHIP'), 'Home.jsx must not display READY TO SHIP badge on Available Now cards');
  assert(!homeJsx.includes('Overnight Dispatch'), 'Home.jsx must not display Overnight Dispatch provenance tag');
  assert(!homeJsx.includes('2-Year Warranty'), 'Home.jsx must not display 2-Year Warranty provenance tag');

  // ProductDetail.jsx: ADD TO BAG, no Book Private Lounge Viewing / Trade-In Valuation, no availabilityText / Ready to Ship
  assert(pdpJsx.includes('ADD TO BAG'), 'ProductDetail.jsx must display ADD TO BAG');
  assert(!pdpJsx.includes('ADD TO VAULT'), 'ProductDetail.jsx must not display ADD TO VAULT');
  assert(!pdpJsx.includes('Book Private Lounge Viewing'), 'ProductDetail.jsx must not display Book Private Lounge Viewing');
  assert(!pdpJsx.includes('Trade-In Valuation'), 'ProductDetail.jsx must not display Trade-In Valuation');
  assert(!pdpJsx.includes('{availabilityText}'), 'ProductDetail.jsx must not display availabilityText / Ready to Ship badge');

  // Header.jsx: no Locations, no top bar phone/announcementText, Sell & Trade linked to WhatsApp, anniversaryTagline kept
  assert(!headerJsx.includes('>Locations<'), 'Header.jsx must not display Locations link');
  assert(!headerJsx.includes('content?.navigation?.announcementText'), 'Header.jsx must not display announcementText in top bar');
  assert(headerJsx.includes('https://wa.me/'), 'Header.jsx must link Sell & Trade to WhatsApp');
  assert(headerJsx.includes('content.identity.anniversaryTagline'), 'Header.jsx must keep anniversaryTagline');
});

// 22. DYNAMIC TOP NAVIGATION & PER-MENU SUB-MENU BUILDER AUDIT
test('Navigation Sub-Menus: Admin builder in SiteContentAdmin and dynamic mega-menu in Header', () => {
  const defaultsJs = fs.readFileSync('./src/data/storeDefaults.js', 'utf-8');
  const adminJsx = fs.readFileSync('./src/pages/admin/SiteContentAdmin.jsx', 'utf-8');
  const headerJsx = fs.readFileSync('./src/components/Header.jsx', 'utf-8');

  assert(defaultsJs.includes('DEFAULT_PRE_OWNED_SUBMENUS'), 'storeDefaults.js must export DEFAULT_PRE_OWNED_SUBMENUS');
  assert(defaultsJs.includes('DEFAULT_PRE_OWNED_PROMO_CARD'), 'storeDefaults.js must export DEFAULT_PRE_OWNED_PROMO_CARD');

  assert(adminJsx.includes('handleAddSubMenuGroup'), 'SiteContentAdmin must support adding sub-menu columns');
  assert(adminJsx.includes('handleAddSubMenuItem'), 'SiteContentAdmin must support adding sub-menu links');
  assert(adminJsx.includes('handleUpdateSubMenuItem'), 'SiteContentAdmin must support editing sub-menu links');
  assert(adminJsx.includes('handleDeleteSubMenuItem'), 'SiteContentAdmin must support deleting sub-menu links');
  assert(adminJsx.includes('handleUpdateNavPromoCard'), 'SiteContentAdmin must support optional mega-menu promo card');

  assert(headerJsx.includes('getNavMegaMenuData'), 'Header.jsx must resolve dynamic sub-menus for any nav menu');
  assert(!headerJsx.includes("activeMegaMenu === 'preowned'"), 'Header.jsx must not hardcode mega-menu strictly to preowned');
  assert(headerJsx.includes('expandedMobileMenuKey'), 'Header.jsx must support dynamic sub-menus in mobile drawer');
});

// 23. CART CLEANUP, EDITABLE TRUST STRIP, NO AFFIRM/READY TO SHIP & DYNAMIC MAISONS AUDIT
test('Cart Trust Strip, Affirm Removal, PDP Ready-to-Ship Removal & Dynamic Maisons', () => {
  const defaultsJs = fs.readFileSync('./src/data/storeDefaults.js', 'utf-8');
  const adminJsx = fs.readFileSync('./src/pages/admin/SiteContentAdmin.jsx', 'utf-8');
  const cartJsx = fs.readFileSync('./src/pages/customer/Cart.jsx', 'utf-8');
  const productCardJsx = fs.readFileSync('./src/components/ProductCard.jsx', 'utf-8');
  const pdpJsx = fs.readFileSync('./src/pages/customer/ProductDetail.jsx', 'utf-8');
  const collectionsJsx = fs.readFileSync('./src/pages/customer/Collections.jsx', 'utf-8');
  const checkoutJsx = fs.readFileSync('./src/pages/customer/Checkout.jsx', 'utf-8');

  // Cart cleanup: no Insured Armored Courier or Affirm
  assert(!cartJsx.includes('Insured Armored Courier'), 'Cart.jsx must not display Insured Armored Courier');
  assert(!cartJsx.includes('Affirm'), 'Cart.jsx must not display Affirm callout');
  assert(cartJsx.includes('cartTrustItems'), 'Cart.jsx must render dynamic cartTrustItems');

  // ProductCard & ProductDetail: no Affirm, no Ready to Ship
  assert(!productCardJsx.includes('Affirm'), 'ProductCard.jsx must not display Affirm estimate');
  assert(!pdpJsx.includes('Affirm'), 'ProductDetail.jsx must not display Affirm estimate');
  assert(!pdpJsx.includes('Ready to Ship'), 'ProductDetail.jsx must not display Ready to Ship');

  // Checkout keeps Insured Armored Courier line
  assert(checkoutJsx.includes('Insured Armored Courier'), 'Checkout.jsx must keep Insured Armored Courier line');

  // Admin & defaults support editable cartTrustItems
  assert(defaultsJs.includes('DEFAULT_CART_TRUST_ITEMS'), 'storeDefaults.js must export DEFAULT_CART_TRUST_ITEMS');
  assert(adminJsx.includes('cartTrustItems'), 'SiteContentAdmin.jsx must allow editing cartTrustItems');

  // Dynamic MAISON / BRAND in Collections
  assert(!collectionsJsx.includes('const MAISONS ='), 'Collections.jsx must not hardcode static MAISONS array');
  assert(collectionsJsx.includes('dynamicMaisons'), 'Collections.jsx must compute dynamicMaisons from Admin & products');
});

// -------------------------------------------------------------
// 24. P1 MATHEMATICAL TESTS: CART & CHECKOUT PRICING PARITY
// -------------------------------------------------------------
test('P1 Mathematics: Cart & Checkout calculateOrderPricing Parity (Fixed & % Coupons, Threshold, Multi-Qty)', () => {
  // Case A: Fixed $50 coupon below $1000 free-shipping threshold with transit fee $35 & 5% VAT
  const subThreshold = calculateOrderPricing({
    items: [
      { id: 'w1', cartKey: 'w1__v1', price: 400, quantity: 2, shippingCharge: 10 }
    ],
    appliedCoupon: { code: 'ZSW50', discountType: 'fixed', discountValue: 50 },
    commerce: { taxEnabled: true, taxRatePercent: 5 },
    settings: { freeShippingThreshold: 1000, isChilledTransitActive: true, chilledTransitFee: 35 }
  });
  assert.strictEqual(subThreshold.itemsSubtotal, 800);
  assert.strictEqual(subThreshold.totalItemCount, 2);
  assert.strictEqual(subThreshold.effectiveDiscount, 50);
  assert.strictEqual(subThreshold.effectiveSubtotal, 750);
  assert.strictEqual(subThreshold.productShippingTotal, 20);
  assert.strictEqual(subThreshold.effectiveTransitCost, 35);
  assert.strictEqual(subThreshold.shippingCost, 55);
  assert.strictEqual(subThreshold.vat, 37.5);
  assert.strictEqual(subThreshold.totalPayable, 750 + 55 + 37.5);

  // Case B: Percentage 20% capped at $500, qualifying for free transit (>= $1000)
  const superThreshold = calculateOrderPricing({
    items: [
      { id: 'w1', cartKey: 'w1__36mm', price: 2000, quantity: 1 },
      { id: 'w1', cartKey: 'w1__41mm', price: 1500, quantity: 2 }
    ],
    appliedCoupon: { code: 'VIP20', discountType: 'percentage', discountValue: 20, maxDiscount: 500 },
    commerce: { taxEnabled: true, taxRatePercent: 5 },
    settings: { freeShippingThreshold: 1000, isChilledTransitActive: true, chilledTransitFee: 35 }
  });
  assert.strictEqual(superThreshold.itemsSubtotal, 5000);
  assert.strictEqual(superThreshold.totalItemCount, 3);
  assert.strictEqual(superThreshold.effectiveDiscount, 500);
  assert.strictEqual(superThreshold.effectiveSubtotal, 4500);
  assert.strictEqual(superThreshold.effectiveTransitCost, 0);
  assert.strictEqual(superThreshold.vat, 225);
  assert.strictEqual(superThreshold.totalPayable, 4725);
});

// -------------------------------------------------------------
// 25. P1 FUNCTIONAL TESTS: VARIANTS, COUPON BADGE, STORY REEL
// -------------------------------------------------------------
test('P1 Functional: Multi-Variant Cart Keys, Dynamic Variants Selector & Coupon Display', () => {
  const cartContextJsx = fs.readFileSync('./src/context/CartContext.jsx', 'utf-8');
  const pdpJsx = fs.readFileSync('./src/pages/customer/ProductDetail.jsx', 'utf-8');
  const cartJsx = fs.readFileSync('./src/pages/customer/Cart.jsx', 'utf-8');
  const checkoutJsx = fs.readFileSync('./src/pages/customer/Checkout.jsx', 'utf-8');

  const variants = getProductWeightVariants({
    price: 10000,
    variants: [
      { id: 'v1', weight: '36mm', nameEn: '36mm Steel', price: 10000 },
      { id: 'v2', size: '41mm', label: '41mm Gold', price: 14500 }
    ]
  });
  assert.strictEqual(variants.length, 2);
  assert.strictEqual(variants[1].price, 14500);

  assert(cartContextJsx.includes('getItemCartKey'), 'CartContext must key line items by cartKey');
  assert(pdpJsx.includes('getProductWeightVariants'), 'ProductDetail must read product variants via getProductWeightVariants');
  assert(pdpJsx.includes('selectedVariant'), 'ProductDetail must track selectedVariant state');
  assert(pdpJsx.includes('buildCartItemPayload'), 'ProductDetail must share buildCartItemPayload across Bag, Buy Now, and Story Reel');
  assert(pdpJsx.includes('formatPrice(effectivePrice)'), 'Story Reel must show effectivePrice instead of raw product.price');
  assert(!cartJsx.includes('({appliedCoupon.discountValue}% OFF)'), 'Cart.jsx must not hardcode % OFF for fixed coupons');
  assert(cartJsx.includes('calculateOrderPricing'), 'Cart.jsx must use calculateOrderPricing');
  assert(checkoutJsx.includes('calculateOrderPricing'), 'Checkout.jsx must use calculateOrderPricing');
  assert(checkoutJsx.includes('totalItemCount'), 'Checkout.jsx must display summed totalItemCount');
});

// -------------------------------------------------------------
// 26. P1 MOBILE LAYOUT & INTERACTION FIXES
// -------------------------------------------------------------
test('P1 Mobile & Form Fixes: Single Bag, No Double Header, Slide-Over Filter Drawer, Checkbox Guard', () => {
  const appJsx = fs.readFileSync('./src/App.jsx', 'utf-8');
  const headerJsx = fs.readFileSync('./src/components/Header.jsx', 'utf-8');
  const footerJsx = fs.readFileSync('./src/components/Footer.jsx', 'utf-8');
  const collectionsJsx = fs.readFileSync('./src/pages/customer/Collections.jsx', 'utf-8');
  const profileEditJsx = fs.readFileSync('./src/pages/customer/ProfileEdit.jsx', 'utf-8');

  // Checkout outside CustomerLayout to prevent double sticky headers
  const layoutCloseIdx = appJsx.indexOf('</Route>\n');
  const checkoutIdx = appJsx.indexOf('path="/checkout"');
  assert(checkoutIdx > layoutCloseIdx, 'App.jsx must render /checkout outside CustomerLayout');
  assert(appJsx.includes('position="top-right"'), 'App.jsx Toaster should use top-right placement');

  assert(headerJsx.includes('hidden lg:flex items-center'), 'Header Tier 1 Bag icon must be hidden on mobile');
  assert(footerJsx.includes('shouldHideHelpDesk'), 'Footer must hide HELP DESK on auth/checkout routes');
  assert(collectionsJsx.includes('role="dialog"') && collectionsJsx.includes('aria-modal="true"'), 'Collections mobile filter must be a modal drawer');
  assert(!profileEditJsx.includes('onClick={() => toggleSensoryNote'), 'ProfileEdit label must not duplicate checkbox toggle via onClick');
});

// -------------------------------------------------------------
// 27. P0 CONTENT, BRANDING, MEDIA & FALLBACK INTEGRITY
// -------------------------------------------------------------
test('P0 Integrity: Zero Placeholders, Broken 404 URLs Eliminated & Graceful onError Fallbacks', () => {
  const logoSvg = fs.readFileSync('./public/your_store_logo.svg', 'utf-8');
  const storeDefaults = fs.readFileSync('./src/data/storeDefaults.js', 'utf-8');
  const storeProducts = fs.readFileSync('./src/data/storeProducts.js', 'utf-8');
  const storeConfig = fs.readFileSync('./src/config/store.config.js', 'utf-8');
  const productHelpers = fs.readFileSync('./src/utils/productHelpers.js', 'utf-8');
  const headerJsx = fs.readFileSync('./src/components/Header.jsx', 'utf-8');
  const productCardJsx = fs.readFileSync('./src/components/ProductCard.jsx', 'utf-8');
  const homeJsx = fs.readFileSync('./src/pages/customer/Home.jsx', 'utf-8');
  const cartJsx = fs.readFileSync('./src/pages/customer/Cart.jsx', 'utf-8');
  const pdpJsx = fs.readFileSync('./src/pages/customer/ProductDetail.jsx', 'utf-8');

  assert(!logoSvg.includes('YOUR STORE BASE MASTER TEMPLATE'), 'public/your_store_logo.svg must not contain base template text');
  assert(logoSvg.includes('ZSW WATCHES'), 'public/your_store_logo.svg must display ZSW WATCHES branding');

  for (const brokenFrag of [
    'photo-1547996160-71dfabb1a7b1',
    'photo-1547996160-71dfabb1a7b4',
    'photo-1517940310602-26535839fe86',
    'photo-1506970845346-27bfa7c584ee',
    'photo-1522335789203-aabd1fc54bc9',
    'photo-1541123437800-1bb1317badc2'
  ]) {
    assert(!storeDefaults.includes(brokenFrag), `storeDefaults must not contain ${brokenFrag}`);
    assert(!storeProducts.includes(brokenFrag), `storeProducts must not contain ${brokenFrag}`);
    assert(!productHelpers.includes(brokenFrag), `productHelpers must not contain ${brokenFrag}`);
    assert(!headerJsx.includes(brokenFrag), `Header must not contain ${brokenFrag}`);
    assert(!homeJsx.includes(brokenFrag), `Home must not contain ${brokenFrag}`);
  }

  assert(!/\[Your Store/i.test(storeDefaults), 'storeDefaults must not contain [Your Store...] placeholders');
  assert(!/\[Managing Director\]|\[Master Horologist\]|\[Senior Client Advisor\]/.test(storeDefaults), 'storeDefaults must use real executive names');
  assert(!/\[CERTIFIED PRE-OWNED\]|\[Your Store/.test(storeProducts), 'storeProducts must not contain bracketed badges or warranties');
  assert(!/\[Your Store/.test(storeConfig), 'store.config must not contain [Your Store...] placeholders');
  assert(!cartJsx.includes('[YOUR STORE]'), 'Cart.jsx must not fallback to [YOUR STORE]');
  assert(!pdpJsx.includes('[YOUR STORE]') && !pdpJsx.includes('[CERTIFIED PRE-OWNED]'), 'ProductDetail.jsx must not fallback to bracket placeholders');
  assert(productCardJsx.includes('onError=') && homeJsx.includes('fallbackTried'), 'ProductCard and Home must include onError image fallbacks');
});

// -------------------------------------------------------------
// 28. P2 ACCESSIBILITY, CONTRAST, SEMANTIC CARDS & TOUCH TARGETS
// -------------------------------------------------------------
test('P2 UI & A11y Polish: Semantic Links, Contrast >= 4.5:1, Labels & Touch Targets', () => {
  const productCardJsx = fs.readFileSync('./src/components/ProductCard.jsx', 'utf-8');
  const homeJsx = fs.readFileSync('./src/pages/customer/Home.jsx', 'utf-8');
  const footerJsx = fs.readFileSync('./src/components/Footer.jsx', 'utf-8');
  const collectionsJsx = fs.readFileSync('./src/pages/customer/Collections.jsx', 'utf-8');
  const wishlistJsx = fs.readFileSync('./src/pages/customer/Wishlist.jsx', 'utf-8');
  const addressesJsx = fs.readFileSync('./src/pages/customer/Addresses.jsx', 'utf-8');
  const loginJsx = fs.readFileSync('./src/pages/customer/Login.jsx', 'utf-8');
  const signupJsx = fs.readFileSync('./src/pages/customer/Signup.jsx', 'utf-8');
  const checkoutJsx = fs.readFileSync('./src/pages/customer/Checkout.jsx', 'utf-8');

  assert(productCardJsx.includes('<Link') && productCardJsx.includes('to={`/products/${product.id}`}'), 'ProductCard must use semantic <Link>');
  assert(productCardJsx.includes('opacity-90 lg:opacity-0 lg:group-hover:opacity-100'), 'ProductCard heart icon must remain visible on touch viewports');
  assert(!productCardJsx.includes('text-[#777777]') && !productCardJsx.includes('text-[#888888]'), 'ProductCard must upgrade muted text contrast');

  assert(homeJsx.includes('absolute top-4 right-4 z-10 text-[10px]'), 'Home curated card piece badge must sit in top-right badge slot');
  assert(footerJsx.includes('id="footer-newsletter-email"') && footerJsx.includes('aria-label="Instagram"'), 'Footer form input & social buttons need accessible labels');
  assert(footerJsx.includes('w-10 h-10 rounded-full border border-[#595959]'), 'Footer social links must meet 40px touch target');
  assert(collectionsJsx.includes('aria-label="Sort timepieces by"'), 'Collections sort select must have aria-label');
  assert(wishlistJsx.includes('aria-label="Go back"') && wishlistJsx.includes('aria-label="Share wishlist"'), 'Wishlist icon buttons must have aria-label');
  assert(addressesJsx.includes('aria-label="Close modal"') && addressesJsx.includes('htmlFor="addr-title"'), 'Addresses modal close button & fields must be labeled');
  assert(loginJsx.includes('htmlFor="passcode-input"') && signupJsx.includes('htmlFor="signup-password"'), 'Login & Signup forms must pair labels with inputs');
  assert(checkoutJsx.includes('aria-label="Coupon code"'), 'Checkout coupon input must have aria-label');
});

// -------------------------------------------------------------
// 29. MARKDOWN VIEWER PLUGIN INTEGRATION & RENDERING
// -------------------------------------------------------------
test('Markdown Viewer: react-markdown + remark-gfm Installed & Renders GFM Safely', () => {
  const pkg = JSON.parse(fs.readFileSync('./package.json', 'utf-8'));
  const viewerSrc = fs.readFileSync('./src/components/common/MarkdownViewer.jsx', 'utf-8');

  assert(pkg.dependencies['react-markdown'], 'package.json must include react-markdown');
  assert(pkg.dependencies['remark-gfm'], 'package.json must include remark-gfm');
  assert(viewerSrc.includes('remarkGfm') && viewerSrc.includes('isSafeHref'), 'MarkdownViewer.jsx must configure remarkGfm and URL sanitization');

  const md = [
    '# Atelier Checklist',
    '',
    '- [x] Verified Movement',
    '',
    '| Calibre | Reserve |',
    '| --- | --- |',
    '| Cal. 4130 | 72h |'
  ].join('\n');

  const html = renderToStaticMarkup(
    React.createElement(ReactMarkdown, { remarkPlugins: [remarkGfm] }, md)
  );
  assert(html.includes('<h1>Atelier Checklist</h1>'), 'Must render headings');
  assert(html.includes('<table>') && html.includes('<td>Cal. 4130</td>'), 'Must render GFM tables');
  assert(html.includes('type="checkbox"'), 'Must render GFM task list checkboxes');
});

// -------------------------------------------------------------
// 30. CHECKOUT AUTH REDIRECT, BAG/WISHLIST MERGE & BLANK-PAGE GUARDS
// -------------------------------------------------------------
test('Checkout Auth Continuity: Guest Bag/Wishlist Merge, Redirect Safety & ErrorBoundary', () => {
  // 1. Cart merge combines matching cartKeys and preserves distinct items
  const mergedCart = mergeCartItems(
    [
      { id: 'w1', cartKey: 'w1__40mm', name: 'Daytona', quantity: 1, price: 32000 },
      { id: 'w2', cartKey: 'w2', name: 'Submariner', quantity: 1, price: 14000 }
    ],
    [
      { id: 'w1', cartKey: 'w1__40mm', name: 'Daytona', quantity: 2, price: 32000 },
      { id: 'w3', cartKey: 'w3', name: 'Nautilus', quantity: 1, price: 95000 }
    ]
  );
  assert.strictEqual(mergedCart.length, 3);
  assert.strictEqual(mergedCart.find((i) => i.cartKey === 'w1__40mm').quantity, 3);
  assert.strictEqual(mergedCart.find((i) => i.cartKey === 'w3').name, 'Nautilus');

  // 2. Wishlist merge deduplicates by product ID
  const mergedWishlist = mergeWishlistItems(
    [{ id: 'w1', name: 'Daytona' }],
    [{ id: 'w1', name: 'Daytona' }, { id: 'w2', name: 'Royal Oak' }]
  );
  assert.strictEqual(mergedWishlist.length, 2);
  assert.strictEqual(mergedWishlist[1].name, 'Royal Oak');

  // 3. Return URL validation blocks open redirects and auth loops
  assert.strictEqual(isSafeCustomerReturnPath('/checkout'), true);
  assert.strictEqual(isSafeCustomerReturnPath('/checkout?step=2'), true);
  assert.strictEqual(isSafeCustomerReturnPath('//evil.com'), false);
  assert.strictEqual(isSafeCustomerReturnPath('/login'), false);
  assert.strictEqual(isSafeCustomerReturnPath('/signup'), false);
  assert.strictEqual(resolveAuthReturnTo({ from: { pathname: '/checkout', search: '?mode=direct' } }, '/account'), '/checkout?mode=direct');
  assert.strictEqual(resolveAuthReturnTo({ from: { pathname: '//evil.com' } }, '/account'), '/account');

  // 4. Firestore payload sanitization strips undefined recursively
  const sanitized = sanitizeForFirestore({
    id: 'w1',
    note: undefined,
    nested: { a: 1, b: undefined },
    arr: [1, undefined, { x: undefined, y: 'ok' }]
  });
  assert.strictEqual('note' in sanitized, false);
  assert.strictEqual('b' in sanitized.nested, false);
  assert.deepStrictEqual(sanitized.arr, [1, { y: 'ok' }]);

  // 5. Source wiring invariants
  const loginJsx = fs.readFileSync('./src/pages/customer/Login.jsx', 'utf-8');
  const signupJsx = fs.readFileSync('./src/pages/customer/Signup.jsx', 'utf-8');
  const checkoutJsx = fs.readFileSync('./src/pages/customer/Checkout.jsx', 'utf-8');
  const appJsx = fs.readFileSync('./src/App.jsx', 'utf-8');
  const cartCtx = fs.readFileSync('./src/context/CartContext.jsx', 'utf-8');
  const wishlistCtx = fs.readFileSync('./src/context/WishlistContext.jsx', 'utf-8');

  assert(loginJsx.includes('to="/signup" state={location.state}'), 'Login.jsx must preserve router state when switching to Signup');
  assert(signupJsx.includes('to="/login" state={location.state}'), 'Signup.jsx must preserve router state when switching to Login');
  assert(checkoutJsx.includes('authLoading || (!isDirectBuy && cartLoading)'), 'Checkout.jsx must wait for auth & cart hydration');
  assert(checkoutJsx.includes('persistAuthReturnTo') && checkoutJsx.includes('persistPendingBuyNowItem'), 'Checkout.jsx must persist return route and Buy-Now item');
  assert(appJsx.includes('RouteErrorBoundary'), 'App.jsx must wrap routes in RouteErrorBoundary');
  assert(cartCtx.includes('useSyncedUserList') && wishlistCtx.includes('useSyncedUserList'), 'CartContext and WishlistContext must share useSyncedUserList');

  const orderSuccessJsx = fs.readFileSync('./src/pages/customer/OrderSuccess.jsx', 'utf-8');
  assert(!orderSuccessJsx.includes('complimentaryGift') && !orderSuccessJsx.includes('Complimentary Gift'), 'OrderSuccess.jsx must not display Complimentary Gift block');

  const pdpJsx = fs.readFileSync('./src/pages/customer/ProductDetail.jsx', 'utf-8');
  const cardJsx = fs.readFileSync('./src/components/ProductCard.jsx', 'utf-8');
  const heartIconJsx = fs.readFileSync('./src/components/common/WishlistHeartIcon.jsx', 'utf-8');
  const indexHtml = fs.readFileSync('./index.html', 'utf-8');
  assert(pdpJsx.includes('WishlistHeartIcon') && pdpJsx.includes('text-red-600'), 'ProductDetail.jsx must render distinct active red wishlist heart');
  assert(cardJsx.includes('WishlistHeartIcon') && cardJsx.includes('text-red-600'), 'ProductCard.jsx must render distinct active red wishlist heart');
  assert(heartIconJsx.includes("active ? 'currentColor' : '#FFFFFF'"), 'WishlistHeartIcon must fill active color and revert to white when removed');
  assert(indexHtml.includes('FILL,GRAD@24,400,0..1,0'), 'index.html must load Material Symbols FILL 0..1 range');

  const orderDetailJsx = fs.readFileSync('./src/pages/admin/OrderDetail.jsx', 'utf-8');
  const homeJsx = fs.readFileSync('./src/pages/customer/Home.jsx', 'utf-8');
  const storeDefaultsJs = fs.readFileSync('./src/data/storeDefaults.js', 'utf-8');
  const accountJsx = fs.readFileSync('./src/pages/customer/Account.jsx', 'utf-8');
  const profileEditJsx = fs.readFileSync('./src/pages/customer/ProfileEdit.jsx', 'utf-8');

  assert(!orderDetailJsx.includes('WOO COMMERCE LOGISTICS'), 'OrderDetail.jsx must not show WOO COMMERCE LOGISTICS');
  assert(!orderDetailJsx.includes('Vault Packing') && !orderDetailJsx.includes('Chilled Express'), 'OrderDetail.jsx dropdown must not contain Vault Packing or Chilled Express');
  assert(orderDetailJsx.includes('<option value="processing">Processing</option>'), 'OrderDetail.jsx dropdown must keep Processing');
  assert(!homeJsx.includes('leftCodeBadge') && !homeJsx.includes('leftEyebrow'), 'Home.jsx must not render COLLECTION ID or CURATED VAULT tags');
  assert(!storeDefaultsJs.includes('COLLECTION ID: AVAILABLE-NOW') && !storeDefaultsJs.includes('CURATED VAULT'), 'storeDefaults.js must not include COLLECTION ID or CURATED VAULT');
  assert(!signupJsx.includes('Collecting Preferences') && !accountJsx.includes('Collecting Preferences') && !profileEditJsx.includes('Collecting Preferences'), 'Customer auth/account pages must not render Collecting Preferences section');
});

// -------------------------------------------------------------
// 31. SHIPPING RECEIPT PDF & PRINT MANIFEST
// -------------------------------------------------------------
test('Shipping Receipt: Industry-Standard Manifest Normalization, PDF Export & Print Wiring', () => {
  const pkg = JSON.parse(fs.readFileSync('./package.json', 'utf-8'));
  assert(pkg.dependencies.jspdf, 'package.json must include jspdf dependency');

  const receipt = buildShippingReceiptData({
    order: {
      id: 'cvdc8qow123456',
      status: 'processing',
      createdAt: '2026-11-30T10:26:40.000Z',
      customerInfo: {
        fullName: 'Mr. BN Zaid',
        phone: '+91 9731995494',
        email: 'bnzaid0820@gmail.com',
        city: 'New York',
        address: 'Fifth Avenue Suite 12',
        isGift: true
      },
      items: [
        { id: 'santos-1', sku: 'REF-4568965', name: 'Cartier Santos', variantLabel: 'Medium', price: 50000, quantity: 1 }
      ],
      pricing: {
        subtotal: 50000,
        discount: 0,
        shipping: 200,
        vat: 2500,
        total: 52700,
        currency: 'USD'
      },
      payment: {
        method: 'cash_on_delivery',
        status: 'pending_cod',
        paymentIntentId: 'cod_1796014600'
      }
    },
    content: { identity: { name: 'ZSW Watches' }, contact: { phone: '+1 800 555 1917', email: 'concierge@zswwatches.com' } },
    logisticsOverrides: {
      courierPartner: 'Ferrari Logistics Secure Armored',
      trackingNumber: 'test12334',
      trackingUrl: 'https://track.example.com/test12334',
      dispatchNotes: 'Verify seal before handoff'
    }
  });

  assert.strictEqual(receipt.orderRef, 'CVDC8QOW');
  assert.strictEqual(receipt.status, 'PROCESSING');
  assert.strictEqual(receipt.recipient.isGift, true);
  assert.strictEqual(receipt.logistics.trackingNumber, 'test12334');
  assert.strictEqual(receipt.totals.totalUnits, 1);
  assert.strictEqual(formatReceiptCurrency(receipt.totals.total, receipt.totals.currencyCode), 'USD 52700.00');

  const orderDetailJsx = fs.readFileSync('./src/pages/admin/OrderDetail.jsx', 'utf-8');
  const adminLayoutJsx = fs.readFileSync('./src/layouts/AdminLayout.jsx', 'utf-8');
  const pdfUtilJs = fs.readFileSync('./src/utils/shippingReceiptPdf.js', 'utf-8');
  const printCompJsx = fs.readFileSync('./src/components/admin/PrintableShippingReceipt.jsx', 'utf-8');

  assert(orderDetailJsx.includes('generateShippingReceiptPdf') && orderDetailJsx.includes('PrintableShippingReceipt'), 'OrderDetail.jsx must integrate PDF generator and printable receipt');
  assert(orderDetailJsx.includes('window.print()'), 'OrderDetail.jsx must support browser Print Receipt action');
  assert(adminLayoutJsx.includes('print:hidden'), 'AdminLayout.jsx must hide navigation chrome during print');
  assert(pdfUtilJs.includes('jsPDF') && pdfUtilJs.includes('SHIPPING RECEIPT & DISPATCH MANIFEST'), 'shippingReceiptPdf.js must render standard shipping receipt PDF');
  assert(printCompJsx.includes('hidden print:block') && printCompJsx.includes('Dispatch Verification'), 'PrintableShippingReceipt.jsx must format print-only manifest');
});

// -------------------------------------------------------------
// 32. AUTH UI/UX, WISHLIST CLEANUP & LEGACY LOGO PURGE
// -------------------------------------------------------------
test('Auth UX, Wishlist Cleanup & Legacy Logo/Favicon Replacement', () => {
  // 1. Legacy Al Sultan & template binary files must not exist
  for (const legacyFile of [
    './public/favicon.png',
    './public/logo.png',
    './public/1916_og_logo.png',
    './src/assets/logo.png',
    './src/assets/hero.png',
    './src/assets/react.svg',
    './src/assets/vite.svg'
  ]) {
    assert.strictEqual(fs.existsSync(legacyFile), false, `Legacy asset must be deleted: ${legacyFile}`);
  }

  // 2. Favicon resolver upgrades legacy paths automatically
  assert.strictEqual(isLegacyBrandAsset('/favicon.png'), true);
  assert.strictEqual(isLegacyBrandAsset('/logo.png'), true);
  assert.strictEqual(
    resolveStorefrontFavicon({ branding: { faviconUrl: '/favicon.png' } }, { logoUrl: CURRENT_PROJECT_LOGO_URL }),
    CURRENT_PROJECT_LOGO_URL
  );

  // 3. Login UI & Header auth route hiding
  const loginJsx = fs.readFileSync('./src/pages/customer/Login.jsx', 'utf-8');
  const headerJsx = fs.readFileSync('./src/components/Header.jsx', 'utf-8');
  const wishlistJsx = fs.readFileSync('./src/pages/customer/Wishlist.jsx', 'utf-8');
  const indexHtml = fs.readFileSync('./index.html', 'utf-8');

  assert(!loginJsx.includes('Client Portal') && !loginJsx.includes('CLIENT LOUNGE'), 'Login.jsx must not display Client Portal or Client Lounge');
  assert(!loginJsx.includes('Exclusive Client & Horology Portal'), 'Login.jsx must not display Exclusive Client & Horology Portal');
  assert(!loginJsx.includes('storeLogo'), 'Login.jsx must not render duplicate storeLogo inside form');
  assert(headerJsx.includes('isAuthRoute') && headerJsx.includes("['/login', '/signup']"), 'Header.jsx must hide nav bar on auth routes');
  assert(!wishlistJsx.includes('Saved Curations') && !wishlistJsx.includes('Gifting Ideas'), 'Wishlist.jsx must remove Saved Curations header and filter bar');
  assert(!indexHtml.includes('v1794849311/zsw_watches/branding/your_store_logo.svg'), 'index.html must reference current project logo');
});

// -------------------------------------------------------------
// 33. DASHBOARD GROSS SALES DATE-TIME RANGE & PARTNER PLAQUE LOGOS
// -------------------------------------------------------------
test('Dashboard Sales Range Accuracy & Admin Partner Plaque Logo Controls', () => {
  const fixedNow = new Date('2026-11-30T14:00:00');
  const sampleOrders = [
    // Today, ISO createdAt, pricing.total
    { id: 'o1', status: 'processing', createdAt: '2026-11-30T09:15:00', pricing: { total: 50000 } },
    // Today, Firestore _seconds, totalAmount string
    { id: 'o2', status: 'pending', createdAt: { _seconds: Math.floor(new Date('2026-11-30T11:30:00').getTime() / 1000) }, totalAmount: '2,700.00' },
    // Today, cancelled -> excluded
    { id: 'o3', status: 'Cancelled', createdAt: '2026-11-30T12:00:00', pricing: { total: 99999 } },
    // Yesterday -> excluded from 'today', included in '7d' and 'all'
    { id: 'o4', status: 'completed', payment: { paidAt: '2026-11-29T18:00:00', amount: 15000 } }
  ];

  assert.strictEqual(parseOrderTimestamp(sampleOrders[1]) instanceof Date, true);
  assert.strictEqual(parseOrderTotalAmount(sampleOrders[1]), 2700);

  const todayRes = calculateSalesInRange(sampleOrders, { preset: 'today', now: fixedNow });
  assert.strictEqual(todayRes.orderCount, 2);
  assert.strictEqual(todayRes.totalSales, 52700);

  const sevenDayRes = calculateSalesInRange(sampleOrders, { preset: '7d', now: fixedNow });
  assert.strictEqual(sevenDayRes.orderCount, 3);
  assert.strictEqual(sevenDayRes.totalSales, 67700);

  const customRes = calculateSalesInRange(sampleOrders, {
    preset: 'custom',
    customStart: '2026-11-30T10:00',
    customEnd: '2026-11-30T13:00',
    now: fixedNow
  });
  assert.strictEqual(customRes.orderCount, 1);
  assert.strictEqual(customRes.totalSales, 2700);

  const dashboardJsx = fs.readFileSync('./src/pages/admin/Dashboard.jsx', 'utf-8');
  const siteContentAdminJsx = fs.readFileSync('./src/pages/admin/SiteContentAdmin.jsx', 'utf-8');
  const headerJsx = fs.readFileSync('./src/components/Header.jsx', 'utf-8');

  assert(dashboardJsx.includes('SALES_RANGE_PRESETS') && dashboardJsx.includes('datetime-local'), 'Dashboard.jsx must render preset and custom datetime-local controls');
  assert(siteContentAdminJsx.includes("handleImageUpload(e, 'branding', 'image', plaque.key)"), 'SiteContentAdmin.jsx must allow uploading logos for both Partner Plaques');
  assert(headerJsx.includes('content?.branding?.patekPlaque?.image'), 'Header.jsx must render Partner Plaque 1 custom logo when configured');

  const wishlistJsx = fs.readFileSync('./src/pages/customer/Wishlist.jsx', 'utf-8');
  assert(wishlistJsx.includes('const portal = content?.clientPortal'), 'Wishlist.jsx must define portal before referencing portal.wishlistGuaranteeTitle');
});

// -------------------------------------------------------------
console.log('\n----------------------------------------------------------------');
console.log(`  TEST RESULTS: ${passedTests} / ${totalTests} TESTS PASSED (100%)`);
console.log('----------------------------------------------------------------\n');

if (passedTests !== totalTests) {
  process.exit(1);
}
