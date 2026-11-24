import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useProducts, isProductOutOfStock } from '../../hooks/useProducts';
import { useCollections, slugify } from '../../hooks/useCollections';
import { useReviews } from '../../hooks/useReviews';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useLocalization } from '../../context/LocalizationContext';
import { useSiteContent } from '../../hooks/useSiteContent';
import { getProductGallery, getLocalizedDescription } from '../../utils/productHelpers';
import ProductCard from '../../components/ProductCard';
import { getOptimizedImageUrl } from '../../services/cloudinary';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getProductById, products, fetchProducts } = useProducts();
  const { reviews, submitReview } = useReviews(id);
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { formatPrice, t } = useLocalization();
  const { content } = useSiteContent();
  const { collections: firestoreCollections } = useCollections();
  const storeName = content?.identity?.name || 'Your Store';

  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState('');
  const [isVideoActive, setIsVideoActive] = useState(false);
  const [showStoryModal, setShowStoryModal] = useState(false);
  const [isStoryMuted, setIsStoryMuted] = useState(false);
  const [storyProgress, setStoryProgress] = useState(0);
  const storyVideoRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAdded, setIsAdded] = useState(false);
  const [activeTab, setActiveTab] = useState('specs'); // 'specs' | 'inspection' | 'provenance' | 'reviews'
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [showLoungeModal, setShowLoungeModal] = useState(false);
  const [loungeCity, setLoungeCity] = useState('Dubai');
  const [loungeName, setLoungeName] = useState('');
  const [loungePhone, setLoungePhone] = useState('');
  const [loungeDate, setLoungeDate] = useState('');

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
          setError('Timepiece not found in vault');
        }
      } catch (err) {
        toast.error(err?.message || "An error occurred");
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  // Dynamic SEO Title & Schema.org Product JSON-LD Structured Data
  useEffect(() => {
    if (product) {
      const pageTitle = `${product.brand || ''} ${product.name || 'Timepiece'} ${product.referenceNumber ? `(${product.referenceNumber})` : ''} | ${storeName}`;
      document.title = pageTitle;

      const scriptId = 'schema-product-jsonld';
      let scriptTag = document.getElementById(scriptId);
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = scriptId;
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }

      const productSchema = {
        "@context": "https://schema.org/",
        "@type": "Product",
        "name": product.name,
        "image": product.galleryImages && product.galleryImages.length > 0 ? product.galleryImages : [product.imageUrl],
        "description": product.description || `Authenticated luxury timepiece ${product.name}`,
        "sku": product.sku || product.referenceNumber || product.id,
        "mpn": product.referenceNumber || product.sku || product.id,
        "brand": {
          "@type": "Brand",
          "name": product.brand || "Luxury Horology"
        },
        "offers": {
          "@type": "Offer",
          "url": typeof window !== 'undefined' ? window.location.href : '',
          "priceCurrency": "USD",
          "price": product.price,
          "priceValidUntil": "2027-12-31",
          "itemCondition": "https://schema.org/UsedCondition",
          "availability": isProductOutOfStock(product) ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
          "seller": {
            "@type": "Organization",
            "name": storeName
          }
        }
      };

      scriptTag.textContent = JSON.stringify(productSchema);

      return () => {
        const tag = document.getElementById(scriptId);
        if (tag) tag.remove();
        document.title = `${storeName} — Luxury Watches & Certified Pre-Owned Timepieces`;
      };
    }
  }, [product, storeName]);

  const isDiscountActive = () => {
    const dp = Number(product?.discountPrice);
    const p = Number(product?.price);
    if (!dp || dp <= 0 || dp >= p) return false;
    const now = new Date();
    if (product.discountStartDate && new Date(product.discountStartDate) > now) return false;
    if (product.discountEndDate && new Date(product.discountEndDate) < now) return false;
    return true;
  };
  const hasDiscount = isDiscountActive();
  const effectivePrice = hasDiscount ? Number(product.discountPrice) : (Number(product?.price) || 0);
  const comparePrice = hasDiscount ? Number(product.price) : (product?.originalPrice && Number(product.originalPrice) > effectivePrice ? Number(product.originalPrice) : null);
  const affirmMonthly = Math.round(effectivePrice / 24);
  const outOfStock = isProductOutOfStock(product);

  const availabilityText = product?.availabilityBadgeText || (
    product?.stockStatus === 'backorder' || product?.stockStatus === 'onbackorder' ? 'Vault Backorder' :
    (product?.stockStatus === 'outofstock' || outOfStock ? 'Reserved' : 'Ready to Ship')
  );

  const conciergePhone = product?.conciergePhone || content?.identity?.phone || '+1 (844) 485-2929';
  const conciergeLabel = product?.conciergeLabel || 'Need advice on this reference?';

  const handleAddToCart = () => {
    if (product) {
      if (isProductOutOfStock(product) || isAdded) {
        if (isProductOutOfStock(product)) {
          toast.error(`${product.name} is currently reserved.`);
        }
        return;
      }
      addToCart({ ...product, price: effectivePrice }, 1);
      setIsAdded(true);
      toast.success('Timepiece added to your vault bag');
      setTimeout(() => setIsAdded(false), 2000);
    }
  };

  const handleBuyNow = () => {
    if (product) {
      if (isProductOutOfStock(product)) {
        toast.error(`${product.name} is currently reserved.`);
        return;
      }
      const itemToAdd = {
        ...product,
        price: effectivePrice,
        quantity: 1
      };
      navigate('/checkout', { state: { buyNowItem: itemToAdd } });
    }
  };

  const handleLoungeSubmit = (e) => {
    e.preventDefault();
    if (!loungeName || !loungePhone) {
      toast.error('Please provide your name and direct contact number.');
      return;
    }
    toast.success(`Private viewing request confirmed at ${loungeCity} Collector Lounge. A Senior Horologist will contact you.`);
    setShowLoungeModal(false);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) {
      toast.error('Please provide your review.');
      return;
    }
    setSubmittingReview(true);
    try {
      await submitReview({
        productId: id,
        productName: product?.name || 'Certified Timepiece',
        userName: reviewForm.name || 'Collector',
        userEmail: reviewForm.email,
        rating: reviewForm.rating,
        title: reviewForm.title,
        comment: reviewForm.comment
      });
      setReviewForm({ rating: 5, name: '', email: '', title: '', comment: '' });
      setShowReviewModal(false);
      toast.success('Your review has been submitted.');
    } catch (err) {
      // toast handled
    } finally {
      setSubmittingReview(false);
    }
  };

  // Curated collections that contain this timepiece (declared unconditionally above early returns)
  const matchedCollections = useMemo(() => {
    if (!product || !firestoreCollections || firestoreCollections.length === 0) return [];
    const pCols = Array.isArray(product.collections) ? product.collections.map(c => slugify(c)) : [];
    if (product.collection) pCols.push(slugify(product.collection));

    return firestoreCollections.filter(col => {
      const colSlug = col.slug || slugify(col.name);
      // Check explicit assignment
      if (Array.isArray(col.productIds) && col.productIds.includes(product.id)) {
        return true;
      }
      // Check collection tag match
      if (pCols.includes(colSlug) || pCols.includes(slugify(col.name))) {
        return true;
      }
      // Check category match
      if (product.category && (slugify(product.category) === colSlug || product.category.toLowerCase() === col.name.toLowerCase())) {
        return true;
      }
      return false;
    });
  }, [product, firestoreCollections]);

  const relatedProducts = useMemo(() => {
    if (!product || !products || products.length === 0) return [];
    // Prioritize pieces from the same curated collections or companions
    const companions = Array.isArray(product.curatedPairingProductIds) ? product.curatedPairingProductIds : [];
    const sameCollectionIds = new Set();
    matchedCollections.forEach(col => {
      if (Array.isArray(col.productIds)) {
        col.productIds.forEach(pid => sameCollectionIds.add(pid));
      }
    });

    const curatedMatches = products.filter(p => 
      p.id !== id && (companions.includes(p.id) || sameCollectionIds.has(p.id))
    );

    const brandMatches = products.filter(p => 
      p.id !== id && !curatedMatches.some(c => c.id === p.id) && (p.brand === product.brand || p.category === product.category)
    );

    return [...curatedMatches, ...brandMatches].slice(0, 4);
  }, [products, product, id, matchedCollections]);

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-[#111827] border-t-[#C5A880] rounded-full animate-spin"></div>
          <span className="text-[#8B5A2B] font-sans text-xs uppercase tracking-widest font-semibold">Opening Vault...</span>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-[70vh] bg-white flex flex-col items-center justify-center p-8 text-center text-[#111111]">
        <span className="material-symbols-outlined text-[54px] text-gray-400 mb-3">watch</span>
        <h2 className="font-caslon text-2xl mb-2">Timepiece Not Found</h2>
        <p className="text-[#666666] text-sm max-w-md mb-6">{error || 'This reference is no longer available in our active certified vault.'}</p>
        <Link to="/collections" className="px-8 py-3 bg-[#111111] text-white font-semibold text-xs uppercase tracking-widest hover:bg-[#333333] transition-colors rounded-[2px]">
          Explore Certified Vault
        </Link>
      </div>
    );
  }

  const primaryTitle = product.name;
  const brandName = product.brand || content?.identity?.name || '[YOUR STORE]';
  const refNum = product.referenceNumber || product.sku || 'REF-VAULT';
  const gallery = getProductGallery(product);
  const isRolex = brandName.toUpperCase().includes('ROLEX') || product.category?.includes('Rolex');

  return (
    <div className="bg-white text-[#111111] min-h-screen pt-2 pb-24 font-sans" dir="ltr">
      {/* Horological Breadcrumb */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-3 text-xs text-[#777777] border-b border-[#EAEAEA] flex items-center gap-2">
        <Link to="/" className="hover:text-black transition-colors">{t('home') || 'Home'}</Link>
        <span className="text-[#CCCCCC]">/</span>
        {matchedCollections[0] ? (
          <>
            <Link to={`/collections?collection=${matchedCollections[0].slug}`} className="hover:text-black transition-colors font-medium text-[#111111]">
              {matchedCollections[0].name}
            </Link>
            <span className="text-[#CCCCCC]">/</span>
          </>
        ) : (
          <>
            <Link to="/collections" className="hover:text-black transition-colors">{product.category || 'Watches'}</Link>
            <span className="text-[#CCCCCC]">/</span>
          </>
        )}
        <span className="uppercase tracking-wider text-[#111111] font-medium">{brandName}</span>
        <span className="text-[#CCCCCC]">/</span>
        <span className="text-[#777777] truncate">{refNum}</span>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8">
        {/* 2-Column Responsive Timepiece Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          
          {/* Left Column: High-Res Multi-Angle Gallery */}
          <div className="lg:col-span-7 flex flex-col gap-4 lg:sticky lg:top-28">
            <div className="relative w-full aspect-square bg-[#F8F8F8] border border-[#EAEAEA] rounded-[2px] flex items-center justify-center p-8 overflow-hidden group">
              {/* CPO Badge Tag */}
              <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-3 py-1 text-[10px] tracking-widest uppercase font-sans font-semibold rounded-[2px] shadow-xs text-white bg-[#111827]">
                <span>{product.badge || content?.guarantees?.defaultBadge || '[CERTIFIED PRE-OWNED]'}</span>
              </div>

              {/* Wishlist Button */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  toggleWishlist(product);
                }}
                className="absolute top-4 right-4 z-10 w-9 h-9 bg-white border border-[#E5E5E5] rounded-full flex items-center justify-center hover:border-black text-[#555555] hover:text-black transition-all cursor-pointer shadow-xs"
                title="Save to Wishlist"
              >
                <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: isInWishlist(product.id) ? "'FILL' 1" : "'FILL' 0" }}>
                  {isInWishlist(product.id) ? 'favorite' : 'favorite_border'}
                </span>
              </button>

              {/* Primary Image or 360° Video */}
              {isVideoActive && (product.videoUrl || product.video) ? (
                <div className="w-full h-full flex items-center justify-center bg-black rounded-[2px] overflow-hidden">
                  <video
                    src={product.videoUrl || product.video}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <img
                  src={getOptimizedImageUrl(activeImage || product.imageUrl)}
                  alt={primaryTitle}
                  className="w-full h-full object-contain filter drop-shadow-md group-hover:drop-shadow-xl transition-all duration-500 ease-out group-hover:scale-110"
                  style={{ imageRendering: '-webkit-optimize-contrast' }}
                />
              )}

              {/* 30-Point Inspection Stamp */}
              {product.showInspectionStamp !== false && (
                <div className="absolute bottom-4 right-4 bg-white/95 border border-[#EAEAEA] px-3 py-1 flex items-center gap-2 pointer-events-none rounded-[2px] shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-[#111827] animate-pulse"></span>
                  <span className="text-[10px] font-sans font-semibold uppercase tracking-wider text-[#111827]">
                    {product.inspectionStampText || '30-Point Certified'}
                  </span>
                </div>
              )}
            </div>

            {/* Thumbnails & Video Showcase Strip */}
            {(gallery.length > 1 || Boolean(product.videoUrl || product.video)) && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                {gallery.map((img, idx) => {
                  const isActive = !isVideoActive && (activeImage || product.imageUrl) === img;
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        setIsVideoActive(false);
                        setActiveImage(img);
                      }}
                      className={`aspect-square bg-[#F8F8F8] border p-2 flex items-center justify-center transition-all cursor-pointer rounded-[2px] overflow-hidden ${
                        isActive ? 'border-[#111827] ring-1 ring-[#111827]' : 'border-[#EAEAEA] opacity-70 hover:opacity-100 hover:border-gray-400'
                      }`}
                    >
                      <img 
                        src={getOptimizedImageUrl(img)} 
                        alt={`Angle ${idx + 1}`} 
                        style={{ imageRendering: '-webkit-optimize-contrast' }}
                        className="w-full h-full object-contain transition-transform duration-300 hover:scale-110" 
                      />
                    </button>
                  );
                })}

                {/* 360° Video Button Thumbnail */}
                {(product.videoUrl || product.video) && (
                  <button
                    type="button"
                    onClick={() => setIsVideoActive(true)}
                    className={`aspect-square bg-[#111111] text-white border p-1.5 flex flex-col items-center justify-center text-center transition-all cursor-pointer rounded-[2px] overflow-hidden ${
                      isVideoActive ? 'border-[#8B5A2B] ring-2 ring-[#8B5A2B]' : 'border-[#222222] opacity-85 hover:opacity-100 hover:border-white'
                    }`}
                    title="Watch 360° Horology Video"
                  >
                    <span className="material-symbols-outlined text-[24px] text-amber-400">play_circle</span>
                    <span className="text-[8px] font-blanka tracking-widest uppercase font-bold text-gray-200 mt-0.5">360° Video</span>
                  </button>
                )}
              </div>
            )}

            {/* Watch On The Wrist • Vertical Story Reel Button */}
            {(product.storyVideoUrl || product.wristReelUrl) && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowStoryModal(true)}
                  className="w-full p-3 rounded-[3px] border border-[#D5D1C3] bg-[#FAF8F5] hover:bg-[#F2EEE4] text-[#111111] flex items-center justify-between transition-all group cursor-pointer shadow-2xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-600 via-amber-400 to-amber-200 p-0.5 flex items-center justify-center shrink-0 shadow-xs animate-pulse">
                      <div className="w-full h-full bg-[#111111] rounded-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-amber-300 text-[16px]">play_arrow</span>
                      </div>
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-xs font-blanka uppercase tracking-wider font-bold text-[#111111] flex items-center gap-1.5">
                        <span>On the Wrist • Live Story Reel</span>
                        <span className="px-1.5 py-0.2 text-[9px] font-sans font-bold uppercase rounded bg-[#8B5A2B] text-white">9:16 HD</span>
                      </span>
                      <span className="text-[10px] text-[#666666]">
                        Watch live smartphone wrist roll in natural boutique lighting
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-blanka font-bold text-[#8B5A2B] group-hover:translate-x-1 transition-transform flex items-center gap-0.5">
                    <span>Watch Reel</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </span>
                </button>
              </div>
            )}

            {/* Horological Inspection Highlights Strip */}
            {(() => {
              const badges = Array.isArray(product.guaranteeBadges) && product.guaranteeBadges.length > 0
                ? product.guaranteeBadges
                : [
                    {
                      icon: 'security',
                      title: product.warranty || '2-Year Warranty',
                      subtitle: `${content?.identity?.name || 'Your Store'} Guarantee`
                    },
                    {
                      icon: 'verified_user',
                      title: '100% Authentic',
                      subtitle: 'Swiss Certified Watchmakers'
                    },
                    {
                      icon: 'local_shipping',
                      title: 'Armored Transit',
                      subtitle: 'Fully Insured Express Courier'
                    }
                  ];
              return (
                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#EAEAEA] text-center text-xs">
                  {badges.map((b, idx) => (
                    <div key={idx} className="bg-[#F8F8F7] border border-[#EAEAEA] p-3 rounded-[2px]">
                      <span className="material-symbols-outlined text-[#111827] text-lg mb-0.5 block">{b.icon || 'verified'}</span>
                      <span className="font-semibold text-[#111111] block">{b.title}</span>
                      <span className="text-[10px] text-[#666666]">{b.subtitle}</span>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>

          {/* Right Column: Sticky Horological Buy Box */}
          <div className="lg:col-span-5 flex flex-col">
            {/* Maison & Reference */}
            <div className="flex items-center justify-between">
              <span className="font-sans font-bold text-sm uppercase tracking-[0.18em] text-[#111111]">
                {brandName}
              </span>
              <span className="font-sans text-xs text-[#666666] bg-[#F8F8F7] border border-[#EAEAEA] px-2.5 py-0.5 rounded-[2px]">
                Ref. {refNum}
              </span>
            </div>

            {/* Timepiece Title */}
            <h1 className="font-caslon text-2xl sm:text-3xl font-normal text-[#111111] mt-2 leading-snug">
              {primaryTitle}
            </h1>

            {/* Subtitle / Case Size / Complication */}
            <div className="flex items-center gap-2 mt-2 text-xs text-[#666666]">
              {product.caseSize && <span>{product.caseSize}</span>}
              {product.caseSize && <span>•</span>}
              {product.caseMaterial && <span>{product.caseMaterial}</span>}
              {product.movement && <span>•</span>}
              <span className="text-[#8B5A2B] font-medium">{product.category || 'Haute Horlogerie'}</span>
            </div>

            {/* Curated Collection Badges */}
            {matchedCollections.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-[#EAEAEA]">
                <span className="text-[10px] font-blanka uppercase tracking-wider text-[#888888] font-semibold">
                  CURATED IN:
                </span>
                {matchedCollections.map(col => (
                  <Link
                    key={col.slug || col.name}
                    to={`/collections?collection=${col.slug}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FAF8F5] hover:bg-[#111111] hover:text-white border border-[#D1D5DB] text-[#111111] text-xs font-medium rounded-[2px] transition-colors group/col shadow-2xs"
                  >
                    {col.icon && <span className="material-symbols-outlined text-[13px] text-[#8B5A2B] group-hover/col:text-white">{col.icon}</span>}
                    <span>{col.name}</span>
                    <span className="material-symbols-outlined text-[12px] group-hover/col:translate-x-0.5 transition-transform opacity-70">arrow_forward</span>
                  </Link>
                ))}
              </div>
            )}

            {/* Price & Financing Block */}
            <div className="mt-6 p-5 bg-[#F8F8F7] border border-[#EAEAEA] flex flex-col gap-3 rounded-[2px]">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="font-sans text-3xl sm:text-4xl text-[#111111] font-bold tracking-tight">
                    {formatPrice(effectivePrice)}
                  </span>
                  {comparePrice && (
                    <span className="ml-3 text-sm text-[#888888] line-through">
                      {formatPrice(comparePrice)}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-sans tracking-wider uppercase text-[#111827] bg-[#F4F4F3] border border-[#E5E5E2] px-2 py-0.5 font-bold rounded-[2px]">
                  {availabilityText}
                </span>
              </div>

              {/* Affirm Financing Estimate */}
              <div className="flex items-center justify-between pt-3 border-t border-[#E5E5E5] text-xs">
                <span className="text-[#555555]">
                  Starting at <strong className="text-black font-semibold">{formatPrice(affirmMonthly)}/mo</strong> with Affirm
                </span>
                <button
                  type="button"
                  onClick={() => toast('Affirm monthly payment options available at checkout.', { icon: '💳' })}
                  className="text-[#111827] hover:underline text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Prequalify
                </button>
              </div>
            </div>

            {/* Provenance Checklist */}
            <div className="mt-4 p-4 bg-white border border-[#EAEAEA] flex flex-col gap-2.5 text-xs rounded-[2px]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#111827] text-sm">check_circle</span>
                <span className="text-[#666666]">Condition:</span>
                <strong className="text-[#111111] font-medium">{product.condition || 'Mint Certified Pre-Owned (9.8/10)'}</strong>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#111827] text-sm">check_circle</span>
                <span className="text-[#666666]">Box & Papers:</span>
                <strong className="text-[#111111] font-medium">{product.boxAndPapers || content?.guarantees?.boxAndPapers || 'Original Presentation Box & Guarantee Card'}</strong>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#111827] text-sm">check_circle</span>
                <span className="text-[#666666]">Warranty:</span>
                <strong className="text-[#111111] font-medium">{product.warranty || content?.guarantees?.defaultWarranty || `${content?.identity?.name || 'Your Store'} 2-Year Global Warranty`}</strong>
              </div>
              {Array.isArray(product.customProvenance) && product.customProvenance.slice(0, 3).map((item, idx) => (
                <div key={item.id || idx} className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#111827] text-sm">check_circle</span>
                  <span className="text-[#666666]">{item.label}:</span>
                  <strong className="text-[#111111] font-medium">{item.value}</strong>
                </div>
              ))}
            </div>

            {/* Primary Action Buttons */}
            <div className="mt-6 flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={outOfStock}
                  className="w-full py-3.5 font-bold text-xs uppercase tracking-[0.16em] transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm rounded-[2px] bg-[#111111] hover:bg-black text-white"
                >
                  <span className="material-symbols-outlined text-base">shopping_bag</span>
                  <span>BUY NOW</span>
                </button>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={outOfStock}
                  className="w-full py-3.5 bg-white hover:bg-[#F6F6F6] text-[#111111] border border-[#111111] font-bold text-xs uppercase tracking-[0.16em] transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 rounded-[2px]"
                >
                  <span className="material-symbols-outlined text-base">add_box</span>
                  <span>{isAdded ? 'ADDED TO VAULT' : 'ADD TO VAULT'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
                <button
                  type="button"
                  onClick={() => setShowLoungeModal(true)}
                  className="w-full py-2.5 bg-[#F8F8F7] hover:bg-white text-[#111111] border border-[#D1D5DB] hover:border-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 rounded-[2px]"
                >
                  <span className="material-symbols-outlined text-sm">storefront</span>
                  <span>Book Private Lounge Viewing</span>
                </button>
                <Link
                  to="/collections"
                  className="w-full py-2.5 bg-[#F8F8F7] hover:bg-white text-[#111111] border border-[#D1D5DB] hover:border-black text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 rounded-[2px]"
                >
                  <span className="material-symbols-outlined text-sm">swap_horiz</span>
                  <span>Trade-In Valuation</span>
                </Link>
              </div>
            </div>

            {/* Expert Concierge Hotline */}
            <div className="mt-6 pt-4 border-t border-[#EAEAEA] flex items-center justify-between text-xs text-[#666666]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#111827] text-base">support_agent</span>
                <span>{conciergeLabel}</span>
              </div>
              <a
                href={`tel:${String(conciergePhone).replace(/[^0-9+]/g, '')}`}
                className="text-[#111827] hover:underline font-bold"
              >
                {conciergePhone}
              </a>
            </div>
          </div>
        </div>

        {/* Deep Horological Tabs Section */}
        <div ref={tabsSectionRef} className="mt-16 pt-8 border-t border-[#EAEAEA]">
          <div className="flex items-center border-b border-[#E5E5E5] overflow-x-auto gap-2">
            <button
              onClick={() => setActiveTab('specs')}
              className={`px-6 py-3 font-sans text-xs uppercase tracking-[0.16em] transition-all cursor-pointer border-b-2 shrink-0 ${
                activeTab === 'specs'
                  ? 'border-[#111827] text-[#111827] font-bold'
                  : 'border-transparent text-[#666666] hover:text-black'
              }`}
            >
              Technical Specifications
            </button>
            <button
              onClick={() => setActiveTab('inspection')}
              className={`px-6 py-3 font-sans text-xs uppercase tracking-[0.16em] transition-all cursor-pointer border-b-2 shrink-0 ${
                activeTab === 'inspection'
                  ? 'border-[#111827] text-[#111827] font-bold'
                  : 'border-transparent text-[#666666] hover:text-black'
              }`}
            >
              30-Point Inspection
            </button>
            <button
              onClick={() => setActiveTab('provenance')}
              className={`px-6 py-3 font-sans text-xs uppercase tracking-[0.16em] transition-all cursor-pointer border-b-2 shrink-0 ${
                activeTab === 'provenance'
                  ? 'border-[#111827] text-[#111827] font-bold'
                  : 'border-transparent text-[#666666] hover:text-black'
              }`}
            >
              Provenance & History
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`px-6 py-3 font-sans text-xs uppercase tracking-[0.16em] transition-all cursor-pointer border-b-2 shrink-0 ${
                activeTab === 'reviews'
                  ? 'border-[#111827] text-[#111827] font-bold'
                  : 'border-transparent text-[#666666] hover:text-black'
              }`}
            >
              Collector Reviews ({reviews.length})
            </button>
          </div>

          <div className="py-8">
            {/* Tab 1: Technical Specifications */}
            {activeTab === 'specs' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
                <div className="bg-[#F8F8F7] border border-[#EAEAEA] p-6 rounded-[2px]">
                  <h3 className="font-['Playfair_Display',serif] text-base text-[#111111] uppercase tracking-wider mb-4 border-b border-[#E5E5E5] pb-2">
                    Case & Dimensions
                  </h3>
                  <dl className="space-y-3">
                    <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                      <dt className="text-[#666666]">Case Size</dt>
                      <dd className="text-black font-semibold">{product.caseSize || '40mm'}</dd>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                      <dt className="text-[#666666]">Case Material</dt>
                      <dd className="text-black font-medium">{product.caseMaterial || 'Oystersteel'}</dd>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                      <dt className="text-[#666666]">Bezel</dt>
                      <dd className="text-black font-medium">{product.bezel || 'Ceramic Cerachrom / Steel'}</dd>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                      <dt className="text-[#666666]">Water Resistance</dt>
                      <dd className="text-black">{product.waterResistance || '100m / 330ft'}</dd>
                    </div>
                  </dl>
                </div>

                <div className="bg-[#F8F8F7] border border-[#EAEAEA] p-6 rounded-[2px]">
                  <h3 className="font-['Playfair_Display',serif] text-base text-[#111111] uppercase tracking-wider mb-4 border-b border-[#E5E5E5] pb-2">
                    Movement & Dial
                  </h3>
                  <dl className="space-y-3">
                    <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                      <dt className="text-[#666666]">Movement Calibre</dt>
                      <dd className="text-black font-medium">{product.movement || 'In-House Automatic Calibre'}</dd>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                      <dt className="text-[#666666]">Power Reserve</dt>
                      <dd className="text-black">{product.powerReserve || '48 - 72 Hours'}</dd>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                      <dt className="text-[#666666]">Dial Color</dt>
                      <dd className="text-black font-medium">{product.dialColor || 'Original Factory Dial'}</dd>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#EAEAEA]">
                      <dt className="text-[#666666]">Bracelet / Strap</dt>
                      <dd className="text-black font-medium">{product.bracelet || 'Original Bracelet with Deployment Clasp'}</dd>
                    </div>
                  </dl>
                </div>

                {Array.isArray(product.customSpecifications) && product.customSpecifications.length > 0 && (
                  <div className="bg-[#F8F8F7] border border-[#EAEAEA] p-6 rounded-[2px] md:col-span-2">
                    <h3 className="font-['Playfair_Display',serif] text-base text-[#111111] uppercase tracking-wider mb-4 border-b border-[#E5E5E5] pb-2">
                      Additional Horological Specifications
                    </h3>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {product.customSpecifications.map((spec, idx) => (
                        <div key={spec.id || idx} className="py-2 border-b border-[#EAEAEA]">
                          <dt className="text-[#666666] text-xs uppercase tracking-wider">{spec.label}</dt>
                          <dd className="text-black font-medium mt-0.5">{spec.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: 30-Point Inspection */}
            {activeTab === 'inspection' && (() => {
              const inspectionCategories = Array.isArray(product.inspectionChecklist) && product.inspectionChecklist.length > 0
                ? product.inspectionChecklist
                : [
                    {
                      category: '1. Authenticity & Diagnostics',
                      items: [
                        'Serial & Reference Verification',
                        'Lost & Stolen Registry Clearance',
                        'Dial & Hand Originality Check',
                        'Case & Bezel Geometry Analysis'
                      ]
                    },
                    {
                      category: '2. Mechanical Performance',
                      items: [
                        '5-Position Chronometer Timing',
                        'Amplitude & Beat Error Benchmarking',
                        'Full Power Reserve Verification',
                        'Demagnetization Treatment'
                      ]
                    },
                    {
                      category: '3. Water Resistance & Seal',
                      items: [
                        'Vacuum & Pressure Testing',
                        'Crown Gasket & Tube Inspection',
                        'Case Back Seal Replacement',
                        'Bracelet Tension & Clasp Locking Test'
                      ]
                    }
                  ];

              return (
                <div className="bg-[#F8F8F7] border border-[#EAEAEA] p-6 sm:p-8 rounded-[2px]">
                  <div className="max-w-3xl">
                    <span className="text-[#8B5A2B] font-sans text-xs uppercase tracking-widest block mb-1 font-bold">
                      {product.inspectionProtocolSubtitle || 'CERTIFIED PRE-OWNED PROTOCOL'}
                    </span>
                    <h3 className="font-['Playfair_Display',serif] text-2xl text-[#111111] mb-2">
                      {product.inspectionProtocolTitle || 'Master Watchmaker 30-Point Certification'}
                    </h3>
                    <p className="text-[#666666] text-sm leading-relaxed mb-6">
                      {product.inspectionProtocolDescription || content?.guarantees?.certificationProtocol || `Every timepiece acquired by ${content?.identity?.name || 'our atelier'} is subjected to a comprehensive diagnostic and physical inspection conducted by certified master watchmakers.`}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-[#E5E5E5]">
                    {inspectionCategories.map((cat, catIdx) => (
                      <div key={catIdx} className="space-y-2.5">
                        <h4 className="text-[#111111] font-bold text-xs uppercase tracking-wider">{cat.category}</h4>
                        <ul className="text-xs text-[#555555] space-y-2">
                          {(cat.items || []).map((item, itemIdx) => (
                            <li key={itemIdx} className="flex items-center gap-2">
                              <span className="text-[#111111] font-bold">✓</span>
                              <span>{typeof item === 'string' ? item : (item.text || item.label || '')}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Tab 3: Provenance & History */}
            {activeTab === 'provenance' && (
              <div className="bg-[#F8F8F7] border border-[#EAEAEA] p-6 sm:p-8 space-y-6 rounded-[2px]">
                <div>
                  <h3 className="font-['Playfair_Display',serif] text-xl text-[#111111] mb-2">Historical Context & Reference Significance</h3>
                  <p className="text-[#555555] text-sm leading-relaxed">
                    {getLocalizedDescription(product)}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#E5E5E5] text-xs">
                  <div>
                    <h4 className="text-[#111111] uppercase tracking-wider font-bold mb-1">Original Box & Documentation</h4>
                    <p className="text-[#666666] leading-relaxed">
                      {product.boxAndPapers || content?.guarantees?.boxAndPapers || `Accompanied by presentation box, dated guarantee card, user manual, and ${content?.identity?.name || 'our atelier'} certification dossier.`}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-[#111111] uppercase tracking-wider font-bold mb-1">Warranty Coverage</h4>
                    <p className="text-[#666666] leading-relaxed">
                      {product.warranty || content?.guarantees?.defaultWarranty || 'All certified pre-owned timepieces are backed by our comprehensive two-year mechanical warranty, honoring factory standards of accuracy and performance.'}
                    </p>
                  </div>
                  {product.productionYear && (
                    <div>
                      <h4 className="text-[#111111] uppercase tracking-wider font-bold mb-1">Production Era / Year</h4>
                      <p className="text-[#666666] leading-relaxed">{product.productionYear}</p>
                    </div>
                  )}
                  {product.complications && (
                    <div>
                      <h4 className="text-[#111111] uppercase tracking-wider font-bold mb-1">Horological Complications</h4>
                      <p className="text-[#666666] leading-relaxed">{product.complications}</p>
                    </div>
                  )}
                  {Array.isArray(product.customProvenance) && product.customProvenance.map((item, idx) => (
                    <div key={item.id || idx}>
                      <h4 className="text-[#111111] uppercase tracking-wider font-bold mb-1">{item.label}</h4>
                      <p className="text-[#666666] leading-relaxed">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 4: Reviews */}
            {activeTab === 'reviews' && (
              <div className="bg-[#F8F8F7] border border-[#EAEAEA] p-6 sm:p-8 space-y-6 rounded-[2px]">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-['Playfair_Display',serif] text-xl text-[#111111]">Collector Testimonials</h3>
                    <p className="text-xs text-[#666666]">Authenticated client acquisitions and reviews.</p>
                  </div>
                  <button
                    onClick={() => setShowReviewModal(true)}
                    className="px-4 py-2 bg-[#111111] text-white font-semibold text-xs uppercase tracking-wider hover:bg-[#333333] cursor-pointer rounded-[2px]"
                  >
                    Submit Review
                  </button>
                </div>

                {reviews.length > 0 ? (
                  <div className="space-y-3 pt-3">
                    {reviews.map((r, i) => (
                      <div key={i} className="p-4 bg-white border border-[#EAEAEA] rounded-[2px]">
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-semibold text-[#111111]">{r.userName || 'Verified Collector'}</span>
                          <span className="text-amber-500">{'★'.repeat(r.rating || 5)}</span>
                        </div>
                        {r.title && <h4 className="text-[#111111] text-sm font-medium mb-1">{r.title}</h4>}
                        <p className="text-xs text-[#555555]">{r.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#666666] italic py-3">No reviews yet for this specific reference. Be the first collector to review.</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Curated from the Vault / Related Timepieces */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 pt-10 border-t border-[#EAEAEA]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-xs font-sans uppercase tracking-[0.2em] text-[#8B5A2B] font-bold block mb-1">
                  CURATED RECOMMENDATIONS
                </span>
                <h2 className="font-['Playfair_Display',serif] text-2xl text-[#111111]">
                  {matchedCollections[0] ? `More from ${matchedCollections[0].name}` : 'Complementary Timepieces'}
                </h2>
              </div>
              <Link 
                to={matchedCollections[0] ? `/collections?collection=${matchedCollections[0].slug}` : '/collections'} 
                className="text-xs font-sans text-[#111111] hover:text-[#8B5A2B] hover:underline font-semibold"
              >
                {matchedCollections[0] ? `Explore ${matchedCollections[0].name} Collection →` : 'View All Watches →'}
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map(rel => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Private Lounge Viewing Modal */}
      {showLoungeModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E5E5] max-w-md w-full p-6 relative rounded-[2px] shadow-2xl">
            <button
              onClick={() => setShowLoungeModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-black font-bold"
            >
              ✕
            </button>
            <span className="text-[#8B5A2B] font-sans text-xs uppercase tracking-widest block mb-1 font-bold">
              EXCLUSIVE CLIENT SERVICE
            </span>
            <h3 className="font-['Playfair_Display',serif] text-xl text-[#111111] mb-1">Book Private Lounge Viewing</h3>
            <p className="text-xs text-[#666666] mb-4">
              Schedule a personalized consultation with a Senior Watch Specialist to view Ref. {refNum}.
            </p>

            <form onSubmit={handleLoungeSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#444444] mb-1 font-medium">Select Collector Lounge</label>
                <select
                  value={loungeCity}
                  onChange={(e) => setLoungeCity(e.target.value)}
                  className="w-full bg-[#F8F8F7] border border-[#D1D5DB] p-2 text-black rounded-[2px]"
                >
                  <option value="Dubai">Dubai — DIFC Gate Precinct</option>
                  <option value="Geneva">Geneva — Rue du Rhône</option>
                  <option value="New York">New York — 5th Avenue</option>
                  <option value="London">London — Mayfair</option>
                  <option value="Hong Kong">Hong Kong — Central</option>
                  <option value="Zurich">Zurich — Bahnhofstrasse</option>
                </select>
              </div>
              <div>
                <label className="block text-[#444444] mb-1 font-medium">Your Full Name</label>
                <input
                  type="text"
                  required
                  value={loungeName}
                  onChange={(e) => setLoungeName(e.target.value)}
                  placeholder="e.g. Alexander Hamilton"
                  className="w-full bg-[#F8F8F7] border border-[#D1D5DB] p-2 text-black rounded-[2px]"
                />
              </div>
              <div>
                <label className="block text-[#444444] mb-1 font-medium">Telephone / WhatsApp</label>
                <input
                  type="tel"
                  required
                  value={loungePhone}
                  onChange={(e) => setLoungePhone(e.target.value)}
                  placeholder="+971 50 000 0000"
                  className="w-full bg-[#F8F8F7] border border-[#D1D5DB] p-2 text-black rounded-[2px]"
                />
              </div>
              <div>
                <label className="block text-[#444444] mb-1 font-medium">Preferred Date</label>
                <input
                  type="date"
                  value={loungeDate}
                  onChange={(e) => setLoungeDate(e.target.value)}
                  className="w-full bg-[#F8F8F7] border border-[#D1D5DB] p-2 text-black rounded-[2px]"
                />
              </div>
              <button
                type="submit"
                className="w-full mt-4 py-3 bg-[#111111] hover:bg-[#333333] text-white font-semibold text-xs uppercase tracking-widest cursor-pointer rounded-[2px]"
              >
                Confirm Appointment Request
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Review Submission Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E5E5] max-w-md w-full p-6 relative rounded-[2px] shadow-2xl">
            <button
              onClick={() => setShowReviewModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-black font-bold"
            >
              ✕
            </button>
            <h3 className="font-['Playfair_Display',serif] text-xl text-[#111111] mb-1">Submit Horological Review</h3>
            <p className="text-xs text-[#666666] mb-4">Share your impressions on Ref. {refNum}.</p>

            <form onSubmit={handleReviewSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#444444] mb-1 font-medium">Rating</label>
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                  className="w-full bg-[#F8F8F7] border border-[#D1D5DB] p-2 text-black rounded-[2px]"
                >
                  <option value={5}>★★★★★ (5 Stars - Exceptional)</option>
                  <option value={4}>★★★★☆ (4 Stars - Excellent)</option>
                  <option value={3}>★★★☆☆ (3 Stars - Good)</option>
                </select>
              </div>
              <div>
                <label className="block text-[#444444] mb-1 font-medium">Your Name</label>
                <input
                  type="text"
                  value={reviewForm.name}
                  onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                  placeholder="Collector Name"
                  className="w-full bg-[#F8F8F7] border border-[#D1D5DB] p-2 text-black rounded-[2px]"
                />
              </div>
              <div>
                <label className="block text-[#444444] mb-1 font-medium">Review Title</label>
                <input
                  type="text"
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                  placeholder="e.g. Masterpiece on the wrist"
                  className="w-full bg-[#F8F8F7] border border-[#D1D5DB] p-2 text-black rounded-[2px]"
                />
              </div>
              <div>
                <label className="block text-[#444444] mb-1 font-medium">Review Comments</label>
                <textarea
                  rows={4}
                  required
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  placeholder="Describe timing accuracy, condition, and wrist presence..."
                  className="w-full bg-[#F8F8F7] border border-[#D1D5DB] p-2 text-black rounded-[2px]"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-2.5 bg-[#111111] text-white font-semibold uppercase tracking-wider text-xs hover:bg-[#333333] cursor-pointer disabled:opacity-50 rounded-[2px]"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* VERTICAL STORY / WRIST REEL POPUP (9:16 SOCIAL REEL FORMAT)    */}
      {/* ============================================================== */}
      {showStoryModal && (product.storyVideoUrl || product.wristReelUrl) && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setShowStoryModal(false)}
        >
          <div 
            className="relative w-full max-w-[360px] aspect-[9/16] max-h-[92vh] bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10 flex flex-col justify-between my-auto animate-in zoom-in-95 duration-200 select-none"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar: Story Progress Bar & Header Controls */}
            <div className="absolute top-0 inset-x-0 z-20 p-3 pt-3.5 bg-gradient-to-b from-black/80 via-black/40 to-transparent space-y-2.5">
              {/* Story Duration Bar */}
              <div className="w-full h-1 bg-white/30 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-white transition-all duration-100 ease-linear rounded-full"
                  style={{ width: `${storyProgress}%` }}
                ></div>
              </div>

              {/* Story Header Row */}
              <div className="flex items-center justify-between text-white">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-amber-500/30 border border-amber-400/60 flex items-center justify-center text-amber-300">
                    <span className="material-symbols-outlined text-sm">watch</span>
                  </div>
                  <div className="flex flex-col leading-tight">
                    <span className="text-xs font-blanka font-bold tracking-wider uppercase text-white truncate max-w-[170px]">
                      {product.brand || 'Luxury Horology'}
                    </span>
                    <span className="text-[9px] text-gray-300 tracking-wide font-sans">
                      Wrist Roll Story
                    </span>
                  </div>
                </div>

                {/* Right controls: Mute/Unmute + Close */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (storyVideoRef.current) {
                        storyVideoRef.current.muted = !isStoryMuted;
                        setIsStoryMuted(!isStoryMuted);
                      }
                    }}
                    className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md flex items-center justify-center text-white transition-colors cursor-pointer"
                    title={isStoryMuted ? 'Unmute' : 'Mute'}
                  >
                    <span className="material-symbols-outlined text-[17px]">
                      {isStoryMuted ? 'volume_off' : 'volume_up'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowStoryModal(false)}
                    className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md flex items-center justify-center text-white transition-colors cursor-pointer"
                    title="Close Story"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Main Video Viewport (Tap to pause/play) */}
            <div 
              className="w-full h-full relative cursor-pointer"
              onClick={() => {
                if (storyVideoRef.current) {
                  if (storyVideoRef.current.paused) {
                    storyVideoRef.current.play();
                  } else {
                    storyVideoRef.current.pause();
                  }
                }
              }}
            >
              <video
                ref={storyVideoRef}
                src={product.storyVideoUrl || product.wristReelUrl}
                autoPlay
                playsInline
                loop
                muted={isStoryMuted}
                onTimeUpdate={() => {
                  if (storyVideoRef.current && storyVideoRef.current.duration) {
                    const pct = (storyVideoRef.current.currentTime / storyVideoRef.current.duration) * 100;
                    setStoryProgress(pct);
                  }
                }}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Bottom Floating Story Banner */}
            <div className="absolute bottom-0 inset-x-0 z-20 p-4 pb-5 bg-gradient-to-t from-black/90 via-black/60 to-transparent flex items-center justify-between gap-3 text-white">
              <div className="flex flex-col min-w-0">
                <span className="font-caslon text-sm font-bold text-white truncate leading-tight">
                  {product.name}
                </span>
                <span className="text-xs font-mono font-bold text-amber-300 mt-0.5">
                  {formatPrice(Number(product.price) || 0)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowStoryModal(false);
                  addToCart(product, 1);
                }}
                className="px-3.5 py-2 bg-white text-[#111111] hover:bg-gray-100 rounded text-[11px] font-blanka font-bold uppercase tracking-wider shrink-0 transition-all active:scale-95 cursor-pointer shadow-md"
              >
                Add To Bag
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
