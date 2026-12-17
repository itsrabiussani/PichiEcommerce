import React, { useState, useEffect } from 'react';
import { m } from 'framer-motion';
import { ProductWithVariants, ProductVariant } from '../types/database';
import { I18N } from '../constants/i18n';
import { getProductReviewSummary } from '../lib/supabase';
import { optimizeImageUrl } from '../lib/image';
import { X, ShoppingBag, Check, ShieldCheck, Truck, Star } from 'lucide-react';
import { Button } from './ui/Button';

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
      created_at: new Date().toISOString(),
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
    if (found) setSelectedVariant(found);
  }, [selectedAttrs, product]);

  const currentPrice = selectedVariant.price_override ?? product.base_price;
  const originalPrice = Math.round(currentPrice * 1.25);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#1A1A1A]/45 overflow-y-auto">
      <m.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-4xl bg-white border border-[#1A1A1A]/15 rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product preview"
          className="absolute top-4 right-4 z-30 p-2 text-[#4A4742] hover:text-[#1A1A1A] bg-white border border-[#1A1A1A]/15 rounded-full transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 max-h-[85vh] overflow-y-auto">
          <div className="p-6 bg-[#F3EFE8] flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#1A1A1A]/10 space-y-4">
            <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-white border border-[#1A1A1A]/10">
              <img
                src={optimizeImageUrl(selectedImage, 640, 80)}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            {product.images && product.images.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border transition-all shrink-0 cursor-pointer ${
                      selectedImage === img
                        ? 'border-[#9E2A2B] ring-1 ring-[#9E2A2B]'
                        : 'border-[#1A1A1A]/12 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={optimizeImageUrl(img, 140, 75)}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-[#1A1A1A]/10 grid grid-cols-2 gap-3 text-[11px] font-medium text-[#4A4742]">
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-white border border-[#1A1A1A]/10">
                <Truck className="w-4 h-4 text-[#9E2A2B] shrink-0" aria-hidden="true" />
                <span>BD Express Delivery</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-white border border-[#1A1A1A]/10">
                <ShieldCheck className="w-4 h-4 text-[#1F6F50] shrink-0" aria-hidden="true" />
                <span>Cash on Delivery</span>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 pr-8">
                <span className="px-2.5 py-1 rounded-md bg-[#F3EFE8] border border-[#1A1A1A]/10 text-[#4A4742] text-[11px] font-medium">
                  {product.category?.name || 'Collection'}
                </span>

                <div className="inline-flex items-center gap-1 text-[#1A1A1A] text-xs font-medium tabular-nums">
                  <Star className="w-3.5 h-3.5 text-[#B58938] fill-[#B58938]" aria-hidden="true" />
                  <span>{count > 0 ? `${avgRating} (${count})` : 'New arrival'}</span>
                </div>
              </div>

              <h2 className="font-serif text-2xl font-semibold text-[#1A1A1A] leading-snug">
                {product.name}
              </h2>

              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#1A1A1A]/10 flex items-center justify-between">
                <div className="space-y-0.5 tabular-nums">
                  <span className="text-[11px] text-[#767168] block">Price</span>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl font-semibold text-[#1A1A1A]">
                      {I18N.formatBDT(currentPrice * quantity)}
                    </span>
                    <span className="text-xs text-[#767168] line-through">
                      {I18N.formatBDT(originalPrice * quantity)}
                    </span>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-md bg-[#9E2A2B]/10 border border-[#9E2A2B]/20 text-[#9E2A2B] font-semibold text-xs tabular-nums">
                  25% OFF
                </span>
              </div>

              <p className="text-xs text-[#4A4742] leading-relaxed">
                {product.description ||
                  'Handpicked quality curated for daily wear and festive occasions across Bangladesh.'}
              </p>

              {product.has_variants && attributeKeys.length > 0 && (
                <div className="space-y-4 pt-3 border-t border-[#1A1A1A]/10">
                  {attributeKeys.map((key) => {
                    const uniqueValues = Array.from(
                      new Set(product.variants.map((v) => v.attributes[key]))
                    ).filter(Boolean);

                    return (
                      <div key={key} className="space-y-2">
                        <div className="text-xs font-medium text-[#1A1A1A] flex items-center justify-between capitalize">
                          <span>Select {key}</span>
                          <span className="text-[#9E2A2B] font-semibold">{selectedAttrs[key]}</span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {uniqueValues.map((val) => {
                            const isSelected = selectedAttrs[key] === val;
                            return (
                              <button
                                key={val}
                                type="button"
                                onClick={() =>
                                  setSelectedAttrs((prev) => ({
                                    ...prev,
                                    [key]: val,
                                  }))
                                }
                                className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#1A1A1A] border-[#1A1A1A] text-[#FAF8F5]'
                                    : 'bg-[#FAF8F5] border-[#1A1A1A]/15 text-[#4A4742] hover:border-[#1A1A1A]/35'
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

              <div className="flex items-center justify-between text-xs pt-2">
                <span className="text-[#767168]">Availability</span>
                {selectedVariant.stock_qty > 0 ? (
                  selectedVariant.stock_qty < 15 ? (
                    <span className="text-[#9E2A2B] font-semibold tabular-nums">
                      Only {selectedVariant.stock_qty} left
                    </span>
                  ) : (
                    <span className="text-[#1F6F50] font-medium inline-flex items-center gap-1 tabular-nums">
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>In stock ({selectedVariant.stock_qty})</span>
                    </span>
                  )
                ) : (
                  <span className="text-[#B91C1C] font-medium">Out of stock</span>
                )}
              </div>
            </div>

            <div className="pt-5 border-t border-[#1A1A1A]/10 flex items-center gap-3">
              <div className="flex items-center bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl p-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-9 h-9 flex items-center justify-center text-[#4A4742] hover:text-[#1A1A1A] font-semibold cursor-pointer"
                >
                  -
                </button>
                <span className="w-8 text-center text-xs font-semibold text-[#1A1A1A] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(selectedVariant.stock_qty, q + 1))}
                  aria-label="Increase quantity"
                  className="w-9 h-9 flex items-center justify-center text-[#4A4742] hover:text-[#1A1A1A] font-semibold cursor-pointer"
                >
                  +
                </button>
              </div>

              <Button
                variant="primary"
                size="lg"
                disabled={selectedVariant.stock_qty <= 0}
                onClick={() => {
                  onAddToCart(product, selectedVariant, quantity);
                  onClose();
                }}
                className="flex-1"
              >
                <span className="inline-flex items-center justify-between w-full gap-3">
                  <span className="inline-flex items-center gap-2 text-xs sm:text-sm">
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span>Add to Bag</span>
                  </span>
                  <span className="text-xs font-semibold tabular-nums">
                    {I18N.formatBDT(currentPrice * quantity)}
                  </span>
                </span>
              </Button>
            </div>
          </div>
        </div>
      </m.div>
    </div>
  );
};
