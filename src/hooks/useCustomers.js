import { useState, useEffect } from 'react';
import { useBackend } from '../core/context/BackendContext';
import toast from 'react-hot-toast';

export const useCustomers = () => {
    const { users: userRepo } = useBackend();
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCustomers = async () => {
        setLoading(true);
        try {
            const customersList = await userRepo.listCustomers();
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
            const id = await userRepo.addCustomer(newCustomer);
            toast.success("Client profile registered successfully");
            await fetchCustomers();
            return id;
        } catch (err) {
            toast.error("Failed to add customer: " + err.message);
            console.error("Error adding customer: ", err);
            throw err;
        }
    };

    const updateCustomer = async (id, customerData) => {
        try {
            await userRepo.updateCustomer(id, {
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
            await userRepo.updateCustomer(id, { role, updatedAt: new Date().toISOString() });
            toast.success(`Role updated to ${role.toUpperCase()}`);
            await fetchCustomers();
        } catch (err) {
            toast.error(err?.message || err || "An error occurred");
            console.error("Error updating customer role: ", err);
            throw err;
        }
    };

    const deleteCustomer = async (id) => {
        try {
            await userRepo.deleteCustomer(id);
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
