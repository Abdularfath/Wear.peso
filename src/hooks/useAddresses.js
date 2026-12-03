import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useBackend } from '../core/context/BackendContext';
import toast from 'react-hot-toast';

export const useAddresses = () => {
    const { currentUser } = useAuth();
    const { users: userRepo } = useBackend();
    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchAddresses = async () => {
        if (!currentUser) {
            setAddresses([]);
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const data = await userRepo.listAddresses(currentUser.uid);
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
            const isFirst = addresses.length === 0;
            const isDefault = isFirst || addressData.isDefault;
            const newAddress = { ...addressData, isDefault, createdAt: new Date().toISOString() };

            const { id, needsRefresh } = await userRepo.addAddress(currentUser.uid, newAddress, addresses);
            if (needsRefresh) {
                await fetchAddresses();
            } else {
                setAddresses(prev => [...prev, { id, ...newAddress }]);
            }
            return id;
        } catch (err) {
            toast.error(err?.message || err || "An error occurred");
            throw err;
        }
    };

    const updateAddress = async (id, updates) => {
        if (!currentUser) throw new Error("Not authenticated");
        try {
            const { needsRefresh } = await userRepo.updateAddress(currentUser.uid, id, updates, addresses);
            if (needsRefresh) {
                await fetchAddresses();
            } else {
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
            await userRepo.deleteAddress(currentUser.uid, id);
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
