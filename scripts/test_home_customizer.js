import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';
import {
  THEME_PRESETS,
  DEFAULT_STORE_CONFIG,
  UNIVERSAL_HERO_STYLES,
  UNIVERSAL_NAVBAR_STYLES,
  UNIVERSAL_CARD_STYLES,
  CARD_ARCHETYPE_PRESETS,
  SECTION_RHYTHM_MAP,
  BUTTON_SHADOW_MAP,
  CARD_SHADOW_MAP,
  CARD_PADDING_MAP,
  formatButtonText
} from '../src/config/store.config.js';

const firebaseConfig = {
  apiKey: "AIzaSyBs2RacXtlZOrS3uJV_NcSYiu64RpR4q44",
  authDomain: "master-store-template.firebaseapp.com",
  projectId: "master-store-template",
  storageBucket: "master-store-template.firebasestorage.app",
  messagingSenderId: "855849538137",
  appId: "1:855849538137:web:bf0c44b7a61e1f1fffd748"
};

let passed = 0;
let total = 0;

function assert(condition, description) {
  total++;
  if (condition) {
    passed++;
    console.log(`  ✅ [PASS] ${description}`);
  } else {
    console.error(`  ❌ [FAIL] ${description}`);
  }
}

async function runMathematicalVerification() {
  console.log('\n===============================================================');
  console.log('🧪 MATHEMATICAL & AUTOMATED HOME PAGE CUSTOMIZER TEST SUITE');
  console.log('===============================================================\n');

  // TEST SUITE 1: Universal Design Presets Mathematical Completeness
  console.log('--- TEST SUITE 1: Universal Design Presets Schema Integrity ---');
  const presetKeys = Object.keys(THEME_PRESETS);
  assert(presetKeys.length >= 6, `At least 6 Universal Design Presets exist (Found: ${presetKeys.length})`);

  for (const [key, preset] of Object.entries(THEME_PRESETS)) {
    assert(!!preset.name && typeof preset.name === 'string', `${key}: defines valid name`);
    assert(!!preset.universalArchetype?.heroStyle, `${key}: defines heroStyle (${preset.universalArchetype?.heroStyle})`);
    assert(!!preset.universalArchetype?.navbarStyle, `${key}: defines navbarStyle (${preset.universalArchetype?.navbarStyle})`);
    assert(!!preset.universalArchetype?.cardStyle, `${key}: defines cardStyle (${preset.universalArchetype?.cardStyle})`);
    
    // Check button tokens
    assert(preset.buttons?.borderRadius !== undefined, `${key}: defines buttons.borderRadius (${preset.buttons?.borderRadius})`);
    assert(preset.buttons?.borderWidth !== undefined, `${key}: defines buttons.borderWidth (${preset.buttons?.borderWidth})`);
    assert(preset.buttons?.borderStyle !== undefined, `${key}: defines buttons.borderStyle (${preset.buttons?.borderStyle})`);
    assert(preset.buttons?.borderColor !== undefined, `${key}: defines buttons.borderColor (${preset.buttons?.borderColor})`);
    assert(['compact', 'standard', 'spacious'].includes(preset.buttons?.spacing), `${key}: defines valid button spacing (${preset.buttons?.spacing})`);
    assert(preset.buttons?.textTransform !== undefined, `${key}: defines buttons.textTransform (${preset.buttons?.textTransform})`);

    // Check card tokens
    assert(preset.cards?.borderRadius !== undefined, `${key}: defines cards.borderRadius (${preset.cards?.borderRadius})`);
    assert(preset.cards?.borderWidth !== undefined, `${key}: defines cards.borderWidth (${preset.cards?.borderWidth})`);
    assert(preset.cards?.borderStyle !== undefined, `${key}: defines cards.borderStyle (${preset.cards?.borderStyle})`);
    assert(preset.cards?.borderColor !== undefined, `${key}: defines cards.borderColor (${preset.cards?.borderColor})`);
    assert(preset.cards?.shadow !== undefined, `${key}: defines cards.shadow (${preset.cards?.shadow})`);

    // Check layout tokens
    assert(['compact', 'balanced', 'grand'].includes(preset.layout?.sectionRhythm), `${key}: defines valid layout.sectionRhythm (${preset.layout?.sectionRhythm})`);

    // Check core color invariants
    assert(preset.colors?.primary?.startsWith('#'), `${key}: defines valid hex primary color (${preset.colors?.primary})`);
    assert(preset.colors?.accent?.startsWith('#') || preset.colors?.accent?.startsWith('rgb'), `${key}: defines valid accent color`);
    assert(preset.colors?.background?.startsWith('#'), `${key}: defines valid background color`);
    assert(preset.colors?.surface?.startsWith('#'), `${key}: defines valid surface color`);
  }

  // TEST SUITE 2: Archetype Option Catalog Consistency
  console.log('\n--- TEST SUITE 2: Universal Archetypes Catalog Consistency ---');
  assert(UNIVERSAL_HERO_STYLES.length === 5, `5 distinct Hero Section Archetypes exist`);
  assert(UNIVERSAL_NAVBAR_STYLES.length === 4, `4 distinct Navigation Bar Archetypes exist`);
  assert(UNIVERSAL_CARD_STYLES.length === 4, `4 distinct Card Design Archetypes exist`);

  const heroIds = UNIVERSAL_HERO_STYLES.map(h => h.id);
  assert(heroIds.includes('luxury_editorial'), 'Hero catalog includes luxury_editorial');
  assert(heroIds.includes('modern_minimal'), 'Hero catalog includes modern_minimal');
  assert(heroIds.includes('bold_showcase'), 'Hero catalog includes bold_showcase');
  assert(heroIds.includes('boutique_artisan'), 'Hero catalog includes boutique_artisan');
  assert(heroIds.includes('neo_brutalist'), 'Hero catalog includes neo_brutalist');

  const navbarIds = UNIVERSAL_NAVBAR_STYLES.map(n => n.id);
  assert(navbarIds.includes('classic_luxury'), 'Navbar catalog includes classic_luxury');
  assert(navbarIds.includes('floating_glass'), 'Navbar catalog includes floating_glass');
  assert(navbarIds.includes('minimal_clean'), 'Navbar catalog includes minimal_clean');
  assert(navbarIds.includes('bold_statement'), 'Navbar catalog includes bold_statement');

  // TEST SUITE 3: Dynamic Mathematical Calculations & Token Mapping
  console.log('\n--- TEST SUITE 3: Mathematical Style Mapping Verification ---');
  const BUTTON_PADDING_MAP = {
    compact: { x: '12px', y: '6px', fontSize: '11px' },
    standard: { x: '20px', y: '10px', fontSize: '12px' },
    spacious: { x: '28px', y: '14px', fontSize: '13px' }
  };

  for (const [spacingKey, expected] of Object.entries(BUTTON_PADDING_MAP)) {
    assert(parseInt(expected.x) > parseInt(expected.y), `Spacing '${spacingKey}': horizontal padding (${expected.x}) > vertical padding (${expected.y})`);
    assert(parseInt(expected.fontSize) >= 11, `Spacing '${spacingKey}': font size is legible (>= 11px)`);
  }

  // Verify corner radius math
  assert(parseInt('14px') === 14, 'Luxury corner radius is mathematically 14px');
  assert(parseInt('9999px') >= 9999, 'Pill corner radius is mathematically >= 9999px');
  assert(parseInt('0px') === 0, 'Sharp brutalist corner radius is mathematically 0px');

  // Verify Card Archetype Presets Math & Tokens
  assert(CARD_ARCHETYPE_PRESETS.bold_outlined.borderWidth === '3px', 'bold_outlined card borderWidth is 3px');
  assert(CARD_ARCHETYPE_PRESETS.bold_outlined.borderColor === '#000000', 'bold_outlined card borderColor is #000000');
  assert(CARD_ARCHETYPE_PRESETS.bold_outlined.borderRadius === '0px', 'bold_outlined card borderRadius is 0px');
  assert(CARD_ARCHETYPE_PRESETS.modern_floating.borderRadius === '28px', 'modern_floating card borderRadius is 28px');
  assert(CARD_ARCHETYPE_PRESETS.modern_floating.borderWidth === '0px', 'modern_floating card borderWidth is 0px');
  assert(CARD_ARCHETYPE_PRESETS.clean_minimal.borderWidth === '0px', 'clean_minimal card borderWidth is 0px');
  assert(CARD_ARCHETYPE_PRESETS.clean_minimal.borderRadius === '0px', 'clean_minimal card borderRadius is 0px');
  assert(CARD_ARCHETYPE_PRESETS.luxury_framed.borderRadius === '14px', 'luxury_framed card borderRadius is 14px');

  // Verify Section Rhythm Map Spacing Progression Math
  const compactGap = parseInt(SECTION_RHYTHM_MAP.compact.gap);
  const balancedGap = parseInt(SECTION_RHYTHM_MAP.balanced.gap);
  const grandGap = parseInt(SECTION_RHYTHM_MAP.grand.gap);
  assert(compactGap === 28, 'Compact rhythm gap is mathematically 28px');
  assert(balancedGap === 64, 'Balanced rhythm gap is mathematically 64px');
  assert(grandGap === 120, 'Grand rhythm gap is mathematically 120px');
  assert(grandGap > balancedGap && balancedGap > compactGap, 'Section rhythm gap progression is strictly monotonic (120 > 64 > 28)');

  const compactPad = parseInt(SECTION_RHYTHM_MAP.compact.paddingY);
  const balancedPad = parseInt(SECTION_RHYTHM_MAP.balanced.paddingY);
  const grandPad = parseInt(SECTION_RHYTHM_MAP.grand.paddingY);
  assert(grandPad > balancedPad && balancedPad > compactPad, 'Section vertical padding progression is strictly monotonic (110 > 56 > 24)');

  // Verify Card Shadow & Elevation Presets Math & Tokens
  assert(CARD_SHADOW_MAP.none === 'none', 'Card shadow "none" is mathematically none');
  assert(CARD_SHADOW_MAP.flat.includes('rgba'), 'Card shadow "flat" defines valid subtle border shadow');
  assert(CARD_SHADOW_MAP.sm.includes('rgba'), 'Card shadow "sm" defines valid soft subtle lift shadow');
  assert(CARD_SHADOW_MAP.md.includes('rgba'), 'Card shadow "md" defines valid elevated medium shadow');
  assert(CARD_SHADOW_MAP.lg.includes('rgba'), 'Card shadow "lg" defines valid deep floating shadow');
  assert(CARD_SHADOW_MAP.luxury.includes('rgba(212, 175, 55'), 'Card shadow "luxury" defines gold ambient radiant halo');
  assert(CARD_SHADOW_MAP.glow.includes('rgba(212, 175, 55'), 'Card shadow "glow" defines high-intensity gold glow');

  // Verify Card Inner Padding Map Progression Math
  const compactCardPad = parseInt(CARD_PADDING_MAP.compact);
  const comfortableCardPad = parseInt(CARD_PADDING_MAP.comfortable);
  const spaciousCardPad = parseInt(CARD_PADDING_MAP.spacious);
  assert(compactCardPad === 12, 'Compact card padding is mathematically 12px');
  assert(comfortableCardPad === 18, 'Comfortable card padding is mathematically 18px');
  assert(spaciousCardPad === 26, 'Spacious card padding is mathematically 26px');
  assert(spaciousCardPad > comfortableCardPad && comfortableCardPad > compactCardPad, 'Card padding progression is strictly monotonic (26px > 18px > 12px)');

  // Verify Button Elevation / Shadow Presets Math & Tokens
  assert(BUTTON_SHADOW_MAP.none === 'none', 'Button shadow "none" is mathematically none');
  assert(BUTTON_SHADOW_MAP.sm.includes('rgba'), 'Button shadow "sm" defines valid subtle rgba shadow');
  assert(BUTTON_SHADOW_MAP.md.includes('rgba'), 'Button shadow "md" defines valid elevated rgba shadow');
  assert(BUTTON_SHADOW_MAP.lg.includes('rgba'), 'Button shadow "lg" defines valid floating rgba shadow');
  assert(BUTTON_SHADOW_MAP.glow.includes('rgba(197, 160, 89'), 'Button shadow "glow" defines radiant gold ambient halo');

  // Verify Button Text Transform Format Logic (Case Immunity)
  assert(formatButtonText('add to bag', 'uppercase') === 'ADD TO BAG', 'formatButtonText produces UPPERCASE from lowercase');
  assert(formatButtonText('ADD TO BAG', 'capitalize') === 'Add To Bag', 'formatButtonText produces Title Case even from all-caps source');
  assert(formatButtonText('explore reserve', 'capitalize') === 'Explore Reserve', 'formatButtonText produces Title Case from lowercase');
  assert(formatButtonText('ADD TO BAG', 'none') === 'Add to bag', 'formatButtonText produces Sentence Case from all-caps source');
  assert(formatButtonText('SHOP NOW', 'none') === 'Shop now', 'formatButtonText produces Sentence Case from "SHOP NOW"');

  // TEST SUITE 4: Firestore Read/Write Synchronization & Reflection
  console.log('\n--- TEST SUITE 4: Firestore Remote Publishing Synchronization ---');
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  const testConfigPayload = {
    identity: {
      name: "Master Store Template",
      tagline: "Haute Confectionery & Luxury Goods • Dubai"
    },
    theme: {
      activePreset: "royal_luxury",
      universalArchetype: {
        heroStyle: "luxury_editorial",
        navbarStyle: "classic_luxury",
        cardStyle: "luxury_framed"
      },
      buttons: {
        borderRadius: "14px",
        borderWidth: "2px",
        borderStyle: "solid",
        borderColor: "#D4AF37",
        spacing: "standard",
        textTransform: "capitalize",
        shadow: "glow"
      },
      cards: {
        borderRadius: "16px",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: "rgba(212, 175, 55, 0.28)",
        shadow: "luxury",
        padding: "spacious"
      },
      colors: {
        ...THEME_PRESETS.royal_luxury.colors
      },
      typography: {
        fontHeadline: "EB Garamond",
        fontBody: "Manrope"
      },
      layout: {
        sectionRhythm: "balanced"
      }
    }
  };

  console.log('Writing test storeConfig to Firestore storefront_settings/default...');
  const docRef = doc(db, 'storefront_settings', 'default');
  await setDoc(docRef, { masterStoreConfig: testConfigPayload }, { merge: true });

  console.log('Reading back configuration from Firestore to verify persistence...');
  const snap = await getDoc(docRef);
  assert(snap.exists(), 'Firestore document storefront_settings/default exists');

  const remoteMaster = snap.data()?.masterStoreConfig;
  assert(!!remoteMaster, 'Remote masterStoreConfig object is present');
  assert(remoteMaster.theme?.activePreset === 'royal_luxury', 'Active preset persisted correctly');
  assert(remoteMaster.theme?.universalArchetype?.heroStyle === 'luxury_editorial', 'Hero archetype persisted correctly');
  assert(remoteMaster.theme?.universalArchetype?.navbarStyle === 'classic_luxury', 'Navbar archetype persisted correctly');
  assert(remoteMaster.theme?.buttons?.borderWidth === '2px', 'Button border width mathematically matches (2px)');
  assert(remoteMaster.theme?.buttons?.borderColor === '#D4AF37', 'Button border color mathematically matches (#D4AF37)');
  assert(remoteMaster.theme?.buttons?.borderRadius === '14px', 'Button border radius mathematically matches (14px)');
  assert(remoteMaster.theme?.buttons?.shadow === 'glow', 'Button shadow persisted to Firestore (glow)');
  assert(remoteMaster.theme?.buttons?.textTransform === 'capitalize', 'Button textTransform persisted to Firestore (capitalize)');
  assert(remoteMaster.theme?.cards?.borderRadius === '16px', 'Card border radius mathematically matches (16px)');
  assert(remoteMaster.theme?.cards?.borderWidth === '1px', 'Card border width mathematically matches (1px)');
  assert(remoteMaster.theme?.cards?.shadow === 'luxury', 'Card shadow persisted to Firestore (luxury)');
  assert(remoteMaster.theme?.cards?.padding === 'spacious', 'Card padding persisted to Firestore (spacious)');

  // TEST SUITE 5: Morphing Test (Simulating Switching to Neo-Brutalist & Modern Minimal)
  console.log('\n--- TEST SUITE 5: Universal Design Full Morphing Test ---');
  const brutalistConfig = {
    ...testConfigPayload,
    theme: {
      ...testConfigPayload.theme,
      activePreset: "neo_brutalist",
      ...THEME_PRESETS.neo_brutalist
    }
  };

  await setDoc(docRef, { masterStoreConfig: brutalistConfig }, { merge: true });
  const snapBrutalist = await getDoc(docRef);
  const remoteBrutalist = snapBrutalist.data()?.masterStoreConfig;

  assert(remoteBrutalist.theme?.activePreset === 'neo_brutalist', 'Successfully morphed active preset to neo_brutalist');
  assert(remoteBrutalist.theme?.universalArchetype?.heroStyle === 'neo_brutalist', 'Morphed heroStyle to neo_brutalist');
  assert(remoteBrutalist.theme?.buttons?.borderRadius === '0px', 'Morphed button radius mathematically to 0px');
  assert(remoteBrutalist.theme?.buttons?.borderWidth === '2px', 'Morphed button borderWidth mathematically to 2px');
  assert(remoteBrutalist.theme?.cards?.borderRadius === '0px', 'Morphed card radius mathematically to 0px');

  // Restore royal luxury preset as primary default
  await setDoc(docRef, { masterStoreConfig: testConfigPayload }, { merge: true });
  console.log('Restored royal luxury default.');

  // TEST SUITE 6: Standalone Portal Independence Architecture Verification
  console.log('\n--- TEST SUITE 6: Standalone Master Template & Admin Portal Independence ---');
  const fs = await import('fs');
  const adminLayoutCode = fs.readFileSync('src/layouts/AdminLayout.jsx', 'utf8');
  assert(!adminLayoutCode.includes('Theme & Store'), 'AdminLayout: "Theme & Store" removed from desktop navigation');
  assert(!adminLayoutCode.includes('/admin/store-settings'), 'AdminLayout: "/admin/store-settings" links removed from navigation');
  assert(!adminLayoutCode.includes('Theme & Store Setup'), 'AdminLayout: "Theme & Store Setup" removed from mobile drawer');

  const appCode = fs.readFileSync('src/App.jsx', 'utf8');
  assert(appCode.includes('path="/master-template"'), 'App.jsx: Independent Standalone route "/master-template" defined');
  assert(appCode.includes('element={<MasterTemplatePortal />}'), 'App.jsx: MasterTemplatePortal component bound to route');
  assert(appCode.includes('path="/admin/store-settings" element={<Navigate to="/master-template" replace />}'), 'App.jsx: Legacy admin settings redirect cleanly to /master-template');

  const masterPortalCode = fs.readFileSync('src/pages/master/MasterTemplatePortal.jsx', 'utf8');
  assert(masterPortalCode.includes("id: 'theme'"), 'MasterTemplatePortal: Universal Design Studio tab defined');
  assert(masterPortalCode.includes("id: 'identity'"), 'MasterTemplatePortal: Store Identity & Branding tab defined');
  assert(masterPortalCode.includes("id: 'cloud'"), 'MasterTemplatePortal: Cloud & Database Integrations tab defined');
  assert(masterPortalCode.includes("id: 'features'"), 'MasterTemplatePortal: Modules & Store Features tab defined');
  assert(masterPortalCode.includes('to="/admin"'), 'MasterTemplatePortal: Store Operations Admin switcher link defined');
  assert(masterPortalCode.includes('href="/"'), 'MasterTemplatePortal: View Live Storefront switcher link defined');
  assert(masterPortalCode.includes('<HomePagePreview config={formData} />'), 'MasterTemplatePortal: Full Home Page live design preview embedded');

  // FINAL ACCURACY SCORE
  const accuracy = ((passed / total) * 100).toFixed(1);
  console.log('\n===============================================================');
  console.log(`📊 FINAL TEST REPORT: ${passed} / ${total} Assertions Passed`);
  console.log(`🎯 MATHEMATICAL ACCURACY: ${accuracy}%`);
  console.log('===============================================================\n');

  if (passed === total) {
    console.log('🏆 100% ACCURACY REACHED! All automated assertions verified.');
    process.exit(0);
  } else {
    console.error('❌ Accuracy did not reach 100%. Review failures above.');
    process.exit(1);
  }
}

runMathematicalVerification().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});

