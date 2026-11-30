/**
 * Pure sales & date-time range calculation helpers for Admin Dashboard.
 */

export const SALES_RANGE_PRESETS = [
  { id: 'today', label: 'Today' },
  { id: '24h', label: 'Last 24h' },
  { id: '7d', label: '7 Days' },
  { id: '30d', label: '30 Days' },
  { id: 'all', label: 'All Time' },
  { id: 'custom', label: 'Custom' }
];

const CANCELLED_STATUSES = new Set(['cancelled', 'canceled', 'revoked']);

function parseSingleTimestamp(raw) {
  if (raw === null || raw === undefined || raw === '') return null;

  if (raw instanceof Date) {
    return Number.isNaN(raw.getTime()) ? null : raw;
  }
  if (typeof raw?.toDate === 'function') {
    const d = raw.toDate();
    return d instanceof Date && !Number.isNaN(d.getTime()) ? d : null;
  }
  if (typeof raw === 'object') {
    const secs = raw.seconds ?? raw._seconds;
    if (typeof secs === 'number' && Number.isFinite(secs)) {
      const d = new Date(secs * 1000);
      return Number.isNaN(d.getTime()) ? null : d;
    }
  }
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const ms = raw < 1e12 ? raw * 1000 : raw;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    if (/^\d+$/.test(trimmed)) {
      const num = Number(trimmed);
      const ms = num < 1e12 ? num * 1000 : num;
      const d = new Date(ms);
      return Number.isNaN(d.getTime()) ? null : d;
    }
    const d = new Date(trimmed);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  return null;
}

/**
 * Extract the best available order timestamp across Firestore Timestamp,
 * serialized seconds, numeric epoch, or ISO string formats.
 */
export function parseOrderTimestamp(order) {
  if (!order || typeof order !== 'object') return null;
  return (
    parseSingleTimestamp(order.createdAt) ||
    parseSingleTimestamp(order.payment?.paidAt) ||
    parseSingleTimestamp(order.updatedAt) ||
    null
  );
}

/**
 * Extract numeric gross total from an order across supported schema shapes.
 */
export function parseOrderTotalAmount(order) {
  if (!order || typeof order !== 'object') return 0;
  const raw =
    order.pricing?.total ??
    order.total ??
    order.totalAmount ??
    order.pricing?.amount ??
    order.payment?.amount ??
    0;

  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : 0;
  }
  if (typeof raw === 'string') {
    const cleaned = raw.replace(/[^0-9.-]/g, '');
    const parsed = parseFloat(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function isOrderCancelled(order) {
  const status = String(order?.status || '').trim().toLowerCase();
  return CANCELLED_STATUSES.has(status);
}

export function toDateTimeLocalInputValue(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const hh = pad(date.getHours());
  const mm = pad(date.getMinutes());
  return `${y}-${m}-${d}T${hh}:${mm}`;
}

export function resolveSalesDateRange(preset = 'today', customStart = '', customEnd = '', now = new Date()) {
  const ref = now instanceof Date && !Number.isNaN(now.getTime()) ? new Date(now) : new Date();

  if (preset === 'all') {
    return { start: null, end: null, label: 'All-Time Gross Sales' };
  }

  if (preset === '24h') {
    const start = new Date(ref.getTime() - 24 * 60 * 60 * 1000);
    return { start, end: ref, label: 'Last 24h Gross Sales' };
  }

  if (preset === '7d') {
    const start = new Date(ref);
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    const end = new Date(ref);
    end.setHours(23, 59, 59, 999);
    return { start, end, label: 'Last 7 Days Gross Sales' };
  }

  if (preset === '30d') {
    const start = new Date(ref);
    start.setDate(start.getDate() - 29);
    start.setHours(0, 0, 0, 0);
    const end = new Date(ref);
    end.setHours(23, 59, 59, 999);
    return { start, end, label: 'Last 30 Days Gross Sales' };
  }

  if (preset === 'custom') {
    const parsedStart = parseSingleTimestamp(customStart);
    const parsedEnd = parseSingleTimestamp(customEnd);
    return {
      start: parsedStart,
      end: parsedEnd,
      label: 'Custom Range Gross Sales'
    };
  }

  // Default: 'today' (local midnight -> end of local day)
  const start = new Date(ref);
  start.setHours(0, 0, 0, 0);
  const end = new Date(ref);
  end.setHours(23, 59, 59, 999);
  return { start, end, label: "Today's Gross Sales" };
}

/**
 * Filter non-cancelled orders within the resolved date-time range and sum gross sales.
 */
export function calculateSalesInRange(orders = [], options = {}) {
  const { preset = 'today', customStart = '', customEnd = '', now = new Date() } = options;
  const { start, end, label } = resolveSalesDateRange(preset, customStart, customEnd, now);
  const safeOrders = Array.isArray(orders) ? orders : [];

  const matchingOrders = safeOrders.filter((order) => {
    if (isOrderCancelled(order)) return false;
    if (!start && !end) return true;

    const orderDate = parseOrderTimestamp(order);
    if (!orderDate) return false;
    if (start && orderDate < start) return false;
    if (end && orderDate > end) return false;
    return true;
  });

  const totalSales = matchingOrders.reduce((sum, order) => sum + parseOrderTotalAmount(order), 0);

  return {
    totalSales,
    orderCount: matchingOrders.length,
    label,
    start,
    end
  };
}
