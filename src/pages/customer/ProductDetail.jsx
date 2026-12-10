import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useProducts, isProductOutOfStock } from '../../hooks/useProducts';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useLocalization } from '../../context/LocalizationContext';
import { useReviews } from '../../hooks/useReviews';
import { useSiteContent } from '../../hooks/useSiteContent';
import ProductCard from '../../components/ProductCard';

const DEFAULT_SIZES = ['XS', 'S', 'M', 'L', 'XL'];

const ProductDetail = () => {
  const { id } = useParams();
  const { products, loading } = useProducts();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { formatPrice } = useLocalization();
  const { reviews } = useReviews(id);
  const { content } = useSiteContent();

  const product = useMemo(
    () => products.find((p) => String(p.id) === String(id)),
    [products, id]
  );

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('XS');
  const [quantity, setQuantity] = useState(1);

  const images = useMemo(() => {
    if (!product) return [];
    const list = [];
    if (product.imageUrl) list.push(product.imageUrl);
    if (Array.isArray(product.galleryImages)) {
      product.galleryImages.forEach((img) => {
        if (img && !list.includes(img)) list.push(img);
      });
    }
    return list;
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product || !products) return [];
    return products
      .filter((p) => p.id !== product.id)
      .slice(0, 6);
  }, [products, product]);

  if (loading) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="aspect-[4/5] bg-[#F5F5F5] animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 bg-[#F5F5F5] w-3/4 animate-pulse" />
            <div className="h-6 bg-[#F5F5F5] w-1/4 animate-pulse" />
            <div className="h-32 bg-[#F5F5F5] w-full animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-24 text-center">
        <h1 className="text-2xl font-normal text-[#111111] mb-4">Product not found</h1>
        <Link
          to="/collections"
          className="inline-block bg-black text-white text-xs font-medium uppercase tracking-[0.14em] px-8 py-3.5"
        >
          BROWSE COLLECTIONS
        </Link>
      </div>
    );
  }

  const outOfStock = isProductOutOfStock(product);
  const wishlisted = isInWishlist(product.id);
  const sizes = Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes : DEFAULT_SIZES;

  const basePrice = Number(product.price) || 0;
  const dp = Number(product.discountPrice);
  const now = new Date();
  const startOk = !product.discountStartDate || new Date(product.discountStartDate) <= now;
  const endOk = !product.discountEndDate || new Date(`${product.discountEndDate}T23:59:59`) >= now;
  const hasDiscount = dp > 0 && dp < basePrice && startOk && endOk;
  const effectivePrice = hasDiscount ? dp : basePrice;
  const comparePrice = hasDiscount
    ? basePrice
    : (product.originalPrice && Number(product.originalPrice) > effectivePrice ? Number(product.originalPrice) : null);

  const handleAddToCart = () => {
    if (outOfStock) {
      toast.error('This item is currently sold out.');
      return;
    }
    addToCart({ ...product, selectedSize }, quantity);
    toast.success(`${product.name} (${selectedSize}) added to cart`);
  };

  return (
    <div className="bg-white text-[#111111] font-sans">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-8 sm:py-12">
        {/* Main PDP Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* Left: High-Res Image Gallery with Pagination Dots */}
          <div>
            <div className="aspect-[4/5] w-full bg-[#F9F9F9] overflow-hidden mb-4">
              <img
                src={images[selectedImage] || product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            {images.length > 1 && (
              <div className="flex items-center justify-center gap-2.5">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    aria-label={`Go to item ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === selectedImage ? 'w-6 bg-black' : 'w-2 bg-[#CCCCCC] hover:bg-[#888888]'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Info & Controls */}
          <div className="flex flex-col pt-2 max-w-xl">
            <div className="flex items-start justify-between gap-4 mb-3">
              <h1 className="text-2xl sm:text-3xl font-normal text-[#111111] leading-tight">
                {product.name}
              </h1>
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className="p-2 border border-[#E5E5E5] hover:border-black transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {wishlisted ? 'favorite' : 'favorite_border'}
                </span>
              </button>
            </div>

            {/* Pricing */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-xl font-medium text-[#111111]">
                {formatPrice(effectivePrice)}
              </span>
              {comparePrice && (
                <span className="text-base line-through text-[#757575]">
                  {formatPrice(comparePrice)}
                </span>
              )}
            </div>

            {/* Size Selector (XS - XL) */}
            <div className="mb-6">
              <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] mb-3">
                Size: {selectedSize}
              </span>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[48px] h-11 px-4 text-xs font-medium border transition-colors cursor-pointer ${
                      selectedSize === size
                        ? 'bg-black text-white border-black'
                        : 'bg-white text-[#111111] border-[#D4D4D4] hover:border-black'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Stepper & ADD TO CART */}
            <div className="flex items-center gap-4 mb-8">
              <div className="flex items-center border border-[#D4D4D4] h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-full flex items-center justify-center text-lg hover:bg-[#F5F5F5] cursor-pointer"
                >
                  −
                </button>
                <span className="w-10 text-center text-sm font-medium">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="w-10 h-full flex items-center justify-center text-lg hover:bg-[#F5F5F5] cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={outOfStock}
                className="flex-1 h-12 bg-black text-white text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#222222] disabled:bg-[#999999] transition-colors cursor-pointer"
              >
                {outOfStock ? 'SOLD OUT' : 'ADD TO CART'}
              </button>
            </div>

            {/* Description */}
            <p className="text-sm text-[#444444] leading-relaxed mb-6">
              {product.description}
            </p>

            {/* Clothing Specifications */}
            <div className="border-t border-[#EEEEEE] pt-5 space-y-2.5 text-sm">
              {product.fit && (
                <div className="flex justify-between py-1 border-b border-[#F5F5F5]">
                  <span className="text-[#666666]">Fit</span>
                  <span className="font-medium text-[#111111]">{product.fit}</span>
                </div>
              )}
              {product.fabric && (
                <div className="flex justify-between py-1 border-b border-[#F5F5F5]">
                  <span className="text-[#666666]">Fabric</span>
                  <span className="font-medium text-[#111111]">{product.fabric}</span>
                </div>
              )}
              {product.colorway && (
                <div className="flex justify-between py-1 border-b border-[#F5F5F5]">
                  <span className="text-[#666666]">Colorway</span>
                  <span className="font-medium text-[#111111]">{product.colorway}</span>
                </div>
              )}
              {product.care && (
                <div className="flex justify-between py-1 border-b border-[#F5F5F5]">
                  <span className="text-[#666666]">Care</span>
                  <span className="font-medium text-[#111111]">{product.care}</span>
                </div>
              )}
            </div>

            {/* Dynamic Apparel Standards & Policies from Site Content CMS */}
            {content?.policies && (
              <div className="mt-6 p-4 bg-[#F9F9F9] border border-[#EEEEEE] space-y-2 text-xs text-[#555555]">
                {content.policies.qualityGuarantee && <p>✓ {content.policies.qualityGuarantee}</p>}
                {content.policies.fitGuideNote && <p>✓ {content.policies.fitGuideNote}</p>}
                {content.policies.shippingPolicy && <p>✓ {content.policies.shippingPolicy}</p>}
                {content.policies.returnPolicy && <p>✓ {content.policies.returnPolicy}</p>}
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 pt-12 border-t border-[#EEEEEE]">
            <h2 className="text-2xl font-normal text-[#111111] mb-8">Related products</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {relatedProducts.slice(0, 4).map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}

        {/* Customer Reviews */}
        <section className="mt-16 pt-12 border-t border-[#EEEEEE]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-normal text-[#111111]">Customer Reviews</h2>
            <span className="text-xs text-[#666666]">
              {reviews && reviews.length > 0 ? `${reviews.length} review(s)` : 'Be the first to write a review'}
            </span>
          </div>
          {reviews && reviews.length > 0 ? (
            <div className="space-y-4">
              {reviews.map((rev, idx) => (
                <div key={rev.id || idx} className="p-4 bg-[#F9F9F9] border border-[#EEEEEE]">
                  <p className="text-sm font-medium text-[#111111] mb-1">{rev.author || 'Verified Buyer'}</p>
                  <p className="text-sm text-[#555555]">{rev.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#666666]">No reviews yet.</p>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProductDetail;
