import React from 'react';
import { ComboPackage } from '../types/database';
import { I18N } from '../constants/i18n';
import { ShoppingBag, Gift, Eye, CheckCircle2, PackageCheck } from 'lucide-react';
import { optimizeImageUrl } from '../lib/image';

interface ComboPackageCardProps {
  combo: ComboPackage;
  onAddComboToCart: (combo: ComboPackage) => void;
  onViewComboDetail?: (combo: ComboPackage) => void;
}

export const ComboPackageCard: React.FC<ComboPackageCardProps> = React.memo(({
  combo,
  onAddComboToCart,
  onViewComboDetail,
}) => {
  const savings = combo.original_price - combo.combo_price;
  const itemsList = combo.included_items || [
    'Premium Heritage Saree',
    'Reshmi Glass Churi Set',
    'Matte Velvet Liquid Lipstick',
  ];

  return (
    <article className="group rounded-2xl bg-white border border-[#1A1A1A]/10 hover:border-[#1A1A1A]/25 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(26,26,26,0.14)] transition-[transform,border-color,box-shadow] duration-200 flex flex-col justify-between overflow-hidden">
      <div
        onClick={() => onViewComboDetail && onViewComboDetail(combo)}
        className="relative aspect-[16/10] overflow-hidden bg-[#F3EFE8] cursor-pointer"
      >
        <img
          src={optimizeImageUrl(combo.image_url, 640, 75)}
          alt={combo.name}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
          loading="lazy"
          decoding="async"
        />

        {combo.badge_text && (
          <div className="absolute top-3 left-3 bg-[#1A1A1A] text-[#FAF8F5] text-[11px] font-medium px-2.5 py-1 rounded-md">
            {combo.badge_text}
          </div>
        )}

        <div className="absolute bottom-3 right-3 bg-[#FAF8F5]/95 px-2.5 py-1 rounded-md border border-[#1A1A1A]/10 text-[11px] font-medium text-[#1A1A1A] inline-flex items-center gap-1.5 tabular-nums">
          <PackageCheck className="w-3.5 h-3.5 text-[#9E2A2B]" aria-hidden="true" />
          <span>{itemsList.length} items</span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#8A6420] font-semibold">
            <Gift className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Curated Gift Bundle</span>
          </div>

          <h3
            onClick={() => onViewComboDetail && onViewComboDetail(combo)}
            className="font-serif text-lg font-semibold text-[#1A1A1A] group-hover:text-[#9E2A2B] transition-colors cursor-pointer leading-snug"
          >
            {combo.name}
          </h3>

          <p className="text-xs text-[#4A4742] line-clamp-2 leading-relaxed">
            {combo.description}
          </p>

          <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#1A1A1A]/8 space-y-1.5">
            <p className="text-[11px] font-semibold text-[#1A1A1A]">Included in this set</p>
            <ul className="space-y-1">
              {itemsList.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-[#4A4742]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1F6F50] shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="line-clamp-1">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-3 border-t border-[#1A1A1A]/10 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-lg font-semibold text-[#1A1A1A]">
                {I18N.formatBDT(combo.combo_price)}
              </span>
              <span className="text-xs text-[#767168] line-through">
                {I18N.formatBDT(combo.original_price)}
              </span>
            </div>
            {savings > 0 && (
              <span className="inline-block mt-0.5 text-[11px] font-semibold text-[#1F6F50] tabular-nums">
                Save {I18N.formatBDT(savings)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {onViewComboDetail && (
              <button
                type="button"
                onClick={() => onViewComboDetail(combo)}
                aria-label={`View details for ${combo.name}`}
                className="p-2.5 bg-[#F3EFE8] hover:bg-[#EAE4DA] border border-[#1A1A1A]/10 text-[#1A1A1A] rounded-xl transition-colors cursor-pointer"
              >
                <Eye className="w-4 h-4" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onAddComboToCart(combo)}
              className="px-4 py-2.5 bg-[#1A1A1A] hover:bg-[#9E2A2B] text-[#FAF8F5] text-xs font-semibold rounded-xl transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Bundle</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
});

ComboPackageCard.displayName = 'ComboPackageCard';
