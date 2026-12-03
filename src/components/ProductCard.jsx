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

  const brandName = product.brand || (product.name ? product.name.split(' ')[0] : 'ROLEX');
  const refText = product.referenceNumber ? `Ref. ${product.referenceNumber}` : '';
  const specText = [refText, product.caseSize].filter(Boolean).join(' • ');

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

  const isRolex = brandName.toUpperCase().includes('ROLEX') || product.category?.includes('Rolex');

  return (
    <Link 
      to={`/products/${product.id}`}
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
                const fallback = '/1916_files/Category_Tiles_New_Watches_1fa8a377b9.jpg';
                if (!e.currentTarget.dataset.fallbackTried) {
                  e.currentTarget.dataset.fallbackTried = '1';
                  e.currentTarget.src = fallback;
                } else {
                  setImgFailed(true);
                }
              }}
              className={`w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-108 filter group-hover:drop-shadow-md ${
                outOfStock ? 'grayscale-[20%] opacity-70' : ''
              }`}
              style={{ imageRendering: '-webkit-optimize-contrast' }}
              loading="lazy"
            />
          ) : (
            <span className="material-symbols-outlined text-[48px] text-[#595959]">watch</span>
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
            <p className="text-[11px] font-sans text-[#595959] line-clamp-1">
              {specText}
            </p>
          )}

          {product.condition && (
            <p className="text-[11px] text-[#595959] line-clamp-1 italic">
              {product.condition}
            </p>
          )}
        </div>
      </div>

      {/* Bottom Section: Price & Financing (No Bag/Buy Now buttons per 1916 Company standard) */}
      <div className="p-4 pt-0 flex flex-col gap-2">
        <div className="pt-2.5 border-t border-[#EAEAEA] flex flex-col gap-0.5">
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
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-base sm:text-lg font-bold font-sans tracking-tight text-[#111111]">
                  {formatPrice(effectivePrice)}
                </span>
                {comparePrice && (
                  <span className="text-xs line-through text-[#595959]">
                    {formatPrice(comparePrice)}
                  </span>
                )}
              </div>
            );
          })()}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
