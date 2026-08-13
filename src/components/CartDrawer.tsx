import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { I18N } from '../constants/i18n';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag, Gift, Sparkles, ShieldCheck, Truck, RefreshCw, Zap, Lock } from 'lucide-react';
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
    setGiftMsg
  } = useCart();

  if (!isOpen) return null;

  const freeDeliveryThreshold = 2000;
  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - cartSubtotal);
  const deliveryProgressPct = Math.min(100, Math.round((cartSubtotal / freeDeliveryThreshold) * 100));

  // Dynamic Smart Cross-Sell Engine: detects items in cart and recommends matching items!
  const getSmartRecommendations = () => {
    const hasSaree = cartItems.some(i => i.product?.category_id === 'sub-11' || i.combo?.included_items?.some(x => x.toLowerCase().includes('saree')));
    const hasCosmetics = cartItems.some(i => i.product?.category_id === 'sub-13' || i.product?.category_id === 'sub-14' || i.product?.category_id === 'sub-15');
    const hasMens = cartItems.some(i => i.product?.category_id === 'sub-21' || i.product?.category_id === 'sub-22' || i.product?.category_id === 'sub-23');
    const hasTech = cartItems.some(i => i.product?.category_id?.includes('sub-3'));

    if (hasSaree) {
      return [
        {
          id: 'p-3',
          name: '24-Pcs Reshmi Crimson Glass Churi Set',
          reason: '🌸 Perfect match for your Saree',
          price: 350,
          image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
          catId: 'sub-12'
        },
        {
          id: 'p-4',
          name: 'Matte Velvet Liquid Lipstick',
          reason: '💄 Festive Makeup Finish',
          price: 380,
          image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80',
          catId: 'sub-13'
        }
      ];
    }

    if (hasCosmetics) {
      return [
        {
          id: 'p-5',
          name: 'Jet Black Waterproof Gel Eyeliner Pen',
          reason: '👁️ Complements your Makeup',
          price: 290,
          image: 'https://images.unsplash.com/photo-1631214524020-7e18db9a8f92?auto=format&fit=crop&w=800&q=80',
          catId: 'sub-14'
        },
        {
          id: 'p-3',
          name: '24-Pcs Reshmi Crimson Glass Churi Set',
          reason: '✨ Match with Festive Look',
          price: 350,
          image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
          catId: 'sub-12'
        }
      ];
    }

    if (hasMens) {
      return [
        {
          id: 'p-7',
          name: 'Full-Grain Genuine Leather Formal Belt',
          reason: '👔 Essential Executive Pair',
          price: 750,
          image: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=800&q=80',
          catId: 'sub-23'
        },
        {
          id: 'p-8',
          name: 'Polarized UV400 Sunglasses',
          reason: '🕶️ Complete Executive Look',
          price: 950,
          image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80',
          catId: 'sub-24'
        }
      ];
    }

    if (hasTech) {
      return [
        {
          id: 'p-9',
          name: '4000mAh Silent Rechargeable Desk Fan',
          reason: '⚡ Pair with your Charger',
          price: 1250,
          image: 'https://images.unsplash.com/photo-1618941721653-968944510006?auto=format&fit=crop&w=800&q=80',
          catId: 'sub-32'
        },
        {
          id: 'p-10',
          name: 'Solar Outdoor Waterproof Motion Light',
          reason: '💡 Smart Energy Add-On',
          price: 680,
          image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
          catId: 'sub-33'
        }
      ];
    }

    // Default curated cross-sells
    return [
      {
        id: 'p-3',
        name: 'Crimson Glass Churi Set (24 Pcs)',
        reason: '🔥 Top Trending BD Accessory',
        price: 350,
        image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
        catId: 'sub-12'
      },
      {
        id: 'p-4',
        name: 'Matte Velvet Liquid Lipstick',
        reason: '💄 16hr Transfer-Proof Best Seller',
        price: 380,
        image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80',
        catId: 'sub-13'
      }
    ];
  };

  const smartRecommendations = getSmartRecommendations();

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex">
      
      {/* Background Overlay Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Left Glassmorphic Summary & Smart Recommendations Panel (Desktop) */}
      <div className="relative z-10 hidden md:flex flex-col justify-between p-8 max-w-lg w-full bg-slate-950/40 border-r border-white/10 backdrop-blur-xl pointer-events-auto">
        <div className="space-y-6">
          
          {/* Header & Brand */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-pink-500 p-0.5 shadow-md">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-pink-400" />
                </div>
              </div>
              <span className="text-base font-black text-white">
                Pichi<span className="text-gradient-neon">Pie Perks</span>
              </span>
            </div>
            <span className="text-[10px] font-bold text-cyan-400 bg-cyan-950/80 border border-cyan-500/30 px-2.5 py-1 rounded-full">
              BD EXPRESS CART
            </span>
          </div>

          {/* Dynamic Free Delivery Progress Bar */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-purple-500/30 space-y-2 shadow-xl">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-white flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-cyan-400" />
                <span>Express Delivery status</span>
              </span>
              <span className="text-emerald-400 font-black">
                {remainingForFreeDelivery === 0 ? 'FREE DELIVERY UNLOCKED! 🎉' : `Add ${I18N.formatBDT(remainingForFreeDelivery)} more`}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 rounded-full transition-all duration-500"
                style={{ width: `${deliveryProgressPct}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400">
              Orders over {I18N.formatBDT(2000)} qualify for 100% Free Home Delivery across all 8 Divisions.
            </p>
          </div>

          {/* Dynamic Cart-Aware Recommended Add-Ons */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>Pairs Perfectly With Your Cart:</span>
              </h4>
              <span className="text-[10px] font-bold text-pink-400 animate-pulse">Smart Match</span>
            </div>

            <div className="space-y-2.5">
              {smartRecommendations.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl bg-slate-900/90 border border-purple-500/30 flex items-center justify-between gap-3 shadow-md hover:border-pink-500/60 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="w-12 h-12 rounded-xl object-cover border border-slate-800 shrink-0" />
                    <div>
                      <span className="text-[9px] font-black text-cyan-300 block">{item.reason}</span>
                      <h5 className="text-xs font-bold text-white line-clamp-1">{item.name}</h5>
                      <span className="text-xs font-black text-pink-400">{I18N.formatBDT(item.price)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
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
                          variants: [{ id: `v-${item.id}`, product_id: item.id, sku: item.id, attributes: {}, price_override: null, stock_qty: 20, created_at: new Date().toISOString() }]
                        },
                        { id: `v-${item.id}`, product_id: item.id, sku: item.id, attributes: {}, price_override: null, stock_qty: 20, created_at: new Date().toISOString() },
                        1
                      );
                    }}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-[11px] font-black shadow-md transition-all cursor-pointer shrink-0 active:scale-95"
                  >
                    + Add
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Guarantees Strip */}
        <div className="grid grid-cols-2 gap-3 pt-6 border-t border-slate-800 text-[11px] font-bold text-slate-300">
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>100% Genuine BD Stock</span>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
            <RefreshCw className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>7-Day Easy Exchange</span>
          </div>
        </div>
      </div>

      {/* Right Slide-Over Drawer Container */}
      <div className="relative z-20 flex-1 flex justify-end">
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="w-full max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col justify-between"
        >
          
          {/* Header */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-pink-400" />
              <h2 className="text-lg font-black text-white">{I18N.cart.title} ({cartCount})</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List with AnimatePresence */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {cartItems.length === 0 ? (
              <div className="text-center py-16 text-slate-400 space-y-3">
                <ShoppingBag className="w-12 h-12 stroke-1 text-slate-600 mx-auto" />
                <p className="text-sm font-bold text-white">{I18N.cart.emptyTitle}</p>
                <p className="text-xs text-slate-400">{I18N.cart.emptyDesc}</p>
              </div>
            ) : (
              <AnimatePresence>
                {cartItems.map((item, idx) => {
                  const isCombo = Boolean(item.combo);
                  const name = isCombo ? item.combo!.name : item.product!.name;
                  const price = isCombo
                    ? item.combo!.combo_price
                    : item.variant?.price_override ?? item.product!.base_price ?? 0;
                  const image = isCombo
                    ? item.combo!.image_url
                    : item.product?.images[0];
                  const attributesStr =
                    !isCombo && item.variant
                      ? Object.entries(item.variant.attributes)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(' | ')
                      : '';

                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -100, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800/80 flex gap-4 relative group overflow-hidden"
                    >
                      <img
                        src={image || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'}
                        alt={name}
                        className="w-16 h-16 rounded-xl object-cover bg-slate-900 border border-slate-800 shrink-0"
                      />

                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold text-white line-clamp-1 pr-6">
                              {name}
                            </h4>
                            <button
                              onClick={() => removeFromCart(idx)}
                              className="text-slate-500 hover:text-rose-400 transition-colors absolute top-4 right-4 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          {isCombo ? (
                            <div className="text-[11px] font-bold text-pink-400 flex items-center gap-1 mt-0.5">
                              <Gift className="w-3 h-3 text-cyan-400" /> Combo Package
                            </div>
                          ) : (
                            attributesStr && (
                              <p className="text-[11px] text-slate-400 mt-0.5">{attributesStr}</p>
                            )
                          )}
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <span className="text-sm font-black text-white text-gradient-neon">
                            {I18N.formatBDT(price * item.quantity)}
                          </span>

                          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg">
                            <button
                              onClick={() => updateQuantity(idx, -1)}
                              className="p-1 text-slate-400 hover:text-white cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-bold text-white">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(idx, 1)}
                              className="p-1 text-slate-400 hover:text-white cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>

          {/* Footer Summary */}
          {cartItems.length > 0 && (
            <div className="p-6 bg-slate-950/80 border-t border-slate-800 space-y-4">
              {/* Gift & Packaging Custom Options */}
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-purple-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-white flex items-center gap-1.5">
                    <Gift className="w-4 h-4 text-pink-400" /> Order Purpose:
                  </span>
                  <div className="flex items-center bg-slate-950 border border-slate-800 p-0.5 rounded-xl text-[10px] font-black">
                    <button
                      type="button"
                      onClick={() => setIsGift(false)}
                      className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        !isGift ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      For Myself 🙋‍♂️
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsGift(true)}
                      className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        isGift ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Send as a Gift 🎁
                    </button>
                  </div>
                </div>

                {/* Gift Box Options */}
                {isGift && (
                  <div className="space-y-2 pt-2 border-t border-slate-800/80">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Select Gift Box Packaging:</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setGiftBoxFee(0)}
                        className={`p-2 rounded-xl border text-[10px] font-bold text-center transition-all cursor-pointer ${
                          giftBoxFee === 0
                            ? 'bg-purple-600/30 border-purple-500 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <span className="block font-black">Standard</span>
                        <span className="text-[9px] text-emerald-400">FREE</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setGiftBoxFee(50)}
                        className={`p-2 rounded-xl border text-[10px] font-bold text-center transition-all cursor-pointer ${
                          giftBoxFee === 50
                            ? 'bg-pink-600/30 border-pink-500 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <span className="block font-black">Ribbon Box</span>
                        <span className="text-[9px] text-pink-300">+৳50</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setGiftBoxFee(150)}
                        className={`p-2 rounded-xl border text-[10px] font-bold text-center transition-all cursor-pointer ${
                          giftBoxFee === 150
                            ? 'bg-amber-600/30 border-amber-500 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <span className="block font-black">Luxury Velvet</span>
                        <span className="text-[9px] text-amber-300">+৳150</span>
                      </button>
                    </div>

                    {/* Custom Gift Greeting Card Message */}
                    <div className="pt-1">
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Custom Greeting Card Message (Optional):</label>
                      <textarea
                        rows={2}
                        placeholder="Write a warm personalized message to be printed on the gift card..."
                        value={giftMsg}
                        onChange={(e) => setGiftMsg(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex justify-between">
                  <span>{I18N.cart.subtotal}</span>
                  <span className="font-bold text-white">{I18N.formatBDT(cartSubtotal)}</span>
                </div>
                {giftBoxFee > 0 && (
                  <div className="flex justify-between text-pink-400 font-bold">
                    <span>Gift Packaging Fee</span>
                    <span>+{I18N.formatBDT(giftBoxFee)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery (Inside BD)</span>
                  <span className="font-bold text-emerald-400">
                    {cartSubtotal >= 2000 ? 'FREE' : '৳120'}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-800 text-sm font-black text-white">
                  <span>{I18N.cart.total}</span>
                  <span className="text-gradient-neon">
                    {I18N.formatBDT(cartSubtotal + giftBoxFee + (cartSubtotal >= 2000 ? 0 : 120))}
                  </span>
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                className="w-full shadow-[0_0_30px_rgba(236,72,153,0.35)] font-black text-sm cursor-pointer"
                onClick={() => {
                  onClose();
                  onNavigateToCheckout();
                }}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-cyan-300" />
                    <span>{I18N.cart.checkoutBtn}</span>
                  </span>
                  <span className="bg-white/20 text-white font-mono px-3 py-1 rounded-full text-xs font-black shadow-inner flex items-center gap-1.5">
                    {I18N.formatBDT(cartSubtotal >= 2000 ? cartSubtotal : cartSubtotal + 120)}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Button>
            </div>
          )}
        </motion.div>
      </div>

    </div>
  );
};
