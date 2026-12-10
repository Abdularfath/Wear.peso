/**
 * Pure helpers to normalize order, merchant, recipient, and logistics fields
 * into an industry-standard Shipping Receipt & Dispatch Manifest payload.
 */

export function formatReceiptCurrency(amount, currencyCode = 'USD') {
  const num = Number(amount);
  const safeNum = Number.isFinite(num) ? num : 0;
  return `${String(currencyCode || 'USD').toUpperCase()} ${safeNum.toFixed(2)}`;
}

export function formatReceiptDate(value) {
  if (!value) return new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
}

export function buildShippingReceiptData({
  order,
  content,
  storeConfig,
  logisticsOverrides = {},
  recipientOverrides = {},
  fallbackCurrency = 'USD'
}) {
  if (!order) return null;

  const orderId = String(order.id || 'ORDER');
  const orderRef = orderId.slice(0, 8).toUpperCase();
  const itemsRaw = Array.isArray(order.items) ? order.items : [];

  const items = itemsRaw.map((item, idx) => {
    const qty = Math.max(1, Number(item.quantity) || 1);
    const unitPrice = Number(item.price) || 0;
    const lineTotal = unitPrice * qty;
    const reference = item.referenceNumber || item.sku || item.baseProductId || item.id || 'N/A';
    const variant = item.variantLabel || item.caseSize || '';
    return {
      index: idx + 1,
      sku: String(reference),
      name: String(item.name || 'Apparel Item'),
      variant: String(variant),
      quantity: qty,
      unitPrice,
      lineTotal
    };
  });

  const computedSubtotal = items.reduce((sum, it) => sum + it.lineTotal, 0);
  const pricing = order.pricing || {};
  const subtotal = Number(pricing.subtotal ?? (computedSubtotal > 0 ? computedSubtotal : order.total)) || 0;
  const discount = Number(pricing.discount || 0) || 0;
  const shipping = Number(pricing.shipping ?? (subtotal >= 500 || subtotal === 0 ? 0 : 35)) || 0;
  const total = Number(pricing.total ?? order.total ?? order.totalAmount ?? pricing.amount ?? (subtotal - discount + shipping)) || 0;
  const vat = Number(
    pricing.vat !== undefined
      ? pricing.vat
      : Math.max(0, total - Math.max(0, subtotal - discount) - shipping)
  ) || 0;
  const currencyCode = String(pricing.currency || order.payment?.currency || fallbackCurrency || 'USD').toUpperCase();
  const totalUnits = items.reduce((sum, it) => sum + it.quantity, 0);

  const storeName = content?.identity?.name || storeConfig?.identity?.name || 'Your Store';
  const storeAddress =
    content?.contact?.address ||
    content?.footer?.address ||
    storeConfig?.contact?.address ||
    'Authorized Dispatch Center';
  const storePhone = content?.contact?.phone || content?.contact?.conciergePhone || storeConfig?.contact?.phone || '';
  const storeEmail = content?.contact?.email || storeConfig?.contact?.email || '';

  const customerInfo = order.customerInfo || {};
  const shippingAddress = order.shippingAddress || {};
  const shippingDetails = order.shippingDetails || {};

  return {
    orderId,
    orderRef,
    status: String(order.status || 'pending').toUpperCase(),
    orderDate: formatReceiptDate(order.createdAt),
    generatedAt: formatReceiptDate(new Date().toISOString()),
    merchant: {
      name: storeName,
      tagline: content?.identity?.tagline || storeConfig?.identity?.tagline || 'LUXURY TIMEPIECES',
      address: storeAddress,
      phone: storePhone,
      email: storeEmail
    },
    recipient: {
      fullName: customerInfo.fullName || shippingAddress.fullName || 'Client',
      phone: recipientOverrides.phone || customerInfo.phone || shippingAddress.phone || 'Not provided',
      email: customerInfo.email || order.customerEmail || 'Not provided',
      city: customerInfo.city || customerInfo.emirate || shippingAddress.city || '',
      address: recipientOverrides.address || customerInfo.address || shippingAddress.addressLine1 || 'Not provided',
      isGift: Boolean(customerInfo.isGift)
    },
    logistics: {
      courierPartner: logisticsOverrides.courierPartner || shippingDetails.courierPartner || 'Armored Courier VIP Fleet',
      trackingNumber: logisticsOverrides.trackingNumber || shippingDetails.trackingNumber || 'Pending Assignment',
      trackingUrl: logisticsOverrides.trackingUrl || shippingDetails.trackingUrl || '',
      dispatchNotes: logisticsOverrides.dispatchNotes || shippingDetails.dispatchNotes || ''
    },
    items,
    totals: {
      currencyCode,
      subtotal,
      discount,
      couponCode: pricing.couponCode || null,
      shipping,
      vat,
      total,
      totalUnits
    },
    payment: {
      method: String(order.payment?.method || 'N/A').replace(/_/g, ' ').toUpperCase(),
      status: String(order.payment?.status || 'pending').replace(/_/g, ' ').toUpperCase(),
      paymentIntentId: order.payment?.paymentIntentId || 'N/A'
    }
  };
}
