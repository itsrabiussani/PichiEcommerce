import React, { useState, useEffect } from 'react';
import { Gift, Check, ArrowRight, Package, Search, X, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useCart } from '../context/CartContext';
import { fetchProducts, fetchCategories } from '../lib/supabase';
import { optimizeImageUrl } from '../lib/image';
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
    name: 'Eco Cotton Pouch & Ribbon',
    price: 0,
    badge: 'Complimentary',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363',
  },
  {
    id: 'box-velvet',
    name: 'Deep Velvet Keepsake Box',
    price: 150,
    badge: 'Most Popular',
    image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48',
  },
  {
    id: 'box-wood',
    name: 'Handcrafted Timber Gift Chest',
    price: 200,
    badge: 'Artisan',
    image: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a',
  },
  {
    id: 'box-rose',
    name: 'Crimson Ribbon Floral Box',
    price: 120,
    badge: 'Festive',
    image: 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f',
  },
];

interface BuildCustomGiftBoxPageProps {
  onNavigateHome: () => void;
  onOpenCart: () => void;
}

export const BuildCustomGiftBoxPage: React.FC<BuildCustomGiftBoxPageProps> = ({
  onNavigateHome,
  onOpenCart,
}) => {
  const { addToCart } = useCart();
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedBoxStyle, setSelectedBoxStyle] = useState<GiftBoxStyle>(GIFT_BOX_STYLES[0]);
  const [selectedProducts, setSelectedProducts] = useState<ProductWithVariants[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>('all');
  const [cardMsg, setCardMsg] = useState(
    'Warm wishes and blessings for a joyful celebration.'
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadStoreProducts() {
      setLoading(true);
      const [prods, cats] = await Promise.all([fetchProducts(), fetchCategories()]);
      setProducts(prods);
      setCategories(cats);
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
    const matchesCategory =
      selectedCategorySlug === 'all' || p.category?.slug === selectedCategorySlug;
    return matchesSearch && matchesCategory;
  });

  const itemsTotalBDT = selectedProducts.reduce((acc, p) => acc + p.base_price, 0);
  const totalBoxPriceBDT = selectedBoxStyle.price + itemsTotalBDT;

  const handleAddBoxToCart = () => {
    if (selectedProducts.length === 0) {
      alert('Please select at least 1 item to include in your custom gift box.');
      return;
    }

    const customGiftBoxProduct: any = {
      id: `custom-box-${Date.now()}`,
      name: `Custom Gift Box (${selectedBoxStyle.name})`,
      description: `Includes: ${selectedProducts.map((p) => p.name).join(', ')}. Card Note: "${cardMsg}"`,
      base_price: totalBoxPriceBDT,
      images: [selectedBoxStyle.image],
    };

    addToCart(customGiftBoxProduct, undefined, 1);
    setToastMsg('Custom gift box added to bag');
    setTimeout(() => {
      setToastMsg(null);
      onOpenCart();
    }, 1000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 bg-[#1A1A1A] text-[#FAF8F5] px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-xs font-medium"
        >
          <Gift className="w-4 h-4 text-[#E7C679]" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#1A1A1A] bg-white border border-[#1A1A1A]/15 px-4 py-2 rounded-xl hover:border-[#1A1A1A]/35 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
      </div>

      <div className="p-8 sm:p-12 rounded-3xl bg-[#F3EFE8] border border-[#1A1A1A]/10 text-center space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E2A2B]">
          <Gift className="w-4 h-4" aria-hidden="true" />
          <span>Custom Gift Box Studio</span>
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#1A1A1A] tracking-tight">
          Curate a Bespoke Gift Box
        </h1>
        <p className="max-w-2xl mx-auto text-xs sm:text-sm text-[#4A4742] leading-relaxed">
          Select a keepsake box, pick items from our catalog, include a handwritten-style card message, and send anywhere across Bangladesh.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Step 1: Choose Box */}
        <div className="space-y-4 p-6 bg-white rounded-2xl border border-[#1A1A1A]/10">
          <div className="flex items-center gap-2.5 border-b border-[#1A1A1A]/10 pb-3">
            <span className="w-6 h-6 rounded-md bg-[#1A1A1A] text-[#FAF8F5] font-semibold text-xs flex items-center justify-center tabular-nums">
              1
            </span>
            <h2 className="font-serif text-lg font-semibold text-[#1A1A1A]">Box Packaging</h2>
          </div>

          <div className="space-y-3">
            {GIFT_BOX_STYLES.map((box) => {
              const isSelected = selectedBoxStyle.id === box.id;
              return (
                <button
                  key={box.id}
                  type="button"
                  onClick={() => setSelectedBoxStyle(box)}
                  className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer flex items-center gap-3 ${
                    isSelected
                      ? 'bg-[#FAF8F5] border-[#9E2A2B] ring-1 ring-[#9E2A2B]/30'
                      : 'bg-white border-[#1A1A1A]/10 hover:border-[#1A1A1A]/25'
                  }`}
                >
                  <img
                    src={optimizeImageUrl(box.image, 140, 75)}
                    alt={box.name}
                    className="w-14 h-14 object-cover rounded-lg bg-[#F3EFE8] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-semibold text-[#1A1A1A] truncate">{box.name}</h3>
                      {isSelected && <Check className="w-4 h-4 text-[#9E2A2B] shrink-0" />}
                    </div>
                    <p className="text-xs font-semibold text-[#9E2A2B] mt-1 tabular-nums">
                      {box.price === 0 ? 'Complimentary' : `+${I18N.formatBDT(box.price)}`}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Select Products */}
        <div className="space-y-4 p-6 bg-white rounded-2xl border border-[#1A1A1A]/10 lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1A1A1A]/10 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-md bg-[#1A1A1A] text-[#FAF8F5] font-semibold text-xs flex items-center justify-center tabular-nums">
                2
              </span>
              <h2 className="font-serif text-lg font-semibold text-[#1A1A1A]">Select Items</h2>
            </div>

            <div className="relative max-w-xs w-full">
              <Search className="w-4 h-4 text-[#767168] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/12 rounded-xl pl-9 pr-3 py-1.5 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategorySlug('all')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                selectedCategorySlug === 'all'
                  ? 'bg-[#1A1A1A] text-[#FAF8F5]'
                  : 'bg-[#FAF8F5] text-[#4A4742] border border-[#1A1A1A]/10 hover:text-[#1A1A1A]'
              }`}
            >
              All ({products.length})
            </button>

            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategorySlug(cat.slug)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  selectedCategorySlug === cat.slug
                    ? 'bg-[#1A1A1A] text-[#FAF8F5]'
                    : 'bg-[#FAF8F5] text-[#4A4742] border border-[#1A1A1A]/10 hover:text-[#1A1A1A]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
            {loading ? (
              <div className="col-span-full py-12 text-center text-[#767168] text-xs">
                Loading products...
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="col-span-full py-12 text-center text-[#767168] text-xs">
                No products match your search or selected category.
              </div>
            ) : (
              filteredProducts.map((p) => {
                const isSelected = selectedProducts.some((item) => item.id === p.id);
                return (
                  <div
                    key={p.id}
                    onClick={() => toggleSelectProduct(p)}
                    className={`p-3 rounded-xl border transition-colors cursor-pointer flex items-center gap-3 ${
                      isSelected
                        ? 'bg-[#FAF8F5] border-[#9E2A2B]'
                        : 'bg-white border-[#1A1A1A]/10 hover:border-[#1A1A1A]/25'
                    }`}
                  >
                    <img
                      src={optimizeImageUrl(p.images?.[0], 140, 75)}
                      alt={p.name}
                      className="w-14 h-14 object-cover rounded-lg bg-[#F3EFE8] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xs font-semibold text-[#1A1A1A] line-clamp-1">
                        {p.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#9E2A2B] mt-0.5 tabular-nums">
                        {I18N.formatBDT(p.base_price)}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-lg font-medium text-[11px] shrink-0 ${
                        isSelected
                          ? 'bg-[#9E2A2B] text-[#FAF8F5]'
                          : 'bg-[#F3EFE8] text-[#1A1A1A] border border-[#1A1A1A]/10'
                      }`}
                    >
                      {isSelected ? 'Added' : 'Add'}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Step 3: Card Message & Summary */}
      <div className="p-6 sm:p-8 bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1A1A1A]/10 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-md bg-[#1A1A1A] text-[#FAF8F5] font-semibold text-xs flex items-center justify-center tabular-nums">
              3
            </span>
            <h2 className="font-serif text-lg font-semibold text-[#1A1A1A]">
              Card Note &amp; Summary
            </h2>
          </div>
          <span className="text-xs font-medium text-[#9E2A2B] bg-[#9E2A2B]/10 border border-[#9E2A2B]/20 px-3 py-1 rounded-full tabular-nums">
            {selectedProducts.length} items packed
          </span>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-[#1A1A1A] inline-flex items-center gap-1.5">
            <Package className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
            <span>Selected Items ({selectedProducts.length})</span>
          </h3>

          {selectedProducts.length === 0 ? (
            <div className="p-4 rounded-xl bg-[#FAF8F5] border border-dashed border-[#1A1A1A]/20 text-center text-xs text-[#767168]">
              Your gift box is empty. Select items above to add them here.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-60 overflow-y-auto pr-1">
              {selectedProducts.map((p) => (
                <div
                  key={p.id}
                  className="p-3 bg-[#FAF8F5] rounded-xl border border-[#1A1A1A]/10 flex items-center gap-3"
                >
                  <img
                    src={optimizeImageUrl(p.images?.[0], 120, 75)}
                    alt={p.name}
                    className="w-12 h-12 object-cover rounded-lg bg-[#EAE4DA] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-semibold text-[#1A1A1A] line-clamp-1">{p.name}</h4>
                    <span className="text-xs font-semibold text-[#9E2A2B] tabular-nums">
                      {I18N.formatBDT(p.base_price)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSelectProduct(p)}
                    aria-label={`Remove ${p.name}`}
                    className="text-[#767168] hover:text-[#B91C1C] p-1 rounded-lg transition-colors shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-[#1A1A1A]/10">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#1A1A1A] block">
              Greeting Card Message
            </label>
            <textarea
              rows={3}
              value={cardMsg}
              onChange={(e) => setCardMsg(e.target.value)}
              placeholder="Write your personalized gift card message"
              className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl p-3.5 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B] leading-relaxed"
            />
          </div>

          <div className="bg-[#FAF8F5] p-5 rounded-xl border border-[#1A1A1A]/10 space-y-3 flex flex-col justify-between">
            <div className="space-y-1.5 text-xs tabular-nums">
              <div className="flex justify-between text-[#4A4742]">
                <span>Packaging ({selectedBoxStyle.name})</span>
                <span className="font-semibold text-[#1A1A1A]">
                  {I18N.formatBDT(selectedBoxStyle.price)}
                </span>
              </div>
              <div className="flex justify-between text-[#4A4742]">
                <span>Items ({selectedProducts.length})</span>
                <span className="font-semibold text-[#1A1A1A]">
                  {I18N.formatBDT(itemsTotalBDT)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[#1A1A1A] pt-2 border-t border-[#1A1A1A]/10">
                <span>Total Gift Box Price</span>
                <span className="text-lg text-[#9E2A2B]">{I18N.formatBDT(totalBoxPriceBDT)}</span>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={handleAddBoxToCart}
              icon={<ArrowRight className="w-4 h-4" />}
              className="w-full"
            >
              Add Gift Box to Bag
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
