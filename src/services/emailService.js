/**
 * Unified Email & Notification Service for The 1916 Company / ZSW Webstore
 * 
 * Supports:
 * 1. Firestore 'mail' collection queue (Firebase "Trigger Email" extension standard)
 * 2. In-App notifications synchronized with Admin Bell Alerts
 * 3. Asynchronous, failsafe execution: checkout and fulfillment flows NEVER break on network latency or SMTP downtime
 * 
 * Note: Low-stock email notifications are strictly omitted per system specification.
 */

import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { 
  generateCustomerOrderConfirmationEmail, 
  generateAdminOrderAlertEmail, 
  generateCustomerStatusUpdateEmail 
} from '../templates/emailTemplates';

/**
 * Dispatches both Customer Order Confirmation and Admin Dispatch Alert emails
 * @param {Object} params
 * @param {Object} params.order - The completed order document payload
 * @param {Object} params.storeConfig - Current active store configuration
 * @returns {Promise<Object>} Execution status summary
 */
export const sendOrderEmails = async ({ order, storeConfig = {} }) => {
  if (!order) {
    console.warn('[EmailService] Order payload missing; skipping notification dispatch.');
    return { success: false, reason: 'No order data provided' };
  }

  const results = {
    customerEmail: null,
    adminEmail: null,
    mailQueueDocs: [],
    inAppNotification: null
  };

  const notificationsConfig = storeConfig?.notifications || {};
  const integrationsConfig = storeConfig?.integrations || {};

  const enableCustomerReceipts = notificationsConfig.enableCustomerReceipts !== false;
  const enableAdminOrderAlerts = notificationsConfig.enableAdminOrderAlerts !== false;
  
  const adminEmail = (
    notificationsConfig.adminNotificationEmail || 
    integrationsConfig.adminNotificationEmail || 
    integrationsConfig.adminEmail || 
    storeConfig?.identity?.contactEmail || 
    "admin@the1916company.com"
  ).trim();

  const customerEmail = (order.customerEmail || order.customerInfo?.email || "").trim();

  // 1. Enqueue Customer Receipt in Firestore /mail
  if (enableCustomerReceipts && customerEmail) {
    try {
      const template = generateCustomerOrderConfirmationEmail(order, storeConfig);
      const mailDoc = {
        to: [customerEmail],
        message: {
          subject: template.subject,
          html: template.html,
          text: template.text
        },
        metadata: {
          orderId: order.id || order.orderId || 'NEW',
          type: 'customer_order_confirmation',
          createdAt: new Date().toISOString()
        }
      };

      const docRef = await addDoc(collection(db, 'mail'), mailDoc);
      results.mailQueueDocs.push(docRef.id);
      results.customerEmail = { sent: true, docId: docRef.id, recipient: customerEmail };
      console.log(`[EmailService] Customer receipt enqueued for ${customerEmail} (ID: ${docRef.id})`);
    } catch (err) {
      console.warn('[EmailService] Failed to enqueue customer order email:', err?.message || err);
      results.customerEmail = { sent: false, error: err?.message };
    }
  } else if (!customerEmail) {
    console.log('[EmailService] No customer email provided for order confirmation receipt.');
  }

  // 2. Enqueue Executive Admin Alert in Firestore /mail
  if (enableAdminOrderAlerts && adminEmail) {
    try {
      const template = generateAdminOrderAlertEmail(order, storeConfig);
      const adminMailDoc = {
        to: [adminEmail],
        message: {
          subject: template.subject,
          html: template.html,
          text: template.text
        },
        metadata: {
          orderId: order.id || order.orderId || 'NEW',
          type: 'admin_order_dispatch_alert',
          createdAt: new Date().toISOString()
        }
      };

      const docRef = await addDoc(collection(db, 'mail'), adminMailDoc);
      results.mailQueueDocs.push(docRef.id);
      results.adminEmail = { sent: true, docId: docRef.id, recipient: adminEmail };
      console.log(`[EmailService] Admin alert enqueued for ${adminEmail} (ID: ${docRef.id})`);
    } catch (err) {
      console.warn('[EmailService] Failed to enqueue admin alert email:', err?.message || err);
      results.adminEmail = { sent: false, error: err?.message };
    }
  }

  // 3. Register real-time in-app notification in Firestore
  try {
    const orderRefId = order.id || order.orderId || 'NEW';
    const totalStr = order.pricing?.formattedTotal || `$${order.pricing?.total || 0}`;
    const notifDoc = {
      title: 'New Order Received',
      message: `Order #${orderRefId.slice(-6).toUpperCase()} (${totalStr}) requires fulfillment.`,
      type: 'order',
      orderId: orderRefId,
      read: false,
      timestamp: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };
    const notifRef = await addDoc(collection(db, 'notifications'), notifDoc);
    results.inAppNotification = notifRef.id;
  } catch (err) {
    console.warn('[EmailService] Failed to record in-app notification:', err?.message || err);
  }

  return results;
};

/**
 * Dispatches Customer Status Transition Email (Shipped, Out for Delivery, Delivered)
 * @param {Object} params
 * @param {Object} params.order - Existing order record
 * @param {string} params.newStatus - The newly assigned status (shipped, delivered, etc.)
 * @param {Object} params.dispatchDetails - Courier partner, waybill tracking number, tracking link
 * @param {Object} params.storeConfig - Current active store configuration
 * @returns {Promise<Object>} Execution status
 */
export const sendStatusUpdateEmail = async ({ order, newStatus, dispatchDetails = {}, storeConfig = {} }) => {
  if (!order || !newStatus) return { success: false, reason: 'Missing order or newStatus' };

  const notificationsConfig = storeConfig?.notifications || {};
  const enableStatusUpdates = notificationsConfig.enableStatusUpdateEmails !== false;
  const customerEmail = (order.customerEmail || order.customerInfo?.email || "").trim();

  if (!enableStatusUpdates || !customerEmail) {
    return { skipped: true, reason: !customerEmail ? 'No recipient email' : 'Status updates disabled in config' };
  }

  // Only trigger for active fulfillment stages
  const validTransitions = ['shipped', 'delivered', 'processing', 'cancelled'];
  if (!validTransitions.includes(newStatus.toLowerCase())) {
    return { skipped: true, reason: `Status '${newStatus}' does not require customer email.` };
  }

  try {
    const template = generateCustomerStatusUpdateEmail(order, newStatus, dispatchDetails, storeConfig);
    const mailDoc = {
      to: [customerEmail],
      message: {
        subject: template.subject,
        html: template.html,
        text: template.text
      },
      metadata: {
        orderId: order.id || order.orderId || 'ORDER',
        type: `customer_status_${newStatus}`,
        newStatus,
        createdAt: new Date().toISOString()
      }
    };

    const docRef = await addDoc(collection(db, 'mail'), mailDoc);
    console.log(`[EmailService] Customer status email (${newStatus}) enqueued for ${customerEmail} (Doc ID: ${docRef.id})`);
    return { success: true, docId: docRef.id };
  } catch (err) {
    console.warn('[EmailService] Failed to queue status update email:', err?.message || err);
    return { success: false, error: err?.message };
  }
};
