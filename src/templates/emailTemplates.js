/**
 * Luxury HTML Email Templates for The 1916 Company / ZSW Webstore
 * Fully responsive, table-based layouts with inline CSS for maximum compatibility 
 * across Google Gmail, Apple Mail, Outlook, and mobile mail clients.
 */

const formatCurrency = (val, currency = 'USD') => {
  const num = Number(val) || 0;
  return `${currency} ${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

/**
 * 1. Customer Order Confirmation & Itemized Luxury Receipt
 */
export const generateCustomerOrderConfirmationEmail = (order, storeConfig = {}) => {
  const storeName = storeConfig?.identity?.name || "The 1916 Company";
  const storeLogo = storeConfig?.identity?.logoUrl || "https://res.cloudinary.com/dwbrabkha/image/upload/f_auto,q_auto:best,dpr_auto/v1795597981/mx0ezs955md3otbl9eod.svg";
  
  // Dynamically resolve contact/concierge email: Priority is Admin CMS -> Contact & Lounges (contact.email)
  const contactEmail = (
    (storeConfig?.contact?.email || '').trim() ||
    (storeConfig?.integrations?.adminNotificationEmail || '').trim() ||
    (storeConfig?.notifications?.adminNotificationEmail || '').trim() ||
    (storeConfig?.identity?.contactEmail || '').trim() ||
    "dev.beeyen@gmail.com"
  );
  const orderId = order.id || order.orderId || 'NEW';
  const customerName = order.customerInfo?.fullName || order.customerName || "Valued Collector";
  const currency = order.pricing?.currency || order.payment?.currency || "USD";
  const items = Array.isArray(order.items) ? order.items : [];
  const paymentMethod = order.payment?.method === 'cash_on_delivery' 
    ? 'Cash on Delivery (COD)' 
    : (order.payment?.method === 'stripe' ? 'Credit / Debit Card (Stripe Verified)' : 'Secured Payment');
  const baseUrl = typeof window !== 'undefined' && window.location?.origin ? window.location.origin : 'https://the1916company.com';
  const trackingLink = `${baseUrl}/account/orders/${orderId}`;

  const itemsHtml = items.map(item => {
    const itemImg = item.images?.[0] || item.image || item.coverImage || 'https://the1916company.imgix.net/watch-placeholder.png';
    const itemPrice = item.price ? formatCurrency(item.price, currency) : '';
    const itemTotal = formatCurrency((item.price || 0) * (item.quantity || 1), currency);
    
    return `
      <tr>
        <td style="padding: 16px 0; border-bottom: 1px solid #EAEAEA; vertical-align: middle; width: 70px;">
          <img src="${itemImg}" alt="${item.name || 'Timepiece'}" width="64" height="64" style="display: block; border-radius: 4px; object-fit: cover; border: 1px solid #E5E5E5;" />
        </td>
        <td style="padding: 16px 12px; border-bottom: 1px solid #EAEAEA; vertical-align: middle;">
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 15px; font-weight: bold; color: #111111; line-height: 1.3;">
            ${item.brand ? `<span style="font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; color: #C5A880; display: block; margin-bottom: 2px;">${item.brand}</span>` : ''}
            ${item.name || 'Fine Timepiece'}
          </div>
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 12px; color: #777777; margin-top: 4px;">
            Qty: <strong>${item.quantity || 1}</strong> ${itemPrice ? `&bull; ${itemPrice} each` : ''}
          </div>
        </td>
        <td style="padding: 16px 0; border-bottom: 1px solid #EAEAEA; vertical-align: middle; text-align: right; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; font-weight: bold; color: #111111;">
          ${itemTotal}
        </td>
      </tr>
    `;
  }).join('');

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Confirmation #${orderId}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F8F8F7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; color: #222222;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #F8F8F7; padding: 40px 10px;">
    <tr>
      <td align="center">
        <!-- Main Email Container -->
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 620px; background-color: #FFFFFF; border: 1px solid #EAEAEA; border-top: 4px solid #C5A880; border-radius: 4px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.04);">
          
          <!-- Header / Brand Plaque -->
          <tr>
            <td style="padding: 32px 36px 24px; text-align: center; border-bottom: 1px solid #F0F0F0; background-color: #111827;">
              <a href="${baseUrl}" target="_blank" style="text-decoration: none;">
                <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 20px; font-weight: 700; letter-spacing: 2.5px; color: #FFFFFF; text-transform: uppercase; display: inline-block;">
                  ${storeName}
                </span>
              </a>
              <div style="font-size: 10px; font-weight: 600; letter-spacing: 2px; color: #C5A880; text-transform: uppercase; margin-top: 6px;">
                HAUTE HOROLOGY &bull; CERTIFIED PRE-OWNED &bull; COLLECTORS SALON
              </div>
            </td>
          </tr>

          <!-- Confirmation Hero Banner -->
          <tr>
            <td style="padding: 32px 36px 20px; text-align: left;">
              <div style="display: inline-block; background-color: #F4F2EE; color: #111827; font-size: 11px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; padding: 4px 10px; border-radius: 2px; margin-bottom: 12px; border: 1px solid #E2DED7;">
                Order Confirmed &bull; #${orderId.slice(-6).toUpperCase()}
              </div>
              <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 24px; font-weight: 700; color: #111111; margin: 0 0 12px; line-height: 1.25;">
                Thank you for your acquisition, ${customerName}.
              </h1>
              <p style="font-size: 14px; line-height: 1.6; color: #555555; margin: 0 0 24px;">
                Your order has been officially recorded in our vault and is now being prepared by our horological specialists for complimentary insured dispatch.
              </p>

              <!-- Order Summary Plaque -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FAFAF9; border: 1px solid #EEEEEE; border-radius: 4px; padding: 16px; margin-bottom: 24px;">
                <tr>
                  <td style="font-size: 12px; color: #666666; padding-bottom: 8px;">Order Reference:</td>
                  <td style="font-size: 12px; font-weight: bold; color: #111111; text-align: right; padding-bottom: 8px;">#${orderId}</td>
                </tr>
                <tr>
                  <td style="font-size: 12px; color: #666666; padding-bottom: 8px;">Payment Method:</td>
                  <td style="font-size: 12px; font-weight: bold; color: #111111; text-align: right; padding-bottom: 8px;">${paymentMethod}</td>
                </tr>
                <tr>
                  <td style="font-size: 12px; color: #666666;">Fulfillment Status:</td>
                  <td style="font-size: 12px; font-weight: bold; color: #10B981; text-align: right; text-transform: uppercase;">
                    ${order.status === 'paid' ? 'Confirmed &amp; Secured' : 'Pending Verification'}
                  </td>
                </tr>
              </table>

              <!-- Items Table -->
              <h2 style="font-family: 'Playfair Display', Georgia, serif; font-size: 16px; font-weight: bold; color: #111111; margin: 24px 0 12px; border-bottom: 1px solid #111827; padding-bottom: 6px; letter-spacing: 0.5px;">
                Acquired Timepieces &amp; Accessories
              </h2>
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                ${itemsHtml}
              </table>

              <!-- Financial Breakdown -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 16px;">
                <tr>
                  <td style="padding: 6px 0; font-size: 13px; color: #666666;">Subtotal</td>
                  <td style="padding: 6px 0; font-size: 13px; font-weight: 600; color: #111111; text-align: right;">
                    ${order.pricing?.subtotal ? formatCurrency(order.pricing.subtotal, currency) : formatCurrency(order.payment?.amount || 0, currency)}
                  </td>
                </tr>
                ${order.pricing?.discount > 0 ? `
                <tr>
                  <td style="padding: 6px 0; font-size: 13px; color: #b93535;">Voucher Discount ${order.pricing?.couponCode ? `(${order.pricing.couponCode})` : ''}</td>
                  <td style="padding: 6px 0; font-size: 13px; font-weight: 600; color: #b93535; text-align: right;">
                    - ${formatCurrency(order.pricing.discount, currency)}
                  </td>
                </tr>` : ''}
                <tr>
                  <td style="padding: 6px 0; font-size: 13px; color: #666666;">Insured Express Courier</td>
                  <td style="padding: 6px 0; font-size: 13px; font-weight: 600; color: #10B981; text-align: right;">
                    ${order.pricing?.shipping > 0 ? formatCurrency(order.pricing.shipping, currency) : 'Complimentary'}
                  </td>
                </tr>
                ${order.pricing?.vat > 0 ? `
                <tr>
                  <td style="padding: 6px 0; font-size: 13px; color: #666666;">Tax / VAT (5%)</td>
                  <td style="padding: 6px 0; font-size: 13px; font-weight: 600; color: #111111; text-align: right;">
                    ${formatCurrency(order.pricing.vat, currency)}
                  </td>
                </tr>` : ''}
                ${order.complimentaryGift?.name ? `
                <tr>
                  <td style="padding: 6px 0; font-size: 13px; color: #C5A880;">Complimentary Gift Selection</td>
                  <td style="padding: 6px 0; font-size: 13px; font-weight: bold; color: #C5A880; text-align: right;">
                    ${order.complimentaryGift.name} (Included)
                  </td>
                </tr>` : ''}
                <tr>
                  <td style="padding: 12px 0 6px; font-family: 'Playfair Display', Georgia, serif; font-size: 16px; font-weight: bold; color: #111111; border-top: 2px solid #111827;">Total Amount Payable</td>
                  <td style="padding: 12px 0 6px; font-family: 'Playfair Display', Georgia, serif; font-size: 18px; font-weight: bold; color: #111111; text-align: right; border-top: 2px solid #111827;">
                    ${order.pricing?.formattedTotal || formatCurrency(order.pricing?.total || order.payment?.amount || 0, currency)}
                  </td>
                </tr>
              </table>

              <!-- Delivery Address Block -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 28px; background-color: #FAFAF9; border: 1px solid #EEEEEE; border-radius: 4px; padding: 18px;">
                <tr>
                  <td>
                    <div style="font-size: 10px; font-weight: bold; letter-spacing: 1.5px; text-transform: uppercase; color: #C5A880; margin-bottom: 6px;">
                      Insured Delivery Destination
                    </div>
                    <div style="font-size: 14px; font-weight: bold; color: #111111;">
                      ${order.customerInfo?.fullName || customerName}
                    </div>
                    <div style="font-size: 13px; color: #555555; margin-top: 4px; line-height: 1.5;">
                      ${order.customerInfo?.address || order.shippingAddress?.addressLine1 || 'Delivery Address Provided'}<br>
                      ${order.customerInfo?.emirate ? `${order.customerInfo.emirate}, ` : ''}${order.customerInfo?.country || 'United Arab Emirates'}<br>
                      Contact: ${order.customerInfo?.phone || 'On Record'}
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Action Button -->
              <div style="text-align: center; margin: 36px 0 16px;">
                <a href="${trackingLink}" target="_blank" style="display: inline-block; background-color: #111827; color: #FFFFFF; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px; font-weight: bold; letter-spacing: 1.5px; text-transform: uppercase; text-decoration: none; padding: 14px 32px; border-radius: 2px; border: 1px solid #111827;">
                  View Order Status in Vault &rarr;
                </a>
              </div>

            </td>
          </tr>

          <!-- Guarantee Badge Strip -->
          <tr>
            <td style="padding: 20px 36px; background-color: #F4F2EE; border-top: 1px solid #EAEAEA; border-bottom: 1px solid #EAEAEA; text-align: center;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" style="font-size: 11px; font-weight: 600; color: #555555; letter-spacing: 1px; text-transform: uppercase;">
                    &bull; 100% Certified Authentic &bull; 2-Year Global Warranty &bull; Fully Insured Delivery &bull;
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 28px 36px; text-align: center; font-size: 12px; color: #888888; line-height: 1.6;">
              <p style="margin: 0 0 8px;">
                Have a question or require bespoke assistance with your order? Reply directly to this email or reach our Client Advisory Concierge at 
                <a href="mailto:${contactEmail}" style="color: #111111; text-decoration: underline;">${contactEmail}</a>.
              </p>
              <p style="margin: 0; font-size: 11px; color: #AAAAAA;">
                &copy; ${new Date().getFullYear()} ${storeName}. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  const text = `
Thank you for your order, ${customerName}!

Order Reference: #${orderId}
Payment Method: ${paymentMethod}
Total: ${order.pricing?.formattedTotal || formatCurrency(order.pricing?.total || 0, currency)}

Items:
${items.map(i => `- ${i.brand ? `${i.brand} ` : ''}${i.name || 'Watch'} (Qty: ${i.quantity || 1}) - ${formatCurrency((i.price || 0) * (i.quantity || 1), currency)}`).join('\n')}

Delivery Address:
${order.customerInfo?.fullName || customerName}
${order.customerInfo?.address || ''}
${order.customerInfo?.emirate || ''}
Phone: ${order.customerInfo?.phone || ''}

Track your order: ${trackingLink}

${storeName} Client Concierge: ${contactEmail}
  `.trim();

  return { html, text, subject: `Order Confirmation #${orderId.slice(-6).toUpperCase()} — ${storeName}` };
};

