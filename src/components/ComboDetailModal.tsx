import React, { useState } from 'react';
import { ComboPackage } from '../types/database';
import { I18N } from '../constants/i18n';
import { optimizeImageUrl } from '../lib/image';
import { X, Gift, PackageCheck, Eye } from 'lucide-react';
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

  const [selectedItemImage, setSelectedItemImage] = useState<string | null>(null);
  const [selectedItemName, setSelectedItemName] = useState<string | null>(null);

  const [customizations, setCustomizations] = useState<Record<string, string>>({
    Size: 'M',
    Color: 'Royal Red',
    Shade: 'Ruby Red 01',
  });

  const displayImage = optimizeImageUrl(selectedItemImage || combo.image_url, 640, 80);

  const itemsList = combo.item_details || [
    {
      name: 'Traditional Dhakai Jamdani Cotton Saree',
      image_url: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb',
    },
    {
      name: '24-Pcs Reshmi Crimson Glass Churi Set',
      image_url: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908',
    },
    {
      name: '16hr Transfer-Proof Velvet Liquid Lipstick',
      image_url: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa',
    },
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#1A1A1A]/45">
      <div className="relative w-full max-w-3xl max-h-[85vh] bg-white border border-[#1A1A1A]/15 rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close bundle preview"
          className="absolute top-3.5 right-3.5 z-30 p-2 text-[#4A4742] hover:text-[#1A1A1A] bg-white border border-[#1A1A1A]/15 rounded-full transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 overflow-y-auto max-h-[85vh]">
          <div className="md:col-span-5 p-5 bg-[#F3EFE8] flex flex-col justify-between space-y-4 border-b md:border-b-0 md:border-r border-[#1A1A1A]/10">
            <div>
              <div className="h-48 sm:h-56 w-full rounded-xl overflow-hidden bg-white border border-[#1A1A1A]/10 relative">
                <img
                  src={displayImage}
                  alt={selectedItemName || combo.name}
                  className="w-full h-full object-cover"
                />

                <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-[#FAF8F5]/95 px-3 py-1.5 rounded-lg border border-[#1A1A1A]/10 text-[11px] font-medium text-[#1A1A1A] flex items-center justify-between gap-2">
                  <span className="truncate">
                    {selectedItemName ? selectedItemName : 'Bundle Cover'}
                  </span>
                  {selectedItemName && (
                    <button
                      type="button"
                      className="text-[10px] text-[#9E2A2B] font-semibold cursor-pointer hover:underline shrink-0"
                      onClick={() => {
                        setSelectedItemImage(null);
                        setSelectedItemName(null);
                      }}
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 p-3.5 rounded-xl bg-white border border-[#1A1A1A]/10 space-y-2.5">
                <h4 className="text-[11px] font-semibold text-[#1A1A1A] flex items-center gap-1.5">
                  <PackageCheck className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
                  <span>Select an item to preview</span>
                </h4>

                <div className="space-y-1.5">
                  {itemsList.map((item, idx) => {
                    const isSelected = selectedItemName === item.name;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleItemClick(item.name, item.image_url)}
                        className={`w-full text-left p-2 rounded-lg border flex items-center gap-2.5 text-xs font-medium cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#1A1A1A] border-[#1A1A1A] text-[#FAF8F5]'
                            : 'bg-[#FAF8F5] border-[#1A1A1A]/10 text-[#4A4742] hover:border-[#1A1A1A]/30 hover:text-[#1A1A1A]'
                        }`}
                      >
                        <img
                          src={optimizeImageUrl(item.image_url, 100, 75)}
                          alt={item.name}
                          className="w-7 h-7 rounded object-cover shrink-0"
                        />
                        <span className="line-clamp-1 flex-1">{item.name}</span>
                        <Eye className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-[#1A1A1A]/10 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1F6F50]">
                <Gift className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Bundle Savings</span>
              </div>
              <p className="text-[11px] text-[#4A4742] tabular-nums">
                Save {I18N.formatBDT(savings)} compared to individual items.
              </p>
            </div>
          </div>

          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E2A2B]">
                <PackageCheck className="w-4 h-4" aria-hidden="true" />
                <span>Curated Combo Set</span>
              </div>

              <h2 className="font-serif text-2xl font-semibold text-[#1A1A1A]">{combo.name}</h2>

              <p className="text-xs text-[#4A4742] leading-relaxed">{combo.description}</p>

              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#1A1A1A]/10 flex items-center justify-between">
                <div className="tabular-nums">
                  <span className="text-[11px] text-[#767168] block">Bundle Price</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-semibold text-[#1A1A1A]">
                      {I18N.formatBDT(combo.combo_price)}
                    </span>
                    <span className="text-xs text-[#767168] line-through">
                      {I18N.formatBDT(combo.original_price)}
                    </span>
                  </div>
                </div>
                {savings > 0 && (
                  <span className="px-2.5 py-1 rounded-md bg-[#EDF7F2] border border-[#1F6F50]/20 text-[#1F6F50] text-xs font-semibold tabular-nums">
                    Save {I18N.formatBDT(savings)}
                  </span>
                )}
              </div>

              <div className="space-y-3 pt-4 border-t border-[#1A1A1A]/10">
                <h4 className="text-xs font-semibold text-[#1A1A1A]">Customize Bundle Options</h4>

                <div className="space-y-3">
                  <div>
                    <label className="text-[11px] font-medium text-[#767168] block mb-1.5">
                      Apparel Size
                    </label>
                    <div className="flex gap-2">
                      {['S', 'M', 'L', 'XL'].map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setCustomizations({ ...customizations, Size: size })}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            customizations.Size === size
                              ? 'bg-[#1A1A1A] border-[#1A1A1A] text-[#FAF8F5]'
                              : 'bg-[#FAF8F5] border-[#1A1A1A]/15 text-[#4A4742]'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-medium text-[#767168] block mb-1.5">
                      Cosmetic Shade
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {['Ruby Red 01', 'Velvet Nude 04', 'Crimson 02'].map((shade) => (
                        <button
                          key={shade}
                          type="button"
                          onClick={() => setCustomizations({ ...customizations, Shade: shade })}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            customizations.Shade === shade
                              ? 'bg-[#9E2A2B] border-[#9E2A2B] text-[#FAF8F5]'
                              : 'bg-[#FAF8F5] border-[#1A1A1A]/15 text-[#4A4742]'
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

            <Button
              variant="primary"
              size="lg"
              onClick={() => {
                onAddComboToCart(combo);
                onClose();
              }}
              className="w-full"
            >
              <span className="inline-flex items-center justify-between w-full gap-3">
                <span className="inline-flex items-center gap-2 text-xs sm:text-sm">
                  <Gift className="w-4 h-4" aria-hidden="true" />
                  <span>Add Bundle to Bag</span>
                </span>
                <span className="text-xs font-semibold tabular-nums">
                  {I18N.formatBDT(combo.combo_price)}
                </span>
              </span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
