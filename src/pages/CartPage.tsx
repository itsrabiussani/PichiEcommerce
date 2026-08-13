import React from 'react';
import { useCart } from '../context/CartContext';
import { I18N } from '../constants/i18n';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, Gift } from 'lucide-react';

interface CartPageProps {
  onNavigateToCheckout: () => void;
  onNavigateToCatalog: () => void;
}

export const CartPage: React.FC<CartPageProps> = ({
  onNavigateToCheckout,
  onNavigateToCatalog,
}) => {
  const { cartItems, updateQuantity, removeFromCart, cartSubtotal } = useCart();

  const deliveryFee = cartSubtotal >= 2000 ? 0 : 120;
  const grandTotal = cartSubtotal + deliveryFee;

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="p-10 bg-slate-900/80 rounded-3xl border border-slate-800 space-y-4">
          <ShoppingBag className="w-16 h-16 stroke-1 text-slate-600 mx-auto" />
          <h2 className="text-2xl font-black text-white">{I18N.cart.emptyTitle}</h2>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">{I18N.cart.emptyDesc}</p>
          <button
            onClick={onNavigateToCatalog}
            className="px-6 py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-black rounded-2xl shadow-lg shadow-purple-600/30"
          >
            Start Shopping Catalog
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <h1 className="text-3xl font-black text-white">{I18N.cart.title}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Cart Line Items */}
        <div className="lg:col-span-8 space-y-4">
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
              <div
                key={idx}
                className="p-5 bg-slate-900/80 rounded-3xl border border-slate-800 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={image || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'}
                    alt={name}
                    className="w-20 h-20 rounded-2xl object-cover bg-slate-950 border border-slate-800"
                  />
                  <div>
                    <h3 className="text-sm font-black text-white">{name}</h3>
                    {isCombo ? (
                      <span className="text-xs font-bold text-pink-400 flex items-center gap-1 mt-0.5">
                        <Gift className="w-3.5 h-3.5 text-cyan-400" /> Combo Package
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400 block mt-0.5">{attributesStr || 'Standard SKU'}</span>
                    )}
                    <div className="text-sm font-black text-white text-gradient-neon mt-2">
                      {I18N.formatBDT(price)} x {item.quantity} = {I18N.formatBDT(price * item.quantity)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl">
                    <button
                      onClick={() => updateQuantity(idx, -1)}
                      className="px-3 py-1.5 text-slate-400 hover:text-white"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 py-1.5 text-xs font-bold text-white min-w-[1.5rem] text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(idx, 1)}
                      className="px-3 py-1.5 text-slate-400 hover:text-white"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => removeFromCart(idx)}
                    className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Side */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-8 bg-slate-900/80 rounded-3xl border border-slate-800 space-y-4 sticky top-28">
            <h3 className="text-lg font-black text-white border-b border-slate-800 pb-4">
              Cart Summary
            </h3>

            <div className="space-y-2 text-xs text-slate-400">
              <div className="flex justify-between">
                <span>Subtotal BDT</span>
                <span className="font-bold text-white">{I18N.formatBDT(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery (Inside BD)</span>
                <span className="font-bold text-emerald-400">
                  {deliveryFee === 0 ? 'FREE' : I18N.formatBDT(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-slate-800 text-base font-black text-white">
                <span>Total Amount</span>
                <span className="text-gradient-neon">{I18N.formatBDT(grandTotal)}</span>
              </div>
            </div>

            <button
              onClick={onNavigateToCheckout}
              className="w-full py-4 bg-gradient-to-r from-cyan-500 via-purple-600 to-pink-600 hover:from-cyan-400 hover:to-pink-500 text-white font-extrabold rounded-2xl text-sm shadow-xl shadow-purple-600/30 transition-all flex items-center justify-center gap-2"
            >
              <span>{I18N.cart.checkoutBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
