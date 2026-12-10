import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useProducts } from '../../hooks/useProducts';
import { useCategories } from '../../hooks/useCategories';
import { useCart } from '../../context/CartContext';
import { useLocalization } from '../../context/LocalizationContext';
import { useSiteContent } from '../../hooks/useSiteContent';
import ProductCard from '../../components/ProductCard';
import { DEFAULT_CATEGORIES } from '../../data/storeProducts';

const HERO_SLIDES = [
  {
    id: 'elevated-essentials',
    headline: 'Elevated Essentials',
    subtitle: 'Minimalist streetwear silhouettes crafted for everyday rotation.',
    ctaText: 'SHOP NOW',
    link: '/collections',
    image: 'https://default.club/cdn/shop/files/975398977124Blue_1.png?v=1785571491&width=1200'
  },
  {
    id: 'default-edit',
    headline: 'The Default Edit',
    subtitle: 'Heavyweight 240 GSM tees, washed denim, and utility cargos.',
    ctaText: 'SHOP NOW',
    link: '/collections?category=T-Shirts',
    image: 'https://default.club/cdn/shop/files/991526853257Beige_1.jpg?v=1786104339&width=1200'
  },
  {
    id: 'knitwear-drop',
    headline: 'Transitional Knitwear',
    subtitle: 'Open-weave mesh hoodies and cable-knit layers.',
    ctaText: 'SHOP NOW',
    link: '/collections?category=Sweaters',
    image: 'https://default.club/cdn/shop/files/984851870966Beige_1.jpg?v=1785498254&width=1200'
  },
  {
    id: 'outerwear-archive',
    headline: 'Outerwear Archive',
    subtitle: 'Cropped bombers and moto silhouettes built to last.',
    ctaText: 'SHOP NOW',
    link: '/collections?category=Jackets',
    image: 'https://default.club/cdn/shop/files/986700996063Black_1.png?v=1786104086&width=1200'
  }
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

const Home = () => {
  const { products, loading } = useProducts();
  const { categories } = useCategories();
  const { addToCart } = useCart();
  const { formatPrice } = useLocalization();
  const { content } = useSiteContent();

  const [heroIndex, setHeroIndex] = useState(0);
  const [lookIndex, setLookIndex] = useState(0);
  const [potdImageIndex, setPotdImageIndex] = useState(0);
  const [potdSize, setPotdSize] = useState('M');
  const [potdQty, setPotdQty] = useState(1);

  const editCarouselRef = useRef(null);

  const activeCategories = useMemo(
    () => (categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES),
    [categories]
  );

  const collectionsTitle = content?.sections?.collectionsTitle || 'COLLECTIONS';
  const editEyebrow = content?.sections?.editEyebrow || 'HOT RIGHT NOW';
  const editTitle = content?.sections?.editTitle || 'The Default Edit';
  const looksTitle = content?.sections?.looksTitle || 'Shop Our looks';
  const potdTitle = content?.sections?.potdTitle || 'Product of the day';

  const activeSlides = useMemo(() => {
    if (content?.heroSlides && content.heroSlides.length > 0) {
      return content.heroSlides;
    }
    return HERO_SLIDES;
  }, [content]);

  const currentSlide = activeSlides[heroIndex % activeSlides.length] || HERO_SLIDES[0];

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % activeSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  const defaultEditProducts = useMemo(() => {
    if (!products || products.length === 0) return [];
    const featured = products.filter((p) => p.isFeatured);
    return (featured.length > 0 ? featured : products).slice(0, 8);
  }, [products]);

  const lookbookProducts = useMemo(() => {
    if (!products || products.length === 0) return [];
    const looks = products.filter((p) => p.isLookbook || p.category === 'Jackets');
    return (looks.length > 0 ? looks : products).slice(0, 2);
  }, [products]);

  const activeLook = lookbookProducts[lookIndex % Math.max(1, lookbookProducts.length)] || products?.[0];

  const productOfDay = useMemo(() => {
    if (!products || products.length === 0) return null;
    return (
      products.find((p) => p.isProductOfDay) ||
      products.find((p) => p.id === 'cable-knit-beige-button-sweater') ||
      products[0]
    );
  }, [products]);

  const potdImages = useMemo(() => {
    if (!productOfDay) return [];
    if (productOfDay.galleryImages && productOfDay.galleryImages.length > 0) {
      return productOfDay.galleryImages;
    }
    return productOfDay.imageUrl ? [productOfDay.imageUrl] : [];
  }, [productOfDay]);

  const scrollEditCarousel = (direction) => {
    if (!editCarouselRef.current) return;
    const scrollAmount = editCarouselRef.current.clientWidth * 0.75;
    editCarouselRef.current.scrollBy({
      left: direction === 'next' ? scrollAmount : -scrollAmount,
      behavior: 'smooth'
    });
  };

  const handlePotdAddToCart = () => {
    if (!productOfDay) return;
    addToCart({ ...productOfDay, selectedSize: potdSize }, potdQty);
    toast.success(`${productOfDay.name} (${potdSize}) added to cart`);
  };

  return (
    <div className="bg-white text-[#111111] font-sans">
      {/* 1. HERO CAROUSEL */}
      <section className="relative w-full h-[70vh] min-h-[480px] max-h-[760px] bg-[#F5F5F5] overflow-hidden">
        <img
          src={currentSlide.image}
          alt={currentSlide.headline}
          className="w-full h-full object-cover object-center transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

        <div className="absolute inset-0 flex flex-col justify-end items-center text-center px-6 pb-14 sm:pb-16">
          <h1 className="text-3xl sm:text-5xl font-normal tracking-tight text-white mb-3">
            {currentSlide.headline}
          </h1>
          {currentSlide.subtitle && (
            <p className="text-sm sm:text-base text-white/90 max-w-xl mb-6">
              {currentSlide.subtitle}
            </p>
          )}
          <Link
            to={currentSlide.link || '/collections'}
            className="inline-block bg-black text-white text-xs font-medium uppercase tracking-[0.14em] px-8 py-3.5 hover:bg-[#222222] transition-colors"
          >
            {currentSlide.ctaText || 'SHOP NOW'}
          </Link>

          {/* 4-slide pagination dots */}
          <div className="flex items-center gap-2.5 mt-7">
            {activeSlides.map((slide, idx) => (
              <button
                key={slide.id || idx}
                type="button"
                onClick={() => setHeroIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === heroIndex ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 2. COLLECTIONS (6-Category Grid) */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-8 py-14 sm:py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#111111]">
            {collectionsTitle}
          </h2>
          <Link
            to="/collections"
            className="text-xs uppercase tracking-[0.12em] text-[#666666] hover:text-black underline underline-offset-4"
          >
            VIEW ALL
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
          {activeCategories.map((cat) => {
            const catName = typeof cat === 'string' ? cat : cat.name;
            const catImg = cat.imageUrl || DEFAULT_CATEGORIES.find((d) => d.name === catName)?.imageUrl || '';
            return (
              <Link
                key={cat.id || catName}
                to={`/collections?category=${encodeURIComponent(catName)}`}
                className="group flex flex-col"
              >
                <div className="aspect-[4/5] w-full bg-[#F9F9F9] overflow-hidden mb-3">
                  {catImg && (
                    <img
                      src={catImg}
                      alt={catName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  )}
                </div>
                <span className="text-[13px] font-medium text-[#111111] group-hover:underline">
                  {catName}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. THE DEFAULT EDIT (HOT RIGHT NOW) */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-8 py-12 border-t border-[#EEEEEE]">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#666666] mb-1.5">
              {editEyebrow}
            </p>
            <h2 className="text-2xl sm:text-3xl font-normal tracking-tight text-[#111111]">
              {editTitle}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollEditCarousel('prev')}
              aria-label="Previous products"
              className="w-9 h-9 border border-[#E5E5E5] flex items-center justify-center hover:border-black transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
            <button
              type="button"
              onClick={() => scrollEditCarousel('next')}
              aria-label="Next products"
              className="w-9 h-9 border border-[#E5E5E5] flex items-center justify-center hover:border-black transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
            <Link
              to="/collections"
              className="hidden sm:inline-block bg-black text-white text-[11px] font-medium uppercase tracking-[0.12em] px-5 py-2.5 hover:bg-[#222222] transition-colors"
            >
              VIEW ALL
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[4/5] bg-[#F5F5F5] animate-pulse" />
            ))}
          </div>
        ) : (
          <div
            ref={editCarouselRef}
            className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide"
          >
            {defaultEditProducts.map((product) => (
              <div key={product.id} className="min-w-[240px] sm:min-w-[280px] flex-shrink-0 snap-start">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. SHOP OUR LOOKS */}
      {activeLook && (
        <section className="max-w-[1400px] mx-auto px-4 sm:px-8 py-14 border-t border-[#EEEEEE]">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl sm:text-3xl font-normal tracking-tight text-[#111111]">
              {looksTitle}
            </h2>
            <div className="flex items-center gap-2">
              {lookbookProducts.map((item, idx) => (
                <button
                  key={item.id || idx}
                  type="button"
                  onClick={() => setLookIndex(idx)}
                  aria-label={`Look ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === lookIndex ? 'w-6 bg-black' : 'w-2 bg-[#CCCCCC]'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-[#F9F9F9] p-6 sm:p-10">
            <div className="aspect-[4/5] w-full max-w-[460px] mx-auto bg-white overflow-hidden">
              <img
                src={activeLook.imageUrl}
                alt={activeLook.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex flex-col items-start max-w-md mx-auto md:mx-0">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#666666] mb-2">
                FEATURED LOOK
              </span>
              <h3 className="text-2xl font-normal text-[#111111] mb-2">
                {activeLook.name}
              </h3>
              <div className="flex items-baseline gap-2.5 mb-4">
                <span className="text-lg font-medium text-[#111111]">
                  {formatPrice(activeLook.price)}
                </span>
                {activeLook.originalPrice > activeLook.price && (
                  <span className="text-sm line-through text-[#757575]">
                    {formatPrice(activeLook.originalPrice)}
                  </span>
                )}
              </div>
              <p className="text-sm text-[#555555] leading-relaxed mb-6">
                {activeLook.description}
              </p>
              <Link
                to={`/products/${activeLook.id}`}
                className="inline-block bg-black text-white text-xs font-medium uppercase tracking-[0.14em] px-8 py-3.5 hover:bg-[#222222] transition-colors"
              >
                VIEW PRODUCT
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 5. PRODUCT OF THE DAY (Split Layout + Inline Quick-Buy) */}
      {productOfDay && (
        <section className="max-w-[1400px] mx-auto px-4 sm:px-8 py-14 border-t border-[#EEEEEE]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#666666] mb-2">
            FEATURED DROP
          </p>
          <h2 className="text-2xl sm:text-3xl font-normal tracking-tight text-[#111111] mb-8">
            {potdTitle}
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
            {/* Left: 3-Image Carousel */}
            <div>
              <div className="aspect-[4/5] w-full bg-[#F9F9F9] overflow-hidden mb-4">
                <img
                  src={potdImages[potdImageIndex] || productOfDay.imageUrl}
                  alt={productOfDay.name}
                  className="w-full h-full object-cover"
                />
              </div>
              {potdImages.length > 1 && (
                <div className="flex items-center justify-center gap-2">
                  {potdImages.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setPotdImageIndex(idx)}
                      aria-label={`Product image ${idx + 1}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === potdImageIndex ? 'w-6 bg-black' : 'w-2 bg-[#CCCCCC]'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Right: Inline Quick-Buy Controls */}
            <div className="flex flex-col pt-2 lg:pt-6 max-w-lg">
              <h3 className="text-2xl sm:text-3xl font-normal text-[#111111] mb-3">
                {productOfDay.name}
              </h3>

              <div className="flex items-baseline gap-3 mb-5">
                <span className="text-xl font-medium text-[#111111]">
                  {formatPrice(productOfDay.price)}
                </span>
                {productOfDay.originalPrice > productOfDay.price && (
                  <span className="text-base line-through text-[#757575]">
                    {formatPrice(productOfDay.originalPrice)}
                  </span>
                )}
              </div>

              <p className="text-sm text-[#555555] leading-relaxed mb-6">
                {productOfDay.description}
              </p>

              {/* Size Radio Selector (XS - XL) */}
              <div className="mb-6">
                <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] mb-3">
                  Size: {potdSize}
                </span>
                <div className="flex flex-wrap gap-2">
                  {(productOfDay.sizes || SIZES).map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setPotdSize(size)}
                      className={`min-w-[48px] h-11 px-4 text-xs font-medium border transition-colors cursor-pointer ${
                        potdSize === size
                          ? 'bg-black text-white border-black'
                          : 'bg-white text-[#111111] border-[#D4D4D4] hover:border-black'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity Stepper & Add to Cart */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center border border-[#D4D4D4] h-12">
                  <button
                    type="button"
                    onClick={() => setPotdQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-full flex items-center justify-center text-lg hover:bg-[#F5F5F5] cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-10 text-center text-sm font-medium">{potdQty}</span>
                  <button
                    type="button"
                    onClick={() => setPotdQty((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="w-10 h-full flex items-center justify-center text-lg hover:bg-[#F5F5F5] cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handlePotdAddToCart}
                  className="flex-1 h-12 bg-black text-white text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#222222] transition-colors cursor-pointer"
                >
                  ADD TO CART
                </button>
              </div>

              <Link
                to={`/products/${productOfDay.id}`}
                className="text-xs uppercase tracking-[0.12em] text-[#111111] underline underline-offset-4 hover:text-[#555555]"
              >
                View full product details
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
