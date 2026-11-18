# Implemented Document: `dev1` Clone & Full Firebase Migration to `ZSW Watches dev1-1`

**Date Completed:** 2026-11-18  
**Google Account:** `dev.beeyen@gmail.com`  
**Workspace:** `d:\zsw-watches.dev1.1`  
**Git Branch:** `dev1.1` (branched from `dev1` at commit `d881081`)

---

## 1. Executive Summary

| Item | Source (`dev1`) | Destination (`dev1.1`) | Status |
|---|---|---|---|
| **Git Repository** | `https://github.com/Abdularfath/zsw_watches.dev.git` (`dev1`) | `https://github.com/Abdularfath/zsw_watches.dev.git` (`dev1.1`) | Complete |
| **Firebase Project Display Name** | `ZSW Watches Dev1` | `ZSW Watches dev1-1` *(see note below)* | Complete |
| **Firebase Project ID** | `zsw-watches-dev1` | `zsw-watches-dev1-1` | Complete |
| **Firebase Project Number** | `377650639908` | `353333288719` | Complete |
| **Firebase Console URL** | `https://console.firebase.google.com/project/zsw-watches-dev1/overview` | `https://console.firebase.google.com/project/zsw-watches-dev1-1/overview` | Complete |
| **Firestore Location** | `nam5` (FIRESTORE_NATIVE, Spark tier) | `nam5` (FIRESTORE_NATIVE, Spark tier) | Complete |
| **Firestore Documents** | 63 documents across 9 collections | 63 documents across 9 collections | 100% Parity |
| **Firestore Security Rules** | `firestore.rules` | `firestore.rules` deployed & active | Complete |
| **Firebase Auth Users** | 3 accounts (Email/Password, SCRYPT) | 3 accounts (UIDs & password hashes preserved) | 100% Parity |
| **Firebase Storage** | API disabled / 0 GCS buckets | Not used (0 files to migrate) | Verified N/A |
| **Realtime Database** | 0 instances | Not used | Verified N/A |
| **Cloud Functions** | API disabled (Spark tier) | Not deployed (Spark tier) | Verified N/A |

> **Display Name Note:** Google Cloud Resource Manager rejects periods (`.`) in project display names (`INVALID_ARGUMENT: project display name contains invalid characters`). The closest valid display name, **`ZSW Watches dev1-1`**, was used alongside the approved Project ID **`zsw-watches-dev1-1`**.

---

## 2. Git & Repository Setup

1. Cloned `https://github.com/Abdularfath/zsw_watches.dev.git` (`dev1` branch) into `d:\zsw-watches.dev1.1`.
2. Verified base commit: `d881081` (`test(e2e): complete multi-user testing across 7 personas with video recordings and screenshots`).
3. Created and switched to new branch **`dev1.1`** (`git checkout -b dev1.1`).
4. Installed Node dependencies (`npm install` — 199 packages installed cleanly).

---

## 3. New Firebase Project & Web App Configuration

Created under **`dev.beeyen@gmail.com`** via Firebase CLI (`firebase projects:create zsw-watches-dev1-1 --display-name "ZSW Watches dev1-1"`):

- **Project Display Name:** `ZSW Watches dev1-1`
- **Project ID:** `zsw-watches-dev1-1`
- **Project Number / Messaging Sender ID:** `353333288719`
- **Web App Display Name:** `ZSW Watches dev1-1 Web`
- **Web App ID:** `1:353333288719:web:f2509781047bd0d387687a`
- **Auth Domain:** `zsw-watches-dev1-1.firebaseapp.com`
- **Storage Bucket Identifier:** `zsw-watches-dev1-1.firebasestorage.app`
- **Enabled Google APIs:** `firestore.googleapis.com`, `firebaserules.googleapis.com`, `identitytoolkit.googleapis.com`
- **Provisioned Services:**
  - Cloud Firestore `(default)` database in **`nam5`** (Native mode)
  - Firebase Authentication with **Email/Password** sign-in provider enabled

---

## 4. Firestore Database Migration Report

A recursive Firestore REST API crawl (`:listCollectionIds` + paginated document listing with `showMissing=true`) discovered all root collections and checked every document for nested subcollections. All documents were committed losslessly to `zsw-watches-dev1-1` (preserving native Firestore field types including `timestampValue`, `mapValue`, `arrayValue`, `integerValue`, `doubleValue`, `booleanValue`, and `nullValue`), and then re-crawled on the destination to confirm exact parity.

| Collection | Source (`zsw-watches-dev1`) | Destination (`zsw-watches-dev1-1`) | Parity |
|---|---:|---:|---|
| `categories` | 5 | 5 | Match |
| `collections` | 8 | 8 | Match |
| `coupons` | 8 | 8 | Match |
| `orders` | 2 | 2 | Match |
| `products` | 32 | 32 | Match |
| `reviews` | 1 | 1 | Match |
| `settings` | 2 | 2 | Match |
| `storefront_settings` | 1 | 1 | Match |
| `users` | 4 | 4 | Match |
| **Total Documents** | **63** | **63** | **100% Verified** |

