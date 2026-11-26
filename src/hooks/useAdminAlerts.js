import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';

const getTimeString = (date) => {
    return new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: 'numeric',
        hour12: true
    }).format(date);
};

export const useAdminAlerts = () => {
    const [alerts, setAlerts] = useState([]);
    
    useEffect(() => {
        let currentAlerts = {
            orders: [],
            products: [],
            inquiries: []
        };
        
        const updateAlerts = () => {
            const merged = [...currentAlerts.orders, ...currentAlerts.products, ...currentAlerts.inquiries];
            merged.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            setAlerts(merged);
        };

        // Listen for pending orders
        const ordersQuery = query(collection(db, 'orders'), where('status', '==', 'pending'));
        const unsubscribeOrders = onSnapshot(ordersQuery, (snapshot) => {
            const orderAlerts = snapshot.docs.map(doc => {
                const data = doc.data();
                const date = new Date(data.createdAt || Date.now());
                
                return {
                    id: `order-${doc.id}`,
                    type: 'order',
                    title: 'New Pending Order',
                    message: `Order #${doc.id.slice(-5).toUpperCase()} requires fulfillment.`,
                    timestamp: date.toISOString(),
                    time: getTimeString(date)
                };
            });
            currentAlerts.orders = orderAlerts;
            updateAlerts();
        });

        // Listen for all products to filter low stock locally
        const productsQuery = collection(db, 'products');
        const unsubscribeProducts = onSnapshot(productsQuery, (snapshot) => {
            const productAlerts = [];
            snapshot.docs.forEach(doc => {
                const data = doc.data();
                const threshold = parseInt(data.minimumStockAlert) || 5;
                if (data.status !== 'inactive' && data.stock <= threshold) {
                    const date = new Date(data.updatedAt || Date.now());
                    
                    productAlerts.push({
                        id: `product-${doc.id}`,
                        type: 'stock',
                        title: data.stock === 0 ? 'Out of Stock' : 'Low Stock Alert',
                        message: `${data.name} has ${data.stock} units remaining.`,
                        timestamp: date.toISOString(),
                        time: getTimeString(date)
                    });
                }
            });
            currentAlerts.products = productAlerts;
            updateAlerts();
        });

        // Listen for incoming advisor consultation inquiries
        const inquiriesQuery = query(collection(db, 'notifications'), where('type', '==', 'advisor_inquiry'));
        const unsubscribeInquiries = onSnapshot(
            inquiriesQuery,
            (snapshot) => {
                const inquiryAlerts = snapshot.docs
                    .map((d) => {
                        const data = d.data();
                        if (data.status === 'resolved') return null;
                        const date = new Date(data.createdAt || Date.now());
                        return {
                            id: `inquiry-${d.id}`,
                            type: 'inquiry',
                            title: data.title || 'Advisor Consultation Request',
                            message: `${data.clientName || 'Client'} requested consultation${data.advisorName ? ` with ${data.advisorName}` : ''}.`,
                            timestamp: date.toISOString(),
                            time: getTimeString(date)
                        };
                    })
                    .filter(Boolean);
                currentAlerts.inquiries = inquiryAlerts;
                updateAlerts();
            },
            () => {
                // Ignore listener error on non-admin contexts
            }
        );

        return () => {
            unsubscribeOrders();
            unsubscribeProducts();
            unsubscribeInquiries();
        };
    }, []);

    const dismissAlert = (id) => {
        setAlerts(prev => (prev || []).filter(a => a.id !== id));
    };

    const markAlertAsRead = (id) => {
        // Handled locally via cache in AdminLayout
    };

    const safeAlerts = alerts || [];

    // Return object with iterable fallback for maximum interoperability
    const result = {
        alerts: safeAlerts,
        unreadCount: safeAlerts.length,
        dismissAlert,
        markAlertAsRead,
        length: safeAlerts.length,
        filter: (...args) => safeAlerts.filter(...args),
        map: (...args) => safeAlerts.map(...args),
        forEach: (...args) => safeAlerts.forEach(...args),
        [Symbol.iterator]() {
            return safeAlerts[Symbol.iterator]();
        }
    };

    return result;
};
