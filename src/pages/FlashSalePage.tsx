import React, { useState, useEffect } from 'react';
import { ProductWithVariants } from '../types/database';
import { fetchProducts } from '../lib/supabase';
import { optimizeImageUrl } from '../lib/image';
import { FlashSaleCountdown } from '../components/FlashSaleCountdown';
import { I18N } from '../constants/i18n';
import { Zap, ShieldCheck, Truck, RefreshCw, Filter, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';

interface FlashSalePageProps {
  onSelectProduct: (product: ProductWithVariants) => void;
  onBackToHome: () => void;
}

export const FlashSalePage: React.FC<FlashSalePageProps> = ({
  onSelectProduct,
  onBackToHome,
}) => {
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'women' | 'beauty' | 'electronics'>('all');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const prods = await fetchProducts();
      setProducts(prods);
      setLoading(false);
    }
    loadData();
  }, []);

  const flashSaleItems = products.slice(0, 8);

  const filteredProducts = flashSaleItems.filter((p) => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'women')
      return (
        p.category_id?.includes('sub-11') ||
        p.category_id?.includes('sub-12') ||
        p.category_id?.includes('sub-16')
      );
    if (selectedFilter === 'beauty')
      return (
        p.category_id === 'sub-13' || p.category_id === 'sub-14' || p.category_id === 'sub-15'
      );
    if (selectedFilter === 'electronics')
      return (
        p.category_id?.includes('sub-31') ||
        p.category_id?.includes('sub-32') ||
        p.category_id?.includes('sub-33')
      );
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#1A1A1A] bg-white border border-[#1A1A1A]/15 hover:border-[#1A1A1A]/30 px-4 py-2 rounded-xl transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <span className="text-xs font-semibold text-[#9E2A2B] bg-[#9E2A2B]/10 border border-[#9E2A2B]/20 px-3 py-1 rounded-full tabular-nums">
          8 Flash Deals Live
        </span>
      </div>

      {/* Editorial Flash Banner */}
      <div className="p-8 sm:p-12 rounded-3xl bg-[#F3EFE8] border border-[#1A1A1A]/10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E2A2B]">
              <Zap className="w-4 h-4" aria-hidden="true" />
              <span>24-Hour Seasonal Release</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1A1A1A] tracking-tight leading-[1.1]">
              Limited Flash Deals — Up to 25% Off
            </h1>
            <p className="text-sm sm:text-base text-[#4A4742] leading-relaxed">
              Seasonal price reductions on Dhakai Jamdani sarees, organic linen shirts, matte cosmetics, and fast GaN chargers across Bangladesh.
            </p>
          </div>

          <FlashSaleCountdown variant="light" />
        </div>

        <div className="pt-6 border-t border-[#1A1A1A]/10 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-medium text-[#4A4742]">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
            <span>Cash on Delivery</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#1F6F50]" aria-hidden="true" />
            <span>Authentic Sourcing</span>
          </div>
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-[#B58938]" aria-hidden="true" />
            <span>7-Day Exchange</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#1A1A1A]" aria-hidden="true" />
            <span>Same-Day Dispatch</span>
          </div>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1A1A1A]/10 pb-5">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#1A1A1A]">
          <Filter className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
          <span>Filter Deals</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All Deals' },
            { id: 'women', label: 'Sarees & Apparel' },
            { id: 'beauty', label: 'Beauty & Makeup' },
            { id: 'electronics', label: 'Electronics' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedFilter(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                selectedFilter === tab.id
                  ? 'bg-[#1A1A1A] text-[#FAF8F5]'
                  : 'bg-white border border-[#1A1A1A]/12 text-[#4A4742] hover:text-[#1A1A1A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-96 bg-[#F3EFE8] rounded-2xl border border-[#1A1A1A]/8" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-16 text-center text-[#767168] text-sm">
          No flash sale products match this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => {
            const flashPrice = Math.round(product.base_price * 0.75);
            const claimedPct = 78 + (product.id.charCodeAt(product.id.length - 1) % 15);
            const itemsLeft = Math.max(3, 20 - Math.floor(claimedPct / 5));

            return (
              <article
                key={`page-flash-${product.id}`}
                className="group rounded-2xl bg-white border border-[#1A1A1A]/10 hover:border-[#1A1A1A]/25 p-4 transition-[border-color,box-shadow] duration-200 flex flex-col justify-between"
              >
                <div
                  onClick={() => onSelectProduct(product)}
                  className="relative aspect-square rounded-xl overflow-hidden bg-[#F3EFE8] cursor-pointer"
                >
                  <img
                    src={optimizeImageUrl(product.images?.[0], 540, 75)}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="absolute top-3 left-3 bg-[#9E2A2B] text-[#FAF8F5] text-[10px] font-semibold px-2.5 py-1 rounded-md tabular-nums">
                    25% OFF
                  </span>
                </div>

                <div className="pt-4 space-y-3">
                  <span className="text-[11px] font-medium text-[#767168] block">
                    {product.category?.name || 'Featured Deal'}
                  </span>

                  <h3
                    onClick={() => onSelectProduct(product)}
                    className="text-sm font-semibold text-[#1A1A1A] line-clamp-1 hover:text-[#9E2A2B] transition-colors cursor-pointer"
                  >
                    {product.name}
                  </h3>

                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="text-lg font-semibold text-[#9E2A2B]">
                      {I18N.formatBDT(flashPrice)}
                    </span>
                    <span className="text-xs text-[#767168] line-through">
                      {I18N.formatBDT(product.base_price)}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-medium tabular-nums">
                      <span className="text-[#9E2A2B]">{itemsLeft} items left</span>
                      <span className="text-[#767168]">{claimedPct}% claimed</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#EAE4DA] overflow-hidden">
                      <div
                        className="h-full bg-[#9E2A2B] rounded-full"
                        style={{ width: `${claimedPct}%` }}
                      />
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onSelectProduct(product)}
                    className="w-full"
                  >
                    Claim Deal ({I18N.formatBDT(flashPrice)})
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
