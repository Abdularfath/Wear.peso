import { db } from './client';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';

export const FirestoreCmsRepository = {
  // ---------------- SITE CONTENT ----------------
  async getSiteContent() {
    const snap = await getDoc(doc(db, 'settings', 'site_content'));
    return snap.exists() ? snap.data() : null;
  },

  subscribeSiteContent(onData, onError) {
    return onSnapshot(
      doc(db, 'settings', 'site_content'),
      (snap) => {
        onData(snap.exists() ? snap.data() : null);
      },
      (err) => {
        if (onError) onError(err);
      }
    );
  },

  async saveSiteContent(data, merge = true) {
    await setDoc(doc(db, 'settings', 'site_content'), data, merge ? { merge: true } : undefined);
  },

  // ---------------- STOREFRONT SETTINGS ----------------
  async getStorefrontSettings() {
    const snap = await getDoc(doc(db, 'settings', 'storefront'));
    return snap.exists() ? snap.data() : null;
  },

  async saveStorefrontSettings(data) {
    await setDoc(doc(db, 'settings', 'storefront'), data, { merge: true });
  },

  // ---------------- MASTER STORE CONFIG ----------------
  async getMasterStoreConfig() {
    const snap = await getDoc(doc(db, 'storefront_settings', 'default'));
    return snap.exists() ? snap.data() : null;
  },

  async saveMasterStoreConfig(masterStoreConfig) {
    await setDoc(doc(db, 'storefront_settings', 'default'), { masterStoreConfig }, { merge: true });
  },

  // ---------------- COUPONS ----------------
  async listCoupons() {
    const querySnapshot = await getDocs(collection(db, 'coupons'));
    return querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  },

  async seedCoupons(defaultCoupons = []) {
    const seeded = [];
    for (const item of defaultCoupons) {
      const docRef = doc(collection(db, 'coupons'));
      const payload = { ...item, createdAt: new Date().toISOString() };
      await setDoc(docRef, payload);
      seeded.push({ id: docRef.id, ...payload });
    }
    return seeded;
  },

  async addCoupon(payload) {
    const docRef = await addDoc(collection(db, 'coupons'), payload);
    return docRef.id;
  },

  async updateCoupon(id, payload) {
    await updateDoc(doc(db, 'coupons', id), payload);
  },

  async deleteCoupon(id) {
    await deleteDoc(doc(db, 'coupons', id));
  },

  subscribeCoupons(onData, onError) {
    return onSnapshot(
      collection(db, 'coupons'),
      (snapshot) => {
        if (!snapshot.empty) {
          onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      },
      (err) => {
        if (onError) onError(err);
      }
    );
  }
};
