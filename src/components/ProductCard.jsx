import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useLocalization } from '../context/LocalizationContext';
import { useStoreConfig } from '../context/StoreConfigContext';
import { isProductOutOfStock } from '../hooks/useProducts';
import { CARD_ARCHETYPE_PRESETS, BUTTON_SHADOW_MAP, CARD_SHADOW_MAP, CARD_PADDING_MAP, formatButtonText } from '../config/store.config';

const SHADOW_CSS = {
  none: 'none',
  flat: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  sm: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
  luxury: '0 12px 30px -10px rgba(0, 0, 0, 0.18)',
  glow: '0 0 20px rgba(212, 175, 55, 0.35)'
};

const BUTTON_PADDING_MAP = {
  compact: { padding: '6px 12px', fontSize: '11px' },
  standard: { padding: '9px 16px', fontSize: '12px' },
  spacious: { padding: '12px 20px', fontSize: '13px' }
};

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

  // Dynamic Theme Tokens
  const theme = storeConfig?.theme || {};
  const colors = theme.colors || {};
  const buttons = theme.buttons || {};
  const cards = theme.cards || {};
  const universal = theme.universalArchetype || {};
  const cardArchetype = universal.cardStyle || 'luxury_framed';
  const archetypePreset = CARD_ARCHETYPE_PRESETS[cardArchetype] || CARD_ARCHETYPE_PRESETS.luxury_framed;

  const cardRadius = cards.borderRadius ?? archetypePreset.borderRadius;
  const cardBorderWidth = cards.borderWidth ?? archetypePreset.borderWidth;
  const cardBorderStyle = cards.borderStyle ?? archetypePreset.borderStyle;
  const cardBorderColor = (cardArchetype === 'bold_outlined' && (!cards.borderColor || cards.borderColor.includes('rgba(212, 175, 55')))
    ? '#000000'
    : (cards.borderColor || archetypePreset.borderColor || colors.border || 'rgba(212, 175, 55, 0.2)');
  const cardShadow = (cards.shadow && CARD_SHADOW_MAP[cards.shadow])
    ? CARD_SHADOW_MAP[cards.shadow]
    : (cardArchetype === 'bold_outlined'
      ? '5px 5px 0px 0px #000000'
      : (CARD_SHADOW_MAP[archetypePreset.shadow] || CARD_SHADOW_MAP.sm));
  const cardPadding = CARD_PADDING_MAP[cards.padding] || CARD_PADDING_MAP[archetypePreset.padding] || CARD_PADDING_MAP.comfortable;

  const innerImageRadius = cardArchetype === 'bold_outlined'
    ? '0px'
    : cardArchetype === 'modern_floating'
    ? '20px'
    : cardArchetype === 'clean_minimal'
    ? '0px'
    : '10px';

  const innerImageBorder = cardArchetype === 'bold_outlined'
    ? '2px solid #000000'
    : 'none';

  const btnRadius = buttons.borderRadius || '14px';
  const btnBorderWidth = buttons.borderWidth || '1px';
  const btnBorderStyle = buttons.borderStyle || 'solid';
  const btnBorderColor = buttons.borderColor || colors.accent || 'transparent';
  const btnTransform = buttons.textTransform || 'uppercase';
  const btnPadding = BUTTON_PADDING_MAP[buttons.spacing] || BUTTON_PADDING_MAP.standard;
  const btnShadow = BUTTON_SHADOW_MAP[buttons.shadow] || 'none';

  // Gallery resolution for hover angle if available
  const mainImage = product.imageUrl || '';
  const secondaryImage = (product.galleryImages && product.galleryImages.length > 0) 
    ? product.galleryImages[0] 
    : mainImage;

  const handleCardClick = () => {
    navigate(`/products/${product.id}`);
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) {
      toast.error(language === 'AR' ? 'عذراً، هذا المنتج غير متوفر حالياً' : 'This product is currently out of stock.');
      return;
    }
    addToCart(product, 1);
    toast.success(`${product.name} ${language === 'AR' ? 'أضيف إلى حقيبة المشتريات' : 'added to bag'}`);
  };

  const handleBuyNow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) {
      toast.error(language === 'AR' ? 'عذراً، هذا المنتج غير متوفر حالياً' : 'This product is currently out of stock.');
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
      style={{
        borderRadius: cardRadius,
        borderWidth: cardBorderWidth,
        borderStyle: cardBorderStyle,
        borderColor: cardBorderColor,
        boxShadow: cardShadow,
        padding: cardPadding,
        backgroundColor: colors.cardBg || '#FFFFFF'
      }}
      className={`group relative transition-all duration-300 flex flex-col justify-between cursor-pointer ${
        outOfStock ? 'opacity-90' : 'hover:-translate-y-1'
      }`}
    >
      <div>
        {/* Top Badges & Heart Container */}
        <div 
          className="relative w-full h-44 sm:h-64 overflow-hidden flex items-center justify-center p-2.5 sm:p-3 mb-2.5 sm:mb-4 transition-all"
          style={{
            backgroundColor: colors.surfaceAlt || '#FAF7F2',
            borderRadius: innerImageRadius,
            border: innerImageBorder
          }}
        >
          {/* VIP Badge */}
          {product.isVip && (
            <span
              className="absolute top-2.5 left-2.5 z-10 px-2.5 py-1 text-[10px] font-label-caps uppercase tracking-wider font-bold shadow-xs"
              style={{
                backgroundColor: colors.primary || '#58111A',
                color: colors.accentLight || '#E5C158',
                borderRadius: btnRadius
              }}
            >
              {language === 'AR' ? 'إصدار خاص' : 'VIP Reserve'}
            </span>
          )}

          {/* Stock Badge */}
          <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5">
            {outOfStock ? (
              <span className="px-2 py-0.5 bg-rose-950/80 text-rose-200 border border-rose-400/30 text-[10px] font-label-caps uppercase rounded-md flex items-center gap-1 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
                <span>{language === 'AR' ? 'نفد المخزون' : 'Out of Stock'}</span>
              </span>
            ) : (
              <span className="px-2 py-0.5 bg-emerald-950/80 text-emerald-300 border border-emerald-400/30 text-[10px] font-label-caps uppercase rounded-md flex items-center gap-1 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>{language === 'AR' ? 'متوفر' : 'In Stock'}</span>
              </span>
            )}
          </div>

          {/* Wishlist Heart Button */}
          <button
            type="button"
            onClick={handleWishlistToggle}
            className={`absolute bottom-2.5 right-2.5 z-10 w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-xs cursor-pointer active:scale-90 ${
              isWishlisted
                ? 'bg-burgundy-royal text-pure-white'
                : 'bg-white/90 backdrop-blur-sm text-charcoal-noir hover:text-burgundy-royal hover:bg-white'
            }`}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <span
              className="material-symbols-outlined text-[20px]"
              style={{ fontVariationSettings: isWishlisted ? "'FILL' 1" : "'FILL' 0" }}
            >
              {isWishlisted ? 'favorite' : 'favorite_border'}
            </span>
          </button>

          {/* Product Image */}
          {mainImage ? (
            <img 
              src={(imgHovered && secondaryImage) ? secondaryImage : mainImage} 
              alt={product.name}
              onMouseEnter={() => setImgHovered(true)}
              onMouseLeave={() => setImgHovered(false)}
              className={`w-full h-full object-contain transition-transform duration-500 group-hover:scale-105 ${
                outOfStock ? 'grayscale-[35%] opacity-75' : ''
              }`}
            />
          ) : (
            <span className="material-symbols-outlined text-[48px]" style={{ color: colors.accent }}>image</span>
          )}

          {/* Out of Stock Overlay Banner if completely unavailable */}
          {outOfStock && (
            <div className="absolute inset-x-0 bottom-0 py-1.5 bg-black/85 text-amber-300 text-center text-[10px] font-label-caps uppercase tracking-wider font-semibold">
              {language === 'AR' ? 'بانتظار الموسم الجديد' : 'Awaiting Harvest'}
            </div>
          )}
        </div>

        {/* Product Information */}
        <div className="flex flex-col gap-1 mb-3">
          <span className="font-label-caps text-[10px] uppercase tracking-widest font-semibold" style={{ color: colors.accent }}>
            {product.category || (language === 'AR' ? 'مجموعة ملكية' : 'Royal Reserve')}
          </span>
          <h3 
            className="font-headline-md text-sm sm:text-lg font-bold leading-snug line-clamp-1 transition-colors"
            style={{ color: colors.textPrimary || '#1A1414' }}
          >
            {product.name}
          </h3>
          {product.arabicName && (
            <span className="font-title-editorial text-xs line-clamp-1" style={{ color: colors.textMuted }}>
              {product.arabicName}
            </span>
          )}
          {product.description && (
            <p className="font-body-sm text-xs line-clamp-2 mt-1 leading-relaxed" style={{ color: colors.textMuted }}>
              {product.description}
            </p>
          )}
        </div>
      </div>

      {/* Bottom Section: Price & Actions */}
      <div className="pt-3 border-t flex flex-col gap-3" style={{ borderColor: cardBorderColor }}>
        {/* Price Row */}
        <div className="flex items-baseline justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-headline-sm text-sm sm:text-lg font-bold" style={{ color: colors.primary || '#58111A' }}>
              {formatPrice(Number(product.price) || 0)}
            </span>
            {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
              <span className="text-xs line-through font-mono" style={{ color: colors.textMuted }}>
                {formatPrice(Number(product.originalPrice))}
              </span>
            )}
          </div>
          {Number(product.shippingCharge) > 0 ? (
            <span className="text-[10px] font-medium" style={{ color: colors.textMuted }}>
              +{formatPrice(Number(product.shippingCharge))} {language === 'AR' ? 'شحن' : 'shipping'}
            </span>
          ) : (
            <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-medium">
              {language === 'AR' ? 'شحن مجاني' : 'Free Shipping'}
            </span>
          )}
        </div>

        {/* Action Buttons: Bag & Buy Now */}
        <div className="grid grid-cols-2 gap-2">
          {/* Add to Bag Button */}
          <button
            type="button"
            data-testid="add-to-bag-btn"
            disabled={outOfStock}
            onClick={handleAddToCart}
            style={{
              borderRadius: btnRadius,
              borderWidth: btnBorderWidth,
              borderStyle: btnBorderStyle,
              borderColor: btnBorderColor,
              textTransform: btnTransform,
              padding: btnPadding.padding,
              fontSize: btnPadding.fontSize,
              boxShadow: btnShadow,
              backgroundColor: colors.surfaceAlt || '#F4EFEB',
              color: colors.textPrimary || '#1A1414'
            }}
            className={`font-semibold flex items-center justify-center gap-1.5 transition-all ${
              outOfStock ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-85 active:scale-98 cursor-pointer'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">shopping_bag</span>
            <span>{language === 'AR' ? 'حقيبة' : formatButtonText('Add to Bag', btnTransform)}</span>
          </button>

          {/* Buy Now Button */}
          <button
            type="button"
            data-testid="buy-now-btn"
            disabled={outOfStock}
            onClick={handleBuyNow}
            style={{
              borderRadius: btnRadius,
              borderWidth: btnBorderWidth,
              borderStyle: btnBorderStyle,
              borderColor: btnBorderColor,
              textTransform: btnTransform,
              padding: btnPadding.padding,
              fontSize: btnPadding.fontSize,
              boxShadow: btnShadow,
              backgroundColor: colors.primary || '#58111A',
              color: '#FFFFFF'
            }}
            className={`font-semibold flex items-center justify-center gap-1.5 transition-all ${
              outOfStock ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90 active:scale-98 cursor-pointer'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">bolt</span>
            <span>{language === 'AR' ? 'شراء' : formatButtonText('Buy Now', btnTransform)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
