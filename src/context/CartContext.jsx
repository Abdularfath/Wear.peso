import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { isProductOutOfStock } from '../hooks/useProducts';
import { useAuth } from './AuthContext';
import { useSyncedUserList } from '../hooks/useSyncedUserList';
import { getCartItemKey, mergeCartItems } from '../utils/checkoutSession';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const { currentUser, loading: authLoading } = useAuth();
    const {
        items: cartItems,
        setItems: setCartItems,
        loading: cartLoading
    } = useSyncedUserList({
        currentUser,
        authLoading,
        guestStorageKey: 'wearpeso_cart_guest',
        userStoragePrefix: 'wearpeso_cart_',
        firestoreSubcollection: 'cart',
        mergeItems: mergeCartItems
    });
    const [isCartOpen, setIsCartOpen] = useState(false);

    const getItemCartKey = (item) => getCartItemKey(item);

    const addToCart = (product, quantity = 1, options = {}) => {
        if (!product || isProductOutOfStock(product)) {
            toast.error(`${product?.name || 'This item'} is currently out of stock.`);
            return;
        }
        const resolvedVariantLabel = product?.selectedSize || product?.selectedVariant?.nameEn || product?.selectedVariant?.weight || product?.variantLabel || '';
        const resolvedCartKey = product?.cartKey || (product?.selectedSize ? `${product.id}__${product.selectedSize}` : (product?.selectedVariant?.id ? `${product.id}__${product.selectedVariant.id}` : product.id));
        const normalizedProduct = {
            ...product,
            baseProductId: product.baseProductId || product.id,
            cartKey: resolvedCartKey,
            ...(resolvedVariantLabel ? { variantLabel: resolvedVariantLabel } : {})
        };
        setCartItems(prev => {
            const existingItemIndex = prev.findIndex(item => getItemCartKey(item) === resolvedCartKey);
            if (existingItemIndex >= 0) {
                const newCart = [...prev];
                newCart[existingItemIndex] = {
                    ...newCart[existingItemIndex],
                    quantity: (Number(newCart[existingItemIndex].quantity) || 1) + quantity
                };
                return newCart;
            }
            return [...prev, { ...normalizedProduct, quantity }];
        });

        if (options && options.openDrawer) {
            setIsCartOpen(true);
        } else {
            // Option 1: Silent add with sleek non-blocking notification toast
            const displayName = product.name || 'Item';

            toast.custom((t) => (
                <div 
                    className={`${t.visible ? 'animate-in fade-in slide-in-from-top-4' : 'animate-out fade-out'} max-w-sm w-full bg-surface-bright shadow-2xl rounded-2xl pointer-events-auto border border-gold-border/40 p-3 flex items-center justify-between gap-3 text-charcoal-noir`}
                    dir="ltr"
                >
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 border border-emerald-300">
                            <span className="material-symbols-outlined text-lg">check</span>
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-bold text-burgundy-royal truncate">{displayName}</p>
                            <p className="text-[11px] text-charcoal-muted truncate">
                                Added to Bag{resolvedVariantLabel ? ` • ${resolvedVariantLabel}` : ''}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            toast.dismiss(t.id);
                            setIsCartOpen(true);
                            if (window.location.pathname !== '/cart') {
                                window.history.pushState({}, '', '/cart');
                                window.dispatchEvent(new PopStateEvent('popstate'));
                            }
                        }}
                        className="px-3 py-1.5 bg-burgundy-royal hover:bg-burgundy-deep text-cream-alabaster text-xs font-bold font-label-caps uppercase tracking-wider rounded-lg shrink-0 transition-all shadow-xs active:scale-95 cursor-pointer touch-manipulation"
                    >
                        View Bag
                    </button>
                </div>
            ), { duration: 3200, position: 'top-right' });
        }
    };

    const removeFromCart = (itemKey) => {
        setCartItems(prev => prev.filter(item => getItemCartKey(item) !== itemKey));
    };

    const updateQuantity = (itemKey, newQuantity) => {
        if (newQuantity <= 0) {
            removeFromCart(itemKey);
            return;
        }
        setCartItems(prev => 
            prev.map(item => getItemCartKey(item) === itemKey ? { ...item, quantity: newQuantity } : item)
        );
    };

    const [appliedCoupon, setAppliedCoupon] = useState(() => {
        try {
            const saved = localStorage.getItem('store_applied_coupon');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });

    useEffect(() => {
        try {
            if (appliedCoupon) {
                localStorage.setItem('store_applied_coupon', JSON.stringify(appliedCoupon));
            } else {
                localStorage.removeItem('store_applied_coupon');
            }
        } catch (e) {
            // ignore
        }
    }, [appliedCoupon]);

    const applyCoupon = (couponObj) => {
        setAppliedCoupon(couponObj);
    };

    const removeCoupon = () => {
        setAppliedCoupon(null);
        toast.success("Promo code removed");
    };

    const clearCart = () => {
        setCartItems([]);
        setAppliedCoupon(null);
    };

    const cartTotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

    let discountAmount = 0;
    if (appliedCoupon && cartTotal > 0) {
        if (appliedCoupon.minSpend && cartTotal < appliedCoupon.minSpend) {
            discountAmount = 0;
        } else if (appliedCoupon.discountType === 'percentage') {
            discountAmount = (cartTotal * (appliedCoupon.discountValue || 0)) / 100;
            if (appliedCoupon.maxDiscount && discountAmount > appliedCoupon.maxDiscount) {
                discountAmount = appliedCoupon.maxDiscount;
            }
        } else {
            discountAmount = Math.min(cartTotal, appliedCoupon.discountValue || 0);
        }
    }
    discountAmount = Math.round(discountAmount * 100) / 100;
    const finalTotal = Math.max(0, cartTotal - discountAmount);

    const value = {
        cartItems,
        cartLoading,
        cartTotal,
        cartCount,
        appliedCoupon,
        discountAmount,
        finalTotal,
        applyCoupon,
        removeCoupon,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};
