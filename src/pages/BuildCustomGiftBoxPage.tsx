import React, { useState, useEffect } from 'react';
import { Gift, Sparkles, Check, Plus, ShoppingBag, ArrowRight, Heart, Package, ShieldCheck, Search, Tag, Filter } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useCart } from '../context/CartContext';
import { fetchProducts, fetchCategories } from '../lib/supabase';
import { ProductWithVariants, Category } from '../types/database';
import { I18N } from '../constants/i18n';

interface GiftBoxStyle {
  id: string;
  name: string;
  price: number;
  badge: string;
  image: string;
}

const GIFT_BOX_STYLES: GiftBoxStyle[] = [
  {
    id: 'box-none',
    name: 'No Container (Standard Eco Pouch & Ribbon)',
    price: 0,
    badge: 'FREE (৳0)',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'box-velvet',
    name: 'Royal Midnight Velvet Luxury Box',
    price: 150,
    badge: 'BESTSELLER',
    image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'box-wood',
    name: 'Eco Handcrafted Wooden Gift Chest',
    price: 200,
    badge: 'PREMIUM',
    image: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'box-rose',
    name: 'Golden Crimson Ribbon Floral Box',
    price: 120,
    badge: 'POPULAR',
    image: 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=800&q=80',
  },
];

interface BuildCustomGiftBoxPageProps {
  onNavigateHome: () => void;
  onOpenCart: () => void;
}

