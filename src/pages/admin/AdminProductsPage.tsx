import React, { useEffect, useState } from 'react';
import { ProductWithVariants, ProductVariant, Category } from '../../types/database';
import { fetchProducts, fetchCategories } from '../../lib/supabase';
import { I18N } from '../../constants/i18n';
import { Plus, Edit2, Layers, Archive, Search, X, Check, Save, Image as ImageIcon } from 'lucide-react';

interface FormVariantState {
  id: string;
  sku: string;
  attributes: Record<string, string>;
  price_override: number | null;
  stock_qty: number;
}

export const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc' | 'stock-asc' | 'name-asc'>('newest');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductWithVariants | null>(null);

  // Form State
  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    base_price: number;
    category_id: string;
    images: string[];
    variants: FormVariantState[];
  }>({
    name: '',
    description: '',
    base_price: 1500,
    category_id: '',
    images: ['https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'],
    variants: [
      { id: 'v-new-1', sku: 'SKU-001', attributes: { size: 'M', color: 'Red' }, price_override: null, stock_qty: 30 },
    ],
  });

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const [prods, cats] = await Promise.all([fetchProducts(true), fetchCategories()]);
      setProducts(prods);
      setCategories(cats);
      if (cats.length > 0) {
        setFormData((prev) => ({ ...prev, category_id: cats[0].id }));
      }
      setLoading(false);
    }
    loadData();
  }, []);

  const handleAddVariantRow = () => {
    setFormData((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          id: 'v-new-' + Math.random().toString(36).substring(2, 6),
          sku: `SKU-00${prev.variants.length + 1}`,
          attributes: { size: 'L', color: 'Blue' },
          price_override: null,
          stock_qty: 25,
        },
      ],
    }));
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const newProd: ProductWithVariants = {
      id: editingProduct ? editingProduct.id : 'p-new-' + Math.random().toString(36).substring(2, 8),
      name: formData.name,
      description: formData.description,
      base_price: Number(formData.base_price),
      category_id: formData.category_id,
      has_variants: formData.variants.length > 1,
      images: formData.images,
      status: 'active',
      created_at: new Date().toISOString(),
      category: categories.find((c) => c.id === formData.category_id),
      variants: formData.variants.map((v) => ({
        id: v.id,
        product_id: editingProduct ? editingProduct.id : 'p-new',
        sku: v.sku,
        attributes: v.attributes,
        price_override: v.price_override,
        stock_qty: v.stock_qty,
        created_at: new Date().toISOString(),
      })),
    };

    if (editingProduct) {
      setProducts(products.map((p) => (p.id === editingProduct.id ? newProd : p)));
    } else {
      setProducts([newProd, ...products]);
    }

    setIsModalOpen(false);
    setEditingProduct(null);
  };

  // Image Upload File Handler
  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      if (reader.result) {
        setFormData((prev) => ({
          ...prev,
          images: [reader.result as string, ...prev.images.slice(1)],
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const filteredProducts = products
    .filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(search.toLowerCase()));
      const matchesCat = selectedCategory === 'all' || p.category_id === selectedCategory;
      return matchesSearch && matchesCat;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.base_price - b.base_price;
      if (sortBy === 'price-desc') return b.base_price - a.base_price;
      if (sortBy === 'stock-asc') {
        const stockA = a.variants.reduce((acc, v) => acc + v.stock_qty, 0);
        const stockB = b.variants.reduce((acc, v) => acc + v.stock_qty, 0);
        return stockA - stockB;
      }
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      return new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime();
    });

  return (
    <div className="space-y-6">
      
      {/* Control Header with Multi-Category Filter & Sorting */}
      <div className="p-6 bg-slate-900/90 rounded-3xl border border-slate-800 shadow-xl space-y-4 animated-border-hover">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-white">Catalog Products ({filteredProducts.length} of {products.length})</h2>
            <p className="text-xs text-slate-400 mt-0.5">Filter by category, sort pricing/stock, manage SKUs & upload image assets</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search name or SKU..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-full pl-10 pr-4 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Sort Select Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-950 border border-slate-800 rounded-full px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 cursor-pointer font-bold"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="price-asc">Sort Price: Low ➔ High</option>
              <option value="price-desc">Sort Price: High ➔ Low</option>
              <option value="stock-asc">Sort Stock: Low (Urgent Restock)</option>
              <option value="name-asc">Sort Name: A ➔ Z</option>
            </select>

            {/* Add Product Modal Button */}
            <button
              onClick={() => {
                setEditingProduct(null);
                setFormData({
                  name: '',
                  description: '',
                  base_price: 1500,
                  category_id: categories[0]?.id || '',
                  images: ['https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'],
                  variants: [
                    { id: 'v-new-1', sku: 'SKU-001', attributes: { size: 'M', color: 'Red' }, price_override: null, stock_qty: 30 },
                  ],
                });
                setIsModalOpen(true);
              }}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer animated-border-hover"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          </div>
        </div>

        {/* Category Filter Selector Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
          <span className="text-[11px] font-bold text-slate-400 mr-1">Filter Category:</span>
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-purple-600 text-white shadow-md'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            All Categories ({products.length})
          </button>

          {categories.map((cat) => {
            const count = products.filter((p) => p.category_id === cat.id).length;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-slate-900/80 rounded-3xl border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="h-64 bg-slate-950 animate-pulse" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Base Price (BDT)</th>
                  <th className="p-4">Variants / SKUs</th>
                  <th className="p-4">Total Stock</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {filteredProducts.map((product) => {
                  const totalStock = product.variants.reduce((acc, v) => acc + v.stock_qty, 0);
                  return (
                    <tr key={product.id} className="hover:bg-slate-950/40 transition-colors">
                      <td className="p-4 flex items-center gap-3">
                        <img
                          src={product.images[0] || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'}
                          alt=""
                          className="w-10 h-10 rounded-xl object-cover bg-slate-950 border border-slate-800"
                        />
                        <div>
                          <span className="font-extrabold text-white block">{product.name}</span>
                          <span className="text-[11px] text-slate-500">{product.description?.slice(0, 40)}...</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-full bg-slate-950 text-slate-300 text-[11px] border border-slate-800 font-medium">
                          {product.category?.name || 'Catalog'}
                        </span>
                      </td>
                      <td className="p-4 font-black text-white">
                        {I18N.formatBDT(product.base_price)}
                      </td>
                      <td className="p-4">
                        <span className="flex items-center gap-1 text-purple-400 font-bold text-[11px]">
                          <Layers className="w-3.5 h-3.5" />
                          {product.variants.length} SKUs
                        </span>
                      </td>
                      <td className="p-4 font-bold text-slate-200">
                        {totalStock} units
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            product.status === 'active'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {product.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => {
                            setEditingProduct(product);
                            setFormData({
                              name: product.name,
                              description: product.description || '',
                              base_price: product.base_price,
                              category_id: product.category_id || '',
                              images: product.images,
                              variants: product.variants.map((v) => ({
                                id: v.id,
                                sku: v.sku,
                                attributes: v.attributes,
                                price_override: v.price_override,
                                stock_qty: v.stock_qty,
                              })),
                            });
                            setIsModalOpen(true);
                          }}
                          className="p-2 text-slate-400 hover:text-white bg-slate-950 hover:bg-slate-800 rounded-lg border border-slate-800 transition-all cursor-pointer animated-border-hover"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-cyan-400" />
                        </button>
                        <button className="p-2 text-slate-400 hover:text-rose-400 bg-slate-950 hover:bg-slate-800 rounded-lg border border-slate-800 transition-all cursor-pointer animated-border-hover">
                          <Archive className="w-3.5 h-3.5 text-rose-400" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-pink-400" />
                {editingProduct ? 'Edit Product & Variants' : 'Add New Product'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-6 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Product Name *</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Dhakai Jamdani Saree"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Base Price (BDT ৳) *</label>
                  <input
                    required
                    type="number"
                    value={formData.base_price}
                    onChange={(e) => setFormData({ ...formData, base_price: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Category Assignment</label>
                <select
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-purple-500 cursor-pointer"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id} className="bg-slate-900">
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Product Image Asset Upload */}
              <div>
                <label className="font-bold text-slate-300 block mb-1">Product Main Image Asset</label>
                <div className="flex items-center gap-3">
                  <img
                    src={formData.images[0] || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb'}
                    alt="Preview"
                    className="w-14 h-14 rounded-2xl object-cover border border-slate-800 bg-slate-950 shrink-0"
                  />
                  <div className="flex-1 space-y-1.5">
                    <label className="px-3.5 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-purple-400 hover:text-white rounded-xl font-bold text-xs cursor-pointer inline-flex items-center gap-2 transition-all">
                      <ImageIcon className="w-4 h-4 text-pink-400" />
                      <span>Upload Image File from Device 📁</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileUpload}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      placeholder="Or paste image URL (https://...)"
                      value={formData.images[0] || ''}
                      onChange={(e) => setFormData({ ...formData, images: [e.target.value] })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Product features, fabric details..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              {/* Inline Variant Manager */}
              <div className="space-y-3 pt-4 border-t border-slate-800">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h4 className="font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5 text-xs">
                    <Layers className="w-4 h-4 text-purple-400" /> Inline Variant SKU Manager
                  </h4>
                  <button
                    type="button"
                    onClick={handleAddVariantRow}
                    className="text-pink-400 hover:text-pink-300 font-bold text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Blank Variant Row
                  </button>
                </div>

                {/* Pre-made Quick Size Preset Pills */}
                <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">1-Click Quick Pre-made Size Generators:</span>
                  
                  <div className="space-y-1.5 text-xs">
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-[10px] font-bold text-cyan-400 w-24">Men's Apparel:</span>
                      {['S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => {
                            setFormData((prev) => ({
                              ...prev,
                              variants: [
                                ...prev.variants,
                                {
                                  id: `v-sz-${Date.now()}`,
                                  sku: `SKU-${sz}-${Math.floor(100 + Math.random() * 900)}`,
                                  attributes: { size: sz },
                                  price_override: null,
                                  stock_qty: 25,
                                },
                              ],
                            }));
                          }}
                          className="px-2 py-0.5 bg-slate-900 hover:bg-cyan-600/30 border border-slate-800 hover:border-cyan-500/50 text-cyan-300 rounded-lg text-[10px] font-black cursor-pointer transition-all"
                        >
                          + {sz}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-[10px] font-bold text-pink-400 w-24">Women's Sizing:</span>
                      {['Free Size', '32', '34', '36', '38', '40', '42'].map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => {
                            setFormData((prev) => ({
                              ...prev,
                              variants: [
                                ...prev.variants,
                                {
                                  id: `v-sz-${Date.now()}`,
                                  sku: `SKU-${sz.replace(/\s+/g, '')}-${Math.floor(100 + Math.random() * 900)}`,
                                  attributes: { size: sz },
                                  price_override: null,
                                  stock_qty: 25,
                                },
                              ],
                            }));
                          }}
                          className="px-2 py-0.5 bg-slate-900 hover:bg-pink-600/30 border border-slate-800 hover:border-pink-500/50 text-pink-300 rounded-lg text-[10px] font-black cursor-pointer transition-all"
                        >
                          + {sz}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-[10px] font-bold text-amber-400 w-24">Footwear Sizing:</span>
                      {['38', '39', '40', '41', '42', '43', '44'].map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => {
                            setFormData((prev) => ({
                              ...prev,
                              variants: [
                                ...prev.variants,
                                {
                                  id: `v-sz-${Date.now()}`,
                                  sku: `SKU-FOOT-${sz}`,
                                  attributes: { size: sz },
                                  price_override: null,
                                  stock_qty: 20,
                                },
                              ],
                            }));
                          }}
                          className="px-2 py-0.5 bg-slate-900 hover:bg-amber-600/30 border border-slate-800 hover:border-amber-500/50 text-amber-300 rounded-lg text-[10px] font-black cursor-pointer transition-all"
                        >
                          + {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {formData.variants.map((variant, idx) => (
                    <div key={idx} className="p-3 bg-slate-950 rounded-xl border border-slate-800 grid grid-cols-12 gap-2 items-center">
                      <div className="col-span-3">
                        <label className="text-[10px] text-slate-500 block">SKU</label>
                        <input
                          type="text"
                          value={variant.sku}
                          onChange={(e) => {
                            const updated = [...formData.variants];
                            updated[idx].sku = e.target.value;
                            setFormData({ ...formData, variants: updated });
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-xs text-white"
                        />
                      </div>

                      <div className="col-span-4">
                        <label className="text-[10px] text-slate-500 block">Attributes (Size / Color)</label>
                        <input
                          type="text"
                          value={Object.entries(variant.attributes).map(([k, v]) => `${k}:${v}`).join(',')}
                          onChange={(e) => {
                            const updated = [...formData.variants];
                            const pairs = e.target.value.split(',');
                            const attrObj: Record<string, string> = {};
                            pairs.forEach((p) => {
                              const [k, v] = p.split(':');
                              if (k && v) attrObj[k.trim()] = v.trim();
                            });
                            updated[idx].attributes = attrObj;
                            setFormData({ ...formData, variants: updated });
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-xs text-white"
                        />
                      </div>

                      <div className="col-span-3">
                        <label className="text-[10px] text-slate-500 block">Stock Qty</label>
                        <input
                          type="number"
                          value={variant.stock_qty}
                          onChange={(e) => {
                            const updated = [...formData.variants];
                            updated[idx].stock_qty = Number(e.target.value);
                            setFormData({ ...formData, variants: updated });
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-xs text-white"
                        />
                      </div>

                      <div className="col-span-2 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            if (formData.variants.length > 1) {
                              setFormData({
                                ...formData,
                                variants: formData.variants.filter((_, i) => i !== idx),
                              });
                            }
                          }}
                          className="text-rose-400 hover:text-rose-300 font-bold"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-black shadow-lg"
                >
                  Save Product & Variants
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
