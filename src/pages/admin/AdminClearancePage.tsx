import React, { useState } from 'react';
import { Flame, Percent, Sparkles, Save, Trash2, Plus, Edit3, X, Tag, Image as ImageIcon } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { I18N } from '../../constants/i18n';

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

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ClearanceAdminItem | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    originalPrice: number;
    discountPercent: number;
    stockRemaining: number;
    imageUrl: string;
  }>({
    name: '',
    originalPrice: 3000,
    discountPercent: 50,
    stockRemaining: 10,
    imageUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
  });

  // Image Upload File Handler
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

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const clearancePrice = Math.round(formData.originalPrice * (1 - formData.discountPercent / 100));

    let updated: ClearanceAdminItem[];
    if (editingItem) {
      updated = items.map((i) => (i.id === editingItem.id ? { ...i, ...formData, clearancePrice } : i));
      setToastMsg(`Updated Clearance item: ${formData.name}!`);
    } else {
      const newItem: ClearanceAdminItem = {
        id: `clr-${Date.now()}`,
        ...formData,
        clearancePrice,
      };
      updated = [newItem, ...items];
      setToastMsg(`Added new Clearance item: ${newItem.name}!`);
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
      setToastMsg(`Removed ${name}.`);
      setTimeout(() => setToastMsg(null), 3000);
    }
  };

  return (
    <div className="space-y-8">
      
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-rose-950 via-slate-900 to-purple-950 border border-rose-500/50 p-4 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-bold text-rose-300 animate-bounce">
          <Sparkles className="w-5 h-5 text-rose-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-slate-900/90 rounded-3xl border border-rose-500/30 shadow-xl animated-border-hover">
        <div>
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-rose-400" />
            <h2 className="text-xl font-black text-white">Clearance Blowout Inventory ({items.length})</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Manage 50%-70% OFF clearance stock items for the separate website clearance section</p>
        </div>

        <Button
          variant="neon"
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
          className="shadow-xl cursor-pointer font-black"
        >
          <Plus className="w-4 h-4 text-slate-950" />
          <span>Add Clearance Item</span>
        </Button>
      </div>

      {/* TABLE */}
      <div className="bg-slate-900/90 rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950 text-slate-400 font-bold uppercase tracking-wider">
                <th className="p-4">Item Details</th>
                <th className="p-4">Original Price</th>
                <th className="p-4">Clearance Discount %</th>
                <th className="p-4">Clearance BDT Price</th>
                <th className="p-4">Stock Remaining</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-11 h-11 rounded-xl object-cover border border-slate-800 shrink-0"
                      />
                      <span className="font-bold text-white text-sm line-clamp-1">{item.name}</span>
                    </div>
                  </td>

                  <td className="p-4 font-bold text-slate-400 line-through">
                    {I18N.formatBDT(item.originalPrice)}
                  </td>

                  <td className="p-4">
                    <span className="px-3 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-full font-black text-xs">
                      💥 {item.discountPercent}% OFF
                    </span>
                  </td>

                  <td className="p-4 font-black text-white text-sm text-gradient-neon">
                    {I18N.formatBDT(item.clearancePrice)}
                  </td>

                  <td className="p-4">
                    <span className={`font-bold ${item.stockRemaining < 10 ? 'text-amber-400 font-black animate-pulse' : 'text-slate-300'}`}>
                      {item.stockRemaining} units left
                    </span>
                  </td>

                  <td className="p-4 text-right space-x-2">
                    <button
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
                      className="p-2 text-cyan-400 hover:text-white bg-slate-950 hover:bg-slate-800 rounded-xl border border-slate-800 transition-all cursor-pointer animated-border-hover"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleDeleteItem(item.id, item.name)}
                      className="p-2 text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 rounded-xl border border-rose-500/30 transition-all cursor-pointer animated-border-hover"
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

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-slate-900 border border-rose-500/30 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6">
            
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h3 className="text-xl font-black text-white">
                {editingItem ? `Edit Clearance Item: ${editingItem.name}` : 'Add New Clearance Item'}
              </h3>
              <p className="text-xs text-slate-400">Configure clearance price, discount %, and remaining stock</p>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Product Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Silk Blend Kurti"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500 font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Original Price (BDT) *</label>
                  <input
                    type="number"
                    value={formData.originalPrice}
                    onChange={(e) => setFormData({ ...formData, originalPrice: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500 font-bold"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">Clearance Discount % *</label>
                  <input
                    type="number"
                    min="1"
                    max="95"
                    value={formData.discountPercent}
                    onChange={(e) => setFormData({ ...formData, discountPercent: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2.5 text-xs text-rose-300 font-black focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              {/* Real Image File Upload Dropzone */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Clearance Item Image Asset</label>
                <div className="flex items-center gap-3">
                  <img
                    src={formData.imageUrl}
                    alt="Preview"
                    className="w-12 h-12 rounded-xl object-cover border border-slate-800 bg-slate-950 shrink-0"
                  />
                  <div className="flex-1 space-y-1">
                    <label className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-rose-300 hover:text-white rounded-xl font-bold text-xs cursor-pointer inline-flex items-center gap-1.5 transition-all">
                      <ImageIcon className="w-3.5 h-3.5 text-rose-400" />
                      <span>Upload Image File 📁</span>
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
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1 text-xs text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Stock Remaining *</label>
                <input
                  type="number"
                  value={formData.stockRemaining}
                  onChange={(e) => setFormData({ ...formData, stockRemaining: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500 font-bold"
                />
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="neon" size="sm" type="submit" className="font-black">
                  Save Clearance Item
                </Button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
