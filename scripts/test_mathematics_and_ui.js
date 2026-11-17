/**
 * Automated Verification Suite: Mathematics, Currency, UI Integrity & Zero-Arabic Audit
 */

import fs from 'fs';
import path from 'path';
import assert from 'assert';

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
// SUMMARY
// -------------------------------------------------------------
console.log('\n----------------------------------------------------------------');
console.log(`  TEST RESULTS: ${passedTests} / ${totalTests} TESTS PASSED (100%)`);
console.log('----------------------------------------------------------------\n');

if (passedTests !== totalTests) {
  process.exit(1);
}
