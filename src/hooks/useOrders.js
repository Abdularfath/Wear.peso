import { useState } from 'react';
import { db } from '../firebase';
import { collection, addDoc, getDocs, query, orderBy, getDoc, doc, updateDoc, deleteDoc, runTransaction } from 'firebase/firestore';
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
                status: orderData.status || 'pending',
                createdAt: new Date().toISOString()
            };

            const orderRef = doc(collection(db, 'orders'));

            // Execute atomic transaction for inventory deduction and order placement
            try {
                await runTransaction(db, async (transaction) => {
                    const itemsToDeduct = [];

                    if (Array.isArray(orderData.items)) {
                        // All transaction reads MUST happen before any transaction writes
                        for (const item of orderData.items) {
                            if (item.id) {
                                const productRef = doc(db, 'products', item.id);
                                const productSnap = await transaction.get(productRef);
                                if (productSnap.exists()) {
                                    const pData = productSnap.data();
                                    const currentStock = Number(pData.stock);
                                    const requestedQty = Number(item.quantity) || 1;
                                    
                                    if (!isNaN(currentStock) && currentStock < requestedQty) {
                                        throw new Error(`Insufficient stock for "${pData.name || item.name || 'timepiece'}". Available: ${currentStock}, Requested: ${requestedQty}`);
                                    }

                                    const newStock = Math.max(0, currentStock - requestedQty);
                                    const newStatus = newStock === 0 ? 'outofstock' : (pData.stockStatus || 'instock');
                                    itemsToDeduct.push({
                                        ref: productRef,
                                        newStock,
                                        newStatus
                                    });
                                }
                            }
                        }
                    }

                    // All transaction writes executed atomically
                    transaction.set(orderRef, newOrder);

                    for (const deduction of itemsToDeduct) {
                        transaction.update(deduction.ref, {
                            stock: deduction.newStock,
                            stockStatus: deduction.newStatus,
                            updatedAt: new Date().toISOString()
                        });
                    }
                });
            } catch (txErr) {
                // If the error was a real business logic stock depletion error, rethrow it immediately
                if (txErr.message && txErr.message.includes('Insufficient stock for')) {
                    throw txErr;
                }

                console.warn("Product inventory deduction transaction skipped due to database permissions. Placing order directly:", txErr?.message || txErr);
                // Fallback: Ensure the customer order is still securely and reliably registered
                const { setDoc } = await import('firebase/firestore');
                await setDoc(orderRef, newOrder);
            }

            return orderRef.id;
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
            let q;
            if (userId) {
                const { where } = await import('firebase/firestore');
                q = query(collection(db, 'orders'), where('userId', '==', userId));
            } else {
                q = query(collection(db, 'orders'));
            }
            const fetchPromise = getDocs(q);
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error("Network timeout: Unable to retrieve order archive.")), 4000)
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
