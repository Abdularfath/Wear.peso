import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useProducts, isProductOutOfStock } from '../../hooks/useProducts';
import { useReviews } from '../../hooks/useReviews';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useLocalization } from '../../context/LocalizationContext';
import { getProductGallery, getLocalizedDescription, getProductWeightVariants } from '../../utils/productHelpers';
import ProductCard from '../../components/ProductCard';
import { useStorefrontSettings } from '../../hooks/useStorefrontSettings';
import { useStoreConfig } from '../../context/StoreConfigContext';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getProductById, products, fetchProducts } = useProducts();
  const { reviews, submitReview, loading: reviewsLoading } = useReviews(id);
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { formatPrice, t, isRTL } = useLocalization();
  const { settings } = useStorefrontSettings();
  const { storeConfig } = useStoreConfig();
  const storeName = storeConfig?.identity?.name || 'ZSW_Watches';
  
  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null); 
  const [isAdded, setIsAdded] = useState(false);
  const [activeTab, setActiveTab] = useState('description');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  const variants = React.useMemo(() => getProductWeightVariants(product, isRTL), [product, isRTL]);

  useEffect(() => {
    if (variants && variants.length > 0) {
      const matching = product?.weight
        ? variants.find(
            v =>
              (v.weight && product.weight.toLowerCase().includes(v.weight.toLowerCase())) ||
              (v.nameEn && product.weight.toLowerCase().includes(v.nameEn.toLowerCase()))
          )
        : null;
      setSelectedVariant(matching || variants[0]);
    } else {
      setSelectedVariant(null);
    }
  }, [product?.id, isRTL, variants]);
  
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    name: '',
    email: '',
    title: '',
    comment: ''
  });

  const tabsSectionRef = useRef(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const data = await getProductById(id);
        if (data) {
          setProduct(data);
          setActiveImage(data.imageUrl || '');
        } else {
          setError('Product not found');
        }
      } catch (err) {
        toast.error(err?.message || err || "An error occurred");
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      if (isProductOutOfStock(product) || isAdded) {
        if (isProductOutOfStock(product)) {
          toast.error(`${product.name || 'This royal item'} is currently out of stock.`);
        }
        return;
      }
      const activeVar = (variants && variants.length > 0) ? (selectedVariant || variants[0]) : null;
      const effectivePrice = activeVar ? activeVar.price : (Number(product.discountPrice) || Number(product.price) || 0);
      const itemToAdd = {
        ...product,
        id: activeVar ? `${product.id}-${activeVar.id}` : product.id,
        baseProductId: product.id,
        name: activeVar ? `${product.name} (${activeVar.weight})` : product.name,
        arabicName: (product.arabicName && activeVar) ? `${product.arabicName} (${activeVar.weight})` : product.arabicName,
        selectedSize: activeVar ? (isRTL ? activeVar.nameAr : activeVar.nameEn) : (product.weight || 'Standard'),
        selectedWeight: activeVar ? activeVar.weight : (product.weight || 'Standard'),
        price: effectivePrice,
        originalBasePrice: Number(product.price) || 0
      };
      addToCart(itemToAdd, 1);
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 1500);
    }
  };

  const handleBuyNow = () => {
    if (product) {
      if (isProductOutOfStock(product)) {
        toast.error(`${product.name || 'This royal item'} is currently out of stock.`);
        return;
      }
      const activeVar = (variants && variants.length > 0) ? (selectedVariant || variants[0]) : null;
      const effectivePrice = activeVar ? activeVar.price : (Number(product.discountPrice) || Number(product.price) || 0);
      const itemToAdd = {
        ...product,
        id: activeVar ? `${product.id}-${activeVar.id}` : product.id,
        baseProductId: product.id,
        name: activeVar ? `${product.name} (${activeVar.weight})` : product.name,
        arabicName: (product.arabicName && activeVar) ? `${product.arabicName} (${activeVar.weight})` : product.arabicName,
        selectedSize: activeVar ? (isRTL ? activeVar.nameAr : activeVar.nameEn) : (product.weight || 'Standard'),
        selectedWeight: activeVar ? activeVar.weight : (product.weight || 'Standard'),
        price: effectivePrice,
        originalBasePrice: Number(product.price) || 0,
        quantity: 1
      };
      navigate('/checkout', { state: { buyNowItem: itemToAdd } });
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) {
      toast.error(isRTL ? 'يرجى كتابة تعليقك قبل الإرسال' : 'Please provide your review comments');
      return;
    }
    setSubmittingReview(true);
    try {
      await submitReview({
        productId: id,
        productName: product?.name || `${storeName} Reserve`,
        userName: reviewForm.name || (isRTL ? 'عميل ملكي' : 'Royal Patron'),
        userEmail: reviewForm.email,
        rating: reviewForm.rating,
        title: reviewForm.title,
        comment: reviewForm.comment
      });
      setReviewForm({ rating: 5, name: '', email: '', title: '', comment: '' });
      setShowReviewModal(false);
    } catch (err) {
      // toast handled in hook
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center p-20"><div className="w-8 h-8 rounded-full bg-gold-burnished animate-pulse"></div></div>;
  }

  if (error || !product) {
    return (
      <div className="flex flex-col items-center p-12 text-center">
        <span className="material-symbols-outlined text-[48px] text-charcoal-muted mb-4">inventory_2</span>
        <h2 className="font-headline-md text-burgundy-royal mb-2">{isRTL ? 'المنتج غير متوفر' : 'Product Not Found'}</h2>
        <p className="text-charcoal-muted font-body-sm mb-6">{error || (isRTL ? 'هذا العنصر غير متوفر حالياً في الأرشيف الملكي.' : 'This item is no longer available in the royal archive.')}</p>
        <Link to="/collections" className="px-6 py-2 bg-burgundy-royal text-pure-white rounded font-label-button">
          {isRTL ? 'العودة إلى التشكيلات' : 'Return to Collections'}
        </Link>
      </div>
    );
  }

  const primaryTitle = isRTL && product.arabicName ? product.arabicName : product.name;
  const secondaryTitle = isRTL ? product.name : product.arabicName;
  const gallery = getProductGallery(product);

  // Review metrics
  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0
    ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / totalReviews).toFixed(1)
    : '5.0';
  
  const ratingCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach(r => {
    const star = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
    ratingCounts[star] = (ratingCounts[star] || 0) + 1;
  });

  // Related products / Curated Royal Pairings
  const sameCategoryProducts = (products || []).filter(
    p => p.id !== id && (p.category === product?.category || !product?.category)
  );

  // 1. Highest Priority: Product-specific curated pairings set in /admin/products/edit
  const productCuratedIds = Array.isArray(product?.curatedPairingProductIds) ? product.curatedPairingProductIds : [];
  const productSpecificPairings = productCuratedIds
    .map(pId => (products || []).find(p => p.id === pId))
    .filter(Boolean)
    .filter(p => p.id !== id);

  // 2. Second Priority: Storewide default pairings from settings if configured
  const globalPairings = (settings?.curatedPairingProductIds || [])
    .map(pId => (products || []).find(p => p.id === pId))
    .filter(Boolean)
    .filter(p => p.id !== id);

  let candidatePairings = productSpecificPairings.length > 0
    ? productSpecificPairings
    : (globalPairings.length > 0 ? globalPairings : sameCategoryProducts);

  // If fewer than 4 items, backfill with other royal items so there are no empty gaps
  if (candidatePairings.length < 4) {
    const extraProducts = (products || [])
      .filter(p => p.id !== id && !candidatePairings.some(cp => cp.id === p.id))
      .slice(0, 4 - candidatePairings.length);
    candidatePairings = [...candidatePairings, ...extraProducts];
  }

  const relatedProducts = candidatePairings.slice(0, 4);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 text-on-surface select-none pb-28 lg:pb-16" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Breadcrumb Navigation */}
      <nav className="mb-4 sm:mb-6 flex items-center gap-2 text-charcoal-muted font-body-sm text-xs sm:text-sm">
        <Link to="/" className="hover:text-burgundy-royal transition-colors cursor-pointer">{t('home')}</Link>
        <span className="text-gold-antique text-[10px]">/</span>
        <Link to="/collections" className="hover:text-burgundy-royal transition-colors cursor-pointer">{product.category || 'Collection'}</Link>
        <span className="text-gold-antique text-[10px]">/</span>
        <span className="text-burgundy-royal font-medium truncate">{primaryTitle}</span>
      </nav>

      {/* 1. TOP BUY-BOX: 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Contained Gallery (Sticky on Desktop) */}
        <div className="lg:col-span-6 lg:sticky lg:top-36 flex flex-col items-center">
          {/* Main Product Image Container */}
          <div className="relative w-full max-w-[480px] aspect-square max-h-[460px] rounded-[14px] overflow-hidden shadow-md border border-gold-border/25 bg-cream-alabaster flex items-center justify-center p-6">
            {(activeImage || product.imageUrl) ? (
              <img
                alt={primaryTitle}
                className="w-full h-full object-contain filter drop-shadow-sm transition-all duration-300 transform-gpu hover:scale-105"
                src={activeImage || product.imageUrl}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="material-symbols-outlined text-gold-burnished text-[64px]">image</span>
              </div>
            )}

            {/* VIP Reserve Badge */}
            {product.isVip && (
              <div className={`absolute top-4 ${isRTL ? 'right-4' : 'left-4'} flex items-center gap-1.5 bg-burgundy-royal/90 text-gold-radiant backdrop-blur-md px-2.5 py-1 rounded-[10px] shadow-xs text-[10px] font-label-caps uppercase tracking-wider font-bold`}>
                <span className="material-symbols-outlined text-[13px]">verified</span>
                <span>{isRTL ? 'محصول خاص' : 'VIP Reserve'}</span>
              </div>
            )}

            {/* Wishlist Button */}
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleWishlist(product);
              }}
              className={`absolute top-4 ${isRTL ? 'left-4' : 'right-4'} w-10 h-10 rounded-full bg-cream-alabaster/90 backdrop-blur-md flex items-center justify-center shadow-md hover:bg-cream-alabaster active:scale-95 transition-all z-10 cursor-pointer border border-gold-border/30 ${
                isInWishlist(product.id) ? 'text-burgundy-royal' : 'text-charcoal-noir'
              }`}
              type="button"
              aria-label="Wishlist"
            >
              <span
                className="material-symbols-outlined text-[20px]"
                style={{ fontVariationSettings: isInWishlist(product.id) ? "'FILL' 1" : "'FILL' 0" }}
              >
                {isInWishlist(product.id) ? 'favorite' : 'favorite_border'}
              </span>
            </button>
          </div>

          {/* Gallery Thumbnails Strip */}
          {gallery.length > 1 && (
            <div className="flex items-center justify-center gap-2.5 mt-4 overflow-x-auto max-w-[480px] w-full pb-1 px-1 touch-pan-x">
              {gallery.map((img, idx) => {
                const isActive = (activeImage || product.imageUrl) === img;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`w-14 h-14 rounded-[10px] border-2 p-1 overflow-hidden transition-all shrink-0 bg-cream-alabaster cursor-pointer touch-manipulation active:scale-95 ${
                      isActive
                        ? 'border-burgundy-royal scale-105 shadow-xs ring-2 ring-gold-burnished/40'
                        : 'border-gold-border/30 opacity-70 hover:opacity-100 hover:border-gold-burnished'
                    }`}
                    title={isRTL ? `زاوية العرض ${idx + 1}` : `View Angle ${idx + 1}`}
                  >
                    <img src={img} alt={`Angle ${idx + 1}`} className="w-full h-full object-contain pointer-events-none rounded-[8px]" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Product Attributes, Dossier & Actions */}
        <div className="lg:col-span-6 flex flex-col justify-start">
          {/* Collection & Stock Badge */}
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-gold-burnished font-label-caps text-xs tracking-widest uppercase font-bold">
              <span className="material-symbols-outlined text-sm">stars</span>
              {isRTL ? `إصدار خاص من ${storeName}` : `${storeName} Signature Collection`}
            </span>
            {!isProductOutOfStock(product) ? (
              <span className="text-[10px] font-label-caps uppercase tracking-wider font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {t('inStock')}
              </span>
            ) : (
              <span className="text-[10px] font-label-caps uppercase tracking-wider font-bold text-rose-800 bg-rose-100 px-2.5 py-0.5 rounded-full border border-rose-200">
                {t('outOfStock')}
              </span>
            )}
          </div>

          {/* Titles */}
          <h1 className="font-headline text-2xl sm:text-3xl text-burgundy-deep font-bold leading-tight">
            {primaryTitle}
          </h1>
          {secondaryTitle && (
            <p className="font-headline-sm text-base sm:text-lg text-gold-burnished/90 mt-1">
              {secondaryTitle}
            </p>
          )}

          {/* Star Rating Snippet that clicks to open Reviews Tab */}
          <div
            onClick={() => {
              setActiveTab('reviews');
              tabsSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="flex items-center gap-2 mt-2 cursor-pointer group w-fit"
            title={isRTL ? 'انتقل إلى التقييمات' : 'Jump to Connoisseur Reviews'}
          >
            <div className="flex text-amber-500 text-sm tracking-tight">
              {'★'.repeat(5)}
            </div>
            <span className="text-xs font-bold text-burgundy-royal group-hover:underline">
              {averageRating}
            </span>
            <span className="text-xs text-charcoal-muted group-hover:text-burgundy-royal transition-colors">
              ({totalReviews} {isRTL ? 'تقييم ملكي' : 'Royal Reviews'})
            </span>
          </div>

          {/* Origin & Weight Tags */}
          {(product.origin || product.weight) && (
            <div className="flex items-center gap-2 mt-2 text-charcoal-muted font-body-sm text-xs">
              {product.origin && (
                <>
                  <span className="material-symbols-outlined text-gold-antique text-base">location_on</span>
                  <span>{product.origin}</span>
                </>
              )}
              {product.origin && product.weight && <span className="text-gold-antique">•</span>}
              {product.weight && <span className="text-charcoal-noir font-semibold">{product.weight}</span>}
            </div>
          )}

          {/* Price with VAT and Live Conversion */}
          <div className="mt-4 pt-3 border-t border-gold-border/20 flex items-baseline gap-3">
            <span className="font-headline text-2xl sm:text-3xl text-burgundy-royal font-bold">
              {formatPrice(selectedVariant ? selectedVariant.price : (product.discountPrice || product.price))}
            </span>
            {(!selectedVariant && product.discountPrice) && (
              <span className="text-sm text-charcoal-muted line-through font-mono">
                {formatPrice(product.price)}
              </span>
            )}
            <span className="text-xs text-charcoal-muted font-body-sm">
              {isRTL ? 'شاملاً ضريبة القيمة المضافة' : 'inclusive of VAT'}
            </span>
            {Number(product.shippingCharge) > 0 ? (
              <span className="text-[11px] font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded border border-amber-200 flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px] text-amber-700">local_shipping</span>
                <span>{isRTL ? `رسوم الشحن: ${formatPrice(product.shippingCharge)}` : `Shipping: ${formatPrice(product.shippingCharge)}`}</span>
              </span>
            ) : (
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px] text-emerald-600">verified</span>
                <span>{isRTL ? 'شحن مجاني بالكامل' : 'VIP Courier Included'}</span>
              </span>
            )}
          </div>

          {/* Narrative Description Brief */}
          <p className="text-charcoal-muted font-body-sm text-sm leading-relaxed mt-4">
            {getLocalizedDescription(product, isRTL)}
          </p>

          {/* Presentation & Size Selector with Dynamic Pricing (Strictly shown only when admin has allocated tiers) */}
          {variants && variants.length > 0 && (
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] font-label-caps text-charcoal-noir uppercase tracking-wider font-bold flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[15px] text-gold-burnished">scale</span>
                  <span>{isRTL ? 'الحجم وطريقة التقديم' : 'Presentation & Size'}</span>
                </label>
                {selectedVariant && (
                  <span className="text-[11px] font-mono text-burgundy-royal font-bold bg-gold-fill-soft px-2.5 py-0.5 rounded-[8px] border border-gold-burnished/30">
                    {formatPrice(selectedVariant.price)}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {variants.map((v) => {
                  const isSelected = (selectedVariant?.id || variants[0]?.id) === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      className={`px-3.5 py-2 rounded-[12px] text-xs font-body-sm border transition-all cursor-pointer touch-manipulation active:scale-95 flex items-center gap-2 ${
                        isSelected
                          ? 'border-burgundy-royal bg-burgundy-royal text-cream-alabaster font-bold shadow-sm ring-1 ring-gold-burnished/40'
                          : 'border-gold-border/40 bg-cream-alabaster text-charcoal-noir hover:border-gold-burnished hover:bg-cream-parchment'
                      }`}
                    >
                      <span>{isRTL ? v.nameAr : v.nameEn}</span>
                      <span className={`px-1.5 py-0.5 rounded-[6px] text-[10px] font-mono font-bold ${
                        isSelected ? 'bg-gold-burnished text-burgundy-deep' : 'bg-surface-container-high text-burgundy-royal'
                      }`}>
                        {formatPrice(v.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 1-Tap Checkout Banner */}
          <div className="mt-5 flex items-center justify-between p-4 sm:p-4.5 rounded-[14px] bg-gold-fill-soft border border-gold-burnished/25 shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-gold-burnished text-[22px]">bolt</span>
              <div className="flex flex-col">
                <span className="font-label-caps text-charcoal-noir font-bold uppercase tracking-wider text-[11px]">
                  {isRTL ? 'دفع فوري بنقرة واحدة' : 'Instant 1-Tap Checkout'}
                </span>
                <span className="text-charcoal-muted font-body-sm text-[11px]">
                  {isRTL ? 'آبل باي وشحن فوري' : 'Apple Pay & VIP Express Courier'}
                </span>
              </div>
            </div>
            <button
              disabled={isProductOutOfStock(product)}
              onClick={handleBuyNow}
              className="px-4 py-2 rounded-[14px] bg-burgundy-royal text-cream-alabaster font-label-button text-xs tracking-wider uppercase hover:bg-burgundy-deep transition-all active:scale-95 flex items-center gap-1.5 shadow-sm disabled:opacity-50 cursor-pointer"
              type="button"
            >
              <span className="material-symbols-outlined text-[16px]">electric_bolt</span>
              <span>{isProductOutOfStock(product) ? t('outOfStock') : (isRTL ? 'شراء فوري' : 'BUY NOW')}</span>
            </button>
          </div>

          {/* Action Buttons: Add to Bag + Direct Buy Now */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Add to Bag Button */}
            <button
              disabled={isProductOutOfStock(product) || isAdded}
              onClick={handleAddToCart}
              className={`py-3.5 px-4 font-label-button text-xs uppercase tracking-wider font-bold rounded-[14px] flex items-center justify-center gap-2 active:scale-98 transition-all shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                isAdded
                  ? 'bg-emerald-700 text-cream-alabaster ring-1 ring-emerald-400'
                  : 'bg-surface-container-lowest hover:bg-gold-fill-soft text-burgundy-royal border-2 border-burgundy-royal/30 hover:border-burgundy-royal shadow-xs'
              }`}
            >
              <span className="material-symbols-outlined text-lg">
                {isAdded ? 'check' : 'shopping_bag'}
              </span>
              <span>
                {isProductOutOfStock(product)
                  ? t('outOfStock')
                  : isAdded
                  ? (isRTL ? 'تمت الإضافة' : 'Added to Bag')
                  : t('addToBag')}
              </span>
            </button>

            {/* Direct Buy Now Button */}
            <button
              disabled={isProductOutOfStock(product)}
              onClick={handleBuyNow}
              className="py-3.5 px-4 font-label-button text-xs uppercase tracking-wider font-bold rounded-[14px] flex items-center justify-center gap-2 active:scale-98 transition-all shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed bg-burgundy-royal hover:bg-burgundy-deep text-cream-alabaster hover:shadow-lg"
              type="button"
            >
              <span className="material-symbols-outlined text-lg">electric_bolt</span>
              <span>
                {isProductOutOfStock(product)
                  ? t('outOfStock')
                  : (isRTL ? 'شراء فوري الآن' : 'Buy Now Direct')}
              </span>
            </button>
          </div>

          {/* Delivery & Trust Guarantee Callout */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-4 p-3.5 sm:p-4 bg-cream-parchment/60 rounded-[14px] text-xs text-charcoal-muted font-body-sm border border-gold-border/20">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-gold-burnished text-base">local_shipping</span>
              <span>
                {isRTL ? (
                  settings?.productShippingNoticeArabic || (
                    <><strong>دبي:</strong> توصيل مبرد في نفس اليوم | <strong>الإمارات:</strong> توصيل خلال 24 ساعة.</>
                  )
                ) : (
                  settings?.productShippingNotice || (
                    <><strong>Dubai:</strong> Same-day chilled courier | <strong>UAE:</strong> Next morning delivery.</>
                  )
                )}
              </span>
            </div>
            <div className="font-semibold shrink-0">
              {Number(product.shippingCharge) > 0 ? (
                <span className="text-amber-800 bg-amber-100/60 border border-amber-300 px-2 py-0.5 rounded text-[11px]">
                  {isRTL ? `الشحن: ${formatPrice(product.shippingCharge)}` : `Item Shipping: ${formatPrice(product.shippingCharge)}`}
                </span>
              ) : (
                <span className="text-emerald-800 bg-emerald-100/60 border border-emerald-300 px-2 py-0.5 rounded text-[11px]">
                  {isRTL ? 'شحن مجاني' : 'Complimentary Delivery'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. WOODMART MULTI-TAB CONTENT SECTION */}
      <div ref={tabsSectionRef} className="mt-14 sm:mt-20 border-t border-gold-border/25 pt-8 sm:pt-12">
        {/* Tab Headers Bar */}
        <div className="flex items-center justify-start sm:justify-center border-b border-gold-border/20 overflow-x-auto gap-2 sm:gap-8 pb-px touch-pan-x">
          <button
            type="button"
            onClick={() => setActiveTab('description')}
            className={`py-3 px-3 sm:px-6 font-headline text-sm sm:text-base font-bold transition-all relative border-b-2 cursor-pointer shrink-0 ${
              activeTab === 'description'
                ? 'border-burgundy-royal text-burgundy-royal'
                : 'border-transparent text-charcoal-muted hover:text-charcoal-noir'
            }`}
          >
            {isRTL ? 'الوصف الملكي' : 'Description'}
          </button>
          
          <button
            type="button"
            onClick={() => setActiveTab('specifications')}
            className={`py-3 px-3 sm:px-6 font-headline text-sm sm:text-base font-bold transition-all relative border-b-2 cursor-pointer shrink-0 ${
              activeTab === 'specifications'
                ? 'border-burgundy-royal text-burgundy-royal'
                : 'border-transparent text-charcoal-muted hover:text-charcoal-noir'
            }`}
          >
            {isRTL ? 'المواصفات والتحاليل' : 'Specifications'}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`py-3 px-3 sm:px-6 font-headline text-sm sm:text-base font-bold transition-all relative border-b-2 cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'reviews'
                ? 'border-burgundy-royal text-burgundy-royal'
                : 'border-transparent text-charcoal-muted hover:text-charcoal-noir'
            }`}
          >
            <span>{isRTL ? 'تقييمات النخبة' : 'Customer Reviews'}</span>
            <span className="px-2 py-0.5 rounded-full bg-gold-burnished/20 text-charcoal-noir text-[11px] font-bold font-mono">
              {totalReviews}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('shipping')}
            className={`py-3 px-3 sm:px-6 font-headline text-sm sm:text-base font-bold transition-all relative border-b-2 cursor-pointer shrink-0 ${
              activeTab === 'shipping'
                ? 'border-burgundy-royal text-burgundy-royal'
                : 'border-transparent text-charcoal-muted hover:text-charcoal-noir'
            }`}
          >
            {isRTL ? 'الشحن والضمان' : 'Shipping & Guarantee'}
          </button>
        </div>

        {/* Tab Content Panels */}
        <div className="py-8">
          {/* TAB 1: DESCRIPTION */}
          {activeTab === 'description' && (
            <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-200">
              <div>
                <h3 className="font-headline text-xl text-burgundy-royal font-bold mb-3">
                  {isRTL ? 'حكاية المحصول الملكي' : 'The Royal Reserve Heritage'}
                </h3>
                <p className="text-charcoal-noir/90 font-body text-sm sm:text-base leading-relaxed">
                  {getLocalizedDescription(product, isRTL)}
                </p>
                <p className="text-charcoal-muted font-body text-sm leading-relaxed mt-3">
                  {isRTL
                    ? 'يتم جني هذا العسل النادر يدوياً من أعالي الجبال والأودية الوعرة، حيث تتغذى النحل البري فقط على براعم أزهار السدر العتيقة. لا يخضع لأي نوع من التسخين أو البسترة أو المعالجة الصناعية، محتفظاً بكامل إنزيماته الطبيعية وخصائصه الشفائية الفريدة.'
                    : 'Harvested exclusively by master apiarists from wild cliff colonies, our reserve honey is collected during the fleeting blossom window. Bottled raw and unpasteurized, every drop retains its natural pollen, live beneficial enzymes, and mineral profile.'}
                </p>
              </div>

              {/* Sensory & Tasting Profile Grid */}
              <div className="bg-[#FAF7F2] p-6 rounded-[14px] border border-gold-border/30">
                <h4 className="font-headline text-base text-burgundy-deep font-bold mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-gold-burnished">psychiatry</span>
                  <span>{isRTL ? 'الملف التذوقي والحسي للخبراء' : 'The Connoisseur’s Sensory Profile'}</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white p-4 rounded-[10px] border border-gold-border/20 shadow-2xs">
                    <span className="text-[10px] font-label-caps text-gold-burnished uppercase font-bold tracking-wider block mb-1">
                      {isRTL ? 'العبير والرائحة' : 'Aroma & Bouquet'}
                    </span>
                    <p className="text-xs text-charcoal-noir font-medium leading-relaxed">
                      {isRTL ? 'نفحات عنبرية دافئة مع رائحة السدر العشبي ولمسة بلسمية خفيفة.' : 'Warm amber notes with wild herb undertones and subtle balsamic depth.'}
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-[10px] border border-gold-border/20 shadow-2xs">
                    <span className="text-[10px] font-label-caps text-gold-burnished uppercase font-bold tracking-wider block mb-1">
                      {isRTL ? 'القوام واللزوجة' : 'Texture & Viscosity'}
                    </span>
                    <p className="text-xs text-charcoal-noir font-medium leading-relaxed">
                      {isRTL ? 'كثيف، مخملي، سلس وذو لمعان ذهبي عقيق مع قوام غني متماسك.' : 'Velvety, unctuous and dense with a luminous carnelian gold sheen.'}
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-[10px] border border-gold-border/20 shadow-2xs">
                    <span className="text-[10px] font-label-caps text-gold-burnished uppercase font-bold tracking-wider block mb-1">
                      {isRTL ? 'المذاق النهائي' : 'Finish & Aftertaste'}
                    </span>
                    <p className="text-xs text-charcoal-noir font-medium leading-relaxed">
                      {isRTL ? 'طويل المدى، غني بالكراميل الطبيعي والزبدة المكرملة بدون أي حدة سكرية.' : 'Persistent, butterscotch sweetness with a lingering, restorative floral finish.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Pairing Suggestions */}
              <div>
                <h4 className="font-headline text-base text-burgundy-royal font-bold mb-3">
                  {isRTL ? 'اقتراحات التقديم والضيافة الملكية' : 'Gastronomic Pairing Suggestions'}
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-charcoal-muted font-body">
                  <li className="flex items-start gap-2 bg-surface-container-lowest p-3 rounded-[10px] border border-gold-border/20">
                    <span className="material-symbols-outlined text-gold-burnished text-base shrink-0">check_circle</span>
                    <span>{isRTL ? 'يقدم مع خبز العجين المخمر الطازج وجبن الماعز الفرنسي العتيق.' : 'Drizzled over warm artisanal sourdough and aged artisanal goat cheese.'}</span>
                  </li>
                  <li className="flex items-start gap-2 bg-surface-container-lowest p-3 rounded-[10px] border border-gold-border/20">
                    <span className="material-symbols-outlined text-gold-burnished text-base shrink-0">check_circle</span>
                    <span>{isRTL ? 'ملعقة صباحية على الريق متبوعة بكوب ماء فاتر لتعزيز المناعة.' : 'One spoonful in the morning followed by tepid spring water for immune vitality.'}</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 2: SPECIFICATIONS */}
          {activeTab === 'specifications' && (
            <div className="max-w-3xl mx-auto animate-in fade-in duration-200">
              <h3 className="font-headline text-xl text-burgundy-royal font-bold mb-4 text-center">
                {isRTL ? 'المواصفات والتحاليل المخبرية المعتمدة' : 'Technical Specifications & Lab Analysis'}
              </h3>
              <p className="text-xs text-charcoal-muted text-center max-w-lg mx-auto mb-6">
                {isRTL
                  ? 'تم فحص هذا المحصول واعتماده من قبل مختبرات الجودة في دبي لضمان خلوه التام من أي سكريات مضافة أو مبيدات.'
                  : 'Every batch undergoes rigorous ISO/IEC 17025 accredited laboratory testing in Dubai for purity, enzyme activity, and zero adulteration.'}
              </p>

              <div className="border border-gold-border/30 rounded-[14px] overflow-hidden shadow-xs divide-y divide-gold-border/20 bg-white">
                {[
                  {
                    label: isRTL ? 'المصدر الزهري والنوع' : 'Botanical Provenance',
                    value: product.botanicLabel || product.origin || '100% Wild Ziziphus Spina-Christi'
                  },
                  {
                    label: isRTL ? 'موسم الحصاد الملكي' : 'Harvest Season',
                    value: product.harvestSeason || (isRTL ? 'موسم السدر الشتوي النادر (يناير - فبراير)' : 'Winter Hadramaut Bloom')
                  },
                  {
                    label: isRTL ? 'نسبة الرطوبة والنقاء' : 'Moisture & Purity Analysis',
                    value: product.moisture || (isRTL ? 'أقل من 16.5% خام غير مبستر' : '< 16.2% Certified Raw Moisture')
                  },
                  {
                    label: isRTL ? 'الوعاء وطريقة التقديم' : 'Packaging & Vessel',
                    value: product.weight || (isRTL ? 'دورق زجاجي إيطالي مع سدادة محكمة 500 جم' : 'Heavy Artisanal UV-Protecting Glass Decanter')
                  },
                  {
                    label: isRTL ? 'المكونات المعتمدة' : 'Certified Ingredients',
                    value: isRTL ? (product.arabicIngredients || 'عسل سدر طبيعي خالص ١٠٠٪') : (product.ingredients || '100% Pure Raw Monofloral Sidr Honey')
                  },
                  {
                    label: isRTL ? 'شروط الحفظ والتخزين' : 'Storage Mandate',
                    value: product.storage || (isRTL ? 'يحفظ في درجة حرارة 18°C–24°C بعيداً عن الرطوبة وأشعة الشمس' : 'Store at 18°C–24°C in a cool, dark pantry')
                  },
                  {
                    label: isRTL ? 'بلد المنشأ والتوزيع' : 'Origin & Distribution',
                    value: product.origin || (isRTL ? `سويسرا / مركز ${storeName} للتوزيع - دبي` : `Switzerland / ${storeName} Dubai Hub`)
                  },
                  {
                    label: isRTL ? 'الاعتماد والرقابة' : 'Quality Certification',
                    value: 'ISO 17025 Lab Verified • Dubai Municipality Food Safety Approved'
                  }
                ].map((spec, index) => (
                  <div
                    key={index}
                    className={`grid grid-cols-1 sm:grid-cols-3 p-3.5 sm:p-4 text-xs ${
                      index % 2 === 0 ? 'bg-[#FAF7F2]/40' : 'bg-white'
                    }`}
                  >
                    <span className="font-bold text-charcoal-noir">{spec.label}</span>
                    <span className="sm:col-span-2 text-charcoal-muted font-medium mt-1 sm:mt-0">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: CUSTOMER REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-200">
              {/* Rating Summary Header */}
              <div className="bg-[#FAF7F2] p-6 sm:p-8 rounded-[14px] border border-gold-border/30 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* Score Column */}
                <div className="md:col-span-4 text-center md:border-r border-gold-border/20 md:pr-6">
                  <div className="font-headline text-5xl text-burgundy-royal font-bold">
                    {averageRating}
                  </div>
                  <div className="flex justify-center text-amber-500 text-lg my-1.5">
                    {'★'.repeat(5)}
                  </div>
                  <p className="text-xs text-charcoal-muted">
                    {isRTL
                      ? `بناءً على ${totalReviews} تقييم موثق من عملاء النخبة`
                      : `Based on ${totalReviews} verified patron reviews`}
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowReviewModal(true)}
                    className="mt-4 px-4 py-2 bg-burgundy-royal hover:bg-burgundy-deep text-cream-alabaster text-xs font-bold rounded-[14px] transition-all shadow-xs active:scale-95 cursor-pointer touch-manipulation inline-flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-base">rate_review</span>
                    <span>{isRTL ? 'أضف تقييمك' : 'Write a Review'}</span>
                  </button>
                </div>

                {/* Rating Distribution Bars */}
                <div className="md:col-span-8 space-y-2">
                  {[5, 4, 3, 2, 1].map((stars) => {
                    const count = ratingCounts[stars] || 0;
                    const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
                    return (
                      <div key={stars} className="flex items-center gap-3 text-xs">
                        <span className="w-12 text-charcoal-noir font-semibold flex items-center gap-0.5">
                          <span>{stars}</span>
                          <span className="text-amber-500">★</span>
                        </span>
                        <div className="flex-1 h-2 rounded-full bg-surface-container-high overflow-hidden">
                          <div
                            className="h-full bg-burgundy-royal rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-12 text-right text-charcoal-muted font-mono">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Review Submission Modal / Drawer */}
              {showReviewModal && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
                  <div
                    className="absolute inset-0 bg-charcoal-noir/75 backdrop-blur-xs"
                    onClick={() => setShowReviewModal(false)}
                  />
                  <div className="relative w-full max-w-lg bg-white rounded-[14px] shadow-2xl p-6 border border-gold-border/40 z-10 animate-in fade-in zoom-in-95 duration-200">
                    <button
                      type="button"
                      onClick={() => setShowReviewModal(false)}
                      className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-base">close</span>
                    </button>

                    <h3 className="font-headline text-lg font-bold text-burgundy-royal mb-1">
                      {isRTL ? 'شاركنا تقييمك للمحصول' : 'Write a Connoisseur Review'}
                    </h3>
                    <p className="text-xs text-charcoal-muted mb-4">
                      {isRTL ? 'رأيك يساعد زوارنا في اختيار أفضل الأعسال الملكية' : 'Your feedback will be featured on the royal reserve dossier.'}
                    </p>

                    <form onSubmit={handleReviewSubmit} className="space-y-4">
                      {/* Interactive Star Selector */}
                      <div>
                        <label className="block text-xs font-bold text-charcoal-noir mb-1">
                          {isRTL ? 'تقييمك بالنجوم *' : 'Rating *'}
                        </label>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setReviewForm(prev => ({ ...prev, rating: star }))}
                              className="text-2xl text-amber-500 hover:scale-110 transition-transform cursor-pointer"
                            >
                              {star <= reviewForm.rating ? '★' : '☆'}
                            </button>
                          ))}
                          <span className="text-xs text-charcoal-muted ml-2 font-semibold">
                            {reviewForm.rating} / 5 Stars
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-charcoal-noir mb-1">
                            {isRTL ? 'اسمك الكريم *' : 'Your Name *'}
                          </label>
                          <input
                            type="text"
                            required
                            value={reviewForm.name}
                            onChange={(e) => setReviewForm(prev => ({ ...prev, name: e.target.value }))}
                            placeholder="e.g. Tariq Al-Nuaimi"
                            className="w-full px-3 py-2 text-xs border border-gold-border/30 rounded-[10px] focus:outline-none focus:border-burgundy-royal"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-charcoal-noir mb-1">
                            {isRTL ? 'البريد الإلكتروني' : 'Email (Private)'}
                          </label>
                          <input
                            type="email"
                            value={reviewForm.email}
                            onChange={(e) => setReviewForm(prev => ({ ...prev, email: e.target.value }))}
                            placeholder="tariq@example.ae"
                            className="w-full px-3 py-2 text-xs border border-gold-border/30 rounded-[10px] focus:outline-none focus:border-burgundy-royal"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-charcoal-noir mb-1">
                          {isRTL ? 'عنوان التقييم' : 'Review Title'}
                        </label>
                        <input
                          type="text"
                          value={reviewForm.title}
                          onChange={(e) => setReviewForm(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="e.g. Unmatched Purity & Exceptional Aroma"
                          className="w-full px-3 py-2 text-xs border border-gold-border/30 rounded-[10px] focus:outline-none focus:border-burgundy-royal"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-charcoal-noir mb-1">
                          {isRTL ? 'رأيك وتجربتك *' : 'Detailed Review *'}
                        </label>
                        <textarea
                          required
                          rows="4"
                          value={reviewForm.comment}
                          onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                          placeholder="Describe the aroma, texture, flavor finish, and delivery experience..."
                          className="w-full px-3 py-2 text-xs border border-gold-border/30 rounded-[10px] focus:outline-none focus:border-burgundy-royal resize-none"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setShowReviewModal(false)}
                          className="px-4 py-2 rounded-[14px] text-xs font-semibold text-charcoal-muted hover:bg-gray-100 transition-colors cursor-pointer"
                        >
                          {isRTL ? 'إلغاء' : 'Cancel'}
                        </button>
                        <button
                          type="submit"
                          disabled={submittingReview}
                          className="px-5 py-2 rounded-[14px] bg-burgundy-royal hover:bg-burgundy-deep text-white text-xs font-bold transition-all shadow-sm disabled:opacity-50 cursor-pointer"
                        >
                          {submittingReview ? (isRTL ? 'جاري النشر...' : 'Publishing...') : (isRTL ? 'نشر التقييم' : 'Submit Review')}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* Verified Reviews List */}
              <div className="space-y-4">
                <h4 className="font-headline text-lg font-bold text-burgundy-royal">
                  {isRTL ? 'آراء المشترين المعتمدين' : 'Verified Connoisseur Testimonials'}
                </h4>

                <div className="divide-y divide-gold-border/20 border border-gold-border/25 rounded-[14px] bg-white shadow-xs overflow-hidden">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="p-5 sm:p-6 hover:bg-[#FAF7F2]/30 transition-colors">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-headline text-sm font-bold text-charcoal-noir">
                            {rev.userName}
                          </span>
                          {rev.verified && (
                            <span className="inline-flex items-center gap-0.5 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full text-[10px] font-bold border border-emerald-200">
                              <span className="material-symbols-outlined text-[12px]">verified</span>
                              {isRTL ? 'مشترٍ معتمد' : 'Verified Buyer'}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-charcoal-muted">
                          {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString(isRTL ? 'ar-AE' : 'en-AE', { dateStyle: 'medium' }) : rev.date}
                        </span>
                      </div>

                      <div className="flex text-amber-500 text-sm mb-2">
                        {'★'.repeat(rev.rating || 5)}
                        {'☆'.repeat(Math.max(0, 5 - (rev.rating || 5)))}
                      </div>

                      {rev.title && (
                        <h5 className="font-headline text-sm font-bold text-charcoal-noir mb-1">
                          {rev.title}
                        </h5>
                      )}

                      <p className="text-xs sm:text-sm text-charcoal-muted font-body leading-relaxed">
                        "{rev.comment}"
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SHIPPING & GUARANTEE */}
          {activeTab === 'shipping' && (
            <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200">
              <h3 className="font-headline text-xl text-burgundy-royal font-bold text-center mb-6">
                {isRTL ? 'بروتوكول الشحن المبرد والضمان الملكي' : 'Royal Logistics & Cold-Chain Protocol'}
              </h3>

              <div className="bg-[#FAF7F2] p-4 rounded-[14px] border border-gold-border/30 flex items-center justify-between mb-4 shadow-2xs">
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-gold-burnished text-2xl">local_shipping</span>
                  <div>
                    <span className="font-bold text-xs text-charcoal-noir block">
                      {isRTL ? 'تكلفة شحن هذا المنتج' : 'Item Shipping Charge'}
                    </span>
                    <span className="text-[11px] text-charcoal-muted">
                      {isRTL ? 'مركبات مبردة مخصصة لجميع إمارات الدولة' : 'Dispatched via dedicated Mercedes chilled fleet across UAE'}
                    </span>
                  </div>
                </div>
                <div className="font-headline font-bold text-sm text-burgundy-royal bg-white px-3 py-1.5 rounded-[10px] border border-gold-border/25">
                  {Number(product.shippingCharge) > 0
                    ? formatPrice(product.shippingCharge)
                    : (isRTL ? 'مجاني بالكامل (Complimentary)' : 'Complimentary / Free')}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#FAF7F2] p-5 rounded-[14px] border border-gold-border/30">
                  <div className="w-10 h-10 rounded-full bg-burgundy-royal text-gold-radiant flex items-center justify-center mb-3">
                    <span className="material-symbols-outlined">ac_unit</span>
                  </div>
                  <h4 className="font-headline text-sm font-bold text-[#58111A] mb-1">
                    {isRTL ? 'شحن مبرد بدرجة حرارة محكمة' : 'Temperature Controlled Delivery'}
                  </h4>
                  <p className="text-xs text-charcoal-muted leading-relaxed">
                    {isRTL
                      ? 'تنقل جميع شحناتنا داخل مركبات مبردة بدرجة 18°C–22°C لحماية الإنزيمات الحية والخصائص العلاجية للعسل من حرارة الطقس.'
                      : 'All orders are dispatched in dedicated climate-controlled courier vans (18°C–22°C) to prevent any thermal degradation of raw enzymes.'}
                  </p>
                </div>

                <div className="bg-[#FAF7F2] p-5 rounded-[14px] border border-gold-border/30">
                  <div className="w-10 h-10 rounded-full bg-burgundy-royal text-gold-radiant flex items-center justify-center mb-3">
                    <span className="material-symbols-outlined">bolt</span>
                  </div>
                  <h4 className="font-headline text-sm font-bold text-[#58111A] mb-1">
                    {isRTL ? 'توصيل في نفس اليوم بدبي' : 'Same-Day Dubai Fulfillment'}
                  </h4>
                  <p className="text-xs text-charcoal-muted leading-relaxed">
                    {isRTL
                      ? 'الطلبات المقدمة قبل الساعة 3:00 مساءً تسلم في نفس اليوم داخل دبي، وخلال 24 ساعة لباقي إمارات الدولة.'
                      : 'Orders placed before 3:00 PM GST arrive the same afternoon across Dubai, and within 24 hours to Abu Dhabi, Sharjah, and other emirates.'}
                  </p>
                </div>

                <div className="bg-[#FAF7F2] p-5 rounded-[14px] border border-gold-border/30">
                  <div className="w-10 h-10 rounded-full bg-burgundy-royal text-gold-radiant flex items-center justify-center mb-3">
                    <span className="material-symbols-outlined">verified_user</span>
                  </div>
                  <h4 className="font-headline text-sm font-bold text-[#58111A] mb-1">
                    {isRTL ? 'ضمان النقاء بنسبة 100%' : '100% Purity Money-Back Promise'}
                  </h4>
                  <p className="text-xs text-charcoal-muted leading-relaxed">
                    {isRTL
                      ? 'إذا لم تكن راضياً تماماً عن نقاء المحصول وجودته، نوفر استرجاعاً فورياً للمبلغ بدون أي تعقيدات.'
                      : 'We back every drop with our royal seal. If you are not completely enchanted by its purity and taste, return it for a complete refund.'}
                  </p>
                </div>

                <div className="bg-[#FAF7F2] p-5 rounded-[14px] border border-gold-border/30">
                  <div className="w-10 h-10 rounded-full bg-burgundy-royal text-gold-radiant flex items-center justify-center mb-3">
                    <span className="material-symbols-outlined">card_giftcard</span>
                  </div>
                  <h4 className="font-headline text-sm font-bold text-[#58111A] mb-1">
                    {isRTL ? 'تغليف دبلوماسي فاخر' : 'Diplomatic Gift Packaging'}
                  </h4>
                  <p className="text-xs text-charcoal-muted leading-relaxed">
                    {isRTL
                      ? 'كل زجاجة تأتي في صندوق مخملي يحمل شعار السلطان المذهب، مع بطاقة إهداء مخطوطة حسب الطلب.'
                      : 'Every jar arrives in our signature burgundy velvet coffret embossed with gold foil, suitable for state dignitaries and cherished celebrations.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. RELATED ROYAL RESERVES (WOODMART RELATED PRODUCTS CAROUSEL / GRID) */}
      {relatedProducts.length > 0 && (
        <div className="mt-16 sm:mt-24 border-t border-gold-border/25 pt-10 sm:pt-14">
          <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10">
            <span className="font-label-caps text-xs text-gold-burnished uppercase tracking-widest font-bold">
              {isRTL ? 'مجموعة النخبة المتكاملة' : 'Curated Royal Pairings'}
            </span>
            <h3 className="font-headline text-2xl sm:text-3xl text-burgundy-royal font-bold mt-1">
              {isRTL ? 'قد يعجبك أيضاً' : 'You May Also Like'}
            </h3>
            <p className="text-xs sm:text-sm text-charcoal-muted mt-1.5 font-body-sm">
              {isRTL 
                ? 'منتجات مختارة بعناية من نفس المحصول لتكتمل تجربتك الملكية' 
                : 'Rare seasonal harvests handpicked to complement your royal selection'}
            </p>
          </div>

          <div className="flex sm:grid overflow-x-auto sm:overflow-visible gap-4 sm:gap-6 pb-4 sm:pb-0 scrollbar-none snap-x snap-mandatory sm:snap-none justify-start sm:justify-center sm:grid-cols-2 lg:grid-cols-4 touch-pan-x px-1">
            {relatedProducts.map((relProduct) => (
              <div key={relProduct.id} className="min-w-[240px] w-[240px] sm:min-w-0 sm:w-auto snap-center shrink-0 sm:shrink">
                <ProductCard product={relProduct} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;

