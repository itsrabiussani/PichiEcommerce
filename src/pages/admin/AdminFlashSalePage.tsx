import React, { useState } from 'react';
import { Zap, Clock, Tag, Percent, Sparkles, Save, CheckCircle2, Flame, RefreshCw, ChevronUp, ChevronDown, Wand2, TrendingDown, Plus, Edit3, Trash2, X, Image as ImageIcon } from 'lucide-react';
import { I18N } from '../../constants/i18n';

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
  const [saleTitle, setSaleTitle] = useState('⚡ 48-HOUR BANGLADESH MEGA EID SALE');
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

  // Compact Modal State for Create & Edit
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

  // Calculate flash price & savings
  const calculateItem = (origPrice: number, discPercent: number): { flashPrice: number; savingsBDT: number } => {
    const clamped = Math.max(1, Math.min(95, discPercent));
    const flashPrice = Math.round(origPrice * (1 - clamped / 100));
    const savingsBDT = origPrice - flashPrice;
    return { flashPrice, savingsBDT };
  };

  // Synchronize saleHours with title text
  const handleUpdateSaleHours = (newHours: number) => {
    setSaleHours(newHours);
    // Dynamically replace any \d+-HOUR or \d+-Hour in title with the new hour
    setSaleTitle((prev) => prev.replace(/\d+(-HOUR|-Hour)/g, `${newHours}-HOUR`));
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
          imageUrl: reader.result as string,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  // Up/Down Stepper Adjustment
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

  // Direct Custom Discount Adjustment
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

  // Bulk 1-Click Automation Preset (Includes Custom Percentage)
  const handleBulkDiscountAll = (percent: number) => {
    const clamped = Math.max(1, Math.min(95, percent));
    const updated = items.map((item) => {
      const { flashPrice, savingsBDT } = calculateItem(item.originalPrice, clamped);
      return { ...item, discountPercent: clamped, flashPrice, savingsBDT };
    });
    setItems(updated);
    localStorage.setItem('pichipie_admin_flash_items', JSON.stringify(updated));
    setToastMsg(`⚡ Automated custom ${clamped}% OFF applied across all flash sale items!`);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Toggle Active Status
  const handleToggleActive = (id: string) => {
    const updated = items.map((item) => (item.id === id ? { ...item, isActive: !item.isActive } : item));
    setItems(updated);
    localStorage.setItem('pichipie_admin_flash_items', JSON.stringify(updated));
  };

  // Open Compact Modal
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

  // Save Modal Form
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
      setToastMsg(`Updated Flash Deal: ${formData.name}!`);
    } else {
      const newItem: FlashSaleAdminItem = {
        id: `flash-${Date.now()}`,
        ...formData,
        flashPrice,
        savingsBDT,
        isActive: true,
      };
      updatedItems = [newItem, ...items];
      setToastMsg(`Created New Flash Sale Item: ${newItem.name}!`);
    }

    setItems(updatedItems);
    localStorage.setItem('pichipie_admin_flash_items', JSON.stringify(updatedItems));
    setIsModalOpen(false);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Delete Flash Item
  const handleDeleteItem = (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove "${name}" from Flash Sale?`)) {
      const updatedItems = items.filter((i) => i.id !== id);
      setItems(updatedItems);
      localStorage.setItem('pichipie_admin_flash_items', JSON.stringify(updatedItems));
      setToastMsg(`Removed "${name}" from Flash Sale deals.`);
      setTimeout(() => setToastMsg(null), 3000);
    }
  };

  // Save Campaign Settings
  const handleSaveCampaignSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setToastMsg(`Flash Sale campaign ("${saleTitle}") saved & published to store!`);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const activeItemsCount = items.filter((i) => i.isActive).length;
  const avgDiscount = items.length
    ? Math.round(items.reduce((acc, i) => acc + i.discountPercent, 0) / items.length)
    : 0;

  return (
    <div className="space-y-6">
      
      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-amber-950 via-slate-900 to-rose-950 border border-amber-500/50 p-4 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-bold text-amber-300 animate-bounce">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-slate-900/90 rounded-3xl border border-amber-500/30 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">Active Flash Deals</span>
            <span className="text-2xl font-black text-white">{activeItemsCount} Deals Live</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Zap className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-slate-900/90 rounded-3xl border border-rose-500/30 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">Avg Store Discount</span>
            <span className="text-2xl font-black text-rose-400">{avgDiscount}% OFF</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <Percent className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-slate-900/90 rounded-3xl border border-purple-500/30 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">Campaign Timer</span>
            <span className="text-2xl font-black text-cyan-400">{saleHours} Hours Active</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* CAMPAIGN BANNER & CUSTOM BULK % ENGINE */}
      <div className="p-6 bg-slate-900/90 rounded-3xl border border-slate-800 shadow-xl space-y-6 animated-border-hover">
        
        {/* Header with Custom Bulk Discount Input */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              Flash Sale Campaign Engine
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Automate custom bulk discounts, campaign title presets, and duration timers</p>
          </div>

          {/* Custom Bulk Percentage Input & Quick Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-amber-500/40">
              <span className="text-[10px] font-bold text-slate-400 pl-1">Custom Bulk %:</span>
              <input
                type="number"
                min="1"
                max="95"
                value={customBulkPercent}
                onChange={(e) => setCustomBulkPercent(Number(e.target.value))}
                className="w-12 bg-slate-900 border border-slate-800 text-center font-black text-amber-300 py-0.5 rounded-lg text-xs focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleBulkDiscountAll(customBulkPercent)}
                className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-lg transition-all cursor-pointer shadow-sm"
              >
                Apply Bulk %
              </button>
            </div>

            <button
              onClick={() => handleBulkDiscountAll(15)}
              className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-amber-300 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              15% All
            </button>
            <button
              onClick={() => handleBulkDiscountAll(25)}
              className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-rose-300 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              25% All
            </button>
            <button
              onClick={() => handleBulkDiscountAll(50)}
              className="px-3 py-1.5 bg-gradient-to-r from-rose-600 to-purple-600 text-white font-black text-xs rounded-xl shadow-md transition-all cursor-pointer"
            >
              🔥 50% All
            </button>
          </div>
        </div>

        {/* Campaign Title Presets & Inputs */}
        <form onSubmit={handleSaveCampaignSettings} className="space-y-4">
          
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-slate-300">Banner Campaign Title (Fully Editable) *</label>
              <span className="text-[10px] text-amber-400 font-bold">1-Click Presets Below:</span>
            </div>
            
            <input
              type="text"
              value={saleTitle}
              onChange={(e) => setSaleTitle(e.target.value)}
              className="w-full bg-slate-950 border border-amber-500/40 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-extrabold shadow-inner"
            />

            {/* Ready-made Title Presets */}
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              {[
                `⚡ ${saleHours}-HOUR BANGLADESH MEGA EID SALE`,
                `🔥 ${saleHours}-HOUR EID-UL-FITR FLASH DEALS`,
                `✨ POHELA BOISHAKH SPECIAL FESTIVAL SURGE`,
                `💥 EID-UL-ADHA CLEARANCE MIDNIGHT DEALS`,
                `⚡ ${saleHours}-HOUR WEEKEND CRAZY DISCOUNTS`,
              ].map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSaleTitle(preset)}
                  className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/50 text-slate-300 hover:text-amber-300 text-[10px] font-bold rounded-lg transition-all cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Select Campaign Duration (Hours) *</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="168"
                  value={saleHours}
                  onChange={(e) => handleUpdateSaleHours(Number(e.target.value) || 1)}
                  className="w-24 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-bold text-center focus:outline-none focus:border-amber-500"
                />
                <div className="flex flex-wrap items-center gap-1">
                  {[1, 2, 6, 12, 24, 48].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => handleUpdateSaleHours(h)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                        saleHours === h ? 'bg-amber-500 text-slate-950 font-black' : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {h} Hours
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-rose-600 text-slate-950 font-black text-xs rounded-xl shadow-lg hover:from-amber-400 hover:to-rose-500 transition-all cursor-pointer"
            >
              Save Campaign Settings
            </button>
          </div>
        </form>
      </div>

      {/* FLASH SALE PRODUCTS MANAGEMENT TABLE */}
      <div className="bg-slate-900/90 rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-white">Live Flash Sale Products ({items.length})</h3>
            <p className="text-xs text-slate-400">Step pricing (+1%, +5%), set custom discounts, or add new deal items</p>
          </div>

          <button
            onClick={() => handleOpenModal()}
            className="px-4 py-2 bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Flash Deal Item
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800">
              <tr>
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
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-950/40 transition-colors">
                  <td className="p-4 flex items-center gap-3">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-10 h-10 rounded-xl object-cover bg-slate-950 border border-slate-800 shrink-0"
                    />
                    <span className="font-bold text-white line-clamp-1 max-w-xs">{item.name}</span>
                  </td>
                  <td className="p-4 font-bold text-slate-400 line-through">
                    {I18N.formatBDT(item.originalPrice)}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5">
                      {/* Stepper Buttons */}
                      <button
                        type="button"
                        onClick={() => handleStepDiscount(item.id, -1)}
                        className="px-1.5 py-0.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-rose-400 rounded-lg font-bold text-[10px]"
                      >
                        -1%
                      </button>

                      <input
                        type="number"
                        min="1"
                        max="95"
                        value={item.discountPercent}
                        onChange={(e) => handleSetCustomDiscount(item.id, parseInt(e.target.value) || 1)}
                        className="w-12 bg-slate-950 border border-amber-500/50 rounded-lg text-center font-black text-amber-300 py-0.5 focus:outline-none"
                      />
                      <span className="font-bold text-amber-400">%</span>

                      <button
                        type="button"
                        onClick={() => handleStepDiscount(item.id, 1)}
                        className="px-1.5 py-0.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-emerald-400 rounded-lg font-bold text-[10px]"
                      >
                        +1%
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStepDiscount(item.id, 5)}
                        className="px-1.5 py-0.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-emerald-400 rounded-lg font-bold text-[10px]"
                      >
                        +5%
                      </button>
                    </div>
                  </td>
                  <td className="p-4 font-black text-emerald-400 text-sm">
                    {I18N.formatBDT(item.flashPrice)}
                  </td>
                  <td className="p-4 font-bold text-rose-400">
                    -{I18N.formatBDT(item.savingsBDT)}
                  </td>
                  <td className="p-4 font-bold text-slate-200">
                    {item.stockRemaining} units
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => handleToggleActive(item.id)}
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                        item.isActive
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {item.isActive ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td className="p-4 text-right space-x-1.5">
                    <button
                      onClick={() => handleOpenModal(item)}
                      className="p-1.5 bg-slate-950 hover:bg-slate-800 text-cyan-400 rounded-lg border border-slate-800 transition-all cursor-pointer"
                      title="Edit Item"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteItem(item.id, item.name)}
                      className="p-1.5 bg-slate-950 hover:bg-slate-800 text-rose-400 rounded-lg border border-slate-800 transition-all cursor-pointer"
                      title="Delete Item"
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

      {/* COMPACT MODAL FOR CREATE & EDIT FLASH DEAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                {editingItem ? 'Edit Flash Sale Deal' : 'Add New Flash Deal Product'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModalForm} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-300 block mb-1">Product Title *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Jamdani Saree Festival Deal"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500 font-bold"
                />
              </div>

              {/* Real Image File Upload Dropzone */}
              <div>
                <label className="font-bold text-slate-300 block mb-1">Product Deal Image Asset</label>
                <div className="flex items-center gap-3">
                  <img
                    src={formData.imageUrl}
                    alt="Preview"
                    className="w-12 h-12 rounded-xl object-cover border border-slate-800 bg-slate-950 shrink-0"
                  />
                  <div className="flex-1 space-y-1">
                    <label className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-amber-300 hover:text-white rounded-xl font-bold text-xs cursor-pointer inline-flex items-center gap-1.5 transition-all">
                      <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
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
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Original Price (BDT) *</label>
                  <input
                    required
                    type="number"
                    value={formData.originalPrice}
                    onChange={(e) => {
                      const orig = Number(e.target.value) || 1;
                      const newFlash = Math.round(orig * (1 - formData.discountPercent / 100));
                      setFormData({ ...formData, originalPrice: orig });
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500 font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Discount (% OFF) *</label>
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
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500 font-bold text-amber-300"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Target Deal Price *</label>
                  <input
                    required
                    type="number"
                    value={calculateItem(formData.originalPrice, formData.discountPercent).flashPrice}
                    onChange={(e) => {
                      const targetPrice = Number(e.target.value) || 0;
                      if (formData.originalPrice > 0 && targetPrice < formData.originalPrice) {
                        const calculatedPct = Math.max(
                          1,
                          Math.min(95, Math.round(((formData.originalPrice - targetPrice) / formData.originalPrice) * 100))
                        );
                        setFormData({ ...formData, discountPercent: calculatedPct });
                      }
                    }}
                    className="w-full bg-slate-950 border border-emerald-500/50 rounded-xl px-3 py-2 text-emerald-400 focus:outline-none focus:border-emerald-400 font-black"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Stock Quantity Allocated *</label>
                <input
                  required
                  type="number"
                  value={formData.stockRemaining}
                  onChange={(e) => setFormData({ ...formData, stockRemaining: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Real-Time Auto-Calculated Summary Breakdown */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-amber-500/30 space-y-2 text-xs">
                <div className="flex justify-between items-center font-bold">
                  <span className="text-slate-400">⚡ Calculated Flash Deal Price:</span>
                  <span className="font-black text-emerald-400 text-base">
                    {I18N.formatBDT(calculateItem(formData.originalPrice, formData.discountPercent).flashPrice)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-[11px] font-bold border-t border-slate-800/80 pt-1.5">
                  <span className="text-slate-400">Total Customer Savings:</span>
                  <span className="text-rose-400 font-extrabold">
                    -{I18N.formatBDT(calculateItem(formData.originalPrice, formData.discountPercent).savingsBDT)} ({formData.discountPercent}% OFF)
                  </span>
                </div>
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
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-rose-600 text-slate-950 font-black rounded-xl shadow-md cursor-pointer"
                >
                  Save Flash Deal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
