import React, { useState } from 'react';
import { ComboPackage } from '../types/database';
import { I18N } from '../constants/i18n';
import { X, Sparkles, ShoppingBag, Gift, CheckCircle2, ShieldCheck, ArrowRight, PackageCheck, Layers, RefreshCw, Eye } from 'lucide-react';
import { Button } from './ui/Button';

interface ComboDetailModalProps {
  combo: ComboPackage | null;
  onClose: () => void;
  onAddComboToCart: (combo: ComboPackage) => void;
}

export const ComboDetailModal: React.FC<ComboDetailModalProps> = ({
  combo,
  onClose,
  onAddComboToCart,
}) => {
  if (!combo) return null;

  const savings = combo.original_price - combo.combo_price;

  // Selected item photo preview state
  const [selectedItemImage, setSelectedItemImage] = useState<string | null>(null);
  const [selectedItemName, setSelectedItemName] = useState<string | null>(null);

  // Customization options state
  const [customizations, setCustomizations] = useState<Record<string, string>>({
    'Size': 'M',
    'Color': 'Royal Red',
    'Shade': 'Ruby Red 01',
  });

  const displayImage = selectedItemImage || combo.image_url || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80';

  const itemsList = combo.item_details || [
    { name: 'Traditional Dhakai Jamdani Cotton Saree', image_url: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80' },
    { name: '24-Pcs Reshmi Crimson Glass Churi Set', image_url: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80' },
    { name: '16hr Transfer-Proof Velvet Liquid Lipstick', image_url: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80' }
  ];

  const handleItemClick = (name: string, imageUrl: string) => {
    if (selectedItemName === name) {
      setSelectedItemImage(null);
      setSelectedItemName(null);
    } else {
      setSelectedItemImage(imageUrl);
      setSelectedItemName(name);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="relative w-full max-w-3xl max-h-[85vh] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col my-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-30 p-2 text-slate-400 hover:text-white bg-slate-950/80 hover:bg-slate-950 rounded-full border border-slate-800 transition-all shadow-lg cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 overflow-y-auto max-h-[85vh] scrollbar-thin">
          
          {/* Left Column: Dynamic Product Photo & Items List */}
          <div className="md:col-span-5 p-5 bg-slate-950/60 flex flex-col justify-between space-y-4 border-b md:border-b-0 md:border-r border-slate-800">
            <div>
              {/* Main Dynamic Bundle/Product Image */}
              <div className="h-48 sm:h-56 w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 relative group">
                <img
                  src={displayImage}
                  alt={selectedItemName || combo.name}
                  className="w-full h-full object-cover transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                
                {/* Active Photo Tag Indicator */}
                <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-[10px] font-bold text-white flex items-center justify-between">
                  <span className="truncate">
                    {selectedItemName ? `Viewing: ${selectedItemName}` : 'Full Bundle Cover'}
                  </span>
                  {selectedItemName && (
                    <span className="text-[9px] text-pink-400 font-extrabold cursor-pointer hover:underline" onClick={() => { setSelectedItemImage(null); setSelectedItemName(null); }}>
                      Reset
                    </span>
                  )}
                </div>

                {combo.badge_text && !selectedItemName && (
                  <div className="absolute top-3 left-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-[11px] font-black px-3 py-1 rounded-full shadow-lg flex items-center gap-1 border border-white/20">
                    <Sparkles className="w-3 h-3 text-cyan-300 animate-pulse" />
                    <span>{combo.badge_text}</span>
                  </div>
                )}
              </div>

              {/* Clickable Bundled Items List */}
              <div className="mt-4 p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2.5 shadow-md">
                <div className="flex items-center justify-between">
                  <h4 className="text-[11px] font-extrabold text-cyan-300 uppercase tracking-widest flex items-center gap-1.5">
                    <PackageCheck className="w-4 h-4 text-cyan-400" />
                    <span>Click Item To Preview Photo:</span>
                  </h4>
                  {selectedItemName && (
                    <button
                      onClick={() => { setSelectedItemImage(null); setSelectedItemName(null); }}
                      className="text-[10px] font-extrabold text-pink-400 hover:underline"
                    >
                      Show Bundle Image
                    </button>
                  )}
                </div>
                
                <div className="space-y-1.5">
                  {itemsList.map((item, idx) => {
                    const isSelected = selectedItemName === item.name;

                    return (
                      <div
                        key={idx}
                        onClick={() => handleItemClick(item.name, item.image_url)}
                        className={`p-2 rounded-xl border flex items-center gap-2.5 text-xs font-semibold cursor-pointer transition-all duration-300 ${
                          isSelected
                            ? 'bg-pink-950/80 border-pink-500 text-white shadow-lg scale-[1.02]'
                            : 'bg-slate-950/80 border-slate-800/80 text-slate-300 hover:border-pink-500/50 hover:text-white'
                        }`}
                      >
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="w-7 h-7 rounded-lg object-cover shrink-0 border border-slate-700"
                        />
                        <span className="line-clamp-1 flex-1">{item.name}</span>
                        {isSelected ? (
                          <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-pink-500 text-white shrink-0">Viewing</span>
                        ) : (
                          <Eye className="w-3.5 h-3.5 text-slate-500 hover:text-pink-400 shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Savings Guarantee */}
            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-400">
                <Gift className="w-3.5 h-3.5 text-purple-400" />
                <span>Bundle Savings Guarantee</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Save {I18N.formatBDT(savings)} compared to buying items individually.
              </p>
            </div>
          </div>

          {/* Right Details & Customizer */}
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-pink-400">
                <PackageCheck className="w-4 h-4" />
                <span>Curated Combo Package</span>
              </div>

              <h2 className="text-2xl font-black text-white">{combo.name}</h2>

              <p className="text-xs text-slate-300 leading-relaxed">
                {combo.description}
              </p>

              {/* Price Banner */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-purple-500/30 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-400 block">Package Price</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-white text-gradient-neon">
                      {I18N.formatBDT(combo.combo_price)}
                    </span>
                    <span className="text-xs text-slate-500 line-through">
                      {I18N.formatBDT(combo.original_price)}
                    </span>
                  </div>
                </div>
                {savings > 0 && (
                  <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-black">
                    Save {I18N.formatBDT(savings)}
                  </div>
                )}
              </div>

              {/* Customize Included Items */}
              <div className="space-y-3 pt-4 border-t border-slate-800">
                <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">
                  Customize Items in Bundle
                </h4>
                
                <div className="space-y-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">
                      Clothing Item Size
                    </label>
                    <div className="flex gap-2">
                      {['S', 'M', 'L', 'XL'].map((size) => (
                        <button
                          key={size}
                          onClick={() => setCustomizations({ ...customizations, Size: size })}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                            customizations.Size === size
                              ? 'bg-purple-600 border-purple-400 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">
                      Cosmetic Shade Preference
                    </label>
                    <div className="flex gap-2">
                      {['Ruby Red 01', 'Velvet Nude 04', 'Crimson 02'].map((shade) => (
                        <button
                          key={shade}
                          onClick={() => setCustomizations({ ...customizations, Shade: shade })}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                            customizations.Shade === shade
                              ? 'bg-pink-600 border-pink-400 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {shade}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Add to Cart Action */}
              <Button
                variant="primary"
                size="lg"
                onClick={() => {
                  onAddComboToCart(combo);
                  onClose();
                }}
                className="w-full shadow-[0_0_35px_rgba(236,72,153,0.4)] font-black text-xs sm:text-sm cursor-pointer"
              >
                <div className="flex items-center justify-between w-full gap-2">
                  <span className="flex items-center gap-2">
                    <Gift className="w-4 h-4 text-amber-300" />
                    <span>Add Full Bundle Package to Cart</span>
                  </span>
                  <span className="bg-white/20 text-white font-mono px-3 py-1 rounded-full text-xs font-black shadow-inner">
                    {I18N.formatBDT(combo.combo_price)}
                  </span>
                </div>
              </Button>

          </div>

        </div>
      </div>
    </div>
  );
};
