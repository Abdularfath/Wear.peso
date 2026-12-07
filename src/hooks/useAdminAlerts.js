import { useState, useEffect } from 'react';
import { useBackend } from '../core/context/BackendContext';

const getTimeString = (date) => {
    return new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: 'numeric',
        hour12: true
    }).format(date);
};

export const useAdminAlerts = () => {
    const { orders: orderRepo } = useBackend();
    const [alerts, setAlerts] = useState([]);

    useEffect(() => {
        let currentAlerts = {
            orders: [],
            products: [],
            inquiries: [],
            newsletters: []
        };

        const updateAlerts = () => {
            const merged = [...currentAlerts.orders, ...currentAlerts.products, ...currentAlerts.inquiries, ...currentAlerts.newsletters];
            merged.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            setAlerts(merged);
        };

        const unsubscribe = orderRepo.subscribeAlerts({
            onOrders: (orders) => {
                currentAlerts.orders = orders.map((data) => {
                    const date = new Date(data.createdAt || Date.now());
                    return {
                        id: `order-${data.id}`,
                        type: 'order',
                        title: 'New Pending Order',
                        message: `Order #${data.id.slice(-5).toUpperCase()} requires fulfillment.`,
                        timestamp: date.toISOString(),
                        time: getTimeString(date)
                    };
                });
                updateAlerts();
            },
            onProducts: (products) => {
                const productAlerts = [];
                products.forEach((data) => {
                    const threshold = parseInt(data.minimumStockAlert) || 5;
                    if (data.status !== 'inactive' && data.stock <= threshold) {
                        const date = new Date(data.updatedAt || Date.now());
                        productAlerts.push({
                            id: `product-${data.id}`,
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
            },
            onInquiries: (inquiries) => {
                currentAlerts.inquiries = inquiries
                    .map((data) => {
                        if (data.status === 'resolved') return null;
                        const date = new Date(data.createdAt || Date.now());
                        return {
                            id: `inquiry-${data.id}`,
                            type: 'inquiry',
                            title: data.title || 'Advisor Consultation Request',
                            message: `${data.clientName || 'Client'} requested consultation${data.advisorName ? ` with ${data.advisorName}` : ''}.`,
                            timestamp: date.toISOString(),
                            time: getTimeString(date)
                        };
                    })
                    .filter(Boolean);
                updateAlerts();
            },
            onNewsletters: (newsletters) => {
                currentAlerts.newsletters = newsletters
                    .map((data) => {
                        if (data.read === true) return null;
                        const date = new Date(data.createdAt || Date.now());
                        return {
                            id: `newsletter-${data.id}`,
                            type: 'newsletter',
                            title: 'New Newsletter Subscriber',
                            message: data.message || `New Newsletter Subscriber: ${data.email || 'Unknown'}`,
                            timestamp: date.toISOString(),
                            time: getTimeString(date)
                        };
                    })
                    .filter(Boolean);
                updateAlerts();
            }
        });

        return () => unsubscribe();
    }, [orderRepo]);

    const dismissAlert = (id) => {
        setAlerts(prev => (prev || []).filter(a => a.id !== id));
    };

    const markAlertAsRead = () => {
        // Handled locally via cache in AdminLayout
    };

    const safeAlerts = alerts || [];

    return {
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
};
