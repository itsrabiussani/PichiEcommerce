import React from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { I18N } from '../constants/i18n';
import { optimizeImageUrl } from '../lib/image';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingBag,
  Gift,
  ShieldCheck,
  Truck,
  RefreshCw,
  Lock,
} from 'lucide-react';
import { Button } from './ui/Button';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onNavigateToCheckout,
}) => {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    cartSubtotal,
    cartCount,
    addToCart,
    isGift,
    giftBoxFee,
    giftMsg,
    setIsGift,
    setGiftBoxFee,
    setGiftMsg,
  } = useCart();

  if (!isOpen) return null;

  const freeDeliveryThreshold = 2000;
  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - cartSubtotal);
  const deliveryProgressPct = Math.min(100, Math.round((cartSubtotal / freeDeliveryThreshold) * 100));
  const deliveryFee = cartSubtotal >= 2000 ? 0 : 120;
  const grandTotal = cartSubtotal + giftBoxFee + deliveryFee;

  const getSmartRecommendations = () => {
    const hasSaree = cartItems.some(
      (i) =>
        i.product?.category_id === 'sub-11' ||
        i.combo?.included_items?.some((x) => x.toLowerCase().includes('saree'))
    );
    const hasCosmetics = cartItems.some(
      (i) =>
        i.product?.category_id === 'sub-13' ||
        i.product?.category_id === 'sub-14' ||
        i.product?.category_id === 'sub-15'
    );
    const hasMens = cartItems.some(
      (i) =>
        i.product?.category_id === 'sub-21' ||
        i.product?.category_id === 'sub-22' ||
        i.product?.category_id === 'sub-23'
    );
    const hasTech = cartItems.some((i) => i.product?.category_id?.includes('sub-3'));

    if (hasSaree) {
      return [
        {
          id: 'p-3',
          name: '24-Pcs Reshmi Crimson Glass Churi Set',
          reason: 'Pairs with Dhakai Sarees',
          price: 350,
          image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908',
          catId: 'sub-12',
        },
        {
          id: 'p-4',
          name: 'Matte Velvet Liquid Lipstick',
          reason: 'Festive Makeup Finish',
          price: 380,
          image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa',
          catId: 'sub-13',
        },
      ];
    }

    if (hasCosmetics) {
      return [
        {
          id: 'p-5',
          name: 'Jet Black Waterproof Gel Eyeliner Pen',
          reason: 'Complements Eye Makeup',
          price: 290,
          image: 'https://images.unsplash.com/photo-1631214524020-7e18db9a8f92',
          catId: 'sub-14',
        },
        {
          id: 'p-3',
          name: '24-Pcs Reshmi Crimson Glass Churi Set',
          reason: 'Festive Bangle Pairing',
          price: 350,
          image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908',
          catId: 'sub-12',
        },
      ];
    }

    if (hasMens) {
      return [
        {
          id: 'p-7',
          name: 'Full-Grain Genuine Leather Formal Belt',
          reason: 'Menswear Pairing',
          price: 750,
          image: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc',
          catId: 'sub-23',
        },
        {
          id: 'p-8',
          name: 'Polarized UV400 Sunglasses',
          reason: 'Daytime Finish',
          price: 950,
          image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083',
          catId: 'sub-24',
        },
      ];
    }

    if (hasTech) {
      return [
        {
          id: 'p-9',
          name: '4000mAh Silent Rechargeable Desk Fan',
          reason: 'Pairs with 65W Charger',
          price: 1250,
          image: 'https://images.unsplash.com/photo-1618941721653-968944510006',
          catId: 'sub-32',
        },
        {
          id: 'p-10',
          name: 'Solar Outdoor Waterproof Motion Light',
          reason: 'Everyday Utility Add-On',
          price: 680,
          image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c',
          catId: 'sub-33',
        },
      ];
    }

    return [
      {
        id: 'p-3',
        name: 'Crimson Glass Churi Set (24 Pcs)',
        reason: 'Popular BD Accessory',
        price: 350,
        image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908',
        catId: 'sub-12',
      },
      {
        id: 'p-4',
        name: 'Matte Velvet Liquid Lipstick',
        reason: '16hr Transfer-Proof',
        price: 380,
        image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa',
        catId: 'sub-13',
      },
    ];
  };

  const smartRecommendations = getSmartRecommendations();

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <m.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-[#1A1A1A]/45"
        onClick={onClose}
      />

      {/* Left Companion Recommendations Panel (Desktop) */}
      <div className="relative z-10 hidden md:flex flex-col justify-between p-7 max-w-sm w-full bg-[#F3EFE8] border-r border-[#1A1A1A]/10 pointer-events-auto">
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#1A1A1A]/10">
            <span className="font-serif text-lg font-semibold text-[#1A1A1A]">
              Pichi<span className="text-[#9E2A2B]">Pie</span> Bag
            </span>
            <span className="text-[11px] font-medium text-[#4A4742] bg-white border border-[#1A1A1A]/10 px-2.5 py-1 rounded-md">
              BD Express
            </span>
          </div>

          {/* Free Delivery Progress */}
          <div className="p-4 rounded-xl bg-white border border-[#1A1A1A]/10 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-[#1A1A1A] inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
                <span>Free delivery threshold</span>
              </span>
              <span className="text-[#1F6F50] font-semibold tabular-nums">
                {remainingForFreeDelivery === 0
                  ? 'Unlocked'
                  : `Add ${I18N.formatBDT(remainingForFreeDelivery)}`}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#EAE4DA] overflow-hidden">
              <div
                className="h-full bg-[#1F6F50] rounded-full transition-[width] duration-300"
                style={{ width: `${deliveryProgressPct}%` }}
              />
            </div>
            <p className="text-[11px] text-[#767168]">
              Orders over {I18N.formatBDT(2000)} qualify for free nationwide delivery.
            </p>
          </div>

          {/* Cross-Sell Add-Ons */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-[#1A1A1A]">Recommended Pairings</h4>

            <div className="space-y-2.5">
              {smartRecommendations.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-white border border-[#1A1A1A]/10 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={optimizeImageUrl(item.image, 120, 75)}
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover bg-[#F3EFE8] shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] font-medium text-[#9E2A2B] block truncate">
                        {item.reason}
                      </span>
                      <h5 className="text-xs font-semibold text-[#1A1A1A] line-clamp-1">
                        {item.name}
                      </h5>
                      <span className="text-xs font-semibold text-[#4A4742] tabular-nums">
                        {I18N.formatBDT(item.price)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const variant = {
                        id: `v-${item.id}`,
                        product_id: item.id,
                        sku: item.id,
                        attributes: {},
                        price_override: null,
                        stock_qty: 20,
                        created_at: new Date().toISOString(),
                      };
                      addToCart(
                        {
                          id: item.id,
                          name: item.name,
                          description: item.reason,
                          base_price: item.price,
                          has_variants: false,
                          images: [item.image],
                          category_id: item.catId,
                          status: 'active',
                          created_at: new Date().toISOString(),
                          variants: [variant],
                        },
                        variant,
                        1
                      );
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#1A1A1A] hover:bg-[#9E2A2B] text-[#FAF8F5] text-[11px] font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-6 border-t border-[#1A1A1A]/10 text-[11px] text-[#4A4742]">
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-[#1A1A1A]/10">
            <ShieldCheck className="w-4 h-4 text-[#1F6F50] shrink-0" aria-hidden="true" />
            <span>Genuine Stock</span>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-[#1A1A1A]/10">
            <RefreshCw className="w-4 h-4 text-[#9E2A2B] shrink-0" aria-hidden="true" />
            <span>7-Day Exchange</span>
          </div>
        </div>
      </div>

      {/* Main Slide-Over Drawer */}
      <m.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 w-full max-w-md bg-[#FAF8F5] border-l border-[#1A1A1A]/15 shadow-2xl flex flex-col justify-between"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[#1A1A1A]/10 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#9E2A2B]" aria-hidden="true" />
            <h2 className="font-serif text-lg font-semibold text-[#1A1A1A] tabular-nums">
              Shopping Bag ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="p-2 text-[#4A4742] hover:text-[#1A1A1A] rounded-lg hover:bg-[#F3EFE8] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3.5">
          {cartItems.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <ShoppingBag className="w-10 h-10 stroke-1 text-[#767168] mx-auto" />
              <p className="font-serif text-lg font-semibold text-[#1A1A1A]">
                {I18N.cart.emptyTitle}
              </p>
              <p className="text-xs text-[#767168] max-w-xs mx-auto">{I18N.cart.emptyDesc}</p>
            </div>
          ) : (
            <AnimatePresence>
              {cartItems.map((item, idx) => {
                const isCombo = Boolean(item.combo);
                const name = isCombo ? item.combo!.name : item.product!.name;
                const price = isCombo
                  ? item.combo!.combo_price
                  : item.variant?.price_override ?? item.product!.base_price ?? 0;
                const image = isCombo ? item.combo!.image_url : item.product?.images[0];
                const attributesStr =
                  !isCombo && item.variant
                    ? Object.entries(item.variant.attributes)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(' · ')
                    : '';

                return (
                  <m.div
                    key={idx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.18 }}
                    className="p-3.5 bg-white rounded-xl border border-[#1A1A1A]/10 flex gap-3.5 relative"
                  >
                    <img
                      src={optimizeImageUrl(image, 160, 75)}
                      alt={name}
                      className="w-16 h-16 rounded-lg object-cover bg-[#F3EFE8] shrink-0"
                    />

                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-semibold text-[#1A1A1A] line-clamp-1 pr-6">
                            {name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => removeFromCart(idx)}
                            aria-label={`Remove ${name}`}
                            className="text-[#767168] hover:text-[#B91C1C] transition-colors absolute top-3.5 right-3.5 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {isCombo ? (
                          <div className="text-[11px] font-medium text-[#9E2A2B] inline-flex items-center gap-1 mt-0.5">
                            <Gift className="w-3 h-3" aria-hidden="true" />
                            <span>Combo Package</span>
                          </div>
                        ) : (
                          attributesStr && (
                            <p className="text-[11px] text-[#767168] mt-0.5">{attributesStr}</p>
                          )
                        )}
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <span className="text-sm font-semibold text-[#1A1A1A] tabular-nums">
                          {I18N.formatBDT(price * item.quantity)}
                        </span>

                        <div className="flex items-center bg-[#FAF8F5] border border-[#1A1A1A]/12 rounded-lg">
                          <button
                            type="button"
                            onClick={() => updateQuantity(idx, -1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-[#4A4742] hover:text-[#1A1A1A] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold text-[#1A1A1A] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(idx, 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 text-[#4A4742] hover:text-[#1A1A1A] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </m.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>

        {/* Footer Summary */}
        {cartItems.length > 0 && (
          <div className="p-5 sm:p-6 bg-white border-t border-[#1A1A1A]/10 space-y-4">
            <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#1A1A1A]/10 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#1A1A1A] inline-flex items-center gap-1.5">
                  <Gift className="w-3.5 h-3.5 text-[#9E2A2B]" aria-hidden="true" />
                  <span>Order purpose</span>
                </span>
                <div className="flex items-center bg-white border border-[#1A1A1A]/12 p-0.5 rounded-lg text-[11px] font-medium">
                  <button
                    type="button"
                    onClick={() => setIsGift(false)}
                    className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      !isGift ? 'bg-[#1A1A1A] text-[#FAF8F5]' : 'text-[#4A4742]'
                    }`}
                  >
                    Personal
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsGift(true)}
                    className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      isGift ? 'bg-[#9E2A2B] text-[#FAF8F5]' : 'text-[#4A4742]'
                    }`}
                  >
                    Gift
                  </button>
                </div>
              </div>

              {isGift && (
                <div className="space-y-2.5 pt-2 border-t border-[#1A1A1A]/10">
                  <span className="text-[11px] font-medium text-[#767168] block">
                    Gift packaging
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { fee: 0, label: 'Standard', priceLabel: 'Free' },
                      { fee: 50, label: 'Ribbon Box', priceLabel: '+৳50' },
                      { fee: 150, label: 'Velvet Box', priceLabel: '+৳150' },
                    ].map((opt) => (
                      <button
                        key={opt.fee}
                        type="button"
                        onClick={() => setGiftBoxFee(opt.fee)}
                        className={`p-2 rounded-lg border text-[11px] text-center transition-colors cursor-pointer ${
                          giftBoxFee === opt.fee
                            ? 'bg-[#1A1A1A] border-[#1A1A1A] text-[#FAF8F5]'
                            : 'bg-white border-[#1A1A1A]/12 text-[#4A4742]'
                        }`}
                      >
                        <span className="block font-semibold">{opt.label}</span>
                        <span className="text-[10px] opacity-80 tabular-nums">{opt.priceLabel}</span>
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={2}
                    placeholder="Optional greeting card message"
                    value={giftMsg}
                    onChange={(e) => setGiftMsg(e.target.value)}
                    className="w-full bg-white border border-[#1A1A1A]/12 rounded-lg p-2 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B]"
                  />
                </div>
              )}
            </div>

            <div className="space-y-1.5 text-xs text-[#4A4742] tabular-nums">
              <div className="flex justify-between">
                <span>{I18N.cart.subtotal}</span>
                <span className="font-semibold text-[#1A1A1A]">{I18N.formatBDT(cartSubtotal)}</span>
              </div>
              {giftBoxFee > 0 && (
                <div className="flex justify-between text-[#9E2A2B] font-medium">
                  <span>Gift packaging</span>
                  <span>+{I18N.formatBDT(giftBoxFee)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery (Bangladesh)</span>
                <span className="font-semibold text-[#1F6F50]">
                  {deliveryFee === 0 ? 'Free' : I18N.formatBDT(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#1A1A1A]/10 text-sm font-semibold text-[#1A1A1A]">
                <span>{I18N.cart.total}</span>
                <span>{I18N.formatBDT(grandTotal)}</span>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full justify-between"
              onClick={() => {
                onClose();
                onNavigateToCheckout();
              }}
            >
              <span className="inline-flex items-center justify-between w-full gap-4">
                <span className="inline-flex items-center gap-2">
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <span>{I18N.cart.checkoutBtn}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <span>{I18N.formatBDT(grandTotal)}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </span>
            </Button>
          </div>
        )}
      </m.div>
    </div>
  );
};
