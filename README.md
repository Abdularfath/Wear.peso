# ZSW_Watches Webstore (`zsw_watches.dev`)

Production-ready luxury webstore built with React 19, Vite, Tailwind CSS, and Firebase, powered by the Master Template Engine.

## 🚀 Overview

**ZSW_Watches** (`zsw_watches.dev`) is a luxury webstore designed for curated horology, precision timepieces, and bespoke client experiences.

### Key Features
- **Master Template Engine**: Fully customizable store identity, universal layout archetypes (Hero, Navbar, Cards), and theme presets.
- **Storefront & Catalog**: Rich product presentation, category browsing, multi-currency support (AED, USD, EUR, SAR), and bilingual localization (English / Arabic RTL).
- **Cart & VIP Checkout**: Streamlined cart and checkout flow with integrated Stripe payment processing.
- **VIP Concierge & Atelier**: Dedicated client appointment concierge and bespoke packaging atelier.
- **Admin Management Portal**: Comprehensive admin dashboard for orders, product catalog, customer management, coupons, and live store customization.
- **Firebase Backend**: Real-time Firestore database and authentication persistence.

---

## 🛠️ Tech Stack

- **Framework**: React 19 + Vite 8
- **Styling**: Tailwind CSS 3.4
- **Routing**: React Router 7
- **Database & Auth**: Firebase / Cloud Firestore
- **Payments**: Stripe React & SDK
- **Media**: Cloudinary CDN Integration

---

## 📦 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Copy `.env.example` to `.env` or `.env.local` and add your Firebase and Stripe keys:
```bash
cp .env.example .env.local
```

Required environment variables:
```env
VITE_FIREBASE_API_KEY="your_api_key"
VITE_FIREBASE_AUTH_DOMAIN="your_project_id.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="your_project_id"
VITE_FIREBASE_STORAGE_BUCKET="your_project_id.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="your_sender_id"
VITE_FIREBASE_APP_ID="your_app_id"
VITE_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
```

### 3. Run Development Server
```bash
npm run dev
```

### 4. Build for Production
```bash
npm run build
```

---

## ⚙️ Store Configuration

Store metadata, branding, and theme archetypes can be adjusted in:
- `src/config/store.config.js`: Default store configuration, contact details, social links, and theme presets.
- Admin Portal: Accessible at `/admin/store-settings` to customize theme styles, colors, banners, and layout in real-time.
