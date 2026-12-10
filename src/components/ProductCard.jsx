import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLocalization } from '../context/LocalizationContext';
import { useSiteContent } from '../hooks/useSiteContent';
import { isProductOutOfStock } from '../hooks/useProducts';
import { getOptimizedImageUrl } from '../services/cloudinary';
import { clearPendingBuyNowItem } from '../utils/checkoutSession';
import WishlistHeartIcon from './common/WishlistHeartIcon';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { formatPrice } = useLocalization();
  const { content } = useSiteContent();
  const [imgHovered, setImgHovered] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  if (!product) return null;

  const outOfStock = isProductOutOfStock(product);
  const isWishlisted = isInWishlist(product.id);

  // Gallery resolution for hover angle with high-fidelity optimization
  const mainImage = getOptimizedImageUrl(product.imageUrl || '');
  const secondaryImage = (product.galleryImages && product.galleryImages.length > 0) 
    ? getOptimizedImageUrl(product.galleryImages[0]) 
    : mainImage;

  const specText = [product.fit, product.colorway].filter(Boolean).join(' • ');

  const handleCardClick = () => {
    navigate(`/products/${product.id}`);
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) {
      toast.error('This timepiece is currently reserved.');
      return;
    }
    addToCart(product, 1);
    toast.success(`${product.name} added to your vault bag`);
  };

  const handleBuyNow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) {
      toast.error('This timepiece is currently reserved.');
      return;
    }
    addToCart(product, 1);
    clearPendingBuyNowItem();
    navigate('/checkout', { state: { fromCart: true } });
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <Link 
      to={`/products/${product.id}`}
      data-testid="product-card"
      className={`group relative transition-all duration-300 flex flex-col justify-between cursor-pointer bg-white ${
        outOfStock ? 'opacity-80' : ''
      }`}
    >
      <div>
        {/* Image Container matching Default Club minimal studio grid */}
        <div className="relative w-full aspect-[4/5] overflow-hidden flex items-center justify-center bg-[#F9F9F9]">
          {/* Subtle Wishlist Heart Button */}
          <button
            type="button"
            onClick={handleWishlistToggle}
            className={`absolute top-3 right-3 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-90 border ${
              isWishlisted
                ? 'bg-white border-red-200 text-red-600 shadow-md opacity-100'
                : 'bg-white/90 backdrop-blur-xs text-[#595959] hover:text-[#111111] border-[#E5E5E5] hover:bg-white opacity-90 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100'
            }`}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            aria-pressed={isWishlisted}
          >
            <WishlistHeartIcon active={isWishlisted} className="w-[18px] h-[18px]" />
          </button>

          {/* Watch Studio Image */}
          {mainImage && !imgFailed ? (
            <img 
              src={(imgHovered && secondaryImage) ? secondaryImage : mainImage} 
              alt={product.name}
              onMouseEnter={() => setImgHovered(true)}
              onMouseLeave={() => setImgHovered(false)}
              onError={(e) => {
                const fallback = 'https://default.club/cdn/shop/files/991526853257Beige_1.jpg?v=1786104339&width=500';
                if (!e.currentTarget.dataset.fallbackTried) {
                  e.currentTarget.dataset.fallbackTried = '1';
                  e.currentTarget.src = fallback;
                } else {
                  setImgFailed(true);
                }
              }}
              className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${
                outOfStock ? 'grayscale-[20%] opacity-70' : ''
              }`}
              loading="lazy"
            />
          ) : (
            <span className="material-symbols-outlined text-[48px] text-[#757575]">checkroom</span>
          )}

          {/* Default Club "Choose options" quick action */}
          <span className="absolute bottom-3 left-3 right-3 bg-white/95 text-[#111111] text-[11px] font-medium uppercase tracking-[0.08em] py-2.5 text-center border border-[#E5E5E5] opacity-95 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-200">
            {outOfStock ? 'Sold Out' : 'Choose options'}
          </span>
        </div>

        {/* Apparel Information */}
        <div className="pt-3 pb-1 flex flex-col gap-1">
          <h3 className="font-sans text-[14px] font-normal leading-snug text-[#111111] line-clamp-1 group-hover:underline">
            {product.name}
          </h3>
          {specText && (
            <p className="text-[12px] font-sans text-[#757575] line-clamp-1">
              {specText}
            </p>
          )}
        </div>
      </div>

      {/* Bottom Section: Sale & Regular Price */}
      <div className="pt-0.5 pb-2 flex flex-col gap-1">
        {(() => {
          const basePrice = Number(product.price) || 0;
          const dp = Number(product.discountPrice);
          const now = new Date();
          const startOk = !product.discountStartDate || new Date(product.discountStartDate) <= now;
          const endOk = !product.discountEndDate || new Date(`${product.discountEndDate}T23:59:59`) >= now;
          const hasDiscount = dp > 0 && dp < basePrice && startOk && endOk;
          const effectivePrice = hasDiscount ? dp : basePrice;
          const comparePrice = hasDiscount
            ? basePrice
            : (product.originalPrice && Number(product.originalPrice) > effectivePrice
                ? Number(product.originalPrice)
                : null);

          return (
            <div className="flex items-baseline gap-2">
              <span className="text-[14px] font-medium font-sans text-[#111111]">
                {formatPrice(effectivePrice)}
              </span>
              {comparePrice && (
                <span className="text-[13px] line-through text-[#757575]">
                  {formatPrice(comparePrice)}
                </span>
              )}
            </div>
          );
        })()}
      </div>
    </Link>
  );
};

export default ProductCard;
