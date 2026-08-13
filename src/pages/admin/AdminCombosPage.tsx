import React, { useState, useEffect } from 'react';
import { ComboPackage, ProductWithVariants } from '../../types/database';
import { fetchCombos, fetchProducts } from '../../lib/supabase';
import { I18N } from '../../constants/i18n';
import { Plus, Edit2, Archive, Gift, Sparkles, X, Check, Save, Image as ImageIcon, Layers } from 'lucide-react';

export const AdminCombosPage: React.FC = () => {
  const [combos, setCombos] = useState<ComboPackage[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<ProductWithVariants[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image_url: '',
    badge_text: 'Save 20%',
    combo_price: 3500,
    original_price: 4200,
  });

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const [cmbs, prods] = await Promise.all([fetchCombos(), fetchProducts()]);
      setCombos(cmbs);
      setCatalogProducts(prods);
      setLoading(false);
    }
    loadData();
  }, []);

  // Handle local image file upload
  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      if (reader.result) {
        setFormData((prev) => ({
          ...prev,
          image_url: reader.result as string,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  // Toggle selecting a product from store catalog
  const handleToggleSelectProduct = (prod: ProductWithVariants) => {
    const isSelected = selectedProductIds.includes(prod.id);
    let updatedIds: string[];

    if (isSelected) {
      updatedIds = selectedProductIds.filter((id) => id !== prod.id);
    } else {
      updatedIds = [...selectedProductIds, prod.id];
    }

    setSelectedProductIds(updatedIds);

    // Auto-calculate sum of selected products
    const selectedProds = catalogProducts.filter((p) => updatedIds.includes(p.id));
    if (selectedProds.length > 0) {
      const sumOriginal = selectedProds.reduce((acc, p) => acc + p.base_price, 0);
      const discountedComboPrice = Math.round(sumOriginal * 0.8); // Default 20% discount on combo

      setFormData((prev) => ({
        ...prev,
        name: prev.name || selectedProds.map((p) => p.name).join(' + '),
        description: selectedProds.map((p) => p.name).join(', '),
        original_price: sumOriginal,
        combo_price: discountedComboPrice,
        image_url: prev.image_url || selectedProds[0]?.images[0] || '',
      }));
    }
  };

  const handleSaveCombo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const newCombo: ComboPackage = {
      id: 'c-new-' + Math.random().toString(36).substring(2, 8),
      name: formData.name,
      description: formData.description,
      image_url: formData.image_url || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
      badge_text: formData.badge_text,
      combo_price: Number(formData.combo_price),
      original_price: Number(formData.original_price),
      status: 'active',
      created_at: new Date().toISOString(),
    };

    setCombos([newCombo, ...combos]);
    setIsModalOpen(false);
    setSelectedProductIds([]);
    setFormData({
      name: '',
      description: '',
      image_url: '',
      badge_text: 'Save 20%',
      combo_price: 3500,
      original_price: 4200,
    });
  };

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-slate-900/90 rounded-3xl border border-slate-800 shadow-xl animated-border-hover">
        <div>
          <h2 className="text-xl font-black text-white">Combo Packages Manager ({combos.length})</h2>
          <p className="text-xs text-slate-400 mt-0.5">Assemble multi-item bundles directly from catalog, set savings badges & upload assets</p>
        </div>
        <button
          onClick={() => {
            setSelectedProductIds([]);
            setIsModalOpen(true);
          }}
          className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-extrabold rounded-xl text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Combo Package
        </button>
      </div>

      <div className="bg-slate-900/80 rounded-3xl border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="h-64 bg-slate-950 animate-pulse" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800">
                <tr>
                  <th className="p-4">Combo Package</th>
                  <th className="p-4">Badge</th>
                  <th className="p-4">Original Price</th>
                  <th className="p-4">Combo Price (BDT)</th>
                  <th className="p-4">Savings Offered</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {combos.map((combo) => {
                  const savings = combo.original_price - combo.combo_price;
                  return (
                    <tr key={combo.id} className="hover:bg-slate-950/40 transition-colors">
                      <td className="p-4 flex items-center gap-3">
                        <img
                          src={combo.image_url || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'}
                          alt=""
                          className="w-10 h-10 rounded-xl object-cover bg-slate-950 border border-slate-800 shrink-0"
                        />
                        <div>
                          <span className="font-extrabold text-white block">{combo.name}</span>
                          <span className="text-[11px] text-slate-500">{combo.description?.slice(0, 45)}...</span>
                        </div>
                      </td>
                      <td className="p-4">
                        {combo.badge_text ? (
                          <span className="px-2.5 py-1 rounded-full bg-pink-500/10 text-pink-400 text-[10px] font-black border border-pink-500/30 flex items-center gap-1 w-fit">
                            <Sparkles className="w-3 h-3 text-cyan-300" />
                            {combo.badge_text}
                          </span>
                        ) : (
                          <span className="text-slate-600">None</span>
                        )}
                      </td>
                      <td className="p-4 text-slate-500 line-through font-medium">
                        {I18N.formatBDT(combo.original_price)}
                      </td>
                      <td className="p-4 font-black text-white text-emerald-400">
                        {I18N.formatBDT(combo.combo_price)}
                      </td>
                      <td className="p-4 font-bold text-rose-400">
                        -{I18N.formatBDT(savings)}
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button className="p-2 text-slate-400 hover:text-white bg-slate-950 hover:bg-slate-800 rounded-lg border border-slate-800 transition-all cursor-pointer">
                          <Edit2 className="w-3.5 h-3.5 text-cyan-400" />
                        </button>
                        <button
                          onClick={() => setCombos(combos.filter((c) => c.id !== combo.id))}
                          className="p-2 text-slate-400 hover:text-rose-400 bg-slate-950 hover:bg-slate-800 rounded-lg border border-slate-800 transition-all cursor-pointer"
                        >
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

      {/* COMPACT CREATE COMBO MODAL WITH CATALOG PRODUCT SELECTION & IMAGE UPLOAD */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5 my-8">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Gift className="w-5 h-5 text-pink-400" /> Assemble New Combo Package
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCombo} className="space-y-4 text-xs max-h-[75vh] overflow-y-auto pr-1">
              
              {/* DIRECT CATALOG PRODUCT SELECTOR */}
              <div className="space-y-2 p-3 bg-slate-950 rounded-2xl border border-slate-800">
                <label className="font-extrabold text-white uppercase tracking-wider block flex items-center gap-1 text-[11px]">
                  <Layers className="w-3.5 h-3.5 text-pink-400" /> Select Direct Store Catalog Products for Bundle:
                </label>
                <p className="text-[10px] text-slate-400">Click items below to auto-calculate sum price & generate combo description:</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto p-1">
                  {catalogProducts.map((prod) => {
                    const isChecked = selectedProductIds.includes(prod.id);
                    return (
                      <div
                        key={prod.id}
                        onClick={() => handleToggleSelectProduct(prod)}
                        className={`p-2 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-purple-950/60 border-purple-500 text-white'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}} // handled by parent div onClick
                          className="rounded text-purple-600 focus:ring-0 cursor-pointer"
                        />
                        <img src={prod.images[0]} alt="" className="w-7 h-7 rounded-lg object-cover bg-slate-950 shrink-0" />
                        <div className="overflow-hidden flex-1">
                          <span className="font-bold text-[11px] block truncate">{prod.name}</span>
                          <span className="text-[10px] font-mono text-purple-300">{I18N.formatBDT(prod.base_price)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Combo Package Title *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Eid Special Royal Glamour Set"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500 font-bold"
                />
              </div>

              {/* REAL IMAGE FILE UPLOAD DROPZONE */}
              <div>
                <label className="font-bold text-slate-300 block mb-1">Combo Banner Image Asset</label>
                <div className="flex items-center gap-3">
                  <img
                    src={formData.image_url || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb'}
                    alt="Preview"
                    className="w-12 h-12 rounded-xl object-cover border border-slate-800 bg-slate-950 shrink-0"
                  />
                  <div className="flex-1 space-y-1">
                    <label className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-pink-400 hover:text-white rounded-xl font-bold text-xs cursor-pointer inline-flex items-center gap-1.5 transition-all">
                      <ImageIcon className="w-3.5 h-3.5 text-purple-400" />
                      <span>Upload Combo Image File 📁</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileUpload}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      placeholder="Or paste image URL"
                      value={formData.image_url}
                      onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1 text-xs text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Original Price Sum (BDT) *</label>
                  <input
                    required
                    type="number"
                    value={formData.original_price}
                    onChange={(e) => setFormData({ ...formData, original_price: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Bundle Combo Price (BDT) *</label>
                  <input
                    required
                    type="number"
                    value={formData.combo_price}
                    onChange={(e) => setFormData({ ...formData, combo_price: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500 font-bold text-emerald-400"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Badge Text (e.g. Save 20%)</label>
                <input
                  type="text"
                  placeholder="e.g. Eid Special • Save 20%"
                  value={formData.badge_text}
                  onChange={(e) => setFormData({ ...formData, badge_text: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-black shadow-lg"
                >
                  Save Combo Package
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
