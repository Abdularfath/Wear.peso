import { useState, useEffect, useRef } from 'react';
import { useBackend } from '../core/context/BackendContext';
import { sanitizeForFirestore } from '../utils/checkoutSession';

const FIRESTORE_SYNC_TIMEOUT_MS = 10000;

function readLocalList(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readLocalUpdatedAt(key) {
  try {
    const raw = localStorage.getItem(`${key}__updatedAt`);
    return Number(raw) || 0;
  } catch {
    return 0;
  }
}

function writeLocalList(key, items, updatedAtMs = Date.now()) {
  try {
    localStorage.setItem(key, JSON.stringify(items));
    localStorage.setItem(`${key}__updatedAt`, String(updatedAtMs));
  } catch (e) {
    console.error('Error saving local list for key:', key, e);
  }
}

function withTimeout(promise, ms = FIRESTORE_SYNC_TIMEOUT_MS) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Firestore sync timeout')), ms)
    )
  ]);
}

/**
 * Shared hook that manages guest localStorage state, merges guest items into
 * the user's account on login/signup, and syncs updates to Firestore.
 */
export function useSyncedUserList({
  currentUser,
  authLoading,
  guestStorageKey,
  userStoragePrefix,
  firestoreSubcollection,
  mergeItems
}) {
  const { users: userRepo } = useBackend();
  const uid = !authLoading && currentUser?.uid ? currentUser.uid : null;
  const activeKey = !authLoading
    ? (uid ? `${userStoragePrefix}${uid}` : guestStorageKey)
    : null;

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const hydratedKeyRef = useRef(null);
  const skipNextPersistRef = useRef(false);

  // 1. Load & merge items whenever auth state / active storage key changes
  useEffect(() => {
    if (authLoading || !activeKey) {
      setLoading(true);
      return;
    }

    let cancelled = false;
    hydratedKeyRef.current = null;
    setLoading(true);

    if (!uid) {
      const guestItems = readLocalList(guestStorageKey);
      skipNextPersistRef.current = true;
      setItems(guestItems);
      hydratedKeyRef.current = activeKey;
      setLoading(false);
      return;
    }

    // Immediately surface local + guest items so UI does not flash empty while Firestore loads
    const initialLocalItems = readLocalList(activeKey);
    const initialGuestItems = readLocalList(guestStorageKey);
    const optimisticMerged = initialGuestItems.length > 0
      ? mergeItems(initialLocalItems, initialGuestItems)
      : initialLocalItems;
    skipNextPersistRef.current = true;
    setItems(optimisticMerged);

    const hydrateFromAccount = async () => {
      let remoteItems = null;
      let remoteUpdatedAt = 0;
      let remoteExists = false;

      try {
        const res = await withTimeout(userRepo.getSyncedList(uid, firestoreSubcollection));
        if (res.exists) {
          remoteExists = true;
          remoteItems = res.items;
          remoteUpdatedAt = res.updatedAtMs;
        }
      } catch (e) {
        console.warn(`Unable to fetch ${firestoreSubcollection} from Firestore, using local cache:`, e?.message || e);
      }

      if (cancelled) return;

      const latestLocalItems = readLocalList(activeKey);
      const latestLocalUpdatedAt = readLocalUpdatedAt(activeKey);
      const latestGuestItems = readLocalList(guestStorageKey);

      let baseAccountItems = latestLocalItems;
      let shouldPushRemote = false;

      if (remoteExists) {
        if (latestLocalUpdatedAt > remoteUpdatedAt && localStorage.getItem(activeKey) !== null) {
          baseAccountItems = latestLocalItems;
          shouldPushRemote = true;
        } else {
          baseAccountItems = remoteItems;
        }
      } else if (latestLocalItems.length > 0) {
        shouldPushRemote = true;
      }

      const finalItems = latestGuestItems.length > 0
        ? mergeItems(baseAccountItems, latestGuestItems)
        : baseAccountItems;

      const now = Date.now();
      skipNextPersistRef.current = true;
      setItems(finalItems);
      writeLocalList(activeKey, finalItems, now);

      if (latestGuestItems.length > 0) {
        shouldPushRemote = true;
        try {
          localStorage.removeItem(guestStorageKey);
          localStorage.removeItem(`${guestStorageKey}__updatedAt`);
        } catch {
          // ignore
        }
      }

      hydratedKeyRef.current = activeKey;
      setLoading(false);

      if (shouldPushRemote) {
        try {
          await withTimeout(
            userRepo.setSyncedList(uid, firestoreSubcollection, {
              items: sanitizeForFirestore(finalItems),
              updatedAt: new Date(now).toISOString(),
              updatedAtMs: now
            })
          );
        } catch (e) {
          console.warn(`Unable to sync ${firestoreSubcollection} to Firestore:`, e?.message || e);
        }
      }
    };

    hydrateFromAccount();

    return () => {
      cancelled = true;
    };
  }, [authLoading, activeKey, uid, guestStorageKey, firestoreSubcollection, mergeItems, userRepo]);

  // 2. Persist changes after hydration completes for the active key
  useEffect(() => {
    if (authLoading || loading || !activeKey) return;
    if (hydratedKeyRef.current !== activeKey) return;
    if (skipNextPersistRef.current) {
      skipNextPersistRef.current = false;
      return;
    }

    const now = Date.now();
    writeLocalList(activeKey, items, now);

    if (uid) {
      userRepo.setSyncedList(uid, firestoreSubcollection, {
        items: sanitizeForFirestore(items),
        updatedAt: new Date(now).toISOString(),
        updatedAtMs: now
      }).catch((e) => {
        console.warn(`Error persisting ${firestoreSubcollection} to Firestore:`, e?.message || e);
      });
    }
  }, [items, activeKey, uid, authLoading, loading, firestoreSubcollection, userRepo]);

  return { items, setItems, loading };
}
