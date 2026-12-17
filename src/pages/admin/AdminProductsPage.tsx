import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Package,
  Trash2,
  X,
  ArrowUpDown,
  Image as ImageIcon,
  Wand2,
} from 'lucide-react';
import { ProductWithVariants, Category } from '../../types/database';
import { fetchProducts, fetchCategories } from '../../lib/supabase';
import { I18N } from '../../constants/i18n';
import { optimizeImageUrl } from '../../lib/image';
import { Button } from '../../components/ui/Button';

interface FormVariantState {
  id: string;
  sku: string;
  attributesText: string;
  stock_qty: number;
}

export const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc' | 'stock-asc' | 'name-asc'>('newest');
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductWithVariants | null>(null);

  const [formData, setFormData] = useState<{
    name: string;
    base_price: number;
    category_id: string;
    description: string;
    imageUrl: string;
    variants: FormVariantState[];
  }>({
    name: '',
    base_price: 1500,
    category_id: 'cat-1',
    description: '',
    imageUrl: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
    variants: [{ id: 'v-new-1', sku: 'SKU-NEW-01', attributesText: 'Color: Crimson, Size: M', stock_qty: 20 }],
  });

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [pData, cData] = await Promise.all([fetchProducts(), fetchCategories()]);
        setProducts(pData);
        setCategories(cData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const openModalForCreate = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      base_price: 1500,
      category_id: categories[0]?.id || 'cat-1',
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
      variants: [
        {
          id: `v-${Date.now()}`,
          sku: `PICHI-${Math.floor(1000 + Math.random() * 9000)}`,
          attributesText: 'Size: M, Color: Default',
          stock_qty: 25,
        },
      ],
    });
    setIsModalOpen(true);
  };

  const openModalForEdit = (product: ProductWithVariants) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      base_price: product.base_price,
      category_id: product.category_id || categories[0]?.id || 'cat-1',
      description: product.description || '',
      imageUrl: product.images[0] || '',
      variants: product.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        attributesText: Object.entries(v.attributes)
          .map(([k, val]) => `${k}: ${val}`)
          .join(', '),
        stock_qty: v.stock_qty,
      })),
    });
    setIsModalOpen(true);
  };

  const handleAddVariantRow = () => {
    setFormData((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          id: `v-${Date.now()}-${prev.variants.length}`,
          sku: `PICHI-${Math.floor(1000 + Math.random() * 9000)}`,
          attributesText: 'Size: L, Color: Classic',
          stock_qty: 15,
        },
      ],
    }));
  };

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      if (reader.result) {
        setFormData((prev) => ({
          ...prev,
          imageUrl: reader.result as string,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const parseAttributes = (text: string): Record<string, string> => {
      const attrs: Record<string, string> = {};
      text.split(',').forEach((part) => {
        const [k, v] = part.split(':').map((s) => s.trim());
        if (k && v) attrs[k] = v;
      });
      if (Object.keys(attrs).length === 0) attrs['Option'] = 'Standard';
      return attrs;
    };

    const productId = editingProduct?.id || `prod-new-${Date.now()}`;

    const nowIso = new Date().toISOString();
    const builtProduct: ProductWithVariants = {
      id: productId,
      name: formData.name,
      description: formData.description || 'Quality PichiPie curated Bangladeshi product.',
      category_id: formData.category_id,
      base_price: Number(formData.base_price) || 1000,
      has_variants: formData.variants.length > 1,
      images: [formData.imageUrl || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'],
      status: editingProduct?.status || 'active',
      created_at: editingProduct?.created_at || nowIso,
      category: categories.find((c) => c.id === formData.category_id),
      variants: formData.variants.map((v) => ({
        id: v.id,
        product_id: productId,
        sku: v.sku,
        attributes: parseAttributes(v.attributesText),
        price_override: null,
        stock_qty: Number(v.stock_qty) || 0,
        created_at: editingProduct?.created_at || nowIso,
      })),
    };

    if (editingProduct) {
      setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? builtProduct : p)));
    } else {
      setProducts((prev) => [builtProduct, ...prev]);
    }
    setIsModalOpen(false);
  };

  const applyVariantPreset = (sizes: string[], prefix: string) => {
    const newVars: FormVariantState[] = sizes.map((sz, i) => ({
      id: `v-${prefix}-${Date.now()}-${i}`,
      sku: `PICHI-${prefix}-${sz.replace(/\s+/g, '').toUpperCase()}-${Math.floor(10 + Math.random() * 90)}`,
      attributesText: `Size: ${sz}, Edition: Standard`,
      stock_qty: 20,
    }));
    setFormData((prev) => ({ ...prev, variants: newVars }));
  };

  const filteredProducts = products
    .filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(search.toLowerCase()));
      const matchCat = selectedCategory === 'all' || p.category_id === selectedCategory;
      return matchSearch && matchCat;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.base_price - b.base_price;
      if (sortBy === 'price-desc') return b.base_price - a.base_price;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'stock-asc') {
        const stockA = a.variants.reduce((acc, v) => acc + v.stock_qty, 0);
        const stockB = b.variants.reduce((acc, v) => acc + v.stock_qty, 0);
        return stockA - stockB;
      }
      return 0;
    });

  const inputClass =
    'w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl px-4 py-2.5 text-sm text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B] transition-colors';

  const previewUrl = formData.imageUrl.startsWith('data:')
    ? formData.imageUrl
    : optimizeImageUrl(formData.imageUrl, 200, 80);

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E5DEC9] shadow-sm">
        <div className="flex-1 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#767168] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search products by name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl pl-10 pr-4 py-2 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B]"
            />
          </div>

          <div className="flex items-center gap-2 bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl px-3 py-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#767168]" />
            <select
              value={sortBy}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                setSortBy(e.target.value as 'newest' | 'price-asc' | 'price-desc' | 'stock-asc' | 'name-asc')
              }
              className="bg-transparent text-xs font-semibold text-[#1A1A1A] focus:outline-none cursor-pointer"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="stock-asc">Lowest Stock First</option>
              <option value="name-asc">Name (A-Z)</option>
            </select>
          </div>
        </div>

        <Button
          variant="primary"
          size="md"
          icon={<Plus className="w-4 h-4" />}
          onClick={openModalForCreate}
        >
          Add New Product
        </Button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
            selectedCategory === 'all'
              ? 'bg-[#9E2A2B] border-[#9E2A2B] text-white'
              : 'bg-white border-[#E5DEC9] text-[#4A4742] hover:text-[#1A1A1A] hover:border-[#D4C9B0]'
          }`}
        >
          All Categories ({products.length})
        </button>

        {categories.map((cat) => {
          const count = products.filter((p) => p.category_id === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
                selectedCategory === cat.id
                  ? 'bg-[#9E2A2B] border-[#9E2A2B] text-white'
                  : 'bg-white border-[#E5DEC9] text-[#4A4742] hover:text-[#1A1A1A] hover:border-[#D4C9B0]'
              }`}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Product Table */}
      <div className="bg-white rounded-2xl border border-[#E5DEC9] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E5DEC9] bg-[#F3EFE8] text-[#767168] font-bold uppercase tracking-wider">
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Base Price (BDT)</th>
                <th className="p-4">Variants / SKUs</th>
                <th className="p-4">Total Stock</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE4DA] text-[#1A1A1A]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[#767168]">
                    Loading product catalog...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[#767168]">
                    No products matched your search or category filter.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const categoryName = categories.find((c) => c.id === product.category_id)?.name || 'General';
                  const totalStock = product.variants.reduce((acc, v) => acc + v.stock_qty, 0);
                  const thumbUrl = product.images[0]?.startsWith('data:')
                    ? product.images[0]
                    : optimizeImageUrl(product.images[0], 100, 75);

                  return (
                    <tr key={product.id} className="hover:bg-[#FAF8F5] transition-colors">
                      <td className="p-4 flex items-center gap-3">
                        <img
                          src={thumbUrl}
                          alt={product.name}
                          loading="lazy"
                          className="w-10 h-10 rounded-lg object-cover bg-[#F3EFE8] border border-[#E5DEC9] shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="font-semibold text-[#1A1A1A] block line-clamp-1 max-w-xs">{product.name}</span>
                          <span className="text-[10px] text-[#767168] uppercase tracking-wider font-mono">
                            ID: {product.id}
                          </span>
                        </div>
                      </td>

                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-full bg-[#F3EFE8] text-[#4A4742] font-semibold border border-[#E5DEC9] whitespace-nowrap">
                          {categoryName}
                        </span>
                      </td>

                      <td className="p-4 font-bold text-[#9E2A2B] tabular-nums">
                        {I18N.formatBDT(product.base_price)}
                      </td>

                      <td className="p-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {product.variants.slice(0, 3).map((v) => (
                            <span
                              key={v.id}
                              className="px-2 py-0.5 bg-[#FAF8F5] border border-[#E5DEC9] rounded text-[10px] text-[#4A4742] font-mono"
                            >
                              {v.sku}
                            </span>
                          ))}
                          {product.variants.length > 3 && (
                            <span className="text-[10px] text-[#767168] self-center tabular-nums">
                              +{product.variants.length - 3} more
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-4">
                        <span
                          className={`font-bold tabular-nums ${
                            totalStock < 15 ? 'text-[#B58938]' : 'text-[#1E6F4E]'
                          }`}
                        >
                          {totalStock} in stock
                        </span>
                      </td>

                      <td className="p-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                            product.status === 'active'
                              ? 'bg-[#EAF5EF] text-[#1E6F4E] border-[#BBDCC9]'
                              : 'bg-[#FBF1F1] text-[#9E2A2B] border-[#E8C5C5]'
                          }`}
                        >
                          {product.status === 'active' ? 'Active' : product.status === 'draft' ? 'Draft' : 'Archived'}
                        </span>
                      </td>

                      <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openModalForEdit(product)}
                          className="p-1.5 bg-[#FAF8F5] hover:bg-[#F3EFE8] text-[#4A4742] hover:text-[#9E2A2B] rounded-lg border border-[#E5DEC9] transition-colors cursor-pointer"
                          title="Edit Product & Variants"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setProducts((prev) => prev.filter((p) => p.id !== product.id))}
                          className="p-1.5 bg-[#FAF8F5] hover:bg-[#FBF1F1] text-[#9E2A2B] rounded-lg border border-[#E5DEC9] transition-colors cursor-pointer"
                          title="Archive Product"
                          aria-label={`Archive ${product.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-[#1A1A1A]/50">
          <div className="relative w-full max-w-2xl bg-white border border-[#E5DEC9] rounded-2xl shadow-xl p-6 sm:p-8 space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-[#E5DEC9] pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-[#F3EFE8] border border-[#E5DEC9] text-[#9E2A2B]">
                  <Package className="w-5 h-5" />
                </div>
                <h2 className="font-display text-xl font-semibold text-[#1A1A1A]">
                  {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Create New Product Listing'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-[#767168] hover:text-[#1A1A1A] hover:bg-[#F3EFE8] rounded-xl cursor-pointer transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Product Name *</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Dhaka Crimson Jamdani Saree"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Base Price (BDT) *</label>
                  <input
                    required
                    type="number"
                    value={formData.base_price}
                    onChange={(e) => setFormData({ ...formData, base_price: Number(e.target.value) })}
                    className={`${inputClass} tabular-nums`}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Category</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className={`${inputClass} cursor-pointer`}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Image Upload & URL Fallback */}
                <div>
                  <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Product Asset Image</label>
                  <div className="flex items-center gap-3">
                    {formData.imageUrl && (
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="w-11 h-11 rounded-xl object-cover border border-[#E5DEC9] bg-[#F3EFE8] shrink-0"
                      />
                    )}
                    <div className="flex-1 space-y-1.5">
                      <label className="px-3 py-1.5 bg-[#FAF8F5] hover:bg-[#F3EFE8] border border-[#E5DEC9] text-[#1A1A1A] hover:text-[#9E2A2B] rounded-xl font-semibold text-xs cursor-pointer inline-flex items-center gap-1.5 transition-colors">
                        <ImageIcon className="w-3.5 h-3.5 text-[#9E2A2B]" />
                        <span>Upload from Device</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageFileUpload}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        placeholder="Or paste HTTPS image URL..."
                        value={formData.imageUrl}
                        onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                        className="w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl px-3 py-1 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Product Description</label>
                <textarea
                  rows={2}
                  placeholder="Describe details, material craftsmanship, and heritage origin..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className={inputClass}
                />
              </div>

              {/* Dynamic Variants / SKU Manager + Presets */}
              <div className="space-y-3 bg-[#FAF8F5] p-4 rounded-xl border border-[#E5DEC9]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1A1A1A]">Variant SKU Manager</span>
                  <button
                    type="button"
                    onClick={handleAddVariantRow}
                    className="text-xs font-bold text-[#9E2A2B] hover:text-[#7D2021] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add SKU Option
                  </button>
                </div>

                {/* Size Preset Generators */}
                <div className="space-y-2 py-2 border-y border-[#E5DEC9]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold text-[#767168] flex items-center gap-1 uppercase tracking-wider">
                      <Wand2 className="w-3 h-3 text-[#9E2A2B]" /> Men's Sizes:
                    </span>
                    {['S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            variants: [
                              ...prev.variants,
                              {
                                id: `v-${sz}-${Date.now()}`,
                                sku: `PICHI-MEN-${sz}-${Math.floor(10 + Math.random() * 90)}`,
                                attributesText: `Size: ${sz}, Fit: Classic`,
                                stock_qty: 20,
                              },
                            ],
                          }))
                        }
                        className="px-2 py-0.5 bg-white hover:bg-[#FBF1F1] border border-[#E5DEC9] hover:border-[#9E2A2B]/40 text-[#4A4742] hover:text-[#9E2A2B] rounded text-[10px] font-semibold cursor-pointer transition-colors"
                      >
                        + {sz}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => applyVariantPreset(['S', 'M', 'L', 'XL', 'XXL'], 'MEN')}
                      className="px-2.5 py-0.5 bg-[#FBF1F1] hover:bg-[#F5DFDF] border border-[#E8C5C5] text-[#9E2A2B] rounded text-[10px] font-bold cursor-pointer transition-colors ml-auto"
                    >
                      Generate Full S-XXL
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold text-[#767168] flex items-center gap-1 uppercase tracking-wider">
                      <Wand2 className="w-3 h-3 text-[#B58938]" /> Women's Sizes:
                    </span>
                    {['Free Size', '32', '34', '36', '38', '40', '42'].map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            variants: [
                              ...prev.variants,
                              {
                                id: `v-w-${sz}-${Date.now()}`,
                                sku: `PICHI-WM-${sz.replace(' ', '')}-${Math.floor(10 + Math.random() * 90)}`,
                                attributesText: `Size: ${sz}, Cut: Heritage`,
                                stock_qty: 20,
                              },
                            ],
                          }))
                        }
                        className="px-2 py-0.5 bg-white hover:bg-[#F3EFE8] border border-[#E5DEC9] hover:border-[#B58938] text-[#4A4742] hover:text-[#1A1A1A] rounded text-[10px] font-semibold cursor-pointer transition-colors"
                      >
                        + {sz}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => applyVariantPreset(['Free Size', '32', '34', '36', '38', '40', '42'], 'WM')}
                      className="px-2.5 py-0.5 bg-[#F3EFE8] hover:bg-[#EAE4DA] border border-[#E5DEC9] text-[#1A1A1A] rounded text-[10px] font-bold cursor-pointer transition-colors ml-auto"
                    >
                      Generate Full 32-42
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold text-[#767168] flex items-center gap-1 uppercase tracking-wider">
                      <Wand2 className="w-3 h-3 text-[#4A4742]" /> Footwear / Acc:
                    </span>
                    {['38', '39', '40', '41', '42', '43', '44'].map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            variants: [
                              ...prev.variants,
                              {
                                id: `v-f-${sz}-${Date.now()}`,
                                sku: `PICHI-FT-${sz}-${Math.floor(10 + Math.random() * 90)}`,
                                attributesText: `EU Size: ${sz}, Material: Artisanal`,
                                stock_qty: 15,
                              },
                            ],
                          }))
                        }
                        className="px-2 py-0.5 bg-white hover:bg-[#F3EFE8] border border-[#E5DEC9] text-[#4A4742] hover:text-[#1A1A1A] rounded text-[10px] font-semibold cursor-pointer transition-colors"
                      >
                        + {sz}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          variants: ['38', '39', '40', '41', '42', '43', '44'].map((sz, i) => ({
                            id: `v-ft-${Date.now()}-${i}`,
                            sku: `PICHI-FT-${sz}-${Math.floor(10 + Math.random() * 90)}`,
                            attributesText: `EU Size: ${sz}, Material: Artisanal`,
                            stock_qty: 15,
                          })),
                        }))
                      }
                      className="px-2.5 py-0.5 bg-[#F3EFE8] hover:bg-[#EAE4DA] border border-[#E5DEC9] text-[#1A1A1A] rounded text-[10px] font-bold cursor-pointer transition-colors ml-auto"
                    >
                      Generate Full 38-44
                    </button>
                  </div>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {formData.variants.map((v, idx) => (
                    <div
                      key={v.id}
                      className="grid grid-cols-12 gap-2 items-center bg-white p-2.5 rounded-xl border border-[#E5DEC9]"
                    >
                      <div className="col-span-3">
                        <label className="text-[10px] text-[#767168] block">SKU</label>
                        <input
                          type="text"
                          value={v.sku}
                          onChange={(e) => {
                            const updated = [...formData.variants];
                            updated[idx].sku = e.target.value;
                            setFormData({ ...formData, variants: updated });
                          }}
                          className="w-full bg-[#FAF8F5] text-xs text-[#1A1A1A] font-mono border border-[#E5DEC9] rounded px-2 py-1 focus:outline-none focus:border-[#9E2A2B]"
                        />
                      </div>
                      <div className="col-span-5">
                        <label className="text-[10px] text-[#767168] block">Attributes (Key: Val, ...)</label>
                        <input
                          type="text"
                          value={v.attributesText}
                          onChange={(e) => {
                            const updated = [...formData.variants];
                            updated[idx].attributesText = e.target.value;
                            setFormData({ ...formData, variants: updated });
                          }}
                          className="w-full bg-[#FAF8F5] text-xs text-[#1A1A1A] border border-[#E5DEC9] rounded px-2 py-1 focus:outline-none focus:border-[#9E2A2B]"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-[10px] text-[#767168] block">Stock</label>
                        <input
                          type="number"
                          value={v.stock_qty}
                          onChange={(e) => {
                            const updated = [...formData.variants];
                            updated[idx].stock_qty = Number(e.target.value);
                            setFormData({ ...formData, variants: updated });
                          }}
                          className="w-full bg-[#FAF8F5] text-xs text-[#1A1A1A] border border-[#E5DEC9] rounded px-2 py-1 tabular-nums focus:outline-none focus:border-[#9E2A2B]"
                        />
                      </div>
                      <div className="col-span-2 text-right self-end pb-1">
                        {formData.variants.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const updated = formData.variants.filter((_, i) => i !== idx);
                              setFormData({ ...formData, variants: updated });
                            }}
                            className="text-[#9E2A2B] hover:text-[#7D2021] text-[10px] font-bold cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5DEC9] flex justify-end gap-3">
                <Button variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="md" type="submit">
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
