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
  query,
  where,
  writeBatch
} from 'firebase/firestore';

export const FirestoreUserRepository = {
  async resolveUserProfile(user) {
    const docRef = doc(db, 'users', user.uid);
    const docSnap = await getDoc(docRef);
    let profileData = null;
    let role = null;

    if (docSnap.exists()) {
      profileData = docSnap.data();
      role = profileData.role;
    } else if (user.email) {
      try {
        const q = query(collection(db, 'users'), where('email', '==', user.email));
        const querySnap = await getDocs(q);
        if (!querySnap.empty) {
          profileData = querySnap.docs[0].data();
          role = profileData.role;
          await setDoc(docRef, { ...profileData, uid: user.uid }, { merge: true });
        }
      } catch (e) {
        console.warn('Email lookup fallback error:', e);
      }
    }

    if (!role) {
      role = 'customer';
      profileData = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || 'Customer',
        role: 'customer',
        createdAt: new Date().toISOString()
      };
      try {
        await setDoc(docRef, profileData, { merge: true });
      } catch {
        // ignore
      }
    }

    return { role, profileData };
  },

  async upsertUserDoc(uid, data) {
    await setDoc(doc(db, 'users', uid), data, { merge: true });
  },

  async getUserDoc(uid) {
    const docSnap = await getDoc(doc(db, 'users', uid));
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
  },

  async findUserByPhone(fullPhone, rawPhone) {
    const q1 = query(collection(db, 'users'), where('phone', '==', fullPhone));
    const snap1 = await getDocs(q1);
    if (!snap1.empty) {
      return { id: snap1.docs[0].id, ...snap1.docs[0].data() };
    }
    if (rawPhone) {
      const q2 = query(collection(db, 'users'), where('rawPhone', '==', String(rawPhone).trim()));
      const snap2 = await getDocs(q2);
      if (!snap2.empty) {
        return { id: snap2.docs[0].id, ...snap2.docs[0].data() };
      }
    }
    return null;
  },

  async listCustomers() {
    const querySnapshot = await getDocs(collection(db, 'users'));
    return querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  },

  async addCustomer(newCustomer) {
    const docRef = await addDoc(collection(db, 'users'), newCustomer);
    return docRef.id;
  },

  async updateCustomer(id, data) {
    await updateDoc(doc(db, 'users', id), data);
  },

  async deleteCustomer(id) {
    await deleteDoc(doc(db, 'users', id));
  },

  async listAddresses(uid) {
    const querySnapshot = await getDocs(collection(db, 'users', uid, 'addresses'));
    const data = querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    data.sort((a, b) => (b.isDefault === true ? 1 : 0) - (a.isDefault === true ? 1 : 0));
    return data;
  },

  async addAddress(uid, newAddress, existingAddresses = []) {
    if (newAddress.isDefault && existingAddresses.length > 0) {
      const batch = writeBatch(db);
      existingAddresses.forEach((addr) => {
        if (addr.isDefault) {
          batch.update(doc(db, 'users', uid, 'addresses', addr.id), { isDefault: false });
        }
      });
      const newDocRef = doc(collection(db, 'users', uid, 'addresses'));
      batch.set(newDocRef, newAddress);
      await batch.commit();
      return { id: newDocRef.id, needsRefresh: true };
    }
    const docRef = await addDoc(collection(db, 'users', uid, 'addresses'), newAddress);
    return { id: docRef.id, needsRefresh: false };
  },

  async updateAddress(uid, id, updates, existingAddresses = []) {
    if (updates.isDefault) {
      const batch = writeBatch(db);
      existingAddresses.forEach((addr) => {
        if (addr.isDefault && addr.id !== id) {
          batch.update(doc(db, 'users', uid, 'addresses', addr.id), { isDefault: false });
        }
      });
      batch.update(doc(db, 'users', uid, 'addresses', id), updates);
      await batch.commit();
      return { needsRefresh: true };
    }
    await updateDoc(doc(db, 'users', uid, 'addresses', id), updates);
    return { needsRefresh: false };
  },

  async deleteAddress(uid, id) {
    await deleteDoc(doc(db, 'users', uid, 'addresses', id));
  },

  async getSyncedList(uid, subcollection) {
    const snap = await getDoc(doc(db, 'users', uid, subcollection, 'default'));
    if (!snap.exists()) return { exists: false, items: null, updatedAtMs: 0 };
    const data = snap.data();
    return {
      exists: true,
      items: Array.isArray(data?.items) ? data.items : [],
      updatedAtMs: Number(data?.updatedAtMs) || 0
    };
  },

  async setSyncedList(uid, subcollection, payload) {
    await setDoc(doc(db, 'users', uid, subcollection, 'default'), payload, { merge: true });
  }
};
