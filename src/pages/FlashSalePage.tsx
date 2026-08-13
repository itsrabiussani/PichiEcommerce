import React, { useState, useEffect } from 'react';
import { ProductWithVariants } from '../types/database';
import { fetchProducts } from '../lib/supabase';
import { ProductCard } from '../components/ProductCard';
import { SectionHeading } from '../components/ui/SectionHeading';
import { I18N } from '../constants/i18n';
import { Sparkles, Zap, Flame, ShieldCheck, Truck, RefreshCw, Filter, ArrowLeft } from 'lucide-react';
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

  // Ticking countdown timer state
  const [timeLeft, setTimeLeft] = useState({ hours: 5, minutes: 42, seconds: 18 });

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const prods = await fetchProducts();
      setProducts(prods);
      setLoading(false);
    }
    loadData();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 23, minutes: 59, seconds: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Only 8 curated exclusive items selected for the Flash Sale
  const flashSaleItems = products.slice(0, 8);

  // Filter products by flash categories
  const filteredProducts = flashSaleItems.filter((p) => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'women') return p.category_id?.includes('sub-11') || p.category_id?.includes('sub-12') || p.category_id?.includes('sub-16');
    if (selectedFilter === 'beauty') return p.category_id === 'sub-13' || p.category_id === 'sub-14' || p.category_id === 'sub-15';
    if (selectedFilter === 'electronics') return p.category_id?.includes('sub-31') || p.category_id?.includes('sub-32') || p.category_id?.includes('sub-33');
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Top Breadcrumb / Back Button */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBackToHome}
          className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white bg-slate-900 border border-slate-800 hover:border-pink-500/50 px-4 py-2 rounded-xl transition-all shadow-md cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
        <span className="text-xs font-black text-pink-400 bg-pink-950/60 border border-pink-500/30 px-3 py-1 rounded-full">
          🔥 8 EXCLUSIVE FLASH DEALS LIVE NOW
        </span>
      </div>

      {/* Hero Banner with Countdown Timer */}
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-red-950/60 via-purple-950/80 to-slate-950 border border-red-500/40 shadow-[0_0_60px_rgba(239,68,68,0.2)] relative overflow-hidden space-y-8">
        
        {/* Ambient Lights */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-pink-600/15 rounded-full blur-[140px] pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-black text-amber-300 bg-red-950 border border-red-500/40 shadow-lg">
              <Flame className="w-4 h-4 text-amber-400 fill-amber-400 animate-bounce" />
              <span>24-HOUR EID FLASH SALE</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight">
              Exclusive Flash Deals <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-pink-400 to-cyan-400">
                Up To 35% OFF
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Huge limited-time price drops on handcrafted Dhakai Jamdani sarees, executive attire, organic lipsticks, and fast chargers across Bangladesh.
            </p>
          </div>

          {/* Live Ticking Countdown Timer */}
          <div className="p-6 rounded-3xl bg-slate-950/90 backdrop-blur-md border border-red-500/40 shadow-2xl flex flex-col items-center space-y-3 shrink-0">
            <span className="text-xs font-extrabold text-red-400 uppercase tracking-widest flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span>Hurry! Sale Ends In:</span>
            </span>

            <div className="flex items-center gap-3">
              {/* Hours */}
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-b from-red-600 to-pink-700 text-white font-black text-2xl flex items-center justify-center shadow-lg border border-red-400/40">
                  {String(timeLeft.hours).padStart(2, '0')}
                </div>
                <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase">Hours</span>
              </div>
              <span className="text-2xl font-black text-red-400 mb-5">:</span>

              {/* Minutes */}
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-b from-red-600 to-pink-700 text-white font-black text-2xl flex items-center justify-center shadow-lg border border-red-400/40">
                  {String(timeLeft.minutes).padStart(2, '0')}
                </div>
                <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase">Mins</span>
              </div>
              <span className="text-2xl font-black text-red-400 mb-5">:</span>

              {/* Seconds */}
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-b from-red-600 to-pink-700 text-white font-black text-2xl flex items-center justify-center shadow-lg border border-red-400/40 animate-pulse">
                  {String(timeLeft.seconds).padStart(2, '0')}
                </div>
                <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase">Secs</span>
              </div>
            </div>
          </div>
        </div>

        {/* Guarantees Bar */}
        <div className="pt-6 border-t border-red-500/20 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-bold text-slate-300 relative z-10">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-cyan-400" />
            <span>Fast COD Delivery BD</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>100% Authentic Products</span>
          </div>
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-pink-400" />
            <span>7-Day Easy Swap</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>Instant Order Dispatch</span>
          </div>
        </div>

      </div>

      {/* Category Filter Chips */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="flex items-center gap-2 text-sm font-extrabold text-white">
          <Filter className="w-4 h-4 text-pink-400" />
          <span>Filter Flash Deals:</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: '🔥 All Flash Deals' },
            { id: 'women', label: '🌸 Sarees & Apparel' },
            { id: 'beauty', label: '💄 Beauty & Makeup' },
            { id: 'electronics', label: '⚡ Smart Electronics' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedFilter(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                selectedFilter === tab.id
                  ? 'bg-gradient-to-r from-red-600 via-pink-600 to-purple-600 text-white shadow-lg shadow-pink-600/30 border border-pink-400/40'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Flash Sale Products Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-400 text-sm font-bold">
          Loading Live Flash Deals...
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-20 text-center text-slate-400 text-sm font-bold">
          No Flash Sale products found for this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => {
            const flashPrice = Math.round(product.base_price * 0.75);
            const claimedPct = 78 + (product.id.charCodeAt(product.id.length - 1) % 15);
            const itemsLeft = Math.max(3, 20 - Math.floor(claimedPct / 5));

            return (
              <div
                key={`page-flash-${product.id}`}
                className="group rounded-3xl bg-slate-900/90 border border-red-500/20 hover:border-pink-500/80 p-5 transition-all duration-300 flex flex-col justify-between shadow-2xl relative overflow-hidden hover:-translate-y-1"
              >
                {/* Top Discount Tag */}
                <div className="absolute top-4 left-4 z-10 bg-gradient-to-r from-red-600 to-pink-600 text-white text-[11px] font-black px-3 py-1 rounded-full shadow-lg flex items-center gap-1 border border-white/20">
                  <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                  <span>25% OFF FLASH DEAL</span>
                </div>

                {/* Product Image */}
                <div
                  onClick={() => onSelectProduct(product)}
                  className="aspect-square rounded-2xl overflow-hidden bg-slate-950 cursor-pointer relative"
                >
                  <img
                    src={product.images[0] || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                </div>

                {/* Info Body */}
                <div className="pt-4 space-y-3">
                  <span className="text-[10px] font-extrabold text-pink-400 uppercase tracking-wider block">
                    {product.category?.name || 'Exclusive Deal'}
                  </span>

                  <h3
                    onClick={() => onSelectProduct(product)}
                    className="text-base font-black text-white line-clamp-1 group-hover:text-pink-300 transition-colors cursor-pointer"
                  >
                    {product.name}
                  </h3>

                  {/* Pricing */}
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl font-black text-white text-gradient-neon">
                      {I18N.formatBDT(flashPrice)}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 line-through">
                      {I18N.formatBDT(product.base_price)}
                    </span>
                  </div>

                  {/* Claimed Stock Bar */}
                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between text-[11px] font-extrabold">
                      <span className="text-amber-400">🔥 Only {itemsLeft} items left</span>
                      <span className="text-slate-400">{claimedPct}% claimed</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 via-pink-500 to-red-500 rounded-full"
                        style={{ width: `${claimedPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Grab Deal Button */}
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => onSelectProduct(product)}
                    className="w-full mt-3 shadow-[0_0_25px_rgba(239,68,68,0.4)] cursor-pointer"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="flex items-center gap-2 font-black text-xs sm:text-sm">
                        <Zap className="w-4 h-4 text-amber-300 fill-amber-300 animate-bounce" />
                        <span>Grab Flash Deal Now</span>
                      </span>
                      <span className="bg-white/20 text-white font-mono px-2.5 py-0.5 rounded-full text-xs font-black shadow-inner">
                        {I18N.formatBDT(product.base_price)}
                      </span>
                    </div>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