- **Subcollections Check:** Recursively checked all 63 documents; 0 nested subcollection documents existed in source.
- **Composite Indexes Check:** 0 custom composite indexes existed in `zsw-watches-dev1`.
- **Hardcoded Source Reference Check:** 0 migrated Firestore documents contained hardcoded `zsw-watches-dev1` references.
- **Security Rules:** Compiled and deployed `firestore.rules` cleanly to `zsw-watches-dev1-1` via `firebase deploy --only firestore:rules --project zsw-watches-dev1-1`.
- **Local Lossless Backup:** Saved to gitignored `backups/firestore_full_migration_zsw-watches-dev1_to_zsw-watches-dev1-1.json`.

---

## 5. Firebase Authentication Migration Report

All accounts were exported from `zsw-watches-dev1` (`firebase auth:export`) and imported into `zsw-watches-dev1-1` (`firebase auth:import`) using the exact source **SCRYPT** hash configuration (`rounds=8`, `mem-cost=14`, source `signerKey`, and `saltSeparator`) so every user's **UID** and **existing password** continue working seamlessly without requiring password resets.

| UID | Email | Display Name | Migration Status |
|---|---|---|---|
| `79fiXPHiAcPEDAP6G18YbFS9zyF2` | `devadmin@example.com` | *(none)* | Verified Match |
| `9C8EhwWtMDb0FTuZCTmknCOGm733` | `admin@the1916company.com` | `1916 Brand Executive` | Verified Match |
| `pSCwpRUjn0SZObuKd4M7tG4NmOm1` | `storeadmin@example.com` | `Store Operations Admin` | Verified Match |

- **Total Accounts Migrated:** **3 / 3 (100% Parity)**
- **Temporary Export Cleanup:** Both temporary Auth JSON export files (containing password hashes) were deleted immediately after parity verification.

---

## 6. Firebase Storage & Other Services Audit

- **Firebase Storage (`firebasestorage.googleapis.com`):** Verified disabled on `zsw-watches-dev1` (`SERVICE_DISABLED`), and Cloud Storage API (`storage.googleapis.com/storage/v1/b?project=zsw-watches-dev1`) returned **0 buckets**. Storefront media is hosted via Cloudinary (`res.cloudinary.com`) and static public/official CDN assets; `src/firebase.js` does not initialize Firebase Storage.
- **Realtime Database:** Verified **0 instances** on `zsw-watches-dev1`.
- **Cloud Functions:** Verified `cloudfunctions.googleapis.com` disabled on `zsw-watches-dev1` (Spark free tier).

---

## 7. Code & Configuration Changes

| File | Change Summary | Tracked in Git |
|---|---|---|
| `.env` | Created with `zsw-watches-dev1-1` Web SDK credentials (`VITE_FIREBASE_*`) | No (`.gitignore`) |
| `.firebaserc` | Updated `default` to `zsw-watches-dev1-1` and added `dev1-1` alias | Yes |
| `scripts/firebase_config.js` | Updated fallback Firebase SDK config to `zsw-watches-dev1-1` | Yes |
| `scripts/seed_admin_accounts.js` | Updated fallback Firebase SDK config to `zsw-watches-dev1-1` | Yes |
| `scripts/setup_firestore.js` | Updated fallback `targetProject` from `zsw-watches-dev1` to `zsw-watches-dev1-1` | Yes |
| `index.html` | Updated Schema.org JSON-LD URLs to `https://zsw-watches-dev1-1.web.app` | Yes |
| `public/robots.txt` | Updated `Sitemap` URL to `https://zsw-watches-dev1-1.web.app/sitemap.xml` | Yes |
| `public/sitemap.xml` | Updated all `<loc>` URLs to `https://zsw-watches-dev1-1.web.app` | Yes |
| `GEMINI.md` | Updated branch synchronization target to `dev1.1` and Firebase target to `zsw-watches-dev1-1` | Yes |
| `docs/IMPLEMENTED_MIGRATION_DEV1_1.md` | Added this post-migration implementation record | Yes |

---

## 8. Verification Results

| Verification Check | Result | Details |
|---|---|---|
| **Firestore Document Parity** | PASS | 63 / 63 documents matched across all 9 collections |
| **Firebase Auth Parity** | PASS | 3 / 3 UIDs, emails, display names, and SCRYPT hashes matched |
| **Live Client SDK & Rules Test** | PASS | Connected to `zsw-watches-dev1-1`; public collections readable (`products: 32`, `categories: 5`), protected collections (`orders`) properly enforced by `firestore.rules` |
| **Automated Test Suite** | PASS | `node scripts/test_mathematics_and_ui.js` — **27 / 27 tests passed (100%)** |
| **Production Build** | PASS | `npm run build` (`vite build`) compiled cleanly in ~3s with 0 errors |

---

## 9. Security & Cleanup Notes

- `.env` and `backups/` remain excluded by `.gitignore` and are not committed to Git.
- Temporary Firebase Auth export files containing password hashes were deleted after verification.
- `firebase-debug.log` was removed from the workspace.
- No service account JSON private keys were created or stored in the repository.
