import React, { useState } from 'react';
import {
  Zap,
  Clock,
  Percent,
  CheckCircle2,
  Plus,
  Edit3,
  Trash2,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import { I18N } from '../../constants/i18n';
import { optimizeImageUrl } from '../../lib/image';
import { Button } from '../../components/ui/Button';

export interface FlashSaleAdminItem {
  id: string;
  name: string;
  originalPrice: number;
  discountPercent: number;
  flashPrice: number;
  savingsBDT: number;
  stockRemaining: number;
  isActive: boolean;
  imageUrl: string;
}

const DEFAULT_FLASH_SALE_ITEMS: FlashSaleAdminItem[] = [
  {
    id: 'flash-1',
    name: 'Traditional Dhakai Jamdani Saree Edition 1',
    originalPrice: 4200,
    discountPercent: 20,
    flashPrice: 3360,
    savingsBDT: 840,
    stockRemaining: 18,
    isActive: true,
    imageUrl: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'flash-2',
    name: 'Royal Heritage Velvet Sherwani Set',
    originalPrice: 9500,
    discountPercent: 25,
    flashPrice: 7125,
    savingsBDT: 2375,
    stockRemaining: 8,
    isActive: true,
    imageUrl: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'flash-3',
    name: 'Handcrafted Premium Leather Mojari',
    originalPrice: 2800,
    discountPercent: 15,
    flashPrice: 2380,
    savingsBDT: 420,
    stockRemaining: 24,
    isActive: true,
    imageUrl: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'flash-4',
    name: '24-Pcs Reshmi Crimson Glass Churi Set',
    originalPrice: 750,
    discountPercent: 30,
    flashPrice: 525,
    savingsBDT: 225,
    stockRemaining: 50,
    isActive: true,
    imageUrl: 'https://images.unsplash.com/photo-1611591475777-233cd7322086?auto=format&fit=crop&w=800&q=80',
  },
];

export const AdminFlashSalePage: React.FC = () => {
  const [saleTitle, setSaleTitle] = useState('48-HOUR BANGLADESH MEGA EID SALE');
  const [saleHours, setSaleHours] = useState(48);
  const [customBulkPercent, setCustomBulkPercent] = useState<number>(20);

  const [items, setItems] = useState<FlashSaleAdminItem[]>(() => {
    try {
      const saved = localStorage.getItem('pichipie_admin_flash_items');
      return saved ? JSON.parse(saved) : DEFAULT_FLASH_SALE_ITEMS;
    } catch {
      return DEFAULT_FLASH_SALE_ITEMS;
    }
  });

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FlashSaleAdminItem | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    originalPrice: number;
    discountPercent: number;
    stockRemaining: number;
    imageUrl: string;
  }>({
    name: '',
    originalPrice: 2500,
    discountPercent: 20,
    stockRemaining: 25,
    imageUrl: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
  });

  const calculateItem = (origPrice: number, discPercent: number): { flashPrice: number; savingsBDT: number } => {
    const clamped = Math.max(1, Math.min(95, discPercent));
    const flashPrice = Math.round(origPrice * (1 - clamped / 100));
    const savingsBDT = origPrice - flashPrice;
    return { flashPrice, savingsBDT };
  };

  const handleUpdateSaleHours = (newHours: number) => {
    setSaleHours(newHours);
    setSaleTitle((prev) => prev.replace(/\d+(-HOUR|-Hour)/g, `${newHours}-HOUR`));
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

  const handleStepDiscount = (id: string, delta: number) => {
    const updated = items.map((item) => {
      if (item.id === id) {
        const newDisc = Math.max(1, Math.min(95, item.discountPercent + delta));
        const { flashPrice, savingsBDT } = calculateItem(item.originalPrice, newDisc);
        return { ...item, discountPercent: newDisc, flashPrice, savingsBDT };
      }
      return item;
    });
    setItems(updated);
    localStorage.setItem('pichipie_admin_flash_items', JSON.stringify(updated));
  };

  const handleSetCustomDiscount = (id: string, customDisc: number) => {
    const updated = items.map((item) => {
      if (item.id === id) {
        const newDisc = Math.max(1, Math.min(95, customDisc));
        const { flashPrice, savingsBDT } = calculateItem(item.originalPrice, newDisc);
        return { ...item, discountPercent: newDisc, flashPrice, savingsBDT };
      }
      return item;
    });
    setItems(updated);
    localStorage.setItem('pichipie_admin_flash_items', JSON.stringify(updated));
  };

  const handleBulkDiscountAll = (percent: number) => {
    const clamped = Math.max(1, Math.min(95, percent));
    const updated = items.map((item) => {
      const { flashPrice, savingsBDT } = calculateItem(item.originalPrice, clamped);
      return { ...item, discountPercent: clamped, flashPrice, savingsBDT };
    });
    setItems(updated);
    localStorage.setItem('pichipie_admin_flash_items', JSON.stringify(updated));
    setToastMsg(`Automated ${clamped}% OFF applied across all flash sale items.`);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleToggleActive = (id: string) => {
    const updated = items.map((item) => (item.id === id ? { ...item, isActive: !item.isActive } : item));
    setItems(updated);
    localStorage.setItem('pichipie_admin_flash_items', JSON.stringify(updated));
  };

  const handleOpenModal = (itemToEdit?: FlashSaleAdminItem) => {
    if (itemToEdit) {
      setEditingItem(itemToEdit);
      setFormData({
        name: itemToEdit.name,
        originalPrice: itemToEdit.originalPrice,
        discountPercent: itemToEdit.discountPercent,
        stockRemaining: itemToEdit.stockRemaining,
        imageUrl: itemToEdit.imageUrl,
      });
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        originalPrice: 3500,
        discountPercent: 20,
        stockRemaining: 30,
        imageUrl: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveModalForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const { flashPrice, savingsBDT } = calculateItem(formData.originalPrice, formData.discountPercent);

    let updatedItems: FlashSaleAdminItem[];
    if (editingItem) {
      updatedItems = items.map((item) =>
        item.id === editingItem.id
          ? {
              ...item,
              ...formData,
              flashPrice,
              savingsBDT,
            }
          : item
      );
      setToastMsg(`Updated Flash Deal: ${formData.name}.`);
    } else {
      const newItem: FlashSaleAdminItem = {
        id: `flash-${Date.now()}`,
        ...formData,
        flashPrice,
        savingsBDT,
        isActive: true,
      };
      updatedItems = [newItem, ...items];
      setToastMsg(`Created New Flash Sale Item: ${newItem.name}.`);
    }

    setItems(updatedItems);
    localStorage.setItem('pichipie_admin_flash_items', JSON.stringify(updatedItems));
    setIsModalOpen(false);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleDeleteItem = (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove "${name}" from Flash Sale?`)) {
      const updatedItems = items.filter((i) => i.id !== id);
      setItems(updatedItems);
      localStorage.setItem('pichipie_admin_flash_items', JSON.stringify(updatedItems));
      setToastMsg(`Removed "${name}" from Flash Sale deals.`);
      setTimeout(() => setToastMsg(null), 3000);
    }
  };

  const handleSaveCampaignSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setToastMsg(`Flash Sale campaign ("${saleTitle}") saved and published to store.`);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const activeItemsCount = items.filter((i) => i.isActive).length;
  const avgDiscount = items.length
    ? Math.round(items.reduce((acc, i) => acc + i.discountPercent, 0) / items.length)
    : 0;

  const modalPreviewUrl = formData.imageUrl.startsWith('data:')
    ? formData.imageUrl
    : optimizeImageUrl(formData.imageUrl, 200, 80);

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1A1A1A] border border-[#B58938]/50 p-4 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-semibold text-[#FAF8F5]">
          <CheckCircle2 className="w-5 h-5 text-[#E5C17B] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-[#E5DEC9] shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#767168] block uppercase tracking-wider">Active Flash Deals</span>
            <span className="font-display text-2xl font-semibold text-[#1A1A1A] tabular-nums">
              {activeItemsCount} Deals Live
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#F3EFE8] border border-[#E5DEC9] flex items-center justify-center text-[#B58938]">
            <Zap className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-[#E5DEC9] shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#767168] block uppercase tracking-wider">Avg Store Discount</span>
            <span className="font-display text-2xl font-semibold text-[#9E2A2B] tabular-nums">
              {avgDiscount}% OFF
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#FBF1F1] border border-[#E8C5C5] flex items-center justify-center text-[#9E2A2B]">
            <Percent className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-[#E5DEC9] shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-[#767168] block uppercase tracking-wider">Campaign Timer</span>
            <span className="font-display text-2xl font-semibold text-[#1A1A1A] tabular-nums">
              {saleHours} Hours Active
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#F3EFE8] border border-[#E5DEC9] flex items-center justify-center text-[#4A4742]">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* CAMPAIGN BANNER & CUSTOM BULK % ENGINE */}
      <div className="p-6 bg-white rounded-2xl border border-[#E5DEC9] shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5DEC9] pb-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1A1A1A] flex items-center gap-2">
              <Zap className="w-5 h-5 text-[#9E2A2B]" />
              Flash Sale Campaign Engine
            </h2>
            <p className="text-xs text-[#767168] mt-0.5">
              Automate custom bulk discounts, campaign title presets, and duration timers
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-[#FAF8F5] p-1.5 rounded-xl border border-[#E5DEC9]">
              <span className="text-[10px] font-bold text-[#767168] pl-1">Custom Bulk %:</span>
              <input
                type="number"
                min="1"
                max="95"
                value={customBulkPercent}
                onChange={(e) => setCustomBulkPercent(Number(e.target.value))}
                className="w-12 bg-white border border-[#E5DEC9] text-center font-bold text-[#1A1A1A] py-0.5 rounded-lg text-xs tabular-nums focus:outline-none focus:border-[#9E2A2B]"
              />
              <button
                type="button"
                onClick={() => handleBulkDiscountAll(customBulkPercent)}
                className="px-2.5 py-1 bg-[#B58938] hover:bg-[#9E752B] text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Apply Bulk %
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleBulkDiscountAll(15)}
              className="px-3 py-1.5 bg-[#FAF8F5] hover:bg-[#F3EFE8] border border-[#E5DEC9] text-[#4A4742] font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              15% All
            </button>
            <button
              type="button"
              onClick={() => handleBulkDiscountAll(25)}
              className="px-3 py-1.5 bg-[#FAF8F5] hover:bg-[#F3EFE8] border border-[#E5DEC9] text-[#9E2A2B] font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              25% All
            </button>
            <button
              type="button"
              onClick={() => handleBulkDiscountAll(50)}
              className="px-3 py-1.5 bg-[#9E2A2B] hover:bg-[#7D2021] text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              50% All
            </button>
          </div>
        </div>

        <form onSubmit={handleSaveCampaignSettings} className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-[#4A4742]">Banner Campaign Title *</label>
              <span className="text-[10px] text-[#9E2A2B] font-bold uppercase tracking-wider">1-Click Presets Below</span>
            </div>

            <input
              type="text"
              value={saleTitle}
              onChange={(e) => setSaleTitle(e.target.value)}
              className="w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl px-4 py-2.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B] font-semibold"
            />

            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              {[
                `${saleHours}-HOUR BANGLADESH MEGA EID SALE`,
                `${saleHours}-HOUR EID-UL-FITR FLASH DEALS`,
                `POHELA BOISHAKH SPECIAL FESTIVAL SURGE`,
                `EID-UL-ADHA CLEARANCE MIDNIGHT DEALS`,
                `${saleHours}-HOUR WEEKEND CURATED DISCOUNTS`,
              ].map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSaleTitle(preset)}
                  className="px-2.5 py-1 bg-[#FAF8F5] hover:bg-[#F3EFE8] border border-[#E5DEC9] hover:border-[#9E2A2B]/40 text-[#4A4742] hover:text-[#9E2A2B] text-[10px] font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div>
              <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">
                Select Campaign Duration (Hours) *
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="number"
                  min="1"
                  max="168"
                  value={saleHours}
                  onChange={(e) => handleUpdateSaleHours(Number(e.target.value) || 1)}
                  className="w-24 bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl px-3 py-2 text-xs text-[#1A1A1A] font-bold text-center tabular-nums focus:outline-none focus:border-[#9E2A2B]"
                />
                <div className="flex flex-wrap items-center gap-1">
                  {[1, 2, 6, 12, 24, 48].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => handleUpdateSaleHours(h)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer border ${
                        saleHours === h
                          ? 'bg-[#9E2A2B] border-[#9E2A2B] text-white'
                          : 'bg-[#FAF8F5] border-[#E5DEC9] text-[#4A4742] hover:text-[#1A1A1A]'
                      }`}
                    >
                      {h} Hours
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Button variant="primary" size="md" type="submit">
              Save Campaign Settings
            </Button>
          </div>
        </form>
      </div>

      {/* FLASH SALE PRODUCTS MANAGEMENT TABLE */}
      <div className="bg-white rounded-2xl border border-[#E5DEC9] overflow-hidden shadow-sm">
        <div className="p-5 border-b border-[#E5DEC9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#1A1A1A]">
              Live Flash Sale Products ({items.length})
            </h3>
            <p className="text-xs text-[#767168]">
              Step pricing (+1%, +5%), set custom discounts, or add new deal items
            </p>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => handleOpenModal()}
            icon={<Plus className="w-4 h-4" />}
          >
            Add Flash Deal Item
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F3EFE8] text-[#767168] font-bold uppercase tracking-wider border-b border-[#E5DEC9]">
                <th className="p-4">Product Deal Item</th>
                <th className="p-4">Original Price</th>
                <th className="p-4">Interactive Discount</th>
                <th className="p-4">Flash Deal Price</th>
                <th className="p-4">Savings Offered</th>
                <th className="p-4">Stock Left</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE4DA] text-[#1A1A1A]">
              {items.map((item) => {
                const thumbUrl = item.imageUrl.startsWith('data:')
                  ? item.imageUrl
                  : optimizeImageUrl(item.imageUrl, 100, 75);

                return (
                  <tr key={item.id} className="hover:bg-[#FAF8F5] transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      <img
                        src={thumbUrl}
                        alt={item.name}
                        loading="lazy"
                        className="w-10 h-10 rounded-lg object-cover bg-[#F3EFE8] border border-[#E5DEC9] shrink-0"
                      />
                      <span className="font-semibold text-[#1A1A1A] line-clamp-1 max-w-xs">{item.name}</span>
                    </td>
                    <td className="p-4 font-medium text-[#767168] line-through tabular-nums">
                      {I18N.formatBDT(item.originalPrice)}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleStepDiscount(item.id, -1)}
                          className="px-1.5 py-0.5 bg-[#FAF8F5] hover:bg-[#FBF1F1] border border-[#E5DEC9] text-[#9E2A2B] rounded-lg font-bold text-[10px] cursor-pointer"
                        >
                          -1%
                        </button>

                        <input
                          type="number"
                          min="1"
                          max="95"
                          value={item.discountPercent}
                          onChange={(e) => handleSetCustomDiscount(item.id, parseInt(e.target.value) || 1)}
                          className="w-12 bg-[#FAF8F5] border border-[#E5DEC9] rounded-lg text-center font-bold text-[#1A1A1A] py-0.5 tabular-nums focus:outline-none focus:border-[#9E2A2B]"
                        />
                        <span className="font-bold text-[#767168]">%</span>

                        <button
                          type="button"
                          onClick={() => handleStepDiscount(item.id, 1)}
                          className="px-1.5 py-0.5 bg-[#FAF8F5] hover:bg-[#EAF5EF] border border-[#E5DEC9] text-[#1E6F4E] rounded-lg font-bold text-[10px] cursor-pointer"
                        >
                          +1%
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStepDiscount(item.id, 5)}
                          className="px-1.5 py-0.5 bg-[#FAF8F5] hover:bg-[#EAF5EF] border border-[#E5DEC9] text-[#1E6F4E] rounded-lg font-bold text-[10px] cursor-pointer"
                        >
                          +5%
                        </button>
                      </div>
                    </td>
                    <td className="p-4 font-bold text-[#1E6F4E] text-sm tabular-nums">
                      {I18N.formatBDT(item.flashPrice)}
                    </td>
                    <td className="p-4 font-bold text-[#9E2A2B] tabular-nums">
                      -{I18N.formatBDT(item.savingsBDT)}
                    </td>
                    <td className="p-4 font-semibold text-[#4A4742] tabular-nums">{item.stockRemaining} units</td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(item.id)}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                          item.isActive
                            ? 'bg-[#EAF5EF] text-[#1E6F4E] border-[#BBDCC9]'
                            : 'bg-[#F3EFE8] text-[#767168] border-[#E5DEC9]'
                        }`}
                      >
                        {item.isActive ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                    <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleOpenModal(item)}
                        className="p-1.5 bg-[#FAF8F5] hover:bg-[#F3EFE8] text-[#4A4742] hover:text-[#9E2A2B] rounded-lg border border-[#E5DEC9] transition-colors cursor-pointer"
                        title="Edit Item"
                        aria-label={`Edit ${item.name}`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id, item.name)}
                        className="p-1.5 bg-[#FAF8F5] hover:bg-[#FBF1F1] text-[#9E2A2B] rounded-lg border border-[#E5DEC9] transition-colors cursor-pointer"
                        title="Delete Item"
                        aria-label={`Delete ${item.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* COMPACT MODAL FOR CREATE & EDIT FLASH DEAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1A1A]/50">
          <div className="relative w-full max-w-lg bg-white border border-[#E5DEC9] rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-[#E5DEC9] pb-3">
              <h3 className="font-display text-lg font-semibold text-[#1A1A1A] flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#9E2A2B]" />
                {editingItem ? 'Edit Flash Sale Deal' : 'Add New Flash Deal Product'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-[#767168] hover:text-[#1A1A1A] hover:bg-[#F3EFE8] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModalForm} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-[#4A4742] block mb-1.5">Product Title *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Jamdani Saree Festival Deal"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl px-3 py-2 text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B] font-semibold"
                />
              </div>

              <div>
                <label className="font-semibold text-[#4A4742] block mb-1.5">Product Deal Image Asset</label>
                <div className="flex items-center gap-3">
                  <img
                    src={modalPreviewUrl}
                    alt="Preview"
                    className="w-12 h-12 rounded-xl object-cover border border-[#E5DEC9] bg-[#F3EFE8] shrink-0"
                  />
                  <div className="flex-1 space-y-1.5">
                    <label className="px-3 py-1.5 bg-[#FAF8F5] hover:bg-[#F3EFE8] border border-[#E5DEC9] text-[#1A1A1A] hover:text-[#9E2A2B] rounded-xl font-semibold text-xs cursor-pointer inline-flex items-center gap-1.5 transition-colors">
                      <ImageIcon className="w-3.5 h-3.5 text-[#9E2A2B]" />
                      <span>Upload Image File</span>
                      <input type="file" accept="image/*" onChange={handleImageFileUpload} className="hidden" />
                    </label>
                    <input
                      type="text"
                      placeholder="Or paste image URL"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      className="w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl px-3 py-1 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-[#4A4742] block mb-1.5">Original Price (BDT) *</label>
                  <input
                    required
                    type="number"
                    value={formData.originalPrice}
                    onChange={(e) => {
                      const orig = Number(e.target.value) || 1;
                      setFormData({ ...formData, originalPrice: orig });
                    }}
                    className="w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl px-3 py-2 text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B] font-bold tabular-nums"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#4A4742] block mb-1.5">Discount (% OFF) *</label>
                  <input
                    required
                    type="number"
                    min="1"
                    max="95"
                    value={formData.discountPercent}
                    onChange={(e) => {
                      const pct = Math.max(1, Math.min(95, Number(e.target.value) || 1));
                      setFormData({ ...formData, discountPercent: pct });
                    }}
                    className="w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl px-3 py-2 text-[#B58938] focus:outline-none focus:border-[#9E2A2B] font-bold tabular-nums"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#4A4742] block mb-1.5">Target Deal Price *</label>
                  <input
                    required
                    type="number"
                    value={calculateItem(formData.originalPrice, formData.discountPercent).flashPrice}
                    onChange={(e) => {
                      const targetPrice = Number(e.target.value) || 0;
                      if (formData.originalPrice > 0 && targetPrice < formData.originalPrice) {
                        const calculatedPct = Math.max(
                          1,
                          Math.min(
                            95,
                            Math.round(((formData.originalPrice - targetPrice) / formData.originalPrice) * 100)
                          )
                        );
                        setFormData({ ...formData, discountPercent: calculatedPct });
                      }
                    }}
                    className="w-full bg-[#EAF5EF] border border-[#BBDCC9] rounded-xl px-3 py-2 text-[#1E6F4E] focus:outline-none focus:border-[#1E6F4E] font-bold tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#4A4742] block mb-1.5">Stock Quantity Allocated *</label>
                <input
                  required
                  type="number"
                  value={formData.stockRemaining}
                  onChange={(e) => setFormData({ ...formData, stockRemaining: Number(e.target.value) })}
                  className="w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl px-3 py-2 text-[#1A1A1A] tabular-nums focus:outline-none focus:border-[#9E2A2B]"
                />
              </div>

              {/* Real-Time Auto-Calculated Summary Breakdown */}
              <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-[#E5DEC9] space-y-2 text-xs">
                <div className="flex justify-between items-center font-bold">
                  <span className="text-[#767168]">Calculated Flash Deal Price:</span>
                  <span className="font-bold text-[#1E6F4E] text-base tabular-nums">
                    {I18N.formatBDT(calculateItem(formData.originalPrice, formData.discountPercent).flashPrice)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-[11px] font-semibold border-t border-[#E5DEC9] pt-1.5">
                  <span className="text-[#767168]">Total Customer Savings:</span>
                  <span className="text-[#9E2A2B] font-bold tabular-nums">
                    -{I18N.formatBDT(calculateItem(formData.originalPrice, formData.discountPercent).savingsBDT)} (
                    {formData.discountPercent}% OFF)
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E5DEC9] flex justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit">
                  Save Flash Deal
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
