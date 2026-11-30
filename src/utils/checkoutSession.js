/**
 * Pure helpers for Checkout / Auth redirect persistence, Buy-Now recovery,
 * guest-to-account Bag & Wishlist merging, and Firestore payload sanitization.
 */

export const AUTH_RETURN_TO_KEY = 'zsw_auth_return_to';
export const PENDING_BUY_NOW_KEY = 'zsw_pending_buy_now_item';

const DISALLOWED_RETURN_PATHS = ['/login', '/signup', '/admin/login', '/master-login'];

/**
 * Validate that a return URL is a safe internal customer path and not an auth loop route.
 */
export function isSafeCustomerReturnPath(path) {
  if (typeof path !== 'string') return false;
  const trimmed = path.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return false;
  }
  const pathnameOnly = trimmed.split('?')[0].split('#')[0];
  return !DISALLOWED_RETURN_PATHS.includes(pathnameOnly);
}

/**
 * Persist the intended post-authentication route in sessionStorage.
 */
export function persistAuthReturnTo(path) {
  if (typeof sessionStorage === 'undefined') return;
  if (!isSafeCustomerReturnPath(path)) return;
  try {
    sessionStorage.setItem(AUTH_RETURN_TO_KEY, path.trim());
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

/**
 * Read the persisted post-authentication route from sessionStorage.
 */
export function readAuthReturnTo() {
  if (typeof sessionStorage === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(AUTH_RETURN_TO_KEY);
    return isSafeCustomerReturnPath(raw) ? raw.trim() : null;
  } catch {
    return null;
  }
}

/**
 * Clear the persisted post-authentication route.
 */
export function clearAuthReturnTo() {
  if (typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.removeItem(AUTH_RETURN_TO_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Resolve the safest post-auth redirect target from router location.state or sessionStorage.
 */
export function resolveAuthReturnTo(locationState, fallback = '/account') {
  const from = locationState?.from;
  if (from && typeof from === 'object' && typeof from.pathname === 'string') {
    const candidate = `${from.pathname}${from.search || ''}${from.hash || ''}`;
    if (isSafeCustomerReturnPath(candidate)) {
      return candidate;
    }
  } else if (typeof from === 'string' && isSafeCustomerReturnPath(from)) {
    return from.trim();
  }

  const stored = readAuthReturnTo();
  if (stored) {
    return stored;
  }

  return fallback;
}

/**
 * Persist a direct "Buy Now" item across auth redirects or refreshes.
 */
export function persistPendingBuyNowItem(item) {
  if (typeof sessionStorage === 'undefined') return;
  if (!item || typeof item !== 'object' || !item.id) return;
  try {
    sessionStorage.setItem(PENDING_BUY_NOW_KEY, JSON.stringify(item));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Restore a pending "Buy Now" item from sessionStorage.
 */
export function readPendingBuyNowItem() {
  if (typeof sessionStorage === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(PENDING_BUY_NOW_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && parsed.id ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Clear the persisted "Buy Now" item.
 */
export function clearPendingBuyNowItem() {
  if (typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.removeItem(PENDING_BUY_NOW_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Derive a deterministic key for a bag line item.
 */
export function getCartItemKey(item) {
  if (!item || typeof item !== 'object') return '';
  return String(item.cartKey || item.id || '');
}

/**
 * Merge guest cart items into account cart items, combining quantities for matching cart keys.
 */
export function mergeCartItems(accountItems = [], guestItems = []) {
  const mergedMap = new Map();

  const upsert = (item, combineQuantity) => {
    const key = getCartItemKey(item);
    if (!key) return;
    const normalizedQty = Math.max(1, Number(item.quantity) || 1);

    if (mergedMap.has(key)) {
      const existing = mergedMap.get(key);
      mergedMap.set(key, {
        ...existing,
        ...item,
        cartKey: existing.cartKey || item.cartKey || key,
        quantity: combineQuantity ? (Number(existing.quantity) || 1) + normalizedQty : normalizedQty
      });
    } else {
      mergedMap.set(key, {
        ...item,
        cartKey: item.cartKey || key,
        quantity: normalizedQty
      });
    }
  };

  if (Array.isArray(accountItems)) {
    accountItems.forEach((item) => upsert(item, false));
  }
  if (Array.isArray(guestItems)) {
    guestItems.forEach((item) => upsert(item, true));
  }

  return Array.from(mergedMap.values());
}

/**
 * Merge guest wishlist items into account wishlist items, deduplicating by product ID.
 */
export function mergeWishlistItems(accountItems = [], guestItems = []) {
  const mergedMap = new Map();

  const upsert = (item) => {
    if (!item || !item.id) return;
    const key = String(item.id);
    if (mergedMap.has(key)) {
      mergedMap.set(key, { ...mergedMap.get(key), ...item });
    } else {
      mergedMap.set(key, { ...item });
    }
  };

  if (Array.isArray(accountItems)) {
    accountItems.forEach(upsert);
  }
  if (Array.isArray(guestItems)) {
    guestItems.forEach(upsert);
  }

  return Array.from(mergedMap.values());
}

/**
 * Recursively strip undefined values so Firestore setDoc never rejects nested payloads.
 */
export function sanitizeForFirestore(value) {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (Array.isArray(value)) {
    return value
      .map((entry) => sanitizeForFirestore(entry))
      .filter((entry) => entry !== undefined);
  }
  if (typeof value === 'object') {
    if (value instanceof Date) return value.toISOString();
    const cleaned = {};
    for (const [k, v] of Object.entries(value)) {
      const next = sanitizeForFirestore(v);
      if (next !== undefined) {
        cleaned[k] = next;
      }
    }
    return cleaned;
  }
  if (typeof value === 'number' && !Number.isFinite(value)) {
    return 0;
  }
  return value;
}
