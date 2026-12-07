import { db } from './client';
import {
  collection,
  getDocs,
  query,
  orderBy,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  where,
  onSnapshot,
  runTransaction
} from 'firebase/firestore';

export const FirestoreOrderRepository = {
  async placeOrder(orderData) {
    const newOrder = {
      ...orderData,
      status: orderData.status || 'pending',
      createdAt: new Date().toISOString()
    };

    const orderRef = doc(collection(db, 'orders'));

    // Execute atomic transaction for inventory deduction and order placement.
    // Never fall back to unguarded setDoc if the transaction fails.
    await runTransaction(db, async (transaction) => {
      const itemsToDeduct = [];

      if (Array.isArray(orderData.items)) {
        for (const item of orderData.items) {
          const productId = item.baseProductId || item.id;
          if (productId) {
            const productRef = doc(db, 'products', productId);
            const productSnap = await transaction.get(productRef);
            if (!productSnap.exists()) {
              throw new Error(`Product "${item.name || productId}" is no longer available.`);
            }
            const pData = productSnap.data();
            const currentStock = Number(pData.stock);
            const requestedQty = Number(item.quantity ?? item.qty) || 1;

            if (pData.stockStatus === 'outofstock' || (!isNaN(currentStock) && currentStock < requestedQty)) {
              const availableDisplay = isNaN(currentStock) ? 0 : currentStock;
              throw new Error(`Insufficient stock for "${pData.name || item.name || 'timepiece'}". Available: ${availableDisplay}, Requested: ${requestedQty}`);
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

      transaction.set(orderRef, newOrder);

      for (const deduction of itemsToDeduct) {
        transaction.update(deduction.ref, {
          stock: deduction.newStock,
          stockStatus: deduction.newStatus,
          updatedAt: new Date().toISOString()
        });
      }
    });

    return orderRef.id;
  },

  async fetchOrders(userId = null) {
    const q = userId
      ? query(collection(db, 'orders'), where('userId', '==', userId))
      : query(collection(db, 'orders'));
    const fetchPromise = getDocs(q);
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Network timeout: Unable to retrieve order archive.')), 10000)
    );
    const querySnapshot = await Promise.race([fetchPromise, timeoutPromise]);
    const orders = querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async getOrderById(id) {
    const docRef = doc(db, 'orders', id);
    const fetchPromise = getDoc(docRef);
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Network timeout: Unable to retrieve dispatch dossier. Please check your connection.')), 10000)
    );
    const docSnap = await Promise.race([fetchPromise, timeoutPromise]);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  },

  async updateOrderStatus(id, status) {
    const docRef = doc(db, 'orders', id);
    await updateDoc(docRef, { status, updatedAt: new Date().toISOString() });
  },

  async updateOrderDetails(id, details) {
    const docRef = doc(db, 'orders', id);
    await updateDoc(docRef, { ...details, updatedAt: new Date().toISOString() });
    return true;
  },

  async deleteOrder(id) {
    const docRef = doc(db, 'orders', id);
    try {
      const orderSnap = await getDoc(docRef);
      if (orderSnap.exists()) {
        const orderData = orderSnap.data();
        if (Array.isArray(orderData.items)) {
          const restorePromises = orderData.items.map(async (item) => {
            const productId = item.baseProductId || item.id;
            if (!productId) return;
            try {
              const productRef = doc(db, 'products', productId);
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
              console.warn(`Could not restore stock for item ${productId}:`, restoreErr);
            }
          });
          await Promise.allSettled(restorePromises);
        }
      }
    } catch (snapErr) {
      console.warn('Could not retrieve order for stock restoration:', snapErr);
    }

    await deleteDoc(docRef);
    return true;
  },

  subscribeAlerts({ onOrders, onProducts, onInquiries, onNewsletters }) {
    const ordersQuery = query(collection(db, 'orders'), where('status', '==', 'pending'));
    const unsubscribeOrders = onSnapshot(ordersQuery, (snapshot) => {
      onOrders(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const productsQuery = collection(db, 'products');
    const unsubscribeProducts = onSnapshot(productsQuery, (snapshot) => {
      onProducts(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const inquiriesQuery = query(collection(db, 'notifications'), where('type', '==', 'advisor_inquiry'));
    const unsubscribeInquiries = onSnapshot(
      inquiriesQuery,
      (snapshot) => {
        onInquiries(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => {
        // Ignore listener error on non-admin contexts
      }
    );

    let unsubscribeNewsletters = () => {};
    if (typeof onNewsletters === 'function') {
      const newslettersQuery = query(collection(db, 'notifications'), where('type', '==', 'newsletter_subscription'));
      unsubscribeNewsletters = onSnapshot(
        newslettersQuery,
        (snapshot) => {
          onNewsletters(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        () => {
          // Ignore listener error on non-admin contexts
        }
      );
    }

    return () => {
      unsubscribeOrders();
      unsubscribeProducts();
      unsubscribeInquiries();
      unsubscribeNewsletters();
    };
  }
};
