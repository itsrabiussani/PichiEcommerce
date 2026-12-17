import React, { useState, useEffect } from 'react';
import { ComboPackage, ProductWithVariants } from '../../types/database';
import { fetchCombos, fetchProducts } from '../../lib/supabase';
import { optimizeImageUrl } from '../../lib/image';
import { I18N } from '../../constants/i18n';
import { Plus, Edit2, Archive, Gift, X, Image as ImageIcon, Layers } from 'lucide-react';
import { Button } from '../../components/ui/Button';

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

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (reader.result) {
        setFormData((prev) => ({ ...prev, image_url: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleToggleSelectProduct = (prod: ProductWithVariants) => {
    const isSelected = selectedProductIds.includes(prod.id);
    const updatedIds = isSelected
      ? selectedProductIds.filter((id) => id !== prod.id)
      : [...selectedProductIds, prod.id];

    setSelectedProductIds(updatedIds);

    const selectedProds = catalogProducts.filter((p) => updatedIds.includes(p.id));
    if (selectedProds.length > 0) {
      const sumOriginal = selectedProds.reduce((acc, p) => acc + p.base_price, 0);
      const discountedComboPrice = Math.round(sumOriginal * 0.8);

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
      image_url:
        formData.image_url ||
        'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-white rounded-2xl border border-[#1A1A1A]/10">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#1A1A1A] tabular-nums">
            Combo Packages ({combos.length})
          </h2>
          <p className="text-xs text-[#767168] mt-0.5">
            Assemble multi-item bundles from the catalog and set bundle pricing
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => {
            setSelectedProductIds([]);
            setIsModalOpen(true);
          }}
          icon={<Plus className="w-4 h-4" />}
        >
          Create Combo
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-[#1A1A1A]/10 overflow-hidden">
        {loading ? (
          <div className="h-64 bg-[#F3EFE8]" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F5] text-[#767168] font-semibold border-b border-[#1A1A1A]/10">
                <tr>
                  <th className="p-4">Combo Package</th>
                  <th className="p-4">Badge</th>
                  <th className="p-4">Original Price</th>
                  <th className="p-4">Combo Price</th>
                  <th className="p-4">Savings</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1A]/8 text-[#4A4742]">
                {combos.map((combo) => {
                  const savings = combo.original_price - combo.combo_price;
                  return (
                    <tr key={combo.id} className="hover:bg-[#FAF8F5] transition-colors">
                      <td className="p-4 flex items-center gap-3">
                        <img
                          src={optimizeImageUrl(combo.image_url, 120, 75)}
                          alt=""
                          className="w-10 h-10 rounded-lg object-cover bg-[#F3EFE8] shrink-0"
                        />
                        <div>
                          <span className="font-semibold text-[#1A1A1A] block">{combo.name}</span>
                          <span className="text-[11px] text-[#767168]">
                            {combo.description?.slice(0, 48)}...
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        {combo.badge_text ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#F3EFE8] text-[#9E2A2B] text-[11px] font-medium border border-[#1A1A1A]/10">
                            {combo.badge_text}
                          </span>
                        ) : (
                          <span className="text-[#767168]">—</span>
                        )}
                      </td>
                      <td className="p-4 text-[#767168] line-through tabular-nums">
                        {I18N.formatBDT(combo.original_price)}
                      </td>
                      <td className="p-4 font-semibold text-[#1F6F50] tabular-nums">
                        {I18N.formatBDT(combo.combo_price)}
                      </td>
                      <td className="p-4 font-medium text-[#9E2A2B] tabular-nums">
                        -{I18N.formatBDT(savings)}
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          type="button"
                          className="p-2 text-[#4A4742] hover:text-[#1A1A1A] bg-[#FAF8F5] hover:bg-[#F3EFE8] rounded-lg border border-[#1A1A1A]/10 transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setCombos(combos.filter((c) => c.id !== combo.id))}
                          className="p-2 text-[#767168] hover:text-[#B91C1C] bg-[#FAF8F5] hover:bg-[#FEF2F2] rounded-lg border border-[#1A1A1A]/10 transition-colors cursor-pointer"
                        >
                          <Archive className="w-3.5 h-3.5" />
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

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1A1A]/45 overflow-y-auto">
          <div className="relative w-full max-w-xl bg-white border border-[#1A1A1A]/15 rounded-2xl p-6 shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-3">
              <h3 className="font-serif text-lg font-semibold text-[#1A1A1A] flex items-center gap-2">
                <Gift className="w-4 h-4 text-[#9E2A2B]" /> Create Combo Package
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-[#767168] hover:text-[#1A1A1A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveCombo}
              className="space-y-4 text-xs max-h-[75vh] overflow-y-auto pr-1"
            >
              <div className="space-y-2 p-3 bg-[#FAF8F5] rounded-xl border border-[#1A1A1A]/10">
                <label className="font-semibold text-[#1A1A1A] flex items-center gap-1.5 text-xs">
                  <Layers className="w-3.5 h-3.5 text-[#9E2A2B]" />
                  <span>Select Catalog Items</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto p-1">
                  {catalogProducts.map((prod) => {
                    const isChecked = selectedProductIds.includes(prod.id);
                    return (
                      <div
                        key={prod.id}
                        onClick={() => handleToggleSelectProduct(prod)}
                        className={`p-2 rounded-lg border flex items-center gap-2 cursor-pointer transition-colors ${
                          isChecked
                            ? 'bg-[#1A1A1A] border-[#1A1A1A] text-[#FAF8F5]'
                            : 'bg-white border-[#1A1A1A]/10 text-[#4A4742] hover:border-[#1A1A1A]/25'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="rounded accent-[#9E2A2B] cursor-pointer"
                        />
                        <img
                          src={optimizeImageUrl(prod.images[0], 80, 75)}
                          alt=""
                          className="w-7 h-7 rounded object-cover shrink-0"
                        />
                        <div className="overflow-hidden flex-1">
                          <span className="font-medium text-[11px] block truncate">
                            {prod.name}
                          </span>
                          <span className="text-[10px] opacity-80 tabular-nums">
                            {I18N.formatBDT(prod.base_price)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="font-medium text-[#1A1A1A] block mb-1">Combo Title</label>
                <input
                  required
                  type="text"
                  placeholder="Eid Special Set"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3 py-2 text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
                />
              </div>

              <div>
                <label className="font-medium text-[#1A1A1A] block mb-1">Banner Image</label>
                <div className="flex items-center gap-3">
                  <img
                    src={optimizeImageUrl(formData.image_url, 120, 75)}
                    alt="Preview"
                    className="w-12 h-12 rounded-lg object-cover border border-[#1A1A1A]/10 bg-[#F3EFE8] shrink-0"
                  />
                  <div className="flex-1 space-y-1.5">
                    <label className="px-3 py-1.5 bg-[#F3EFE8] hover:bg-[#EAE4DA] border border-[#1A1A1A]/12 text-[#1A1A1A] rounded-lg font-medium text-xs cursor-pointer inline-flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-[#9E2A2B]" />
                      <span>Upload File</span>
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
                      className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-lg px-3 py-1.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-medium text-[#1A1A1A] block mb-1">
                    Original Sum (BDT)
                  </label>
                  <input
                    required
                    type="number"
                    value={formData.original_price}
                    onChange={(e) =>
                      setFormData({ ...formData, original_price: Number(e.target.value) })
                    }
                    className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3 py-2 text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B] tabular-nums"
                  />
                </div>

                <div>
                  <label className="font-medium text-[#1A1A1A] block mb-1">
                    Combo Price (BDT)
                  </label>
                  <input
                    required
                    type="number"
                    value={formData.combo_price}
                    onChange={(e) =>
                      setFormData({ ...formData, combo_price: Number(e.target.value) })
                    }
                    className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3 py-2 text-[#1F6F50] font-semibold focus:outline-none focus:border-[#9E2A2B] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="font-medium text-[#1A1A1A] block mb-1">Badge Text</label>
                <input
                  type="text"
                  placeholder="Save 20%"
                  value={formData.badge_text}
                  onChange={(e) => setFormData({ ...formData, badge_text: e.target.value })}
                  className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3 py-2 text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
                />
              </div>

              <div className="pt-3 border-t border-[#1A1A1A]/10 flex justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit">
                  Save Combo
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
