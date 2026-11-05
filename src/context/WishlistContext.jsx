import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { currentUser, loading: authLoading } = useAuth();

  // Storage key scoped to user ID when logged in, or guest key when logged out
  const currentKey = !authLoading && currentUser?.uid 
    ? `wishlist_${currentUser.uid}` 
    : (!authLoading ? 'wishlist_guest' : null);

  const [wishlistItems, setWishlistItems] = useState([]);
  const activeKeyRef = useRef(null);

  // 1. Sync wishlistItems from localStorage whenever user / storage key changes
  useEffect(() => {
    if (authLoading || !currentKey) return;

    try {
      const saved = localStorage.getItem(currentKey);
      const parsed = saved ? JSON.parse(saved) : [];
      setWishlistItems(Array.isArray(parsed) ? parsed : []);
    } catch (e) {
      console.error('Error loading wishlist for key:', currentKey, e);
      setWishlistItems([]);
    }
    activeKeyRef.current = currentKey;
  }, [currentKey, authLoading]);

  // 2. Persist wishlist changes to localStorage for the active user key
  useEffect(() => {
    if (authLoading || !currentKey) return;
    // Guard against race conditions where wishlistItems still holds previous user's items
    if (activeKeyRef.current !== currentKey) return;

    try {
      localStorage.setItem(currentKey, JSON.stringify(wishlistItems));
    } catch (e) {
      console.error('Error saving wishlist for key:', currentKey, e);
    }
  }, [wishlistItems, currentKey, authLoading]);

  const toggleWishlist = (product) => {
    if (!product || !product.id) return;
    const exists = wishlistItems.some(item => String(item.id) === String(product.id));
    if (exists) {
      setWishlistItems(prev => prev.filter(item => String(item.id) !== String(product.id)));
      toast.success(`${product.name || 'Treasure'} removed from Vault`, {
        id: `wishlist-${product.id}`,
        icon: '🤍',
        duration: 2500
      });
    } else {
      setWishlistItems(prev => [...prev, product]);
      toast.success(`${product.name || 'Treasure'} added to Vault`, {
        id: `wishlist-${product.id}`,
        icon: '❤️',
        duration: 2500
      });
    }
  };

  const removeFromWishlist = (id) => {
    setWishlistItems(prev => prev.filter(item => String(item.id) !== String(id)));
  };

  const isInWishlist = (id) => {
    if (!id) return false;
    return wishlistItems.some(item => String(item.id) === String(id));
  };

  const wishlistCount = wishlistItems.length;

  return (
    <WishlistContext.Provider value={{ wishlistItems, toggleWishlist, removeFromWishlist, isInWishlist, wishlistCount }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
