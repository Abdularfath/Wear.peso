import { useState } from 'react';
import { db } from '../firebase';
import { collection, addDoc, getDocs, query, orderBy, getDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';

export const useOrders = () => {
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
            const newOrder = {
                ...orderData,
                status: 'pending',
                createdAt: new Date().toISOString()
            };
            const savePromise = addDoc(collection(db, 'orders'), newOrder);
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error("Network timeout: Failed to connect to server. Please check your connection.")), 4000)
            );
            const docRef = await Promise.race([savePromise, timeoutPromise]);

            // Deduct stock for each purchased item in Firestore
            if (Array.isArray(orderData.items)) {
                const deductionPromises = orderData.items.map(async (item) => {
                    if (!item.id) return;
                    try {
                        const productRef = doc(db, 'products', item.id);
                        const productSnap = await getDoc(productRef);
                        if (productSnap.exists()) {
                            const pData = productSnap.data();
                            const currentStock = Number(pData.stock);
                            if (!isNaN(currentStock)) {
                                const purchasedQty = Number(item.quantity) || 1;
                                const newStock = Math.max(0, currentStock - purchasedQty);
                                const newStatus = newStock === 0 ? 'outofstock' : (pData.stockStatus || 'instock');
                                await updateDoc(productRef, {
                                    stock: newStock,
                                    stockStatus: newStatus,
                                    updatedAt: new Date().toISOString()
                                });
                            }
                        }
                    } catch (stockErr) {
                        console.warn(`Could not update stock for product ${item.id}:`, stockErr);
                    }
                });
                await Promise.allSettled(deductionPromises);
            }

            return docRef.id;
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
            const offlineErr = new Error("Network connection is offline. Unable to retrieve royal dispatch archive.");
            toast.error(offlineErr.message);
            setError(offlineErr.message);
            setLoading(false);
            throw offlineErr;
        }
        try {
            let q;
            if (userId) {
                const { where } = await import('firebase/firestore');
                q = query(collection(db, 'orders'), where('userId', '==', userId));
            } else {
                q = query(collection(db, 'orders'));
            }
            const fetchPromise = getDocs(q);
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error("Network timeout: Unable to retrieve royal dispatch archive.")), 4000)
            );
            const querySnapshot = await Promise.race([fetchPromise, timeoutPromise]);
            const orders = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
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
            const docRef = doc(db, 'orders', id);
            const fetchPromise = getDoc(docRef);
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error("Network timeout: Unable to retrieve dispatch dossier. Please check your connection.")), 4000)
            );
            const docSnap = await Promise.race([fetchPromise, timeoutPromise]);
            if (docSnap.exists()) {
                return { id: docSnap.id, ...docSnap.data() };
            }
            return null;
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
            const docRef = doc(db, 'orders', id);
            await updateDoc(docRef, { status, updatedAt: new Date().toISOString() });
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
            const docRef = doc(db, 'orders', id);
            await updateDoc(docRef, { ...details, updatedAt: new Date().toISOString() });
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
            const docRef = doc(db, 'orders', id);
            
            // Restore inventory stock for deleted consignment items
            try {
                const orderSnap = await getDoc(docRef);
                if (orderSnap.exists()) {
                    const orderData = orderSnap.data();
                    if (Array.isArray(orderData.items)) {
                        const restorePromises = orderData.items.map(async (item) => {
                            if (!item.id) return;
                            try {
                                const productRef = doc(db, 'products', item.id);
                                const productSnap = await getDoc(productRef);
                                if (productSnap.exists()) {
                                    const pData = productSnap.data();
                                    const currentStock = Number(pData.stock);
                                    if (!isNaN(currentStock)) {
                                        const returnedQty = Number(item.quantity) || 1;
                                        const newStock = currentStock + returnedQty;
                                        await updateDoc(productRef, {
                                            stock: newStock,
                                            stockStatus: newStock > 0 ? 'instock' : 'outofstock',
                                            updatedAt: new Date().toISOString()
                                        });
                                    }
                                }
                            } catch (restoreErr) {
                                console.warn(`Could not restore stock for item ${item.id}:`, restoreErr);
                            }
                        });
                        await Promise.allSettled(restorePromises);
                    }
                }
            } catch (snapErr) {
                console.warn("Could not retrieve order for stock restoration:", snapErr);
            }

            await deleteDoc(docRef);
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
