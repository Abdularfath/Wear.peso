import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, onSnapshot, doc, setDoc, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';

const DEFAULT_COUPONS = [
  {
    code: 'IMPERIAL20',
    discountType: 'percentage', // 'percentage' | 'fixed'
    discountValue: 20,
    minSpend: 300,
    maxDiscount: 500,
    description: 'Imperial 20% Reserve Discount',
    isActive: true,
    expiryDate: '2026-12-31'
  },
  {
    code: 'SULTAN50',
    discountType: 'fixed',
    discountValue: 50,
    minSpend: 250,
    maxDiscount: 50,
    description: 'AED 50 Sovereign Welcome Privilege',
    isActive: true,
    expiryDate: '2026-12-31'
  },
  {
    code: 'ROYAL10',
    discountType: 'percentage',
    discountValue: 10,
    minSpend: 150,
    maxDiscount: 200,
    description: '10% First Order Connoisseur Token',
    isActive: true,
    expiryDate: '2026-12-31'
  },
  {
    code: 'SULTAN10',
    discountType: 'percentage',
    discountValue: 10,
    minSpend: 100,
    maxDiscount: 200,
    description: '10% Sovereign Circle Welcome Voucher',
    isActive: true,
    expiryDate: '2026-12-31'
  }
];

export const useCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, 'coupons'));
      let list = querySnapshot.docs.map(d => ({ id: d.id, ...d.data() }));

      if (list.length === 0) {
        // Seed default coupons into Firestore if empty
        const seeded = [];
        for (const item of DEFAULT_COUPONS) {
          const docRef = doc(collection(db, 'coupons'));
          const payload = {
            ...item,
            createdAt: new Date().toISOString()
          };
          await setDoc(docRef, payload);
          seeded.push({ id: docRef.id, ...payload });
        }
        list = seeded;
      }

      setCoupons(list);
      setError(null);
    } catch (err) {
      console.warn("Could not fetch remote coupons, using default set:", err.message);
      setCoupons(DEFAULT_COUPONS.map((c, i) => ({ id: `default-${i}`, ...c })));
    } finally {
      setLoading(false);
    }
  };

  const addCoupon = async (couponData) => {
    try {
      const code = (couponData.code || '').trim().toUpperCase();
      if (!code) throw new Error("Coupon code is required");

      const existing = coupons.find(c => c.code === code);
      if (existing) throw new Error(`Coupon code '${code}' already exists`);

      const payload = {
        ...couponData,
        code,
        discountType: couponData.discountType || 'percentage',
        discountValue: parseFloat(couponData.discountValue) || 0,
        minSpend: parseFloat(couponData.minSpend) || 0,
        maxDiscount: parseFloat(couponData.maxDiscount) || 0,
        isActive: couponData.isActive !== false,
        expiryDate: couponData.expiryDate || '2026-12-31',
        createdAt: new Date().toISOString()
      };

      const docRef = await addDoc(collection(db, 'coupons'), payload);
      toast.success(`Coupon '${code}' created successfully`);
      await fetchCoupons();
      return docRef.id;
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  };

  const updateCoupon = async (id, updates) => {
    try {
      const payload = {
        ...updates,
        ...(updates.code ? { code: updates.code.trim().toUpperCase() } : {}),
        ...(updates.discountValue !== undefined ? { discountValue: parseFloat(updates.discountValue) || 0 } : {}),
        ...(updates.minSpend !== undefined ? { minSpend: parseFloat(updates.minSpend) || 0 } : {}),
        ...(updates.maxDiscount !== undefined ? { maxDiscount: parseFloat(updates.maxDiscount) || 0 } : {}),
        updatedAt: new Date().toISOString()
      };

      const docRef = doc(db, 'coupons', id);
      await updateDoc(docRef, payload);
      toast.success("Coupon updated successfully");
      await fetchCoupons();
      return true;
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  };

  const deleteCoupon = async (id) => {
    try {
      await deleteDoc(doc(db, 'coupons', id));
      setCoupons(prev => prev.filter(c => c.id !== id));
      toast.success("Coupon removed from vault");
      return true;
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  };

  const validateCoupon = (rawCode, cartTotal = 0) => {
    const code = (rawCode || '').trim().toUpperCase();
    if (!code) return { valid: false, message: 'Please enter a coupon code' };

    const coupon = coupons.find(c => c.code === code);
    if (!coupon) return { valid: false, message: `Promo code '${code}' is invalid` };

    if (!coupon.isActive) {
      return { valid: false, message: `Promo code '${code}' is no longer active` };
    }

    if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date(new Date().toDateString())) {
      return { valid: false, message: `Promo code '${code}' has expired` };
    }

    if (coupon.minSpend && cartTotal < coupon.minSpend) {
      return {
        valid: false,
        message: `Minimum order value of AED ${coupon.minSpend.toFixed(2)} required for code '${code}'`
      };
    }

    let discountAmount = 0;
    if (coupon.discountType === 'percentage') {
      discountAmount = (cartTotal * (coupon.discountValue || 0)) / 100;
      if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
        discountAmount = coupon.maxDiscount;
      }
    } else {
      discountAmount = Math.min(cartTotal, coupon.discountValue || 0);
    }

    return {
      valid: true,
      coupon,
      discountAmount: Math.round(discountAmount * 100) / 100,
      message: `Privilege unlocked: ${coupon.description || `${coupon.discountValue}${coupon.discountType === 'percentage' ? '%' : ' AED'} OFF`}`
    };
  };

  useEffect(() => {
    // 1. Initial seed check if empty
    fetchCoupons();

    // 2. Real-time snapshot listener so any coupon updates in /admin/storefront-settings
    // stream instantly across all browser tabs without needing page refresh
    const unsubscribe = onSnapshot(collection(db, 'coupons'), (snapshot) => {
      if (!snapshot.empty) {
        const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        setCoupons(list);
        setLoading(false);
      }
    }, (err) => {
      console.warn("Real-time coupon listener warning:", err);
    });

    return () => unsubscribe();
  }, []);

  return {
    coupons,
    loading,
    error,
    fetchCoupons,
    addCoupon,
    updateCoupon,
    deleteCoupon,
    validateCoupon
  };
};
