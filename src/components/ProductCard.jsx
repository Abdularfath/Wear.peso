import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLocalization } from '../context/LocalizationContext';
import { useStoreConfig } from '../context/StoreConfigContext';
import { isProductOutOfStock } from '../hooks/useProducts';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { formatPrice, language, isRTL } = useLocalization();
  const { storeConfig } = useStoreConfig();
  const [imgHovered, setImgHovered] = useState(false);

  if (!product) return null;

  const outOfStock = isProductOutOfStock(product);
  const isWishlisted = isInWishlist(product.id);

  // Gallery resolution for hover angle if available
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
      toast.error(language === 'AR' ? 'عذراً، هذه القطعة غير متوفرة حالياً' : 'This timepiece is currently reserved.');
      return;
    }
    addToCart(product, 1);
    toast.success(`${product.name} ${language === 'AR' ? 'أضيفت إلى حقيبتك' : 'added to your bag'}`);
  };

  const handleBuyNow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) {
      toast.error(language === 'AR' ? 'عذراً، هذه القطعة غير متوفرة حالياً' : 'This timepiece is currently reserved.');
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

  return (
    <div 
      onClick={handleCardClick}
      data-testid="product-card"
      className={`group relative transition-all duration-300 flex flex-col justify-between cursor-pointer bg-[#16171B] border border-white/10 hover:border-[#C5A880]/60 hover:shadow-2xl ${
        outOfStock ? 'opacity-85' : 'hover:-translate-y-1'
      }`}
    >
      <div>
        {/* Top Badges & Heart Container */}
        <div className="relative w-full aspect-square sm:aspect-[4/4.5] overflow-hidden flex items-center justify-center p-4 bg-[#111215] border-b border-white/5">
          {/* 1916 Certified Badge */}
          <div className="absolute top-3 left-3 z-10 flex flex-col gap-1 items-start">
            <span className="px-2.5 py-1 text-[9px] font-mono uppercase tracking-[0.15em] font-semibold bg-[#0B0C10]/90 backdrop-blur-sm text-[#C5A880] border border-[#C5A880]/40">
              {product.badge || '1916 CERTIFIED'}
            </span>
            {product.isVip && (
              <span className="px-2 py-0.5 text-[8px] font-mono uppercase tracking-widest font-bold bg-[#C5A880] text-[#000]">
                VAULT
              </span>
            )}
          </div>

          {/* Availability Status */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
            {outOfStock ? (
              <span className="px-2 py-0.5 bg-rose-950/80 text-rose-300 border border-rose-500/30 text-[9px] uppercase tracking-wider font-semibold">
                RESERVED
              </span>
            ) : (
              <span className="px-2 py-0.5 bg-emerald-950/60 text-emerald-400 border border-emerald-500/30 text-[9px] uppercase tracking-wider font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                AVAILABLE
              </span>
            )}
          </div>

          {/* Wishlist Heart Button */}
          <button
            type="button"
            onClick={handleWishlistToggle}
            className={`absolute bottom-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
              isWishlisted
                ? 'bg-[#C5A880] text-black shadow-lg'
                : 'bg-black/60 backdrop-blur-md text-white/70 hover:text-white hover:bg-black/90'
            }`}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <span
              className="material-symbols-outlined text-[18px]"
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
              className={`w-full h-full object-contain p-2 transition-transform duration-700 ease-out group-hover:scale-108 ${
                outOfStock ? 'grayscale-[30%] opacity-70' : ''
              }`}
            />
          ) : (
            <span className="material-symbols-outlined text-[48px] text-[#C5A880]">watch</span>
          )}

          {/* Quick-glance Box & Papers Banner */}
          {product.boxAndPapers && (
            <div className="absolute inset-x-0 bottom-0 py-1 bg-black/80 backdrop-blur-xs text-[#A1A1A6] text-center text-[9px] uppercase tracking-widest font-mono border-t border-white/5">
              BOX & PAPERS INCLUDED
            </div>
          )}
        </div>

        {/* Watch Information */}
        <div className="p-4 flex flex-col gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] font-semibold text-[#C5A880]">
            {brandName}
          </span>
          <h3 className="font-serif text-[15px] sm:text-[17px] font-medium leading-snug text-white line-clamp-1 group-hover:text-[#C5A880] transition-colors">
            {product.name}
          </h3>
          
          {specText && (
            <p className="text-[11px] font-mono tracking-wider text-[#8E8E93] line-clamp-1">
              {specText}
            </p>
          )}

          {product.condition && (
            <p className="text-[11px] text-[#A1A1A6]/80 line-clamp-1 italic">
              {product.condition}
            </p>
          )}
        </div>
      </div>

      {/* Bottom Section: Price, Financing & Action Buttons */}
      <div className="p-4 pt-0 flex flex-col gap-3">
        {/* Price & Affirm Note */}
        <div className="pt-3 border-t border-white/10 flex flex-col gap-0.5">
          <div className="flex items-baseline justify-between">
            <span className="text-lg sm:text-xl font-bold font-mono tracking-tight text-white">
              {formatPrice(Number(product.price) || 0)}
            </span>
            {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
              <span className="text-xs line-through font-mono text-[#8E8E93]">
                {formatPrice(Number(product.originalPrice))}
              </span>
            )}
          </div>
          {monthlyEstimate > 0 && (
            <span className="text-[10px] text-[#A1A1A6] tracking-wide">
              Or ${monthlyEstimate.toLocaleString()}/mo with Affirm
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
            className={`py-2 px-2 text-[11px] uppercase font-bold tracking-wider transition-all border flex items-center justify-center gap-1.5 ${
              outOfStock 
                ? 'opacity-40 cursor-not-allowed border-white/10 text-white/50' 
                : 'bg-[#1C1D22] hover:bg-[#25262C] text-white border-white/20 active:scale-95 cursor-pointer'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]">shopping_bag</span>
            <span>{language === 'AR' ? 'حقيبة' : 'BAG'}</span>
          </button>

          <button
            type="button"
            data-testid="buy-now-btn"
            disabled={outOfStock}
            onClick={handleBuyNow}
            className={`py-2 px-2 text-[11px] uppercase font-bold tracking-wider transition-all flex items-center justify-center gap-1.5 ${
              outOfStock 
                ? 'opacity-40 cursor-not-allowed bg-[#C5A880]/30 text-black/50' 
                : 'bg-[#C5A880] hover:bg-[#B38E5D] text-black shadow-md active:scale-95 cursor-pointer'
            }`}
          >
            <span>{language === 'AR' ? 'شراء' : 'ACQUIRE'}</span>
            <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
