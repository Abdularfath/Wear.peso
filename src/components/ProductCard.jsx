import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLocalization } from '../context/LocalizationContext';
import { isProductOutOfStock } from '../hooks/useProducts';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { formatPrice, language } = useLocalization();
  const [imgHovered, setImgHovered] = useState(false);

  if (!product) return null;

  const outOfStock = isProductOutOfStock(product);
  const isWishlisted = isInWishlist(product.id);

  // Gallery resolution for hover angle
  const mainImage = product.imageUrl || '';
  const secondaryImage = (product.galleryImages && product.galleryImages.length > 0) 
    ? product.galleryImages[0] 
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
      toast.error(language === 'AR' ? 'عذراً، هذه القطعة محجوزة حالياً' : 'This timepiece is currently reserved.');
      return;
    }
    addToCart(product, 1);
    toast.success(`${product.name} ${language === 'AR' ? 'أضيفت إلى حقيبتك' : 'added to your vault bag'}`);
  };

  const handleBuyNow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) {
      toast.error(language === 'AR' ? 'عذراً، هذه القطعة محجوزة حالياً' : 'This timepiece is currently reserved.');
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
      className={`group relative transition-all duration-300 flex flex-col justify-between cursor-pointer bg-white border border-[#EAEAEA] hover:border-[#111111] hover:shadow-xl ${
        outOfStock ? 'opacity-85' : 'hover:-translate-y-1'
      }`}
    >
      <div>
        {/* Top Badges & Image Container */}
        <div className="relative w-full aspect-square overflow-hidden flex items-center justify-center p-6 bg-[#F8F8F8] border-b border-[#EAEAEA]">
          {/* CPO Badge */}
          <div className="absolute top-3 left-3 z-10 flex flex-col gap-1 items-start">
            <span className={`px-2.5 py-0.5 text-[9px] font-sans uppercase tracking-[0.14em] font-semibold rounded-[2px] ${
              isRolex 
                ? 'bg-[#006039] text-white' 
                : 'bg-[#111111] text-white'
            }`}>
              {product.badge || '1916 CERTIFIED PRE-OWNED'}
            </span>
          </div>

          {/* Availability Status */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
            {outOfStock ? (
              <span className="px-2 py-0.5 bg-rose-100 text-rose-800 text-[9px] uppercase tracking-wider font-semibold rounded-[2px]">
                RESERVED
              </span>
            ) : (
              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[9px] uppercase tracking-wider font-semibold rounded-[2px] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                READY TO SHIP
              </span>
            )}
          </div>

          {/* Wishlist Heart Button */}
          <button
            type="button"
            onClick={handleWishlistToggle}
            className={`absolute bottom-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
              isWishlisted
                ? 'bg-[#006039] text-white shadow-md'
                : 'bg-white/90 backdrop-blur-md text-[#555555] hover:text-[#006039] border border-[#E5E5E5] hover:bg-white'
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
              className={`w-full h-full object-contain p-2 transition-transform duration-700 ease-out group-hover:scale-105 ${
                outOfStock ? 'grayscale-[20%] opacity-70' : ''
              }`}
            />
          ) : (
            <span className="material-symbols-outlined text-[48px] text-[#888888]">watch</span>
          )}

          {/* Box & Papers Banner */}
          {product.boxAndPapers && (
            <div className="absolute inset-x-0 bottom-0 py-1 bg-white/95 text-[#555555] text-center text-[9px] uppercase tracking-wider font-sans border-t border-[#EAEAEA]">
              BOX & PAPERS INCLUDED
            </div>
          )}
        </div>

        {/* Watch Information */}
        <div className="p-4 flex flex-col gap-1">
          <span className="font-sans text-[11px] uppercase tracking-[0.16em] font-bold text-[#111111]">
            {brandName}
          </span>
          <h3 className="font-['Playfair_Display',serif] text-[15px] sm:text-[16px] font-normal leading-snug text-[#111111] line-clamp-1 group-hover:text-[#006039] transition-colors">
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

      {/* Bottom Section: Price, Financing & Action Buttons */}
      <div className="p-4 pt-0 flex flex-col gap-2.5">
        {/* Price & Affirm Note */}
        <div className="pt-2.5 border-t border-[#EAEAEA] flex flex-col gap-0.5">
          <div className="flex items-baseline justify-between">
            <span className="text-lg font-bold font-sans tracking-tight text-[#111111]">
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
              Starting at <strong className="text-[#111111]">${monthlyEstimate.toLocaleString()}/mo</strong> with Affirm
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            data-testid="add-to-bag-btn"
            disabled={outOfStock}
            onClick={handleAddToCart}
            className={`py-2 px-2 text-[11px] uppercase font-sans font-bold tracking-wider transition-all border flex items-center justify-center gap-1.5 rounded-[2px] ${
              outOfStock 
                ? 'opacity-40 cursor-not-allowed border-[#EAEAEA] text-gray-400' 
                : 'bg-white hover:bg-[#F6F6F6] text-[#111111] border-[#111111] active:scale-95 cursor-pointer'
            }`}
          >
            <span>BAG</span>
          </button>

          <button
            type="button"
            data-testid="buy-now-btn"
            disabled={outOfStock}
            onClick={handleBuyNow}
            className={`py-2 px-2 text-[11px] uppercase font-sans font-bold tracking-wider transition-all flex items-center justify-center gap-1.5 rounded-[2px] ${
              outOfStock 
                ? 'opacity-40 cursor-not-allowed bg-gray-200 text-gray-500' 
                : isRolex
                  ? 'bg-[#006039] hover:bg-[#00482B] text-white shadow-xs active:scale-95 cursor-pointer'
                  : 'bg-[#111111] hover:bg-[#333333] text-white shadow-xs active:scale-95 cursor-pointer'
            }`}
          >
            <span>BUY NOW</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
