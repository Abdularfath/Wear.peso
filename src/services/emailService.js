/**
 * Unified Email & Notification Service for The 1916 Company / ZSW Webstore
 * 
 * Supports:
 * 1. Firestore 'mail' collection queue (Firebase "Trigger Email" extension standard)
 * 2. In-App notifications synchronized with Admin Bell Alerts
 * 3. Direct Free Email Dispatch via Google Apps Script Webhook (Free 500 emails/day via Gmail)
 * 4. Direct Free Email Dispatch via Resend API (Free 3,000 emails/month)
 * 5. One-click Live Test Email Dispatch for Store Administrators
 * 
 * Note: Low-stock email notifications are strictly omitted per system specification.
 */

import { FirestoreCmsRepository } from '../backend/firebase/FirestoreCmsRepository.js';
import { FirestoreNotificationService } from '../backend/firebase/FirestoreNotificationService.js';
import { 
  generateCustomerOrderConfirmationEmail, 
  generateAdminOrderAlertEmail, 
  generateCustomerStatusUpdateEmail 
} from '../templates/emailTemplates.js';

/**
 * Resolves the effective email and webhook configuration by combining:
 * 1. Parameters explicitly passed from the caller
 * 2. Cached site_content from localStorage
 * 3. Fresh Firestore settings/site_content document
 */
export const resolveEmailConfiguration = async (passedStoreConfig = {}) => {
  let remoteIntegrations = {};
  let remoteContact = {};

  // 1. Check passed storeConfig
  const passedNotifications = passedStoreConfig?.notifications || {};
  const passedIntegrations = passedStoreConfig?.integrations || {};
  const passedContact = passedStoreConfig?.contact || {};

  // 2. Check localStorage cache for site_content
  try {
    const cachedSiteContent = localStorage.getItem('site_content_cache');
    if (cachedSiteContent) {
      const parsed = JSON.parse(cachedSiteContent);
      if (parsed?.integrations) {
        remoteIntegrations = { ...parsed.integrations };
      }
      if (parsed?.contact) {
        remoteContact = { ...parsed.contact };
      }
    }
  } catch (e) {
    // Ignore cache parse error
  }

  // 3. If webhook URL or contact email is still not found, fetch live from Firestore
  if (!passedIntegrations.googleAppsScriptWebhookUrl || !remoteContact.email || !passedContact.email) {
    try {
      const data = await FirestoreCmsRepository.getSiteContent();
      if (data) {
        if (data?.integrations) {
          remoteIntegrations = { ...remoteIntegrations, ...data.integrations };
        }
        if (data?.contact) {
          remoteContact = { ...remoteContact, ...data.contact };
        }
      }
    } catch (e) {
      console.warn('[EmailService] Firestore site_content lookup note:', e?.message || e);
    }
  }

  const effectiveContactEmail = (
    (passedContact?.email || '').trim() ||
    (remoteContact?.email || '').trim() ||
    (remoteIntegrations?.adminNotificationEmail || '').trim() ||
    (passedIntegrations?.adminNotificationEmail || '').trim() ||
    (passedStoreConfig?.identity?.contactEmail || '').trim() ||
    'dev.beeyen@gmail.com'
  );

  const effectiveContact = {
    ...remoteContact,
    ...passedContact,
    email: effectiveContactEmail
  };

  const merged = {
    ...remoteIntegrations,
    ...passedIntegrations,
    ...passedNotifications
  };

  // Determine admin recipient email
  const adminNotificationEmail = (
    merged.adminNotificationEmail ||
    remoteIntegrations.adminNotificationEmail ||
    passedIntegrations.adminNotificationEmail ||
    effectiveContact.email ||
    passedIntegrations.adminEmail ||
    passedStoreConfig?.identity?.contactEmail ||
    'dev.beeyen@gmail.com'
  ).trim();

  return {
    ...merged,
    contact: effectiveContact,
    adminNotificationEmail,
    googleAppsScriptWebhookUrl: (merged.googleAppsScriptWebhookUrl || remoteIntegrations.googleAppsScriptWebhookUrl || '').trim(),
    resendApiKey: (merged.resendApiKey || remoteIntegrations.resendApiKey || '').trim(),
    enableCustomerReceipts: merged.enableCustomerReceipts !== false,
    enableAdminOrderAlerts: merged.enableAdminOrderAlerts !== false,
    enableStatusUpdateEmails: merged.enableStatusUpdateEmails !== false
  };
};

/**
 * Dispatches an email directly via Google Apps Script Webhook or Resend API
 */
