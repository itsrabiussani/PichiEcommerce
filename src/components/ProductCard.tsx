import React from 'react';
import { ProductWithVariants } from '../types/database';
import { I18N } from '../constants/i18n';
import { Layers, ShoppingBag, Check, Star, Eye } from 'lucide-react';
import { getProductReviewSummary } from '../lib/supabase';
import { optimizeImageUrl } from '../lib/image';

interface ProductCardProps {
  product: ProductWithVariants;
  onSelectProduct: (product: ProductWithVariants) => void;
  onQuickAdd: (product: ProductWithVariants) => void;
}

export const ProductCard: React.FC<ProductCardProps> = React.memo(({
  product,
  onSelectProduct,
  onQuickAdd,
}) => {
  const totalStock = product.variants.reduce((acc, v) => acc + v.stock_qty, 0);

  const prices = product.variants.map((v) => v.price_override ?? product.base_price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  const priceDisplay =
    product.has_variants && minPrice !== maxPrice
      ? `${I18N.formatBDT(minPrice)} – ${I18N.formatBDT(maxPrice)}`
      : I18N.formatBDT(minPrice);

  const primaryImage = optimizeImageUrl(product.images?.[0], 540, 75);
  const { avgRating, count } = getProductReviewSummary(product.id);

  return (
    <article className="group bg-white rounded-2xl border border-[#1A1A1A]/10 hover:border-[#1A1A1A]/25 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-14px_rgba(26,26,26,0.14)] transition-[transform,border-color,box-shadow] duration-200 flex flex-col overflow-hidden">
      {/* Image Frame */}
      <div
        className="relative aspect-[4/5] overflow-hidden bg-[#F3EFE8] cursor-pointer"
        onClick={() => onSelectProduct(product)}
      >
        <img
          src={primaryImage}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
          loading="lazy"
          decoding="async"
        />

        {/* Quiet Top-Left Category Tag */}
        <div className="absolute top-3 left-3 bg-[#FAF8F5]/95 text-[#1A1A1A] text-[11px] font-medium px-2.5 py-1 rounded-md border border-[#1A1A1A]/10">
          {product.category?.name || 'Collection'}
        </div>

        {/* Bottom-Left Rating Tag */}
        <div className="absolute bottom-3 left-3 bg-[#FAF8F5]/95 text-[11px] font-semibold text-[#1A1A1A] px-2.5 py-1 rounded-md border border-[#1A1A1A]/10 inline-flex items-center gap-1 tabular-nums">
          <Star className="w-3 h-3 text-[#B58938] fill-[#B58938]" aria-hidden="true" />
          {count > 0 ? (
            <span>
              {avgRating} ({count})
            </span>
          ) : (
            <span className="text-[#4A4742]">New</span>
          )}
        </div>

        {/* Hover Quick View Pill */}
        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-[#1A1A1A] text-[#FAF8F5] text-[11px] font-medium px-2.5 py-1 rounded-md inline-flex items-center gap-1">
          <Eye className="w-3 h-3" aria-hidden="true" />
          <span>View</span>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#767168]">
            <span>
              {product.has_variants
                ? `${product.variants.length} ${product.variants.length === 1 ? 'option' : 'options'}`
                : 'Standard edition'}
            </span>
            {totalStock > 0 ? (
              totalStock < 15 ? (
                <span className="text-[#9E2A2B] font-semibold tabular-nums">
                  {totalStock} left
                </span>
              ) : (
                <span className="text-[#1F6F50] font-medium inline-flex items-center gap-1">
                  <Check className="w-3 h-3" aria-hidden="true" /> In stock
                </span>
              )
            ) : (
              <span className="text-[#B91C1C] font-medium">Out of stock</span>
            )}
          </div>

          <h3
            onClick={() => onSelectProduct(product)}
            className="text-sm sm:text-base font-semibold text-[#1A1A1A] hover:text-[#9E2A2B] transition-colors cursor-pointer line-clamp-1 leading-snug"
          >
            {product.name}
          </h3>

          <p className="text-[#4A4742] text-xs line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="pt-3 border-t border-[#1A1A1A]/10 flex items-center justify-between gap-3">
          <span className="text-base font-semibold text-[#1A1A1A] tabular-nums">
            {priceDisplay}
          </span>

          <button
            type="button"
            disabled={totalStock === 0}
            onClick={() => (product.has_variants ? onSelectProduct(product) : onQuickAdd(product))}
            className="px-3.5 py-2 bg-[#1A1A1A] hover:bg-[#9E2A2B] disabled:opacity-40 text-[#FAF8F5] rounded-xl text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            {product.has_variants ? (
              <>
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Select</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
});

ProductCard.displayName = 'ProductCard';