/**
 * 2. Admin Executive Dispatch Alert Template
 */
export const generateAdminOrderAlertEmail = (order, storeConfig = {}) => {
  const storeName = storeConfig?.identity?.name || "The 1916 Company";
  const orderId = order.id || order.orderId || 'NEW';
  const customerName = order.customerInfo?.fullName || "Guest Customer";
  const customerEmail = order.customerEmail || order.customerInfo?.email || "No email";
  const customerPhone = order.customerInfo?.phone || "No phone";
  const currency = order.pricing?.currency || order.payment?.currency || "USD";
  const totalFormatted = order.pricing?.formattedTotal || formatCurrency(order.pricing?.total || order.payment?.amount || 0, currency);
  const paymentMethod = order.payment?.method === 'cash_on_delivery' ? 'Cash on Delivery (COD)' : 'Stripe Card (Paid)';
  const paymentBadgeColor = order.payment?.method === 'cash_on_delivery' ? '#D97706' : '#059669';
  const items = Array.isArray(order.items) ? order.items : [];
  const baseUrl = typeof window !== 'undefined' && window.location?.origin ? window.location.origin : 'https://the1916company.com';
  const adminOrderUrl = `${baseUrl}/admin/orders/${orderId}`;

  const itemsList = items.map(i => `
    <li style="margin-bottom: 6px; font-size: 13px; color: #111111;">
      <strong>${i.quantity || 1}x</strong> ${i.brand ? `${i.brand} ` : ''}${i.name || 'Timepiece'} 
      <span style="color: #666666;">(${formatCurrency((i.price || 0) * (i.quantity || 1), currency)})</span>
    </li>
  `).join('');

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>New Order Alert #${orderId}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #111827; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #FFFFFF;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #111827; padding: 30px 10px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; background-color: #FFFFFF; border-radius: 4px; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.3); color: #111111;">
          
          <!-- Banner -->
          <tr>
            <td style="background-color: #111827; padding: 24px 32px; border-bottom: 3px solid #C5A880;">
              <span style="font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #C5A880; font-weight: bold; display: block; margin-bottom: 4px;">
                ${storeName} &bull; Executive Dispatch System
              </span>
              <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 22px; color: #FFFFFF; margin: 0; font-weight: 700;">
                New Order Received &bull; #${orderId.slice(-6).toUpperCase()}
              </h1>
            </td>
          </tr>

          <!-- Main Details -->
          <tr>
            <td style="padding: 28px 32px;">
              <!-- Quick Stats Table -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 24px; border: 1px solid #EAEAEA; border-radius: 4px; background-color: #FAFAF9;">
                <tr>
                  <td style="padding: 14px 18px; border-right: 1px solid #EAEAEA;">
                    <div style="font-size: 11px; color: #666666; text-transform: uppercase; letter-spacing: 0.5px;">Order Total</div>
                    <div style="font-size: 18px; font-weight: bold; color: #111111; margin-top: 2px;">${totalFormatted}</div>
                  </td>
                  <td style="padding: 14px 18px;">
                    <div style="font-size: 11px; color: #666666; text-transform: uppercase; letter-spacing: 0.5px;">Payment Type</div>
                    <div style="display: inline-block; background-color: ${paymentBadgeColor}; color: #FFFFFF; font-size: 11px; font-weight: bold; padding: 3px 8px; border-radius: 3px; margin-top: 4px;">
                      ${paymentMethod}
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Customer Contact Details -->
              <div style="margin-bottom: 20px;">
                <h3 style="font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; color: #C5A880; margin: 0 0 10px;">
                  Customer Information
                </h3>
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 13px; color: #333333; line-height: 1.6;">
                  <tr>
                    <td style="width: 100px; color: #777777;">Collector:</td>
                    <td><strong>${customerName}</strong></td>
                  </tr>
                  <tr>
                    <td style="color: #777777;">Email:</td>
                    <td><a href="mailto:${customerEmail}" style="color: #111827; text-decoration: underline;">${customerEmail}</a></td>
                  </tr>
                  <tr>
                    <td style="color: #777777;">Phone:</td>
                    <td><a href="tel:${customerPhone}" style="color: #111827; text-decoration: underline;">${customerPhone}</a></td>
                  </tr>
                  <tr>
                    <td style="color: #777777; vertical-align: top;">Shipping To:</td>
                    <td>
                      ${order.customerInfo?.address || 'N/A'}, ${order.customerInfo?.emirate || ''} ${order.customerInfo?.country || ''}
                    </td>
                  </tr>
                </table>
              </div>

              <!-- Line Items -->
              <div style="margin-bottom: 28px; border-top: 1px solid #EEEEEE; padding-top: 16px;">
                <h3 style="font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; color: #C5A880; margin: 0 0 10px;">
                  Ordered Items (${items.length})
                </h3>
                <ul style="margin: 0; padding-left: 20px;">
                  ${itemsList}
                </ul>
              </div>

              <!-- CTA Button -->
              <div style="text-align: center; margin-top: 24px;">
                <a href="${adminOrderUrl}" target="_blank" style="display: inline-block; background-color: #111827; color: #FFFFFF; font-size: 13px; font-weight: bold; letter-spacing: 1.5px; text-transform: uppercase; text-decoration: none; padding: 14px 28px; border-radius: 2px;">
                  Open Order in Admin Dashboard &rarr;
                </a>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #F8F8F7; padding: 16px 32px; font-size: 11px; color: #888888; text-align: center; border-top: 1px solid #EAEAEA;">
              Automated Admin Alert from ${storeName} Operations Console.
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  const text = `
NEW ORDER ALERT #${orderId}
Total: ${totalFormatted}
Payment: ${paymentMethod}

Customer: ${customerName} (${customerEmail}, ${customerPhone})
Address: ${order.customerInfo?.address || ''}, ${order.customerInfo?.emirate || ''}

Items:
${items.map(i => `- ${i.quantity || 1}x ${i.name} (${formatCurrency(i.price || 0, currency)})`).join('\n')}

Open in Admin Dashboard: ${adminOrderUrl}
  `.trim();

  return { html, text, subject: `[NEW ORDER] #${orderId.slice(-6).toUpperCase()} - ${totalFormatted} (${paymentMethod})` };
};