export const dispatchDirectEmail = async ({ to, subject, html, text, config = {} }) => {
  const webhookUrl = config?.googleAppsScriptWebhookUrl || config?.webhookUrl;
  const resendApiKey = config?.resendApiKey;

  const results = {
    method: null,
    success: false,
    error: null
  };

  // 1. Google Apps Script Webhook (100% Free, 500 emails/day sent directly from user's Gmail)
  if (webhookUrl && typeof fetch !== 'undefined') {
    try {
      const payload = {
        to: Array.isArray(to) ? to.join(',') : to,
        subject,
        html,
        text: text || ''
      };
      
      // text/plain prevents CORS preflight issues with Google Apps Script
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });

      console.log(`[EmailService] Live email dispatched via Google Webhook to ${to}`);
      results.method = 'google_apps_script';
      results.success = true;
      return results;
    } catch (e) {
      console.warn('[EmailService] Google Webhook dispatch error:', e?.message || e);
      results.error = e?.message;
    }
  }

  // 2. Resend API (Free 3,000 emails/month)
  if (resendApiKey && typeof fetch !== 'undefined') {
    try {
      const sender = config.senderEmail || 'The 1916 Company <onboarding@resend.dev>';
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${resendApiKey.trim()}`
        },
        body: JSON.stringify({
          from: sender,
          to: Array.isArray(to) ? to : [to],
          subject,
          html,
          text
        })
      });

      if (res.ok) {
        console.log(`[EmailService] Live email dispatched via Resend to ${to}`);
        results.method = 'resend';
        results.success = true;
        return results;
      } else {
        const errorData = await res.json().catch(() => ({}));
        console.warn('[EmailService] Resend API responded with error:', errorData);
        results.error = errorData?.message || 'Resend API rejected request';
      }
    } catch (e) {
      console.warn('[EmailService] Resend dispatch error:', e?.message || e);
      results.error = e?.message;
    }
  }

  return results;
};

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
    inAppNotification: null,
    directDelivery: []
  };

  const emailConfig = await resolveEmailConfiguration(storeConfig);
  const enableCustomerReceipts = emailConfig.enableCustomerReceipts !== false;
  const enableAdminOrderAlerts = emailConfig.enableAdminOrderAlerts !== false;
  const adminEmail = emailConfig.adminNotificationEmail;
  const customerEmail = (order.customerEmail || order.customerInfo?.email || "").trim();

  // Create unified store configuration incorporating dynamically resolved Contact & Integrations
  const effectiveStoreConfig = {
    ...storeConfig,
    contact: emailConfig.contact,
    integrations: emailConfig,
    notifications: emailConfig
  };

  // 1. Process Customer Receipt
  if (enableCustomerReceipts && customerEmail) {
    try {
      const template = generateCustomerOrderConfirmationEmail(order, effectiveStoreConfig);
      
      // A. Write to Firestore /mail Queue
      try {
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

        const docId = await FirestoreNotificationService.queueEmail(mailDoc);
        results.mailQueueDocs.push(docId);
        results.customerEmail = { sent: true, docId, recipient: customerEmail };
        console.log(`[EmailService] Customer receipt enqueued in /mail for ${customerEmail} (ID: ${docId})`);
      } catch (firestoreErr) {
        console.warn('[EmailService] Firestore /mail queue note:', firestoreErr?.message || firestoreErr);
      }

      // B. Attempt Direct Free Delivery (Google Webhook or Resend API)
      const directRes = await dispatchDirectEmail({
        to: customerEmail,
        subject: template.subject,
        html: template.html,
        text: template.text,
        config: emailConfig
      });
      if (directRes.success) {
        results.directDelivery.push({ recipient: customerEmail, method: directRes.method });
      }
    } catch (err) {
      console.warn('[EmailService] Customer order email process warning:', err?.message || err);
    }
  }

  // 2. Process Executive Admin Alert
  if (enableAdminOrderAlerts && adminEmail) {
    try {
      const template = generateAdminOrderAlertEmail(order, effectiveStoreConfig);

      // A. Write to Firestore /mail Queue
      try {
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

        const docId = await FirestoreNotificationService.queueEmail(adminMailDoc);
        results.mailQueueDocs.push(docId);
        results.adminEmail = { sent: true, docId, recipient: adminEmail };
        console.log(`[EmailService] Admin alert enqueued in /mail for ${adminEmail} (ID: ${docId})`);
      } catch (firestoreErr) {
        console.warn('[EmailService] Firestore /mail queue note (admin):', firestoreErr?.message || firestoreErr);
      }

      // B. Attempt Direct Free Delivery (Google Webhook or Resend API)
      const directRes = await dispatchDirectEmail({
        to: adminEmail,
        subject: template.subject,
        html: template.html,
        text: template.text,
        config: emailConfig
      });
      if (directRes.success) {
        results.directDelivery.push({ recipient: adminEmail, method: directRes.method });
      }
    } catch (err) {
      console.warn('[EmailService] Admin alert email process warning:', err?.message || err);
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
    const notifId = await FirestoreNotificationService.createNotification(notifDoc);
    results.inAppNotification = notifId;
  } catch (err) {
    console.warn('[EmailService] Failed to record in-app notification:', err?.message || err);
  }

  return results;
};

/**
 * Dispatches Customer Status Transition Email (Shipped, Out for Delivery, Delivered)
 */
export const sendStatusUpdateEmail = async ({ order, newStatus, dispatchDetails = {}, storeConfig = {} }) => {
  if (!order || !newStatus) return { success: false, reason: 'Missing order or newStatus' };

  const emailConfig = await resolveEmailConfiguration(storeConfig);
  const enableStatusUpdates = emailConfig.enableStatusUpdateEmails !== false;
  const customerEmail = (order.customerEmail || order.customerInfo?.email || "").trim();

  if (!enableStatusUpdates || !customerEmail) {
    return { skipped: true, reason: !customerEmail ? 'No recipient email' : 'Status updates disabled in config' };
  }

  const validTransitions = ['shipped', 'delivered', 'processing', 'cancelled'];
  if (!validTransitions.includes(newStatus.toLowerCase())) {
    return { skipped: true, reason: `Status '${newStatus}' does not require customer email.` };
  }

  const effectiveStoreConfig = {
    ...storeConfig,
    contact: emailConfig.contact,
    integrations: emailConfig,
    notifications: emailConfig
  };

  try {
    const template = generateCustomerStatusUpdateEmail(order, newStatus, dispatchDetails, effectiveStoreConfig);
    
    // Firestore /mail queue
    try {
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

      const docId = await FirestoreNotificationService.queueEmail(mailDoc);
      console.log(`[EmailService] Customer status email (${newStatus}) enqueued for ${customerEmail} (ID: ${docId})`);
    } catch (fsErr) {
      console.warn('[EmailService] Status email Firestore queue note:', fsErr?.message || fsErr);
    }

    // Direct Free Delivery
    await dispatchDirectEmail({
      to: customerEmail,
      subject: template.subject,
      html: template.html,
      text: template.text,
      config: emailConfig
    });

    return { success: true };
  } catch (err) {
    console.warn('[EmailService] Failed to process status update email:', err?.message || err);
    return { success: false, error: err?.message };
  }
};

/**
 * One-click test email dispatcher for store administrator verification
 */
export const sendTestEmail = async ({ recipient, storeConfig = {} }) => {
  const emailConfig = await resolveEmailConfiguration(storeConfig);
  const targetEmail = (recipient || emailConfig.adminNotificationEmail || "admin@the1916company.com").trim();
  const storeName = storeConfig?.identity?.name || "The 1916 Company";
  
  const testSubject = `[VERIFIED] Email Service Live & Active — ${storeName}`;
  const testHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 550px; margin: 0 auto; padding: 24px; border: 1px solid #EAEAEA; border-top: 4px solid #C5A880; border-radius: 4px; background-color: #FFFFFF;">
      <h2 style="font-family: Georgia, serif; color: #111111; margin-top: 0;">Email System Operational</h2>
      <p style="color: #444444; font-size: 14px; line-height: 1.6;">
        This test confirms that your luxury e-commerce email notification channel is fully active and delivering messages cleanly.
      </p>
      <div style="background-color: #F8F8F7; padding: 14px 18px; border-radius: 4px; border-left: 3px solid #10B981; margin: 20px 0;">
        <strong style="color: #111111; font-size: 13px;">Status:</strong> <span style="color: #10B981; font-weight: bold;">CONNECTED &amp; DELIVERED</span><br>
        <strong style="color: #111111; font-size: 13px;">Recipient:</strong> <span style="color: #555555;">${targetEmail}</span><br>
        <strong style="color: #111111; font-size: 13px;">Timestamp:</strong> <span style="color: #555555;">${new Date().toLocaleString()}</span>
      </div>
      <p style="color: #888888; font-size: 12px; margin-bottom: 0;">
        &copy; ${new Date().getFullYear()} ${storeName}. Automated system test.
      </p>
    </div>
  `;

  // 1. Queue to Firestore /mail
  try {
    await FirestoreNotificationService.queueEmail({
      to: [targetEmail],
      message: {
        subject: testSubject,
        html: testHtml,
        text: `Test email from ${storeName}. Status: Active. Timestamp: ${new Date().toISOString()}`
      },
      metadata: { type: 'admin_test_email', createdAt: new Date().toISOString() }
    });
  } catch (fsErr) {
    console.warn('[EmailService] Test email Firestore queue note:', fsErr?.message || fsErr);
  }

  // 2. Direct HTTP delivery
  const directResult = await dispatchDirectEmail({
    to: targetEmail,
    subject: testSubject,
    html: testHtml,
    text: `Test email from ${storeName}`,
    config: emailConfig
  });

  return {
    success: true,
    targetEmail,
    directResult
  };
};
