import React, { createContext, useContext } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';
import { useSyncedUserList } from '../hooks/useSyncedUserList';
import { mergeWishlistItems } from '../utils/checkoutSession';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { currentUser, loading: authLoading } = useAuth();
  const {
    items: wishlistItems,
    setItems: setWishlistItems,
    loading: wishlistLoading
  } = useSyncedUserList({
    currentUser,
    authLoading,
    guestStorageKey: 'wishlist_guest',
    userStoragePrefix: 'wishlist_',
    firestoreSubcollection: 'wishlist',
    mergeItems: mergeWishlistItems
  });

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
    <WishlistContext.Provider value={{ wishlistItems, wishlistLoading, toggleWishlist, removeFromWishlist, isInWishlist, wishlistCount }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