export const BuildCustomGiftBoxPage: React.FC<BuildCustomGiftBoxPageProps> = ({ onNavigateHome, onOpenCart }) => {
  const { addToCart } = useCart();
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedBoxStyle, setSelectedBoxStyle] = useState<GiftBoxStyle>(GIFT_BOX_STYLES[0]);
  const [selectedProducts, setSelectedProducts] = useState<ProductWithVariants[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>('all');
  const [cardMsg, setCardMsg] = useState('Wishing you happiness, love & blessings! Enjoy your special gift.');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadStoreProducts() {
      setLoading(true);
      const [prods, cats] = await Promise.all([fetchProducts(), fetchCategories()]);
      setProducts(prods);
      setCategories(cats);
      // Default pre-select first 2 products
      if (prods.length >= 2) {
        setSelectedProducts([prods[0], prods[1]]);
      }
      setLoading(false);
    }
    loadStoreProducts();
  }, []);

  const toggleSelectProduct = (product: ProductWithVariants) => {
    if (selectedProducts.some((p) => p.id === product.id)) {
      setSelectedProducts(selectedProducts.filter((p) => p.id !== product.id));
    } else {
      setSelectedProducts([...selectedProducts, product]);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategorySlug === 'all' || p.category?.slug === selectedCategorySlug;
    return matchesSearch && matchesCategory;
  });

  const itemsTotalBDT = selectedProducts.reduce((acc, p) => acc + p.base_price, 0);
  const totalBoxPriceBDT = selectedBoxStyle.price + itemsTotalBDT;

  const handleAddBoxToCart = () => {
    if (selectedProducts.length === 0) {
      alert('Please select at least 1 item to put inside your custom gift box!');
      return;
    }

    const customGiftBoxProduct: any = {
      id: `custom-box-${Date.now()}`,
      name: `Custom Gift Box (${selectedBoxStyle.name})`,
      description: `Includes: ${selectedProducts.map((p) => p.name).join(', ')}. Card Message: "${cardMsg}"`,
      base_price: totalBoxPriceBDT,
      images: [selectedBoxStyle.image],
    };

    addToCart(customGiftBoxProduct, undefined, 1);
    setToastMsg('Custom Gift Box added to your cart!');
    setTimeout(() => {
      setToastMsg(null);
      onOpenCart();
    }, 1500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-pink-950 via-slate-900 to-purple-950 border border-pink-500/50 p-4 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-bold text-pink-300 animate-bounce">
          <Sparkles className="w-5 h-5 text-pink-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Hero Header */}
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 border border-purple-500/30 text-center space-y-4 shadow-2xl relative overflow-hidden animated-border-hover">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/40 text-xs font-black uppercase tracking-wider">
          <Gift className="w-4 h-4 text-cyan-400" /> BUILD YOUR OWN CUSTOM GIFT BOX 🎁
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          Create a Personalized <span className="text-gradient-neon">Luxury Gift Box</span>
        </h1>
        <p className="max-w-2xl mx-auto text-xs sm:text-sm text-slate-300">
          Choose your gift box container, browse our full store catalog by category or search, select items to pack inside, write your personalized gift message card, and send anywhere in Bangladesh!
        </p>
      </div>

      {/* 3-STEP BUILDER GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* STEP 1: CHOOSE BOX STYLE */}
        <div className="space-y-4 p-6 bg-slate-900/90 rounded-3xl border border-slate-800 shadow-xl animated-border-hover">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <span className="w-7 h-7 rounded-xl bg-pink-500 text-white font-black text-xs flex items-center justify-center">1</span>
            <h3 className="text-lg font-black text-white">Choose Box Container</h3>
          </div>

          <div className="space-y-3">
            {GIFT_BOX_STYLES.map((box) => {
              const isSelected = selectedBoxStyle.id === box.id;
              return (
                <div
                  key={box.id}
                  onClick={() => setSelectedBoxStyle(box)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                    isSelected
                      ? 'bg-gradient-to-r from-pink-950/80 to-purple-950/80 border-pink-500 shadow-lg shadow-pink-500/10'
                      : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <img src={box.image} alt={box.name} className="w-14 h-14 object-cover rounded-xl shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-white truncate">{box.name}</h4>
                      {isSelected && <Check className="w-4 h-4 text-pink-400 shrink-0" />}
                    </div>
                    <p className="text-xs font-black text-pink-300 mt-1">+{I18N.formatBDT(box.price)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* STEP 2: PICK PRODUCTS FROM STORE (FULL CATALOG SEARCH & CATEGORIES) */}
        <div className="space-y-4 p-6 bg-slate-900/90 rounded-3xl border border-slate-800 shadow-xl animated-border-hover lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-purple-500 text-white font-black text-xs flex items-center justify-center">2</span>
              <h3 className="text-lg font-black text-white">Select Products to Put Inside Box</h3>
            </div>

            {/* Live Search Bar */}
            <div className="relative max-w-xs w-full">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search products by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
              />
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 pb-2">
            <button
              onClick={() => setSelectedCategorySlug('all')}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedCategorySlug === 'all'
                  ? 'bg-pink-500 text-white shadow-md'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              All Items ({products.length})
            </button>

            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategorySlug(cat.slug)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedCategorySlug === cat.slug
                    ? 'bg-pink-500 text-white shadow-md'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Product Items Scrollable Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
            {loading ? (
              <div className="col-span-full py-12 text-center text-slate-500 text-xs font-bold">
                Loading store products catalog...
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="col-span-full py-12 text-center text-slate-400 text-xs font-bold">
                No products match your search or selected category.
              </div>
            ) : (
              filteredProducts.map((p) => {
                const isSelected = selectedProducts.some((item) => item.id === p.id);
                return (
                  <div
                    key={p.id}
                    onClick={() => toggleSelectProduct(p)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                      isSelected
                        ? 'bg-slate-950 border-pink-500/80 shadow-md shadow-pink-500/10'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <img
                      src={p.images?.[0] || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb'}
                      alt={p.name}
                      className="w-14 h-14 object-cover rounded-xl shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-white line-clamp-1">{p.name}</h4>
                      <p className="text-xs font-black text-pink-400 mt-0.5">{I18N.formatBDT(p.base_price)}</p>
                    </div>
                    <button
                      type="button"
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-pink-500 text-white'
                          : 'bg-slate-900 border border-slate-700 text-slate-300 hover:text-white'
                      }`}
                    >
                      {isSelected ? '✓ Added' : '+ Add'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* STEP 3: CARD MESSAGE & ORDER SUMMARY BANNER */}
      <div className="p-6 sm:p-8 bg-slate-900/90 rounded-3xl border border-purple-500/30 shadow-2xl space-y-6 animated-border-hover">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-xl bg-cyan-500 text-white font-black text-xs flex items-center justify-center">3</span>
            <h3 className="text-lg font-black text-white">Custom Greeting Card Message & Gift Box Summary</h3>
          </div>
          <span className="text-xs font-bold text-pink-400 bg-pink-500/10 border border-pink-500/30 px-3 py-1 rounded-full">
            {selectedProducts.length} Items Packed in Box
          </span>
        </div>

        {/* VISUAL GIFT PACKAGE CONTENTS LIST */}
        <div className="space-y-3">
          <h4 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Package className="w-4 h-4 text-cyan-400" />
            <span>Items Inside Your Gift Package ({selectedProducts.length}):</span>
          </h4>

          {selectedProducts.length === 0 ? (
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-dashed border-slate-800 text-center text-xs text-slate-400">
              🎁 Your Gift Box is currently empty. Scroll up to Step 2 and click <strong className="text-pink-400">+ Add</strong> on products to fill your gift box!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-60 overflow-y-auto pr-1">
              {selectedProducts.map((p) => (
                <div
                  key={p.id}
                  className="p-3 bg-slate-950 rounded-2xl border border-slate-800 flex items-center gap-3 relative group"
                >
                  <img
                    src={p.images?.[0] || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb'}
                    alt={p.name}
                    className="w-12 h-12 object-cover rounded-xl shrink-0"
                  />
                  <div className="flex-1 min-w-0 pr-4">
                    <h5 className="text-xs font-bold text-white line-clamp-1">{p.name}</h5>
                    <span className="text-xs font-black text-pink-400">{I18N.formatBDT(p.base_price)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSelectProduct(p)}
                    className="text-slate-500 hover:text-rose-400 font-black text-xs p-1 rounded-lg hover:bg-slate-900 transition-colors shrink-0"
                    title="Remove item from gift box"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-3 border-t border-slate-800">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 block">Personal Card Greeting Message *</label>
            <textarea
              rows={3}
              value={cardMsg}
              onChange={(e) => setCardMsg(e.target.value)}
              placeholder="Write your custom gift card note for the recipient..."
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 leading-relaxed font-sans"
            />
          </div>

          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Box Style Container:</span>
                <span className="font-bold text-white">{selectedBoxStyle.name} ({I18N.formatBDT(selectedBoxStyle.price)})</span>
              </div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>Selected Items ({selectedProducts.length}):</span>
                <span className="font-bold text-white">{I18N.formatBDT(itemsTotalBDT)}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-white pt-2 border-t border-slate-800">
                <span>Total Custom Gift Box Price:</span>
                <span className="text-xl font-black text-white text-gradient-neon">{I18N.formatBDT(totalBoxPriceBDT)}</span>
              </div>
            </div>

            <Button
              variant="neon"
              size="lg"
              onClick={handleAddBoxToCart}
              className="w-full shadow-xl shadow-pink-600/30 cursor-pointer font-black mt-2"
            >
              <Gift className="w-5 h-5 text-slate-950 fill-slate-950" />
              <span>Add Custom Gift Box to Shopping Bag</span>
              <ArrowRight className="w-4 h-4 text-slate-950" />
            </Button>
          </div>
        </div>
      </div>

    </div>
  );
};
