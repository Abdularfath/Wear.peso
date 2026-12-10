import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useProducts } from '../../hooks/useProducts';
import { useLocalization } from '../../context/LocalizationContext';
import { DEFAULT_CATEGORIES } from '../../data/storeProducts';

const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL'];

const ProductEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';
  const { products, addProduct, updateProduct } = useProducts();
  const { currency } = useLocalization();

  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    brand: 'DEFAULT',
    sku: '',
    category: 'T-Shirts',
    price: '',
    originalPrice: '',
    stock: 15,
    stockStatus: 'instock',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    fit: 'Oversized Boxy Fit',
    fabric: '100% Heavyweight Cotton',
    colorway: '',
    care: 'Machine wash cold inside out',
    description: '',
    imageUrl: '',
    galleryText: '',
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
          originalPrice: existing.originalPrice ?? '',
          stock: existing.stock ?? 15,
          stockStatus: existing.stockStatus || 'instock',
          sizes: Array.isArray(existing.sizes) && existing.sizes.length > 0 ? existing.sizes : ALL_SIZES,
          fit: existing.fit || '',
          fabric: existing.fabric || '',
          colorway: existing.colorway || '',
          care: existing.care || '',
          description: existing.description || '',
          imageUrl: existing.imageUrl || '',
          galleryText: Array.isArray(existing.galleryImages) ? existing.galleryImages.join('\n') : '',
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Product title is required.');
      return;
    }
    setSaving(true);
    try {
      const galleryImages = form.galleryText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      if (form.imageUrl.trim() && !galleryImages.includes(form.imageUrl.trim())) {
        galleryImages.unshift(form.imageUrl.trim());
      }

      const payload = {
        name: form.name.trim(),
        brand: form.brand.trim() || 'DEFAULT',
        sku: form.sku.trim(),
        category: form.category,
        price: Number(form.price) || 0,
        originalPrice: Number(form.originalPrice) || 0,
        stock: Number(form.stock) || 0,
        stockStatus: form.stockStatus,
        sizes: form.sizes.length > 0 ? form.sizes : ALL_SIZES,
        fit: form.fit.trim(),
        fabric: form.fabric.trim(),
        colorway: form.colorway.trim(),
        care: form.care.trim(),
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim(),
        galleryImages,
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
                  {DEFAULT_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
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
                <input
                  type="text"
                  value={form.fit}
                  onChange={(e) => setForm({ ...form, fit: e.target.value })}
                  placeholder="e.g. Oversized Boxy Fit"
                  className="w-full border border-[#D4D4D4] px-3 py-2 text-sm focus:outline-none focus:border-black"
                />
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

          {/* Media */}
          <div className="bg-white border border-[#EAEAEA] p-6 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#111111]">
              Product Photography
            </h2>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                Primary Image URL
              </label>
              <input
                type="url"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://default.club/cdn/shop/files/..."
                className="w-full border border-[#D4D4D4] px-3 py-2 text-sm focus:outline-none focus:border-black"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                Gallery Image URLs (one per line)
              </label>
              <textarea
                rows={3}
                value={form.galleryText}
                onChange={(e) => setForm({ ...form, galleryText: e.target.value })}
                placeholder="https://default.club/cdn/shop/files/..."
                className="w-full border border-[#D4D4D4] px-3 py-2 text-sm focus:outline-none focus:border-black"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Pricing, Inventory & Placement */}
        <div className="space-y-6">
          <div className="bg-white border border-[#EAEAEA] p-6 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#111111]">
              Pricing ({currency || 'INR'})
            </h2>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                Selling Price *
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
                Original / Compare-at Price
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
              Inventory & Homepage Placement
            </h2>
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#555555] mb-1.5">
                Stock Quantity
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
