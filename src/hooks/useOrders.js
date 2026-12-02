import { useState } from 'react';
import toast from 'react-hot-toast';
import { useBackend } from '../core/context/BackendContext';

export const useOrders = () => {
    const { orders: orderRepo } = useBackend();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const placeOrder = async (orderData) => {
        setLoading(true);
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            setLoading(false);
            const offlineErr = new Error("Failed to place order: Network connection is offline.");
            setError(offlineErr.message);
            throw offlineErr;
        }
        try {
            return await orderRepo.placeOrder(orderData);
        } catch (err) {
            console.error("Error placing order: ", err);
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const fetchOrders = async (userId = null) => {
        setLoading(true);
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            const offlineErr = new Error("Network connection is offline. Unable to retrieve order archive.");
            toast.error(offlineErr.message);
            setError(offlineErr.message);
            setLoading(false);
            throw offlineErr;
        }
        try {
            return await orderRepo.fetchOrders(userId);
        } catch (err) {
            toast.error(err?.message || err || "An error occurred");
            console.error("Error fetching orders: ", err);
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const getOrderById = async (id) => {
        setLoading(true);
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            setLoading(false);
            const offlineErr = new Error("Network connection is offline. Unable to retrieve dispatch dossier.");
            setError(offlineErr.message);
            throw offlineErr;
        }
        try {
            return await orderRepo.getOrderById(id);
        } catch (err) {
            console.error("Error fetching order: ", err);
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updateOrderStatus = async (id, status) => {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            const offlineErr = new Error("Network connection is offline. Failed to update status.");
            setError(offlineErr.message);
            throw offlineErr;
        }
        try {
            await orderRepo.updateOrderStatus(id, status);
        } catch (err) {
            console.error("Error updating order: ", err);
            setError(err.message);
            throw err;
        }
    };

    const updateOrderDetails = async (id, details) => {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            const offlineErr = new Error("Network connection is offline. Failed to update consignment details.");
            setError(offlineErr.message);
            throw offlineErr;
        }
        try {
            await orderRepo.updateOrderDetails(id, details);
            toast.success("Consignment details updated successfully");
            return true;
        } catch (err) {
            console.error("Error updating order details: ", err);
            setError(err.message);
            toast.error("Failed to update order details: " + err.message);
            throw err;
        }
    };

    const deleteOrder = async (id) => {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            const offlineErr = new Error("Network connection is offline. Failed to delete consignment.");
            setError(offlineErr.message);
            throw offlineErr;
        }
        try {
            await orderRepo.deleteOrder(id);
            toast.success("Consignment removed from records");
            return true;
        } catch (err) {
            console.error("Error deleting order: ", err);
            setError(err.message);
            toast.error("Failed to delete order: " + err.message);
            throw err;
        }
    };

    return {
        placeOrder,
        fetchOrders,
        getOrderById,
        updateOrderStatus,
        updateOrderDetails,
        deleteOrder,
        loading,
        error
    };
};
