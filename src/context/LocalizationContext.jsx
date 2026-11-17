import React, { createContext, useContext, useState, useEffect } from 'react';

const LocalizationContext = createContext();

export const useLocalization = () => useContext(LocalizationContext);

// Exchange rates relative to USD (Master horology base currency)
const CURRENCY_RATES = {
  USD: { rate: 1.0, symbol: '$', symbolEn: '$', name: 'US Dollar', nameEn: 'US Dollar' },
  AED: { rate: 3.6725, symbol: 'AED', symbolEn: 'AED', name: 'UAE Dirham', nameEn: 'UAE Dirham' },
  EUR: { rate: 0.92, symbol: '€', symbolEn: '€', name: 'Euro', nameEn: 'Euro' },
  GBP: { rate: 0.79, symbol: '£', symbolEn: '£', name: 'British Pound', nameEn: 'British Pound' },
  SAR: { rate: 3.75, symbol: 'SAR', symbolEn: 'SAR', name: 'Saudi Riyal', nameEn: 'Saudi Riyal' },
};

// Standard English horology dictionary
const TRANSLATIONS = {
  announcementTicker: "Complimentary Insured Courier Delivery on all orders",
  vipConcierge: "VIP Concierge",
  trackOrder: "My Orders",
  myOrders: "My Orders",
  myAccount: "My Account",
  signIn: "Sign In",
  welcome: "Welcome",
  royalVip: "Collector VIP",
  shoppingBag: "Shopping Bag",
  allCategories: "All Collections",
  searchPlaceholder: "Search timepieces by brand, model, reference...",
  home: "Home",
  allWatches: "All Timepieces",
  rolexCPO: "Rolex CPO",
  grandComplications: "Grand Complications",
  tourbillons: "Tourbillons",
  chronographs: "Chronographs",
  vault: "Collector Vault",
  accessories: "Watch Accessories",
  contact: "Contact",
  about: "About",
  checkout: "Checkout",
  cart: "Cart",
  wishlist: "Wishlist"
};

export const LocalizationProvider = ({ children }) => {
  const language = 'EN';

  const [currency, setCurrencyState] = useState(() => {
    const saved = localStorage.getItem('store_currency') || localStorage.getItem('al_sultan_currency');
    return (saved && CURRENCY_RATES[saved]) ? saved : 'USD';
  });

  // Always enforce left-to-right English direction on <html>
  useEffect(() => {
    document.documentElement.setAttribute('dir', 'ltr');
    document.documentElement.setAttribute('lang', 'en');
  }, []);

  useEffect(() => {
    localStorage.setItem('store_currency', currency);
  }, [currency]);

  const setLanguage = () => {
    // English only across entire application
  };

  const setCurrency = (curr) => {
    if (CURRENCY_RATES[curr]) {
      setCurrencyState(curr);
    }
  };

  // Translation helper
  const t = (key, fallback = '') => {
    if (TRANSLATIONS[key]) {
      return TRANSLATIONS[key];
    }
    return fallback || key;
  };

  // Convert and format price according to current currency
  const formatPrice = (amountInUSD) => {
    const num = Number(amountInUSD) || 0;
    const currData = CURRENCY_RATES[currency] || CURRENCY_RATES.USD;
    const converted = num * currData.rate;

    const formattedNum = converted.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    if (currency === 'USD' || currency === 'EUR' || currency === 'GBP') {
      return `${currData.symbol} ${formattedNum}`;
    }
    return `${currData.symbol} ${formattedNum}`;
  };

  // Raw numerical converted value for checkout/cart calculations
  const convertPrice = (amountInUSD) => {
    const num = Number(amountInUSD) || 0;
    const currData = CURRENCY_RATES[currency] || CURRENCY_RATES.USD;
    return num * currData.rate;
  };

  const isRTL = false;

  const value = {
    language,
    setLanguage,
    currency,
    setCurrency,
    formatPrice,
    convertPrice,
    t,
    isRTL,
    availableCurrencies: Object.keys(CURRENCY_RATES),
    currencyData: CURRENCY_RATES[currency] || CURRENCY_RATES.USD
  };

  return (
    <LocalizationContext.Provider value={value}>
      {children}
    </LocalizationContext.Provider>
  );
};
