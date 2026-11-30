import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, doc, updateDoc, deleteDoc, addDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';

export const useCustomers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCustomers = async () => {
        setLoading(true);
        try {
            const querySnapshot = await getDocs(collection(db, 'users'));
            const customersList = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setCustomers(customersList);
            setError(null);
        } catch (err) {
            toast.error(err?.message || err || "An error occurred");
            console.error("Error fetching customers: ", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const addCustomer = async (customerData) => {
        try {
            if (!customerData.email) throw new Error("Customer email is required");
            const newCustomer = {
                ...customerData,
                email: customerData.email.trim().toLowerCase(),
                role: customerData.role || 'customer',
                vipTier: customerData.vipTier || 'Standard',
                createdAt: new Date().toISOString()
            };
            const docRef = await addDoc(collection(db, 'users'), newCustomer);
            toast.success("Client profile registered successfully");
            await fetchCustomers();
            return docRef.id;
        } catch (err) {
            toast.error("Failed to add customer: " + err.message);
            console.error("Error adding customer: ", err);
            throw err;
        }
    };

    const updateCustomer = async (id, customerData) => {
        try {
            const docRef = doc(db, 'users', id);
            await updateDoc(docRef, {
                ...customerData,
                updatedAt: new Date().toISOString()
            });
            toast.success("Customer profile updated successfully");
            await fetchCustomers();
            return true;
        } catch (err) {
            toast.error("Failed to update customer: " + err.message);
            console.error("Error updating customer: ", err);
            throw err;
        }
    };

    const updateCustomerRole = async (id, role) => {
        try {
            const docRef = doc(db, 'users', id);
            await updateDoc(docRef, { role, updatedAt: new Date().toISOString() });
            toast.success(`Role updated to ${role.toUpperCase()}`);
            await fetchCustomers(); // Refresh list
        } catch (err) {
            toast.error(err?.message || err || "An error occurred");
            console.error("Error updating customer role: ", err);
            throw err;
        }
    };

    const deleteCustomer = async (id) => {
        try {
            await deleteDoc(doc(db, 'users', id));
            setCustomers(prev => prev.filter(c => c.id !== id));
            toast.success("Customer removed from registry");
        } catch (err) {
            toast.error(err?.message || err || "An error occurred");
            console.error("Error deleting customer: ", err);
            throw err;
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    return {
        customers,
        loading,
        error,
        fetchCustomers,
        addCustomer,
        updateCustomer,
        updateCustomerRole,
        deleteCustomer
    };
};
