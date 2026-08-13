import React from 'react';
import { ProductWithVariants } from '../types/database';
import { I18N } from '../constants/i18n';
import { Layers, ShoppingCart, Check, Tag, Eye, Sparkles, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { getProductReviewSummary } from '../lib/supabase';

interface ProductCardProps {
  product: ProductWithVariants;
  onSelectProduct: (product: ProductWithVariants) => void;
  onQuickAdd: (product: ProductWithVariants) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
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
      ? `${I18N.formatBDT(minPrice)} - ${I18N.formatBDT(maxPrice)}`
      : I18N.formatBDT(minPrice);

  const primaryImage =
    product.images && product.images.length > 0
      ? product.images[0]
      : 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80';

  const { avgRating, count } = getProductReviewSummary(product.id);

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="group bg-gradient-to-b from-slate-900/90 via-slate-900/80 to-slate-950 rounded-3xl border border-slate-800 hover:border-pink-500/60 shadow-xl hover:shadow-[0_12px_40px_rgba(236,72,153,0.25)] transition-all duration-500 flex flex-col overflow-hidden relative animated-border-hover"
    >
      
      {/* Image Container with Hover Zoom */}
      <div
        className="relative aspect-square overflow-hidden bg-slate-950 cursor-pointer"
        onClick={() => onSelectProduct(product)}
      >
        <img
          src={primaryImage}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          loading="lazy"
        />

        {/* Ambient Dark Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

        {/* Category Badge Pill */}
        <div className="absolute top-3 left-3 bg-slate-950/90 backdrop-blur-md text-slate-200 text-[10px] font-black px-3 py-1 rounded-full border border-slate-800/80 flex items-center gap-1.5 shadow-md">
          <Tag className="w-3 h-3 text-pink-400" />
          <span>{product.category?.name || 'Catalog'}</span>
        </div>

        {/* Real Rating Badge */}
        <div className="absolute bottom-3 left-3 bg-slate-950/90 backdrop-blur-md text-[10px] font-extrabold text-amber-300 px-2.5 py-1 rounded-full border border-amber-500/30 flex items-center gap-1 shadow-md">
          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
          {count > 0 ? (
            <span>{avgRating} ({count})</span>
          ) : (
            <span className="text-slate-400">New</span>
          )}
        </div>

        {/* Variant / Single Badge */}
        <div className="absolute top-3 right-3 bg-slate-950/90 backdrop-blur-md text-[10px] font-black px-3 py-1 rounded-full border border-slate-800/80 flex items-center gap-1 shadow-md">
          {product.has_variants ? (
            <span className="text-cyan-400 flex items-center gap-1">
              <Layers className="w-3 h-3 text-cyan-400" />
              {product.variants.length} Options
            </span>
          ) : (
            <span className="text-emerald-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Standard
            </span>
          )}
        </div>

        {/* Floating Eye Quick View Badge on Hover */}
        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-pink-500/90 hover:bg-pink-400 text-white text-[11px] font-black px-3 py-1.5 rounded-xl border border-pink-400/40 shadow-lg flex items-center gap-1">
          <Eye className="w-3.5 h-3.5" />
          <span>Quick View</span>
        </div>
      </div>

      {/* Product Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-1.5">
          <h3
            onClick={() => onSelectProduct(product)}
            className="text-sm sm:text-base font-black text-white hover:text-pink-400 transition-colors cursor-pointer line-clamp-1 leading-snug"
          >
            {product.name}
          </h3>
          <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Price & Action Container */}
        <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3">
          <div>
            <div className="text-base sm:text-lg font-black text-white text-gradient-neon">
              {priceDisplay}
            </div>
            <div className="text-[10px] font-bold text-slate-400 mt-0.5">
              {totalStock > 0 ? (
                totalStock < 15 ? (
                  <span className="text-rose-400 flex items-center gap-1 font-black animate-pulse">
                    🔥 ONLY {totalStock} UNITS LEFT!
                  </span>
                ) : (
                  <span className="text-emerald-400 flex items-center gap-1">
                    <Check className="w-3 h-3" /> BD Stock Ready
                  </span>
                )
              ) : (
                <span className="text-rose-400">Restocking Soon</span>
              )}
            </div>
          </div>

          <button
            onClick={() => (product.has_variants ? onSelectProduct(product) : onQuickAdd(product))}
            className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 via-purple-600 to-pink-600 hover:from-cyan-400 hover:to-pink-500 text-white rounded-2xl text-xs font-black shadow-lg shadow-purple-600/25 transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer shrink-0"
          >
            {product.has_variants ? (
              <>
                <Layers className="w-3.5 h-3.5" /> Select
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5" /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
};
