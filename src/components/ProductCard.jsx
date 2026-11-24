import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLocalization } from '../context/LocalizationContext';
import { useSiteContent } from '../hooks/useSiteContent';
import { isProductOutOfStock } from '../hooks/useProducts';
import { getOptimizedImageUrl } from '../services/cloudinary';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { formatPrice } = useLocalization();
  const { content } = useSiteContent();
  const [imgHovered, setImgHovered] = useState(false);

  if (!product) return null;

  const outOfStock = isProductOutOfStock(product);
  const isWishlisted = isInWishlist(product.id);

  // Gallery resolution for hover angle with high-fidelity optimization
  const mainImage = getOptimizedImageUrl(product.imageUrl || '');
  const secondaryImage = (product.galleryImages && product.galleryImages.length > 0) 
    ? getOptimizedImageUrl(product.galleryImages[0]) 
    : mainImage;

  const brandName = product.brand || (product.name ? product.name.split(' ')[0] : 'ROLEX');
  const refText = product.referenceNumber ? `Ref. ${product.referenceNumber}` : '';
  const specText = [refText, product.caseSize].filter(Boolean).join(' • ');

  // Affirm 24-month calculation
  const monthlyEstimate = Math.round((Number(product.price) || 0) / 24);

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
    navigate('/checkout');
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const isRolex = brandName.toUpperCase().includes('ROLEX') || product.category?.includes('Rolex');

  return (
    <div 
      onClick={handleCardClick}
      data-testid="product-card"
      className={`group relative transition-all duration-300 flex flex-col justify-between cursor-pointer bg-white border border-[#EAEAEA] hover:border-[#111111] hover:shadow-[0_16px_36px_rgba(0,0,0,0.12)] ${
        outOfStock ? 'opacity-85' : 'hover:-translate-y-1'
      }`}
    >
      <div>
        {/* Image Container matching The 1916 Company minimal luxury grid */}
        <div className="relative w-full aspect-square overflow-hidden flex items-center justify-center p-3 sm:p-4 bg-[#FBFBFA] border-b border-[#EAEAEA]">
          {/* Subtle Wishlist Heart Button */}
          <button
            type="button"
            onClick={handleWishlistToggle}
            className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
              isWishlisted
                ? 'bg-[#111111] text-white shadow-md'
                : 'bg-white/80 backdrop-blur-xs text-[#666666] hover:text-[#111111] border border-[#E5E5E5] hover:bg-white opacity-0 group-hover:opacity-100'
            }`}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <span
              className="material-symbols-outlined text-[17px]"
              style={{ fontVariationSettings: isWishlisted ? "'FILL' 1" : "'FILL' 0" }}
            >
              {isWishlisted ? 'favorite' : 'favorite_border'}
            </span>
          </button>

          {/* Watch Studio Image */}
          {mainImage ? (
            <img 
              src={(imgHovered && secondaryImage) ? secondaryImage : mainImage} 
              alt={product.name}
              onMouseEnter={() => setImgHovered(true)}
              onMouseLeave={() => setImgHovered(false)}
              className={`w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-108 filter group-hover:drop-shadow-md ${
                outOfStock ? 'grayscale-[20%] opacity-70' : ''
              }`}
              style={{ imageRendering: '-webkit-optimize-contrast' }}
              loading="lazy"
            />
          ) : (
            <span className="material-symbols-outlined text-[48px] text-[#888888]">watch</span>
          )}
        </div>

        {/* Watch Information */}
        <div className="p-4 flex flex-col gap-1">
          <span className="font-blanka text-[11px] uppercase tracking-[0.16em] font-bold text-[#111111]">
            {brandName}
          </span>
          <h3 className="font-caslon text-[16px] sm:text-[17px] font-normal leading-snug text-[#111111] line-clamp-1 group-hover:text-[#8B5A2B] transition-colors">
            {product.name}
          </h3>
          
          {specText && (
            <p className="text-[11px] font-sans text-[#666666] line-clamp-1">
              {specText}
            </p>
          )}

          {product.condition && (
            <p className="text-[11px] text-[#777777] line-clamp-1 italic">
              {product.condition}
            </p>
          )}
        </div>
      </div>

      {/* Bottom Section: Price & Financing (No Bag/Buy Now buttons per 1916 Company standard) */}
      <div className="p-4 pt-0 flex flex-col gap-2">
        <div className="pt-2.5 border-t border-[#EAEAEA] flex flex-col gap-0.5">
          <div className="flex items-baseline justify-between">
            <span className="text-base sm:text-lg font-bold font-sans tracking-tight text-[#111111]">
              {formatPrice(Number(product.price) || 0)}
            </span>
            {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
              <span className="text-xs line-through text-[#888888]">
                {formatPrice(Number(product.originalPrice))}
              </span>
            )}
          </div>
          {monthlyEstimate > 0 && (
            <span className="text-[10px] text-[#666666] tracking-wide">
              Starting at <strong className="text-[#111111]">{formatPrice(monthlyEstimate)}/mo</strong> with Affirm
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
