import React, { useState, useEffect } from 'react';
import { ProductWithVariants, ProductVariant } from '../types/database';
import { I18N } from '../constants/i18n';
import { getProductReviewSummary } from '../lib/supabase';
import { X, Layers, ShoppingBag, Check, ShieldCheck, Truck, RefreshCw, Sparkles, Star, Zap, MapPin } from 'lucide-react';
import { Button } from './ui/Button';
import { motion, AnimatePresence } from 'framer-motion';

interface ProductDetailModalProps {
  product: ProductWithVariants | null;
  onClose: () => void;
  onAddToCart: (product: ProductWithVariants, variant: ProductVariant, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  if (!product) return null;

  const { avgRating, count } = getProductReviewSummary(product.id);

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    product.variants[0] || {
      id: 'def',
      product_id: product.id,
      sku: `${product.name}-DEF`,
      attributes: {},
      price_override: null,
      stock_qty: 50,
      created_at: new Date().toISOString()
    }
  );

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(
    product.images && product.images.length > 0 ? product.images[0] : ''
  );

  const attributeKeys = Array.from(
    new Set(product.variants.flatMap((v) => Object.keys(v.attributes)))
  );

  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, string>>(() => {
    return selectedVariant.attributes || {};
  });

  useEffect(() => {
    if (!product.has_variants) return;
    const found = product.variants.find((v) =>
      Object.entries(selectedAttrs).every(([key, val]) => v.attributes[key] === val)
    );
    if (found) {
      setSelectedVariant(found);
    }
  }, [selectedAttrs, product]);

  const currentPrice = selectedVariant.price_override ?? product.base_price;
  const originalPrice = Math.round(currentPrice * 1.25);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-4xl bg-slate-900 border border-purple-500/30 rounded-3xl shadow-2xl overflow-hidden flex flex-col my-auto border-glow"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-30 p-2.5 text-slate-400 hover:text-white bg-slate-950/80 hover:bg-slate-950 rounded-full border border-slate-800 hover:border-pink-500/50 transition-all shadow-xl cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 max-h-[85vh] overflow-y-auto scrollbar-thin">
          
          {/* LEFT: IMAGE GALLERY */}
          <div className="p-6 bg-slate-950/80 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-800/80 space-y-4">
            
