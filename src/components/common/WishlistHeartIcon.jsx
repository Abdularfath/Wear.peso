import React from 'react';

/**
 * Crisp SVG wishlist heart that renders solid filled color when active
 * and white-filled outline when inactive, independent of font variable axes.
 */
const WishlistHeartIcon = ({ active = false, className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill={active ? 'currentColor' : '#FFFFFF'}
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`transition-transform duration-200 ${active ? 'scale-110' : 'scale-100'} ${className}`}
    aria-hidden="true"
  >
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

export default WishlistHeartIcon;
