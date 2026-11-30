import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';

const DEFAULT_SETTINGS = {
  bannerBadge: 'CURATED ALLOCATION',
  bannerTitle: 'Master Horological Atelier & Private Vault',
  bannerDescription: 'Certified mechanical timepieces inspected and regulated by master horologists.',
  dealProductId: '',
  dealPrice: 0,
  originalPrice: 0,
  soldCount: 0,
  remainingCount: 0,
  couponCode: 'WELCOME10',
  discountPercentage: '10% OFF',
  countdownHours: 24,
  countdownMinutes: 0,
  countdownSeconds: 0,
  tickerAnnouncement: 'COMPLIMENTARY INSURED COURIER TRANSIT ACROSS ALL ORDERS',
  isTickerActive: true,
  freeShippingThreshold: 1000,
  isChilledTransitActive: false,
  chilledTransitFee: 0,
  chilledTransitDeductionAmount: 0,
  isComplimentaryGiftActive: true,
  complimentaryGiftThreshold: 1000,
  complimentaryGiftName: 'Horology Care Kit & Travel Pouch',
  vipHotline: '+1 (800) 000-0000',
  whatsappNumber: '+1 800 000 0000',
  conciergeEmail: 'concierge@zsw-watches.com',
  flagshipAddress: '1528 Walnut Street, Philadelphia, PA 19102',
  productShippingNotice: 'Complimentary insured overnight express delivery.',
  curatedPairingProductIds: [],
  wishlistPairingProductIds: [],
  sommelierName: 'Antoine Renaud',
  sommelierTitle: 'Head of Technical Diagnostics',
  sommelierAvatarUrl: '',
  instagramUrl: 'https://instagram.com/yourstore',
  facebookUrl: 'https://facebook.com/yourstore',
  twitterUrl: 'https://x.com/yourstore',
  isBannerActive: false,
  boutiqueSalons: [],
  conciergePackages: [],
  giftBoxWaxSealPrice: 0,
  giftBoxCoffrets: [],
  giftBoxConfections: [],
  homepageCategoryTiles: [],
  navigationBarItems: []
};

export const useStorefrontSettings = () => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const docRef = doc(db, 'settings', 'storefront');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setSettings({
          ...DEFAULT_SETTINGS,
          ...data,
          boutiqueSalons: Array.isArray(data.boutiqueSalons) ? data.boutiqueSalons : [],
          conciergePackages: Array.isArray(data.conciergePackages) ? data.conciergePackages : [],
          giftBoxCoffrets: Array.isArray(data.giftBoxCoffrets) ? data.giftBoxCoffrets : [],
          giftBoxConfections: Array.isArray(data.giftBoxConfections) ? data.giftBoxConfections : [],
          homepageCategoryTiles: Array.isArray(data.homepageCategoryTiles) ? data.homepageCategoryTiles : [],
          navigationBarItems: Array.isArray(data.navigationBarItems) ? data.navigationBarItems : []
        });
      } else {
        setSettings(DEFAULT_SETTINGS);
      }
    } catch (err) {
      console.warn('Using default storefront settings:', err.message);
      setSettings(DEFAULT_SETTINGS);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings) => {
    try {
      setSaving(true);
      const docRef = doc(db, 'settings', 'storefront');
      const merged = { ...settings, ...newSettings, updatedAt: new Date().toISOString() };
      await setDoc(docRef, merged, { merge: true });
      setSettings(merged);
      toast.success('Storefront settings updated successfully');
      return true;
    } catch (err) {
      console.error('Error updating storefront settings:', err);
      toast.error('Failed to update storefront settings: ' + err.message);
      throw err;
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return {
    settings,
    loading,
    saving,
    fetchSettings,
    updateSettings
  };
};
