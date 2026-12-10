import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useProducts } from '../../hooks/useProducts';
import { useCategories } from '../../hooks/useCategories';
import { useLocalization } from '../../context/LocalizationContext';
import { DEFAULT_CATEGORIES } from '../../data/storeProducts';
import { uploadImageToCloudinary } from '../../services/cloudinary';
import ImageUploadField from '../../components/admin/ImageUploadField';

const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const FIT_OPTIONS = [
  'Oversized Fit',
  'Oversized Boxy Fit',
  'Boxy Fit',
  'Relaxed Fit',
  'Regular Fit',
  'Slim Fit',
  'Tailored Fit',
  'Wide-Leg Fit',
  'Cropped Fit'
];

const ProductEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';
  const { products, addProduct, updateProduct } = useProducts();
  const { categories } = useCategories();
  const { currency } = useLocalization();
  const activeCategories = categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES;

  const [saving, setSaving] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const galleryInputRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    brand: 'DEFAULT',
    sku: '',
    category: 'T-Shirts',
    price: '',
    discountPrice: '',
    discountStartDate: '',
    discountEndDate: '',
    originalPrice: '',
    stock: 15,
    lowStockThreshold: 5,
    stockStatus: 'instock',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    fit: 'Oversized Fit',
    fabric: '100% Heavyweight Cotton',
    colorway: '',
    care: 'Machine wash cold inside out',
    description: '',
    imageUrl: '',
    galleryImages: [],
    isFeatured: true,
    isLookbook: false,
    isProductOfDay: false
  });

  useEffect(() => {
    if (!isNew && products && products.length > 0) {
      const existing = products.find((p) => String(p.id) === String(id));
      if (existing) {
        setForm({
          name: existing.name || '',
          brand: existing.brand || 'DEFAULT',
          sku: existing.sku || '',
          category: existing.category || 'T-Shirts',
          price: existing.price ?? '',
          discountPrice: existing.discountPrice ?? '',
          discountStartDate: existing.discountStartDate || '',
          discountEndDate: existing.discountEndDate || '',
          originalPrice: existing.originalPrice ?? '',
          stock: existing.stock ?? 15,
          lowStockThreshold: existing.lowStockThreshold ?? 5,
          stockStatus: existing.stockStatus || 'instock',
          sizes: Array.isArray(existing.sizes) && existing.sizes.length > 0 ? existing.sizes : ALL_SIZES,
          fit: existing.fit || 'Oversized Fit',
          fabric: existing.fabric || '',
          colorway: existing.colorway || '',
          care: existing.care || '',
          description: existing.description || '',
          imageUrl: existing.imageUrl || '',
          galleryImages: Array.isArray(existing.galleryImages) ? existing.galleryImages : [],
          isFeatured: Boolean(existing.isFeatured),
          isLookbook: Boolean(existing.isLookbook),
          isProductOfDay: Boolean(existing.isProductOfDay)
        });
      }
    }
  }, [isNew, id, products]);

  const toggleSize = (sz) => {
    setForm((prev) => {
      const exists = prev.sizes.includes(sz);
      const next = exists ? prev.sizes.filter((s) => s !== sz) : [...prev.sizes, sz];
      return { ...prev, sizes: next };
    });
  };

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setGalleryUploading(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const url = await uploadImageToCloudinary(file);
        uploaded.push(url);
      }
      setForm((prev) => ({
        ...prev,
        galleryImages: [...prev.galleryImages, ...uploaded]
      }));
      toast.success(`${uploaded.length} gallery image(s) uploaded.`);
    } catch (err) {
      toast.error(err?.message || 'Gallery upload failed.');
    } finally {
      setGalleryUploading(false);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const removeGalleryImage = (idx) => {
    setForm((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((_, i) => i !== idx)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Product title is required.');
      return;
    }
    setSaving(true);
    try {
      const gallery = [...form.galleryImages];
      if (form.imageUrl.trim() && !gallery.includes(form.imageUrl.trim())) {
        gallery.unshift(form.imageUrl.trim());
      }

      const payload = {
        name: form.name.trim(),
        brand: form.brand.trim() || 'DEFAULT',
        sku: form.sku.trim(),
        category: form.category,
        price: Number(form.price) || 0,
        discountPrice: form.discountPrice !== '' ? Number(form.discountPrice) : null,
        discountStartDate: form.discountStartDate || null,
        discountEndDate: form.discountEndDate || null,
        originalPrice: Number(form.originalPrice) || 0,
        stock: Number(form.stock) || 0,
        lowStockThreshold: Number(form.lowStockThreshold) || 5,
        stockStatus: form.stockStatus,
        sizes: form.sizes.length > 0 ? form.sizes : ALL_SIZES,
        fit: form.fit,
        fabric: form.fabric.trim(),
        colorway: form.colorway.trim(),
        care: form.care.trim(),
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim() || gallery[0] || '',
        galleryImages: gallery,
        isFeatured: form.isFeatured,
        isLookbook: form.isLookbook,
        isProductOfDay: form.isProductOfDay
      };

      if (isNew) {
        await addProduct(payload);
        toast.success('Clothing product created.');
      } else {
        await updateProduct(id, payload);
        toast.success('Clothing product updated.');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto font-sans pb-16">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E5E5E5]">
        <div>
          <Link to="/admin/products" className="text-xs uppercase tracking-[0.12em] text-[#666666] hover:text-black">
            ← Back to Products
          </Link>
          <h1 className="text-2xl font-medium text-[#111111] mt-1">
            {isNew ? 'Add Clothing Product' : 'Edit Clothing Product'}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/admin/products"
            className="px-4 py-2 border border-[#D4D4D4] text-xs uppercase tracking-[0.1em] hover:border-black"
          >
            Discard
          </Link>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="px-6 py-2 bg-black text-white text-xs uppercase tracking-[0.12em] hover:bg-[#222222] disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : isNew ? 'Create Product' : 'Save Changes'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Apparel Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-[#EAEAEA] p-6 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#111111]">
              Apparel Identification
            </h2>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                Product Title *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Distressed Beige Graphic Band T-Shirt"
                className="w-full border border-[#D4D4D4] px-3 py-2 text-sm focus:outline-none focus:border-black"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                  Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm bg-white focus:outline-none focus:border-black"
                >
                  {activeCategories.map((cat) => {
                    const catName = typeof cat === 'string' ? cat : cat.name;
                    return (
                      <option key={cat.id || catName} value={catName}>
                        {catName}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                  SKU
                </label>
                <input
                  type="text"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  placeholder="e.g. DEF-TSH-BEI-01"
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                  Colorway
                </label>
                <input
                  type="text"
                  value={form.colorway}
                  onChange={(e) => setForm({ ...form, colorway: e.target.value })}
                  placeholder="e.g. Distressed Beige"
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm focus:outline-none focus:border-black"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#555555] mb-2">
                Available Sizes
              </label>
              <div className="flex flex-wrap gap-2">
                {ALL_SIZES.map((sz) => {
                  const active = form.sizes.includes(sz);
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => toggleSize(sz)}
                      className={`min-w-[44px] h-10 px-3 text-xs font-medium border cursor-pointer ${
                        active ? 'bg-black text-white border-black' : 'bg-white text-[#111111] border-[#D4D4D4]'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                  Fit
                </label>
                <select
                  value={FIT_OPTIONS.includes(form.fit) ? form.fit : 'Oversized Fit'}
                  onChange={(e) => setForm({ ...form, fit: e.target.value })}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm bg-white focus:outline-none focus:border-black"
                >
                  {FIT_OPTIONS.map((fitOpt) => (
                    <option key={fitOpt} value={fitOpt}>
                      {fitOpt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                  Fabric / Material
                </label>
                <input
                  type="text"
                  value={form.fabric}
                  onChange={(e) => setForm({ ...form, fabric: e.target.value })}
                  placeholder="e.g. 100% Heavyweight Cotton"
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm focus:outline-none focus:border-black"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                Care Instructions
              </label>
              <input
                type="text"
                value={form.care}
                onChange={(e) => setForm({ ...form, care: e.target.value })}
                placeholder="e.g. Machine wash cold inside out"
                className="w-full border border-[#D4D4D4] px-3 py-2 text-sm focus:outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                Description
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe silhouette, drape, and fabric details..."
                className="w-full border border-[#D4D4D4] px-3 py-2 text-sm focus:outline-none focus:border-black"
              />
            </div>
          </div>

          {/* Media: System File Upload */}
          <div className="bg-white border border-[#EAEAEA] p-6 space-y-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#111111]">
              Product Photography (System Upload • Max 10 MB)
            </h2>

            <ImageUploadField
              label="Primary Studio Image"
              value={form.imageUrl}
              onChange={(url) => setForm({ ...form, imageUrl: url })}
              previewClass="h-28 w-24 object-cover"
            />

            <div className="pt-4 border-t border-[#EEEEEE] space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs uppercase tracking-wider text-[#555555]">
                  Gallery Images ({form.galleryImages.length})
                </label>
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  disabled={galleryUploading}
                  className="inline-flex items-center gap-1.5 px-4 py-2 border border-black text-xs uppercase tracking-[0.1em] hover:bg-black hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">add_photo_alternate</span>
                  <span>{galleryUploading ? 'Uploading...' : 'Upload Gallery Images'}</span>
                </button>
              </div>

              {form.galleryImages.length > 0 && (
                <div className="flex flex-wrap gap-3 pt-2">
                  {form.galleryImages.map((imgUrl, idx) => (
                    <div key={idx} className="relative border border-[#E5E5E5] bg-[#F9F9F9] p-1">
                      <img src={imgUrl} alt={`Gallery ${idx + 1}`} className="h-20 w-16 object-cover" />
                      <button
                        type="button"
                        onClick={() => removeGalleryImage(idx)}
                        className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-black text-white text-[11px] flex items-center justify-center cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Pricing, Discount, Low Stock Alert & Placement */}
        <div className="space-y-6">
          <div className="bg-white border border-[#EAEAEA] p-6 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#111111]">
              Pricing & Discount ({currency || 'INR'})
            </h2>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                Regular Selling Price *
              </label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full border border-[#D4D4D4] px-3 py-2 text-sm focus:outline-none focus:border-black"
                required
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                Discount / Promotional Price
              </label>
              <input
                type="number"
                value={form.discountPrice}
                onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
                placeholder="Shown on storefront if lower than regular price"
                className="w-full border border-[#D4D4D4] px-3 py-2 text-sm focus:outline-none focus:border-black"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">
                  Discount Start
                </label>
                <input
                  type="date"
                  value={form.discountStartDate}
                  onChange={(e) => setForm({ ...form, discountStartDate: e.target.value })}
                  className="w-full border border-[#D4D4D4] px-2 py-1.5 text-xs focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#555555] mb-1">
                  Discount End
                </label>
                <input
                  type="date"
                  value={form.discountEndDate}
                  onChange={(e) => setForm({ ...form, discountEndDate: e.target.value })}
                  className="w-full border border-[#D4D4D4] px-2 py-1.5 text-xs focus:outline-none focus:border-black"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                Compare-at MRP (Optional)
              </label>
              <input
                type="number"
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                className="w-full border border-[#D4D4D4] px-3 py-2 text-sm focus:outline-none focus:border-black"
              />
            </div>
          </div>

          <div className="bg-white border border-[#EAEAEA] p-6 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#111111]">
              Inventory & Low Stock Alert
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                  Stock Qty
                </label>
                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                  Low Stock Alert
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.lowStockThreshold}
                  onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm focus:outline-none focus:border-black"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                Stock Status
              </label>
              <select
                value={form.stockStatus}
                onChange={(e) => setForm({ ...form, stockStatus: e.target.value })}
                className="w-full border border-[#D4D4D4] px-3 py-2 text-sm bg-white focus:outline-none focus:border-black"
              >
                <option value="instock">In Stock</option>
                <option value="outofstock">Sold Out</option>
              </select>
            </div>

            <div className="pt-2 space-y-2.5 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                <span>Feature in The Default Edit</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isLookbook}
                  onChange={(e) => setForm({ ...form, isLookbook: e.target.checked })}
                />
                <span>Feature in Shop Our Looks</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isProductOfDay}
                  onChange={(e) => setForm({ ...form, isProductOfDay: e.target.checked })}
                />
                <span>Set as Product of the Day</span>
              </label>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProductEdit;
