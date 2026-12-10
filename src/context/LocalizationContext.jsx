import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useBackend } from '../core/context/BackendContext';

const LocalizationContext = createContext();

export const useLocalization = () => useContext(LocalizationContext);

// Exchange rates relative to USD (Master horology base currency)
const CURRENCY_RATES = {
  INR: { rate: 1.0, symbol: '₹', symbolEn: '₹', name: 'Indian Rupee', nameEn: 'Indian Rupee' },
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
  const { cms } = useBackend();
  const language = 'EN';
  const [currencyRates, setCurrencyRates] = useState(() => {
    try {
      const siteCache = localStorage.getItem('site_content_cache');
      if (siteCache) {
        const parsed = JSON.parse(siteCache);
        if (parsed?.commerce?.currencyRates && typeof parsed.commerce.currencyRates === 'object') {
          return { ...CURRENCY_RATES, ...parsed.commerce.currencyRates };
        }
      }
    } catch {
      // fallback
    }
    return CURRENCY_RATES;
  });

  const [currency, setCurrencyState] = useState(() => {
    try {
      const siteCache = localStorage.getItem('wearpeso_site_content_cache_v1');
      if (siteCache) {
        const parsed = JSON.parse(siteCache);
        const adminCurr = parsed?.identity?.baseCurrency || parsed?.integrations?.defaultCurrency || parsed?.identity?.defaultCurrency;
        if (adminCurr && CURRENCY_RATES[adminCurr]) return adminCurr;
      }
      const saved = localStorage.getItem('store_currency');
      if (saved && CURRENCY_RATES[saved]) return saved;
    } catch (e) {
      // fallback
    }
    return 'INR';
  });

  const [storeDefaultCurrency, setStoreDefaultCurrency] = useState('INR');
  const userOverriddenRef = useRef(false);

  // Sync with Firestore settings/site_content for live admin portal currency & exchange rate updates
  useEffect(() => {
    let unsubscribe = () => { };
    try {
      unsubscribe = cms.subscribeSiteContent(
        (liveData) => {
          if (liveData) {
            if (liveData?.commerce?.currencyRates && typeof liveData.commerce.currencyRates === 'object') {
              setCurrencyRates({ ...CURRENCY_RATES, ...liveData.commerce.currencyRates });
            }
            const adminCurr = liveData?.identity?.baseCurrency || liveData?.integrations?.defaultCurrency || liveData?.identity?.defaultCurrency;
            if (adminCurr && CURRENCY_RATES[adminCurr]) {
              setStoreDefaultCurrency(adminCurr);
              setCurrencyState(adminCurr);
              localStorage.setItem('store_currency', adminCurr);
            }
          }
        },
        (err) => {
          console.warn('LocalizationContext site_content sync warning:', err.message);
        }
      );
    } catch (err) {
      console.warn('LocalizationContext listener error:', err);
    }

    const handleSiteContentUpdate = (e) => {
      const updated = e?.detail;
      const adminCurr = updated?.identity?.baseCurrency || updated?.integrations?.defaultCurrency || updated?.identity?.defaultCurrency;
      if (adminCurr && CURRENCY_RATES[adminCurr]) {
        setStoreDefaultCurrency(adminCurr);
        setCurrencyState(adminCurr);
        localStorage.setItem('store_currency', adminCurr);
      }
    };
    window.addEventListener('wearpeso:site_content_updated', handleSiteContentUpdate);

    return () => {
      unsubscribe();
      window.removeEventListener('wearpeso:site_content_updated', handleSiteContentUpdate);
    };
  }, [cms]);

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
    if (currencyRates[curr]) {
      userOverriddenRef.current = true;
      setCurrencyState(curr);
      localStorage.setItem('store_currency', curr);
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
    const currData = currencyRates[currency] || currencyRates.USD || CURRENCY_RATES.USD;
    const converted = num * (Number(currData.rate) || 1);

    const formattedNum = converted.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    return `${currData.symbol} ${formattedNum}`;
  };

  // Raw numerical converted value for checkout/cart calculations
  const convertPrice = (amountInUSD) => {
    const num = Number(amountInUSD) || 0;
    const currData = currencyRates[currency] || currencyRates.USD || CURRENCY_RATES.USD;
    return num * (Number(currData.rate) || 1);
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
    availableCurrencies: Object.keys(currencyRates),
    currencyData: currencyRates[currency] || CURRENCY_RATES.USD,
    storeDefaultCurrency,
    storeCurrency: storeDefaultCurrency,
    baseCurrency: storeDefaultCurrency
  };

  return (
    <LocalizationContext.Provider value={value}>
      {children}
    </LocalizationContext.Provider>
  );
};
