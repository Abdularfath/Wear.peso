import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, doc, getDocs, addDoc, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export const useAddresses = () => {
    const { currentUser } = useAuth();
    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchAddresses = async () => {
        if (!currentUser) return;
        setLoading(true);
        try {
            const querySnapshot = await getDocs(collection(db, 'users', currentUser.uid, 'addresses'));
            const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            // sort by default first
            data.sort((a, b) => (b.isDefault === true ? 1 : 0) - (a.isDefault === true ? 1 : 0));
            setAddresses(data);
        } catch (err) {
            toast.error(err?.message || err || "An error occurred");
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAddresses();
    }, [currentUser]);

    const addAddress = async (addressData) => {
        if (!currentUser) throw new Error("Not authenticated");
        try {
            // If it's the first address, or isDefault is true, handle default setting
            const isFirst = addresses.length === 0;
            const isDefault = isFirst || addressData.isDefault;
            
            const newAddress = { ...addressData, isDefault, createdAt: new Date().toISOString() };

            if (isDefault && addresses.length > 0) {
                const batch = writeBatch(db);
                addresses.forEach(addr => {
                    if (addr.isDefault) {
                        batch.update(doc(db, 'users', currentUser.uid, 'addresses', addr.id), { isDefault: false });
                    }
                });
                
                const newDocRef = doc(collection(db, 'users', currentUser.uid, 'addresses'));
                batch.set(newDocRef, newAddress);
                await batch.commit();
                
                await fetchAddresses(); // Refresh to get correct defaults
                return newDocRef.id;
            } else {
                const docRef = await addDoc(collection(db, 'users', currentUser.uid, 'addresses'), newAddress);
                setAddresses(prev => [...prev, { id: docRef.id, ...newAddress }]);
                return docRef.id;
            }
        } catch (err) {
            toast.error(err?.message || err || "An error occurred");
            throw err;
        }
    };

    const updateAddress = async (id, updates) => {
        if (!currentUser) throw new Error("Not authenticated");
        try {
            if (updates.isDefault) {
                const batch = writeBatch(db);
                addresses.forEach(addr => {
                    if (addr.isDefault && addr.id !== id) {
                        batch.update(doc(db, 'users', currentUser.uid, 'addresses', addr.id), { isDefault: false });
                    }
                });
                batch.update(doc(db, 'users', currentUser.uid, 'addresses', id), updates);
                await batch.commit();
                await fetchAddresses();
            } else {
                await updateDoc(doc(db, 'users', currentUser.uid, 'addresses', id), updates);
                setAddresses(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
            }
            return true;
        } catch (err) {
            toast.error(err?.message || err || "An error occurred");
            throw err;
        }
    };

    const deleteAddress = async (id) => {
        if (!currentUser) throw new Error("Not authenticated");
        try {
            await deleteDoc(doc(db, 'users', currentUser.uid, 'addresses', id));
            setAddresses(prev => prev.filter(a => a.id !== id));
            return true;
        } catch (err) {
            toast.error(err?.message || err || "An error occurred");
            throw err;
        }
    };
    
    const setDefaultAddress = async (id) => {
        return updateAddress(id, { isDefault: true });
    };

    return { addresses, loading, error, addAddress, updateAddress, deleteAddress, setDefaultAddress, refreshAddresses: fetchAddresses };
};
