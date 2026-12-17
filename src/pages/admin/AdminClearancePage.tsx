import React, { useState } from 'react';
import { Flame, Trash2, Plus, Edit3, X, Image as ImageIcon, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { I18N } from '../../constants/i18n';
import { optimizeImageUrl } from '../../lib/image';

export interface ClearanceAdminItem {
  id: string;
  name: string;
  originalPrice: number;
  clearancePrice: number;
  discountPercent: number;
  stockRemaining: number;
  imageUrl: string;
}

const DEFAULT_CLEARANCE_ITEMS: ClearanceAdminItem[] = [
  {
    id: 'clr-1',
    name: 'Silk Blend Festival Kurti Collection',
    originalPrice: 3800,
    clearancePrice: 1520,
    discountPercent: 60,
    stockRemaining: 7,
    imageUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'clr-2',
    name: 'Embroidered Cotton Panjabi Season End',
    originalPrice: 4500,
    clearancePrice: 1800,
    discountPercent: 60,
    stockRemaining: 5,
    imageUrl: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'clr-3',
    name: 'Handcrafted Antique Golden Kangan Duo',
    originalPrice: 1800,
    clearancePrice: 720,
    discountPercent: 60,
    stockRemaining: 9,
    imageUrl: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
  },
];

export const AdminClearancePage: React.FC = () => {
  const [items, setItems] = useState<ClearanceAdminItem[]>(() => {
    try {
      const saved = localStorage.getItem('pichipie_admin_clearance');
      return saved ? JSON.parse(saved) : DEFAULT_CLEARANCE_ITEMS;
    } catch {
      return DEFAULT_CLEARANCE_ITEMS;
    }
  });

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ClearanceAdminItem | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    originalPrice: 3000,
    discountPercent: 50,
    stockRemaining: 10,
    imageUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
  });

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (reader.result) {
        setFormData((prev) => ({ ...prev, imageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const clearancePrice = Math.round(
      formData.originalPrice * (1 - formData.discountPercent / 100)
    );

    let updated: ClearanceAdminItem[];
    if (editingItem) {
      updated = items.map((i) =>
        i.id === editingItem.id ? { ...i, ...formData, clearancePrice } : i
      );
      setToastMsg(`Updated clearance item: ${formData.name}`);
    } else {
      const newItem: ClearanceAdminItem = {
        id: `clr-${Date.now()}`,
        ...formData,
        clearancePrice,
      };
      updated = [newItem, ...items];
      setToastMsg(`Added clearance item: ${newItem.name}`);
    }

    setItems(updated);
    localStorage.setItem('pichipie_admin_clearance', JSON.stringify(updated));
    setIsModalOpen(false);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleDeleteItem = (id: string, name: string) => {
    if (confirm(`Remove ${name} from Clearance Sale?`)) {
      const updated = items.filter((i) => i.id !== id);
      setItems(updated);
      localStorage.setItem('pichipie_admin_clearance', JSON.stringify(updated));
      setToastMsg(`Removed ${name}`);
      setTimeout(() => setToastMsg(null), 3000);
    }
  };

  return (
    <div className="space-y-6">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1A1A1A] text-[#FAF8F5] px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 text-[#E7C679]" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-white rounded-2xl border border-[#1A1A1A]/10">
        <div>
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#9E2A2B]" aria-hidden="true" />
            <h2 className="font-serif text-xl font-semibold text-[#1A1A1A] tabular-nums">
              Clearance Inventory ({items.length})
            </h2>
          </div>
          <p className="text-xs text-[#767168] mt-0.5">
            Manage seasonal clearance items and markdown percentages
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => {
            setEditingItem(null);
            setFormData({
              name: '',
              originalPrice: 3200,
              discountPercent: 50,
              stockRemaining: 8,
              imageUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
            });
            setIsModalOpen(true);
          }}
          icon={<Plus className="w-4 h-4" />}
        >
          Add Clearance Item
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-[#1A1A1A]/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[#1A1A1A]/10 bg-[#FAF8F5] text-[#767168] font-semibold">
                <th className="p-4">Item</th>
                <th className="p-4">Original Price</th>
                <th className="p-4">Discount</th>
                <th className="p-4">Clearance Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1A1A]/8">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-[#FAF8F5] transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={optimizeImageUrl(item.imageUrl, 120, 75)}
                        alt={item.name}
                        className="w-11 h-11 rounded-lg object-cover bg-[#F3EFE8] shrink-0"
                      />
                      <span className="font-semibold text-[#1A1A1A] line-clamp-1">
                        {item.name}
                      </span>
                    </div>
                  </td>

                  <td className="p-4 text-[#767168] line-through tabular-nums">
                    {I18N.formatBDT(item.originalPrice)}
                  </td>

                  <td className="p-4 tabular-nums">
                    <span className="px-2.5 py-1 bg-[#9E2A2B]/10 text-[#9E2A2B] border border-[#9E2A2B]/20 rounded-full font-semibold text-[11px]">
                      {item.discountPercent}% OFF
                    </span>
                  </td>

                  <td className="p-4 font-semibold text-[#1A1A1A] tabular-nums">
                    {I18N.formatBDT(item.clearancePrice)}
                  </td>

                  <td className="p-4 tabular-nums">
                    <span
                      className={`font-medium ${
                        item.stockRemaining < 10 ? 'text-[#9E2A2B] font-semibold' : 'text-[#4A4742]'
                      }`}
                    >
                      {item.stockRemaining} left
                    </span>
                  </td>

                  <td className="p-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(item);
                        setFormData({
                          name: item.name,
                          originalPrice: item.originalPrice,
                          discountPercent: item.discountPercent,
                          stockRemaining: item.stockRemaining,
                          imageUrl: item.imageUrl,
                        });
                        setIsModalOpen(true);
                      }}
                      className="p-2 text-[#4A4742] hover:text-[#1A1A1A] bg-[#FAF8F5] hover:bg-[#F3EFE8] rounded-lg border border-[#1A1A1A]/10 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item.id, item.name)}
                      className="p-2 text-[#767168] hover:text-[#B91C1C] bg-[#FAF8F5] hover:bg-[#FEF2F2] rounded-lg border border-[#1A1A1A]/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-[#1A1A1A]/45">
          <div className="relative w-full max-w-lg bg-white border border-[#1A1A1A]/15 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-[#767168] hover:text-[#1A1A1A] rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h3 className="font-serif text-xl font-semibold text-[#1A1A1A]">
                {editingItem ? `Edit: ${editingItem.name}` : 'Add Clearance Item'}
              </h3>
              <p className="text-xs text-[#767168]">
                Configure clearance discount and remaining stock
              </p>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-[#1A1A1A] block mb-1">
                  Product Name
                </label>
                <input
                  type="text"
                  placeholder="Silk Blend Kurti"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-4 py-2.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-[#1A1A1A] block mb-1">
                    Original Price (BDT)
                  </label>
                  <input
                    type="number"
                    value={formData.originalPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, originalPrice: Number(e.target.value) })
                    }
                    className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-4 py-2.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B] tabular-nums"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[#1A1A1A] block mb-1">
                    Discount %
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="95"
                    value={formData.discountPercent}
                    onChange={(e) =>
                      setFormData({ ...formData, discountPercent: Number(e.target.value) })
                    }
                    className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-4 py-2.5 text-xs text-[#9E2A2B] font-semibold focus:outline-none focus:border-[#9E2A2B] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#1A1A1A] block mb-1">Image</label>
                <div className="flex items-center gap-3">
                  <img
                    src={optimizeImageUrl(formData.imageUrl, 120, 75)}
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
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-lg px-3 py-1.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#1A1A1A] block mb-1">
                  Stock Remaining
                </label>
                <input
                  type="number"
                  value={formData.stockRemaining}
                  onChange={(e) =>
                    setFormData({ ...formData, stockRemaining: Number(e.target.value) })
                  }
                  className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-4 py-2.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B] tabular-nums"
                />
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit">
                  Save Item
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
