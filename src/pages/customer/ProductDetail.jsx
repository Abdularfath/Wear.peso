import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useProducts, isProductOutOfStock } from '../../hooks/useProducts';
import { useReviews } from '../../hooks/useReviews';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useLocalization } from '../../context/LocalizationContext';
import { getProductGallery, getLocalizedDescription, getProductWeightVariants, getLocalizedBadge } from '../../utils/productHelpers';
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
  const { formatPrice, t, isRTL, currency } = useLocalization();
  const { settings } = useStorefrontSettings();
  const { storeConfig } = useStoreConfig();
  const storeName = storeConfig?.identity?.name || 'THE 1916 COMPANY';

  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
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

  const variants = React.useMemo(() => getProductWeightVariants(product, isRTL), [product, isRTL]);

  useEffect(() => {
    if (variants && variants.length > 0) {
      setSelectedVariant(variants[0]);
    } else {
      setSelectedVariant(null);
    }
  }, [product?.id, variants]);

  const effectivePrice = Number(product?.price) || 0;
  const affirmMonthly = Math.round(effectivePrice / 24);

  const handleAddToCart = () => {
    if (product) {
      if (isProductOutOfStock(product) || isAdded) {
        if (isProductOutOfStock(product)) {
          toast.error(`${product.name} is currently reserved in our vault.`);
        }
        return;
      }
      addToCart(product, 1);
      setIsAdded(true);
      toast.success(isRTL ? 'تمت إضافة الساعة إلى حقيبة المقتنيات' : 'Timepiece added to your vault');
      setTimeout(() => setIsAdded(false), 2000);
    }
  };

  const handleBuyNow = () => {
    if (product) {
      if (isProductOutOfStock(product)) {
        toast.error(`${product.name} is currently reserved in our vault.`);
        return;
      }
      const itemToAdd = {
        ...product,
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
      toast.error('Please provide your horological review.');
      return;
    }
    setSubmittingReview(true);
    try {
      await submitReview({
        productId: id,
        productName: product?.name || '1916 Certified Timepiece',
        userName: reviewForm.name || 'Collector',
        userEmail: reviewForm.email,
        rating: reviewForm.rating,
        title: reviewForm.title,
        comment: reviewForm.comment
      });
      setReviewForm({ rating: 5, name: '', email: '', title: '', comment: '' });
      setShowReviewModal(false);
      toast.success('Your review has been submitted for certification.');
    } catch (err) {
      // toast handled
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-[#0B0C10] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-[#C5A880] border-t-transparent rounded-full animate-spin"></div>
          <span className="text-[#C5A880] font-mono text-xs uppercase tracking-widest">Opening Master Vault...</span>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-[70vh] bg-[#0B0C10] flex flex-col items-center justify-center p-8 text-center text-white">
        <span className="material-symbols-outlined text-[54px] text-[#C5A880] mb-4">watch</span>
        <h2 className="font-['Cinzel',serif] text-2xl text-white mb-2">{isRTL ? 'الساعة غير متوفرة' : 'Timepiece Not Found'}</h2>
        <p className="text-[#8E8E93] text-sm max-w-md mb-6">{error || 'This reference is no longer available in our active certified vault.'}</p>
        <Link to="/collections" className="px-8 py-3 bg-[#C5A880] text-black font-semibold text-xs uppercase tracking-widest hover:bg-[#d8be98] transition-colors">
          {isRTL ? 'تصفح المجموعة المعتمدة' : 'Explore Certified Vault'}
        </Link>
      </div>
    );
  }

  const primaryTitle = isRTL && product.arabicName ? product.arabicName : product.name;
  const brandName = product.brand || 'THE 1916 COMPANY';
  const refNum = product.referenceNumber || product.sku || '1916-REF';
  const gallery = getProductGallery(product);
  const outOfStock = isProductOutOfStock(product);

  const relatedProducts = (products || [])
    .filter(p => p.id !== id && (p.brand === product.brand || p.category === product.category))
    .slice(0, 4);

  return (
    <div className="bg-[#0B0C10] text-[#E8E6E3] min-h-screen pt-4 pb-24" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Horological Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 text-xs text-[#8E8E93] border-b border-[#1F2228] flex items-center gap-2">
        <Link to="/" className="hover:text-[#C5A880] transition-colors">{t('home') || 'Home'}</Link>
        <span className="text-[#3A3D45]">/</span>
        <Link to="/collections" className="hover:text-[#C5A880] transition-colors">{product.category || 'Timepieces'}</Link>
        <span className="text-[#3A3D45]">/</span>
        <span className="text-[#C5A880] uppercase tracking-wider">{brandName}</span>
        <span className="text-[#3A3D45]">/</span>
        <span className="text-white truncate font-medium">{refNum}</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* 2-Column Responsive Timepiece Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          
          {/* Left Column: High-Res Multi-Angle Gallery */}
          <div className="lg:col-span-7 flex flex-col gap-4 lg:sticky lg:top-28">
            <div className="relative w-full aspect-square bg-[#141519] border border-[#242730] rounded-none flex items-center justify-center p-8 overflow-hidden group">
              {/* CPO Badge Tag */}
              <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 bg-[#0B0C10]/90 border border-[#C5A880]/50 px-3 py-1.5 text-[10px] tracking-widest text-[#C5A880] uppercase font-mono font-semibold">
                <span className="material-symbols-outlined text-xs">verified</span>
                <span>{product.badge || '1916 CERTIFIED PRE-OWNED'}</span>
              </div>

              {/* Wishlist Button */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  toggleWishlist(product);
                }}
                className="absolute top-4 right-4 z-10 w-10 h-10 bg-[#0B0C10]/80 border border-[#2A2D35] flex items-center justify-center hover:border-[#C5A880] text-white hover:text-[#C5A880] transition-all cursor-pointer"
                title="Save to Private Wishlist"
              >
                <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: isInWishlist(product.id) ? "'FILL' 1" : "'FILL' 0" }}>
                  {isInWishlist(product.id) ? 'favorite' : 'favorite_border'}
                </span>
              </button>

              {/* Primary Image with Magnification Hover */}
              <img
                src={activeImage || product.imageUrl}
                alt={primaryTitle}
                className="w-full h-full object-contain filter drop-shadow-2xl transition-transform duration-500 group-hover:scale-105"
              />

              {/* 30-Point Inspection Stamp */}
              <div className="absolute bottom-4 right-4 bg-[#0B0C10]/85 border border-[#242730] px-3 py-1.5 flex items-center gap-2 pointer-events-none">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#C5A880]">30-Point Certified</span>
              </div>
            </div>

            {/* Thumbnails Strip */}
            {gallery.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {gallery.map((img, idx) => {
                  const isActive = (activeImage || product.imageUrl) === img;
                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(img)}
                      className={`aspect-square bg-[#141519] border p-2 flex items-center justify-center transition-all cursor-pointer ${
                        isActive ? 'border-[#C5A880] ring-1 ring-[#C5A880]' : 'border-[#242730] opacity-60 hover:opacity-100 hover:border-[#4A4E5A]'
                      }`}
                    >
                      <img src={img} alt={`Angle ${idx + 1}`} className="w-full h-full object-contain" />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Horological Inspection Highlights Strip */}
            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#1F2228] text-center text-xs">
              <div className="bg-[#141519] border border-[#1F2228] p-3">
                <span className="material-symbols-outlined text-[#C5A880] text-base mb-1 block">security</span>
                <span className="font-semibold text-white block">2-Year Warranty</span>
                <span className="text-[10px] text-[#8E8E93]">1916 Global Guarantee</span>
              </div>
              <div className="bg-[#141519] border border-[#1F2228] p-3">
                <span className="material-symbols-outlined text-[#C5A880] text-base mb-1 block">verified_user</span>
                <span className="font-semibold text-white block">100% Authentic</span>
                <span className="text-[10px] text-[#8E8E93]">Swiss Watchmaker Inspected</span>
              </div>
              <div className="bg-[#141519] border border-[#1F2228] p-3">
                <span className="material-symbols-outlined text-[#C5A880] text-base mb-1 block">local_shipping</span>
                <span className="font-semibold text-white block">Armored Transit</span>
                <span className="text-[10px] text-[#8E8E93]">Overnight Insured Courier</span>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Horological Buy Box */}
          <div className="lg:col-span-5 flex flex-col">
            {/* Maison & Reference */}
            <div className="flex items-center justify-between">
              <span className="text-[#C5A880] font-['Cinzel',serif] text-sm uppercase tracking-[0.25em] font-bold">
                {brandName}
              </span>
              <span className="font-mono text-xs text-[#8E8E93] bg-[#16171B] border border-[#242730] px-2.5 py-0.5">
                Ref. {refNum}
              </span>
            </div>

            {/* Timepiece Title */}
            <h1 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-normal text-white mt-2 leading-snug">
              {primaryTitle}
            </h1>

            {/* Subtitle / Case Size / Complication */}
            <div className="flex items-center gap-3 mt-2 text-xs text-[#8E8E93]">
              {product.caseSize && <span>{product.caseSize}</span>}
              {product.caseSize && <span>•</span>}
              {product.caseMaterial && <span>{product.caseMaterial}</span>}
              {product.movement && <span>•</span>}
              <span className="text-[#C5A880]">{product.category || 'Haute Horlogerie'}</span>
            </div>

            {/* Price & Financing Block */}
            <div className="mt-6 p-5 bg-[#141519] border border-[#242730] flex flex-col gap-3">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="font-['Cinzel',serif] text-3xl sm:text-4xl text-white font-bold tracking-tight">
                    {formatPrice(effectivePrice)}
                  </span>
                  {product.originalPrice && Number(product.originalPrice) > effectivePrice && (
                    <span className="ml-3 text-sm text-[#8E8E93] line-through font-mono">
                      {formatPrice(product.originalPrice)}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-mono tracking-widest uppercase text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2 py-0.5">
                  Ready to Ship
                </span>
              </div>

              {/* Affirm Financing Estimate */}
              <div className="flex items-center justify-between pt-3 border-t border-[#242730] text-xs">
                <span className="text-[#8E8E93]">
                  Starting at <strong className="text-white font-mono">{formatPrice(affirmMonthly)}/mo</strong> with Affirm
                </span>
                <button
                  type="button"
                  onClick={() => toast('Affirm monthly payment options available at checkout.', { icon: '💳' })}
                  className="text-[#C5A880] hover:underline text-[11px] font-mono uppercase tracking-wider cursor-pointer"
                >
                  Prequalify
                </button>
              </div>
            </div>

            {/* Provenance Checklist */}
            <div className="mt-4 p-4 bg-[#141519] border border-[#242730] flex flex-col gap-2.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-400 text-sm">check_circle</span>
                <span className="text-[#8E8E93]">Condition:</span>
                <strong className="text-white font-medium">{product.condition || 'Mint Certified Pre-Owned (9.8/10)'}</strong>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-400 text-sm">check_circle</span>
                <span className="text-[#8E8E93]">Box & Papers:</span>
                <strong className="text-white font-medium">{product.boxAndPapers || 'Original Presentation Box & Guarantee Card'}</strong>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-400 text-sm">check_circle</span>
                <span className="text-[#8E8E93]">Warranty:</span>
                <strong className="text-white font-medium">{product.warranty || 'The 1916 Company 2-Year Global Warranty'}</strong>
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="mt-6 flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={outOfStock}
                  className="w-full py-4 bg-[#C5A880] hover:bg-[#d8be98] text-black font-semibold text-xs uppercase tracking-[0.2em] transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg"
                >
                  <span className="material-symbols-outlined text-base">shopping_bag</span>
                  <span>{isRTL ? 'شراء فوري' : 'BUY NOW'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={outOfStock}
                  className="w-full py-4 bg-[#1A1C22] hover:bg-[#252830] text-white border border-[#3A3D48] hover:border-[#C5A880] font-semibold text-xs uppercase tracking-[0.2em] transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-base">add_box</span>
                  <span>{isAdded ? (isRTL ? 'تمت الإضافة' : 'ADDED TO VAULT') : (isRTL ? 'إضافة إلى الحقيبة' : 'ADD TO VAULT')}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
                <button
                  type="button"
                  onClick={() => setShowLoungeModal(true)}
                  className="w-full py-3 bg-transparent hover:bg-[#141519] text-[#C5A880] border border-[#C5A880]/50 hover:border-[#C5A880] text-[11px] font-mono uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">storefront</span>
                  <span>Book Private Lounge Viewing</span>
                </button>
                <Link
                  to="/concierge"
                  className="w-full py-3 bg-transparent hover:bg-[#141519] text-[#8E8E93] hover:text-white border border-[#242730] hover:border-[#4A4E5A] text-[11px] font-mono uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">swap_horiz</span>
                  <span>Trade-In Valuation</span>
                </Link>
              </div>
            </div>

            {/* Expert Concierge Hotline */}
            <div className="mt-6 pt-4 border-t border-[#1F2228] flex items-center justify-between text-xs text-[#8E8E93]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#C5A880] text-base">support_agent</span>
                <span>Need advice on this reference?</span>
              </div>
              <a
                href="tel:8444852929"
                className="text-[#C5A880] hover:underline font-mono font-medium"
              >
                +1 (844) 485-2929
              </a>
            </div>
          </div>
        </div>

        {/* Deep Horological Tabs Section */}
        <div ref={tabsSectionRef} className="mt-16 pt-8 border-t border-[#1F2228]">
          <div className="flex items-center border-b border-[#242730] overflow-x-auto gap-1">
            <button
              onClick={() => setActiveTab('specs')}
              className={`px-6 py-3 font-['Cinzel',serif] text-xs uppercase tracking-[0.2em] transition-all cursor-pointer border-b-2 shrink-0 ${
                activeTab === 'specs'
                  ? 'border-[#C5A880] text-[#C5A880] font-bold bg-[#141519]'
                  : 'border-transparent text-[#8E8E93] hover:text-white'
              }`}
            >
              Technical Specifications
            </button>
            <button
              onClick={() => setActiveTab('inspection')}
              className={`px-6 py-3 font-['Cinzel',serif] text-xs uppercase tracking-[0.2em] transition-all cursor-pointer border-b-2 shrink-0 ${
                activeTab === 'inspection'
                  ? 'border-[#C5A880] text-[#C5A880] font-bold bg-[#141519]'
                  : 'border-transparent text-[#8E8E93] hover:text-white'
              }`}
            >
              30-Point Inspection
            </button>
            <button
              onClick={() => setActiveTab('provenance')}
              className={`px-6 py-3 font-['Cinzel',serif] text-xs uppercase tracking-[0.2em] transition-all cursor-pointer border-b-2 shrink-0 ${
                activeTab === 'provenance'
                  ? 'border-[#C5A880] text-[#C5A880] font-bold bg-[#141519]'
                  : 'border-transparent text-[#8E8E93] hover:text-white'
              }`}
            >
              Provenance & History
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`px-6 py-3 font-['Cinzel',serif] text-xs uppercase tracking-[0.2em] transition-all cursor-pointer border-b-2 shrink-0 ${
                activeTab === 'reviews'
                  ? 'border-[#C5A880] text-[#C5A880] font-bold bg-[#141519]'
                  : 'border-transparent text-[#8E8E93] hover:text-white'
              }`}
            >
              Collector Reviews ({reviews.length})
            </button>
          </div>

          <div className="py-8">
            {/* Tab 1: Technical Specifications */}
            {activeTab === 'specs' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
                <div className="bg-[#141519] border border-[#242730] p-6">
                  <h3 className="font-['Cinzel',serif] text-base text-[#C5A880] uppercase tracking-wider mb-4 border-b border-[#242730] pb-2">
                    Case & Dimensions
                  </h3>
                  <dl className="space-y-3">
                    <div className="flex justify-between py-1 border-b border-[#1F2228]">
                      <dt className="text-[#8E8E93]">Case Size</dt>
                      <dd className="text-white font-mono font-medium">{product.caseSize || '40mm'}</dd>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#1F2228]">
                      <dt className="text-[#8E8E93]">Case Material</dt>
                      <dd className="text-white font-medium">{product.caseMaterial || 'Stainless Steel'}</dd>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#1F2228]">
                      <dt className="text-[#8E8E93]">Bezel</dt>
                      <dd className="text-white font-medium">{product.bezel || 'Ceramic / Stainless'}</dd>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#1F2228]">
                      <dt className="text-[#8E8E93]">Water Resistance</dt>
                      <dd className="text-white font-mono">{product.waterResistance || '100m / 330ft'}</dd>
                    </div>
                  </dl>
                </div>

                <div className="bg-[#141519] border border-[#242730] p-6">
                  <h3 className="font-['Cinzel',serif] text-base text-[#C5A880] uppercase tracking-wider mb-4 border-b border-[#242730] pb-2">
                    Movement & Dial
                  </h3>
                  <dl className="space-y-3">
                    <div className="flex justify-between py-1 border-b border-[#1F2228]">
                      <dt className="text-[#8E8E93]">Movement Calibre</dt>
                      <dd className="text-white font-medium">{product.movement || 'In-House Automatic Calibre'}</dd>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#1F2228]">
                      <dt className="text-[#8E8E93]">Power Reserve</dt>
                      <dd className="text-white font-mono">{product.powerReserve || '48 - 72 Hours'}</dd>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#1F2228]">
                      <dt className="text-[#8E8E93]">Dial Color</dt>
                      <dd className="text-white font-medium">{product.dialColor || 'Original Factory Dial'}</dd>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#1F2228]">
                      <dt className="text-[#8E8E93]">Bracelet / Strap</dt>
                      <dd className="text-white font-medium">{product.bracelet || 'Original Bracelet with Deployment Clasp'}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}

            {/* Tab 2: 30-Point Inspection */}
            {activeTab === 'inspection' && (
              <div className="bg-[#141519] border border-[#242730] p-6 sm:p-8">
                <div className="max-w-3xl">
                  <span className="text-[#C5A880] font-mono text-xs uppercase tracking-widest block mb-1">
                    CERTIFIED PRE-OWNED PROTOCOL
                  </span>
                  <h3 className="font-['Cinzel',serif] text-2xl text-white mb-3">
                    Master Watchmaker 30-Point Certification
                  </h3>
                  <p className="text-[#8E8E93] text-sm leading-relaxed mb-6">
                    Every timepiece acquired by The 1916 Company is subjected to a comprehensive diagnostic and physical inspection conducted by our Swiss-trained master watchmakers in our state-of-the-art horological service ateliers.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-[#242730]">
                  <div className="space-y-3">
                    <h4 className="text-white font-mono text-xs uppercase tracking-wider text-[#C5A880]">1. Authenticity & Diagnostics</h4>
                    <ul className="text-xs text-[#8E8E93] space-y-2">
                      <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Serial & Reference Verification</li>
                      <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Lost & Stolen Registry Clearance</li>
                      <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Dial & Hand Originality Check</li>
                      <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Case & Bezel Geometry Analysis</li>
                    </ul>
                  </div>
                  <div className="space-y-3">
                    <h4 className="text-white font-mono text-xs uppercase tracking-wider text-[#C5A880]">2. Mechanical Performance</h4>
                    <ul className="text-xs text-[#8E8E93] space-y-2">
                      <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> 5-Position Chronometer Timing</li>
                      <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Amplitude & Beat Error Benchmarking</li>
                      <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Full Power Reserve Verification</li>
                      <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Demagnetization Treatment</li>
                    </ul>
                  </div>
                  <div className="space-y-3">
                    <h4 className="text-white font-mono text-xs uppercase tracking-wider text-[#C5A880]">3. Water Resistance & Seal</h4>
                    <ul className="text-xs text-[#8E8E93] space-y-2">
                      <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Vacuum & Pressure Testing</li>
                      <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Crown Gasket & Tube Inspection</li>
                      <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Case Back Seal Replacement</li>
                      <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Bracelet Tension & Clasp Locking Test</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Provenance & History */}
            {activeTab === 'provenance' && (
              <div className="bg-[#141519] border border-[#242730] p-6 sm:p-8 space-y-6">
                <div>
                  <h3 className="font-['Cinzel',serif] text-xl text-white mb-3">Historical Context & Reference Significance</h3>
                  <p className="text-[#8E8E93] text-sm leading-relaxed">
                    {getLocalizedDescription(product, isRTL)}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#242730] text-xs">
                  <div>
                    <h4 className="text-[#C5A880] uppercase tracking-wider font-mono mb-2">Original Box & Documentation</h4>
                    <p className="text-[#8E8E93] leading-relaxed">
                      {product.boxAndPapers || 'Accompanied by the manufacturer presentation box, dated guarantee card, user manual, and The 1916 Company certification dossier.'}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-[#C5A880] uppercase tracking-wider font-mono mb-2">Two-Year Global Warranty</h4>
                    <p className="text-[#8E8E93] leading-relaxed">
                      All certified pre-owned timepieces are backed by our comprehensive two-year mechanical warranty, honoring factory standards of accuracy and performance.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: Reviews */}
            {activeTab === 'reviews' && (
              <div className="bg-[#141519] border border-[#242730] p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-['Cinzel',serif] text-xl text-white">Collector Testimonials</h3>
                    <p className="text-xs text-[#8E8E93]">Authenticated client acquisitions and reviews.</p>
                  </div>
                  <button
                    onClick={() => setShowReviewModal(true)}
                    className="px-5 py-2.5 bg-[#C5A880] text-black font-semibold text-xs uppercase tracking-wider hover:bg-[#d8be98] cursor-pointer"
                  >
                    Submit Review
                  </button>
                </div>

                {reviews.length > 0 ? (
                  <div className="space-y-4 pt-4">
                    {reviews.map((r, i) => (
                      <div key={i} className="p-4 bg-[#0B0C10] border border-[#242730]">
                        <div className="flex items-center justify-between text-xs mb-2">
                          <span className="font-semibold text-white">{r.userName || 'Verified Collector'}</span>
                          <span className="text-amber-400">{'★'.repeat(r.rating || 5)}</span>
                        </div>
                        {r.title && <h4 className="text-white text-sm font-medium mb-1">{r.title}</h4>}
                        <p className="text-xs text-[#8E8E93]">{r.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#8E8E93] italic py-4">No reviews yet for this specific reference. Be the first collector to review.</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Curated from the Vault / Related Timepieces */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 pt-12 border-t border-[#1F2228]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-[#C5A880] font-mono text-xs uppercase tracking-widest block mb-1">
                  CURATED RECOMMENDATIONS
                </span>
                <h2 className="font-['Cinzel',serif] text-2xl text-white">
                  Complementary Timepieces from the Vault
                </h2>
              </div>
              <Link to="/collections" className="text-xs text-[#C5A880] hover:underline uppercase tracking-wider font-mono">
                View All Watches →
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
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141519] border border-[#C5A880]/50 max-w-md w-full p-6 relative">
            <button
              onClick={() => setShowLoungeModal(false)}
              className="absolute top-4 right-4 text-[#8E8E93] hover:text-white"
            >
              ✕
            </button>
            <span className="text-[#C5A880] font-mono text-xs uppercase tracking-widest block mb-1">
              EXCLUSIVE CONCIERGE
            </span>
            <h3 className="font-['Cinzel',serif] text-xl text-white mb-2">Book Private Lounge Viewing</h3>
            <p className="text-xs text-[#8E8E93] mb-4">
              Schedule a personalized consultation with a Senior Watch Specialist to view Ref. {refNum}.
            </p>

            <form onSubmit={handleLoungeSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#8E8E93] mb-1">Select Collector Lounge</label>
                <select
                  value={loungeCity}
                  onChange={(e) => setLoungeCity(e.target.value)}
                  className="w-full bg-[#0B0C10] border border-[#242730] p-2.5 text-white"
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
                <label className="block text-[#8E8E93] mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  value={loungeName}
                  onChange={(e) => setLoungeName(e.target.value)}
                  placeholder="e.g. Alexander Hamilton"
                  className="w-full bg-[#0B0C10] border border-[#242730] p-2.5 text-white"
                />
              </div>
              <div>
                <label className="block text-[#8E8E93] mb-1">Telephone / WhatsApp</label>
                <input
                  type="tel"
                  required
                  value={loungePhone}
                  onChange={(e) => setLoungePhone(e.target.value)}
                  placeholder="+971 50 000 0000"
                  className="w-full bg-[#0B0C10] border border-[#242730] p-2.5 text-white"
                />
              </div>
              <div>
                <label className="block text-[#8E8E93] mb-1">Preferred Date</label>
                <input
                  type="date"
                  value={loungeDate}
                  onChange={(e) => setLoungeDate(e.target.value)}
                  className="w-full bg-[#0B0C10] border border-[#242730] p-2.5 text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full mt-4 py-3 bg-[#C5A880] text-black font-semibold text-xs uppercase tracking-widest hover:bg-[#d8be98] cursor-pointer"
              >
                Confirm Appointment Request
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Review Submission Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141519] border border-[#242730] max-w-md w-full p-6 relative">
            <button
              onClick={() => setShowReviewModal(false)}
              className="absolute top-4 right-4 text-[#8E8E93] hover:text-white"
            >
              ✕
            </button>
            <h3 className="font-['Cinzel',serif] text-xl text-white mb-2">Submit Horological Review</h3>
            <p className="text-xs text-[#8E8E93] mb-4">Share your impressions on Ref. {refNum}.</p>

            <form onSubmit={handleReviewSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#8E8E93] mb-1">Rating</label>
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                  className="w-full bg-[#0B0C10] border border-[#242730] p-2 text-white"
                >
                  <option value={5}>★★★★★ (5 Stars - Exceptional)</option>
                  <option value={4}>★★★★☆ (4 Stars - Excellent)</option>
                  <option value={3}>★★★☆☆ (3 Stars - Good)</option>
                </select>
              </div>
              <div>
                <label className="block text-[#8E8E93] mb-1">Your Name</label>
                <input
                  type="text"
                  value={reviewForm.name}
                  onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                  placeholder="Collector Name"
                  className="w-full bg-[#0B0C10] border border-[#242730] p-2 text-white"
                />
              </div>
              <div>
                <label className="block text-[#8E8E93] mb-1">Review Title</label>
                <input
                  type="text"
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                  placeholder="e.g. Masterpiece on the wrist"
                  className="w-full bg-[#0B0C10] border border-[#242730] p-2 text-white"
                />
              </div>
              <div>
                <label className="block text-[#8E8E93] mb-1">Review Comments</label>
                <textarea
                  rows={4}
                  required
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  placeholder="Describe timing accuracy, condition, and wrist presence..."
                  className="w-full bg-[#0B0C10] border border-[#242730] p-2 text-white"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-3 bg-[#C5A880] text-black font-semibold uppercase tracking-wider text-xs hover:bg-[#d8be98] cursor-pointer disabled:opacity-50"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