            <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-xl group">
              <img
                src={selectedImage || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />

              <div className="absolute top-3 left-3 bg-gradient-to-r from-red-600 to-pink-600 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-300 fill-amber-300" />
                <span>LIMITED FLASH SALE</span>
              </div>
            </div>

            {/* Thumbnail Gallery */}
            {product.images && product.images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(img)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                      selectedImage === img
                        ? 'border-pink-500 scale-105 shadow-lg shadow-pink-500/30'
                        : 'border-slate-800 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Quality & Logistics Trust Badges */}
            <div className="pt-4 border-t border-slate-800/80 grid grid-cols-2 gap-3 text-[11px] font-semibold text-slate-300">
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <Truck className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Express BD Delivery</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Cash on Delivery</span>
              </div>
            </div>

          </div>

          {/* RIGHT: DETAILS & ACTIONS */}
          <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
            
            <div className="space-y-4">
              
              {/* Category & Star Rating */}
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-purple-950/80 border border-purple-500/30 text-purple-300 text-xs font-black uppercase tracking-wider">
                  {product.category?.name || 'Fashion'}
                </span>

                <div className="flex items-center gap-1 text-amber-400 text-xs font-bold bg-slate-950 px-2.5 py-1 rounded-full border border-slate-800">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{count > 0 ? `${avgRating} (${count} Reviews)` : 'New Product'}</span>
                </div>
              </div>

              {/* Title */}
              <h2 className="text-2xl font-black text-white tracking-tight leading-snug">
                {product.name}
              </h2>

              {/* Price Banner */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Special Offer Price</span>
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl font-black text-white text-gradient-neon">
                      {I18N.formatBDT(currentPrice * quantity)}
                    </span>
                    <span className="text-sm font-semibold text-slate-500 line-through">
                      {I18N.formatBDT(originalPrice * quantity)}
                    </span>
                  </div>
                </div>

                <div className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-500/20 to-pink-500/20 border border-red-500/40 text-red-300 font-black text-xs">
                  25% OFF
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-300 leading-relaxed">
                {product.description || 'Authentic premium craftsmanship designed for comfort and modern BD lifestyle elegance.'}
              </p>

              {/* Variants Selector */}
              {product.has_variants && attributeKeys.length > 0 && (
                <div className="space-y-4 pt-2 border-t border-slate-800">
                  {attributeKeys.map((key) => {
                    const uniqueValues = Array.from(
                      new Set(product.variants.map((v) => v.attributes[key]))
                    ).filter(Boolean);

                    return (
                      <div key={key} className="space-y-2">
                        <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                          <span>Select {key}:</span>
                          <span className="text-pink-400 font-black">{selectedAttrs[key]}</span>
                        </label>
                        
                        <div className="flex flex-wrap gap-2">
                          {uniqueValues.map((val) => {
                            const isSelected = selectedAttrs[key] === val;
                            return (
                              <button
                                key={val}
                                onClick={() =>
                                  setSelectedAttrs((prev) => ({
                                    ...prev,
                                    [key]: val,
                                  }))
                                }
                                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                  isSelected
                                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 border-pink-400 text-white shadow-lg animated-border-hover'
                                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                                }`}
                              >
                                {val}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Stock Status */}
              <div className="flex items-center justify-between text-xs font-bold pt-2">
                <span className="text-slate-400">Inventory Status:</span>
                {selectedVariant.stock_qty > 0 ? (
                  selectedVariant.stock_qty < 15 ? (
                    <span className="text-rose-400 flex items-center gap-1.5 font-black animate-pulse">
                      🔥 ONLY {selectedVariant.stock_qty} UNITS LEFT IN STOCK!
                    </span>
                  ) : (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <Check className="w-4 h-4" /> In Stock ({selectedVariant.stock_qty} Available in BD Warehouse)
                    </span>
                  )
                ) : (
                  <span className="text-rose-400">Out of Stock</span>
                )}
              </div>
            </div>

            {/* ADD TO CART WORLD-CLASS BUTTON AREA */}
            <div className="pt-6 border-t border-slate-800 flex items-center gap-4">
              
              {/* Quantity selector */}
              <div className="flex items-center bg-slate-950 border border-slate-800 rounded-2xl p-1 shrink-0">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-white font-bold text-base cursor-pointer"
                >
                  -
                </button>
                <span className="w-10 text-center text-sm font-black text-white">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => Math.min(selectedVariant.stock_qty, q + 1))}
                  className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-white font-bold text-base cursor-pointer"
                >
                  +
                </button>
              </div>

              {/* Premium Add to Cart Button */}
              <Button
                variant="primary"
                size="lg"
                disabled={selectedVariant.stock_qty <= 0}
                onClick={() => {
                  onAddToCart(product, selectedVariant, quantity);
                  onClose();
                }}
                className="flex-1 shadow-2xl shadow-purple-600/40 cursor-pointer font-black"
              >
                <div className="flex items-center justify-between w-full gap-2">
                  <span className="flex items-center gap-2 text-xs sm:text-sm font-black">
                    <ShoppingBag className="w-4 h-4 text-cyan-300 animate-pulse" />
                    <span>Add {quantity} to Shopping Cart</span>
                  </span>
                  <span className="bg-white/20 text-white font-mono px-3 py-1 rounded-full text-xs font-black shadow-inner shrink-0">
                    {I18N.formatBDT(currentPrice * quantity)}
                  </span>
                </div>
              </Button>

            </div>

          </div>

        </div>
      </motion.div>
    </div>
  );
};