/**
 * 3. Customer Order Status Update (Shipped, Out for Delivery, Delivered)
 */
export const generateCustomerStatusUpdateEmail = (order, newStatus, dispatchDetails = {}, storeConfig = {}) => {
  const storeName = storeConfig?.identity?.name || "The 1916 Company";
  const contactEmail = (
    (storeConfig?.contact?.email || '').trim() ||
    (storeConfig?.integrations?.adminNotificationEmail || '').trim() ||
    (storeConfig?.notifications?.adminNotificationEmail || '').trim() ||
    (storeConfig?.identity?.contactEmail || '').trim() ||
    "dev.beeyen@gmail.com"
  );
  const orderId = order.id || order.orderId || 'ORDER';
  const customerName = order.customerInfo?.fullName || "Valued Collector";
  const courier = dispatchDetails?.courierPartner || order.shippingDetails?.courierPartner || 'Insured Express Courier';
  const trackingNumber = dispatchDetails?.trackingNumber || order.shippingDetails?.trackingNumber || '';
  const trackingUrl = dispatchDetails?.trackingUrl || order.shippingDetails?.trackingUrl || '';
  const dispatchNotes = dispatchDetails?.dispatchNotes || order.shippingDetails?.dispatchNotes || '';
  const baseUrl = typeof window !== 'undefined' && window.location?.origin ? window.location.origin : 'https://the1916company.com';
  const viewOrderUrl = `${baseUrl}/account/orders/${orderId}`;

  const statusTitles = {
    shipped: "Your Timepiece Has Shipped &bull; In Transit",
    delivered: "Your Timepiece Has Been Delivered",
    processing: "Your Acquisition Is Being Inspected &amp; Prepared",
    cancelled: "Order Cancellation Notice"
  };

  const statusHeadline = statusTitles[newStatus.toLowerCase()] || `Order Status Updated: ${newStatus.toUpperCase()}`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Order Status Update #${orderId}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F8F8F7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #222222;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #F8F8F7; padding: 40px 10px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; background-color: #FFFFFF; border: 1px solid #EAEAEA; border-top: 4px solid #C5A880; border-radius: 4px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.04);">
          
          <!-- Header -->
          <tr>
            <td style="padding: 28px 36px 20px; text-align: center; background-color: #111827;">
              <span style="font-family: 'Playfair Display', Georgia, serif; font-size: 20px; font-weight: 700; letter-spacing: 2px; color: #FFFFFF; text-transform: uppercase;">
                ${storeName}
              </span>
              <div style="font-size: 10px; font-weight: 600; letter-spacing: 2px; color: #C5A880; text-transform: uppercase; margin-top: 4px;">
                HAUTE HOROLOGY CONCIERGE
              </div>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 32px 36px 24px;">
              <div style="display: inline-block; background-color: #111827; color: #FFFFFF; font-size: 11px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; padding: 4px 10px; border-radius: 2px; margin-bottom: 14px;">
                ${newStatus.toUpperCase()}
              </div>
              <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 22px; color: #111111; margin: 0 0 14px; font-weight: 700;">
                ${statusHeadline}
              </h1>
              <p style="font-size: 14px; line-height: 1.6; color: #555555; margin: 0 0 20px;">
                Dear ${customerName},<br><br>
                We are writing to update you on the status of your acquisition (Order #${orderId.slice(-6).toUpperCase()}). 
                ${newStatus === 'shipped' ? 'Your timepiece has undergone final chronometric inspection and is now dispatched under insured transit.' : ''}
                ${newStatus === 'delivered' ? 'Your parcel has been successfully delivered and signed for. We trust your new timepiece brings you lasting joy.' : ''}
              </p>

              <!-- Dispatch / Tracking Details -->
              ${trackingNumber || courier ? `
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FAFAF9; border: 1px solid #EEEEEE; border-radius: 4px; padding: 18px; margin-bottom: 24px;">
                <tr>
                  <td style="font-size: 11px; color: #888888; text-transform: uppercase; letter-spacing: 1px; padding-bottom: 6px;">Courier Service</td>
                  <td style="font-size: 13px; font-weight: bold; color: #111111; text-align: right; padding-bottom: 6px;">${courier}</td>
                </tr>
                ${trackingNumber ? `
                <tr>
                  <td style="font-size: 11px; color: #888888; text-transform: uppercase; letter-spacing: 1px; padding-bottom: 6px;">Waybill / Tracking No.</td>
                  <td style="font-size: 13px; font-weight: bold; color: #111111; text-align: right; padding-bottom: 6px;">${trackingNumber}</td>
                </tr>` : ''}
                ${dispatchNotes ? `
                <tr>
                  <td style="font-size: 11px; color: #888888; text-transform: uppercase; letter-spacing: 1px;">Courier Notes</td>
                  <td style="font-size: 12px; color: #555555; text-align: right;">${dispatchNotes}</td>
                </tr>` : ''}
              </table>` : ''}

              <!-- Track Button -->
              <div style="text-align: center; margin: 30px 0 10px;">
                <a href="${trackingUrl || viewOrderUrl}" target="_blank" style="display: inline-block; background-color: #111827; color: #FFFFFF; font-size: 13px; font-weight: bold; letter-spacing: 1.5px; text-transform: uppercase; text-decoration: none; padding: 14px 32px; border-radius: 2px;">
                  ${trackingUrl ? 'Track Package Live &rarr;' : 'View Order Details &rarr;'}
                </a>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 36px; text-align: center; font-size: 11px; color: #888888; border-top: 1px solid #EEEEEE;">
              &copy; ${new Date().getFullYear()} ${storeName}. For support, reply to this email or reach our concierge at ${contactEmail}.
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  const text = `
Order #${orderId} Status Update: ${newStatus.toUpperCase()}

Dear ${customerName},
Your order has been updated to: ${newStatus.toUpperCase()}.
${courier ? `Courier: ${courier}\n` : ''}${trackingNumber ? `Tracking Number: ${trackingNumber}\n` : ''}
View order details: ${viewOrderUrl}
  `.trim();

  return { html, text, subject: `Order #${orderId.slice(-6).toUpperCase()} Update: ${newStatus.toUpperCase()} — ${storeName}` };
};
