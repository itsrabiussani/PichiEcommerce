import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { createPichiPieCheckout } from '../lib/supabase';
import { BD_DIVISIONS, BD_DISTRICTS, BD_UPAZILAS, validateBDPhone } from '../constants/bangladeshData';
import { I18N } from '../constants/i18n';
import { ShieldCheck, Truck, AlertTriangle, ArrowLeft, CheckCircle2, MapPin, Clock, CreditCard, Sparkles, RefreshCw, Lock, UserCheck, Gift, Check, FileText } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

interface CheckoutPageProps {
  onOrderSuccess: (orderId: string, total: number, customerName: string, division: string) => void;
  onNavigateToCart: () => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  onOrderSuccess,
  onNavigateToCart,
}) => {
  const { cartItems, cartSubtotal, clearCart, isGift, giftBoxFee, giftMsg } = useCart();
  const { user, openAuthModal, addOrderToHistory } = useAuth();

  const [formData, setFormData] = useState(() => {
    try {
      const saved = localStorage.getItem('pichipie_saved_user_address');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          name: parsed.name || user?.name || '',
          phone: parsed.phone || user?.phone || '',
          email: parsed.email || user?.email || '',
          division: parsed.division || user?.division || 'Dhaka',
          district: parsed.district || 'Dhaka',
          upazila: parsed.upazila || 'Dhanmondi',
          street_address: parsed.street_address || '',
          postal_code: parsed.postal_code || '1209',
        };
      }
    } catch {}
    return {
      name: user?.name || '',
      phone: user?.phone || '',
      email: user?.email || '',
      division: user?.division || 'Dhaka',
      district: 'Dhaka',
      upazila: 'Dhanmondi',
      street_address: '',
      postal_code: '1209',
    };
  });

  // Auto-save form inputs to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('pichipie_saved_user_address', JSON.stringify(formData));
    } catch {}
  }, [formData]);

  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'Cash on Delivery' | 'bKash' | 'Nagad' | 'Card'>('Cash on Delivery');
  const [paymentTrxId, setPaymentTrxId] = useState('');
  const [paymentPhone, setPaymentPhone] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExp, setCardExp] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Coupon System State
  const [inputCoupon, setInputCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = inputCoupon.trim().toUpperCase();
    if (!code) return;

    if (code === 'EID2026') {
      setAppliedCoupon('EID2026');
      setCouponMsg({ text: '🎉 "EID2026" applied! 15% OFF Subtotal', type: 'success' });
    } else if (code === 'PICHIPIE10') {
      setAppliedCoupon('PICHIPIE10');
      setCouponMsg({ text: '✨ "PICHIPIE10" applied! 10% OFF Subtotal', type: 'success' });
    } else if (code === 'SPECIAL20') {
      setAppliedCoupon('SPECIAL20');
      setCouponMsg({ text: '🔥 "SPECIAL20" applied! 20% OFF Subtotal', type: 'success' });
    } else if (code === 'FREESHIP') {
      setAppliedCoupon('FREESHIP');
      setCouponMsg({ text: '🚚 "FREESHIP" applied! 100% Free Shipping', type: 'success' });
    } else {
      setCouponMsg({ text: 'Invalid coupon code. Try "EID2026", "PICHIPIE10" or "FREESHIP"', type: 'error' });
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setInputCoupon('');
    setCouponMsg(null);
  };

  // Calculate Discounts & Gift Fee
  let couponDiscountBDT = 0;
  if (appliedCoupon === 'EID2026') couponDiscountBDT = Math.round(cartSubtotal * 0.15);
  else if (appliedCoupon === 'PICHIPIE10') couponDiscountBDT = Math.round(cartSubtotal * 0.10);
  else if (appliedCoupon === 'SPECIAL20') couponDiscountBDT = Math.round(cartSubtotal * 0.20);

  const totalGiftBoxFee = isGift ? giftBoxFee : 0;
  const baseDeliveryFee = cartSubtotal >= 2000 ? 0 : 120;
  const deliveryFee = appliedCoupon === 'FREESHIP' ? 0 : baseDeliveryFee;
  const orderTotal = Math.max(0, cartSubtotal + totalGiftBoxFee - couponDiscountBDT + deliveryFee);

  const isDhakaDivision = formData.division === 'Dhaka';
  const deliveryEstimate = isDhakaDivision
    ? '2-3 Days (Inside Dhaka Division)'
    : '3-5 Days (Outside Dhaka / Express Courier)';

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
        <div className="p-8 sm:p-10 bg-slate-900/90 rounded-3xl border border-purple-500/30 shadow-2xl space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 via-purple-600 to-pink-500 p-0.5 shadow-xl mx-auto">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Lock className="w-8 h-8 text-pink-400" />
            </div>
          </div>

          <h2 className="text-2xl font-black text-white">Sign In Required to Place Order</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            To complete your Cash on Delivery checkout and track your parcel delivery across Bangladesh, please sign in or register with your email and mobile phone number.
          </p>

          <Button
            variant="primary"
            size="lg"
            onClick={() => openAuthModal('signin')}
            className="w-full shadow-xl shadow-purple-600/30 cursor-pointer font-black"
          >
            <span>Sign In / Register Account</span>
            <Lock className="w-4 h-4 text-cyan-300" />
          </Button>

          <button
            onClick={onNavigateToCart}
            className="text-xs font-bold text-slate-400 hover:text-white cursor-pointer block mx-auto pt-2"
          >
            ← Return to Shopping Cart
          </button>
        </div>
      </div>
    );
  }

  const handleDivisionChange = (div: string) => {
    const districts = BD_DISTRICTS[div] || [];
    const firstDist = districts[0] || '';
    const upazilas = BD_UPAZILAS[firstDist] || ['Sadar'];
    setFormData((prev) => ({
      ...prev,
      division: div,
      district: firstDist,
      upazila: upazilas[0] || '',
    }));
  };

  const handleDistrictChange = (dist: string) => {
    const upazilas = BD_UPAZILAS[dist] || ['Sadar'];
    setFormData((prev) => ({
      ...prev,
      district: dist,
      upazila: upazilas[0] || '',
    }));
  };

  const handlePhoneBlur = () => {
    const validation = validateBDPhone(formData.phone);
    if (!validation.isValid) {
      setPhoneError(validation.message || 'Invalid Bangladesh phone number');
    } else {
      setPhoneError(null);
      setFormData((prev) => ({ ...prev, phone: validation.formatted }));
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    // Validate phone number
    const validation = validateBDPhone(formData.phone);
    if (!validation.isValid) {
      setPhoneError(validation.message || 'Invalid Bangladesh phone number');
      setErrorMsg('Please enter a valid 11-digit Bangladesh phone number.');
      return;
    }
    // Payment method validation
    if ((paymentMethod === 'bKash' || paymentMethod === 'Nagad') && !paymentTrxId.trim()) {
      setErrorMsg(`Please enter your 8 to 10 digit ${paymentMethod} Transaction ID (TrxID).`);
      return;
    }

    if (paymentMethod === 'Card' && (!cardNumber.trim() || !cardHolder.trim())) {
      setErrorMsg('Please enter your card number and cardholder name.');
      return;
    }

    setPhoneError(null);
    setErrorMsg(null);
    setSubmitting(true);

    const formattedItems = cartItems.map((item) => ({
      product_id: item.product?.id,
      variant_id: item.variant?.id,
      combo_id: item.combo?.id,
      quantity: item.quantity,
      unit_price: item.combo
        ? item.combo.combo_price
        : item.variant?.price_override ?? item.product?.base_price ?? 0,
    }));

    const result = await createPichiPieCheckout(
      {
        name: formData.name,
        email: formData.email,
        phone: validation.formatted,
        division: formData.division,
        district: formData.district,
        upazila: formData.upazila,
        street_address: formData.street_address,
        postal_code: formData.postal_code,
      },
      formattedItems,
      paymentMethod,
      {
        isGift,
        giftBoxFee: totalGiftBoxFee,
        giftMsg,
        totalAmount: orderTotal,
        paymentTrxId: paymentTrxId.trim(),
        paymentPhone: paymentPhone.trim(),
      }
    );

    setSubmitting(false);

    if (result.success && result.orderId) {
      // Add to user order history
      addOrderToHistory({
        orderId: result.orderId,
        date: new Date().toISOString().split('T')[0],
        total: orderTotal,
        status: 'pending',
        division: formData.division,
        items: cartItems.map(i => ({
          name: i.combo ? i.combo.name : i.product?.name || 'Item',
          price: i.combo ? i.combo.combo_price : (i.variant?.price_override ?? i.product?.base_price ?? 0),
          quantity: i.quantity,
          image: (i.combo ? i.combo.image_url : i.product?.images[0]) || undefined
        }))
      });

      // Trigger Realtime Admin Notification
      try {
        import('../lib/notificationStore').then(({ addAdminNotification }) => {
          addAdminNotification({
            type: 'order',
            title: '📦 New Order Placed!',
            message: `${formData.name} placed Order #${result.orderId} for ৳${orderTotal.toLocaleString('en-BD')}`,
            user_name: formData.name,
            user_email: formData.email,
            link_tab: 'orders',
            target_id: result.orderId,
          });
        });
      } catch (e) {}

      clearCart();
      onOrderSuccess(result.orderId, orderTotal, formData.name, formData.division);
    } else {
      setErrorMsg(result.error || 'Checkout transaction failed. Please check item stock availability.');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="p-8 bg-slate-900 rounded-3xl border border-slate-800 space-y-4">
          <AlertTriangle className="w-12 h-12 text-pink-400 mx-auto" />
          <h2 className="text-2xl font-black text-white">Your cart is empty</h2>
          <p className="text-xs text-slate-400">Add products or combo packages before checking out.</p>
          <button
            onClick={onNavigateToCart}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-black rounded-xl"
          >
            Return to Store
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <button
        onClick={onNavigateToCart}
        className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" /> Return to Cart
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Customer Info Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-8 bg-slate-900/80 rounded-3xl border border-slate-800 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-pink-400 text-xs font-bold">
                <MapPin className="w-4 h-4" />
                <span>Bangladesh Delivery Information</span>
              </div>
              <h2 className="text-2xl font-black text-white mt-1">{I18N.checkout.title}</h2>
              <p className="text-xs text-slate-400 mt-1">{I18N.checkout.subtitle}</p>
            </div>

            {errorMsg && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/50 rounded-2xl flex items-start gap-3 text-xs text-rose-300">
                <AlertTriangle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
                <div>
                  <strong className="font-bold block text-rose-200">Checkout Error</strong>
                  <span>{errorMsg}</span>
                </div>
              </div>
            )}

            <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1.5">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Tariqul Islam"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:border-purple-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1.5">
                    Phone Number (BD +880) *
                  </label>
                  <input
                    required
                    type="tel"
                    placeholder="e.g. 01712345678"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    onBlur={handlePhoneBlur}
                    className={`w-full bg-slate-950 border rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none ${
                      phoneError ? 'border-rose-500' : 'border-slate-800 focus:border-purple-500'
                    }`}
                  />
                  {phoneError && (
                    <span className="text-[11px] font-bold text-rose-400 mt-1 block">
                      {phoneError}
                    </span>
                  )}
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    Phone number is used to match customer orders in Bangladesh.
                  </span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  Email Address <span className="text-slate-500 font-normal">(Optional)</span>
                </label>
                <input
                  type="email"
                  placeholder="e.g. tariqul@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:border-purple-500 focus:outline-none"
                />
              </div>

              {/* Division & District Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1.5">
                    Division *
                  </label>
                  <select
                    value={formData.division}
                    onChange={(e) => handleDivisionChange(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-purple-500 focus:outline-none cursor-pointer"
                  >
                    {BD_DIVISIONS.map((div) => (
                      <option key={div} value={div} className="bg-slate-900">
                        {div}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1.5">
                    District *
                  </label>
                  <select
                    value={formData.district}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-purple-500 focus:outline-none cursor-pointer"
                  >
                    {(BD_DISTRICTS[formData.division] || ['Dhaka']).map((dist) => (
                      <option key={dist} value={dist} className="bg-slate-900">
                        {dist}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1.5">
                    Upazila / Area *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Dhanmondi"
                    value={formData.upazila}
                    onChange={(e) => setFormData({ ...formData, upazila: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-300 block mb-1.5">
                    Street Address & House No *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="House 42, Road 10/A, Area"
                    value={formData.street_address}
                    onChange={(e) => setFormData({ ...formData, street_address: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-purple-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1.5">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    placeholder="1209"
                    value={formData.postal_code}
                    onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-purple-500 focus:outline-none"
                  />
                </div>
              </div>
            </form>
          </div>

          {/* Delivery Timeframe Banner */}
          <div className="p-5 bg-gradient-to-r from-purple-950/40 via-slate-900 to-cyan-950/40 border border-purple-500/30 rounded-3xl flex items-center gap-4 text-xs">
            <Clock className="w-6 h-6 text-cyan-400 shrink-0" />
            <div>
              <span className="font-extrabold text-white block">Delivery Timeframe Estimate</span>
              <span className="text-slate-300">{deliveryEstimate}</span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="p-8 bg-slate-900/80 rounded-3xl border border-slate-800 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white">Select Payment Method</h3>
              <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> 100% Encrypted & Safe
              </span>
            </div>
            
            <div className="space-y-3">
              {/* Cash on Delivery */}
              <div 
                onClick={() => setPaymentMethod('Cash on Delivery')}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  paymentMethod === 'Cash on Delivery'
                    ? 'bg-slate-950 border-pink-500/80 shadow-[0_0_20px_rgba(236,72,153,0.15)]'
                    : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      value="Cash on Delivery"
                      checked={paymentMethod === 'Cash on Delivery'}
                      onChange={() => setPaymentMethod('Cash on Delivery')}
                      className="text-pink-500 focus:ring-pink-500"
                    />
                    <div>
                      <span className="text-xs font-black text-white block">
                        Cash on Delivery (Standard BD)
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Pay cash to courier rider upon parcel delivery
                      </span>
                    </div>
                  </div>
                  <Truck className="w-5 h-5 text-pink-400" />
                </div>
              </div>

              {/* bKash Payment */}
              <div 
                onClick={() => setPaymentMethod('bKash')}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  paymentMethod === 'bKash'
                    ? 'bg-slate-950 border-[#e2136e] shadow-[0_0_20px_rgba(226,19,110,0.2)]'
                    : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      value="bKash"
                      checked={paymentMethod === 'bKash'}
                      onChange={() => setPaymentMethod('bKash')}
                      className="text-pink-500 focus:ring-pink-500"
                    />
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#e2136e] flex items-center justify-center font-black text-white text-[11px]">
                        bK
                      </div>
                      <div>
                        <span className="text-xs font-bold text-white block">bKash Send Money</span>
                        <span className="text-[11px] text-slate-400">Send Money to: <strong className="text-pink-400 font-mono text-xs font-black">01774745666</strong></span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-[#e2136e] bg-[#e2136e]/10 px-2.5 py-1 rounded-full border border-[#e2136e]/30">
                    Send Money Only
                  </span>
                </div>

                {paymentMethod === 'bKash' && (
                  <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-3 animate-in fade-in duration-200">
                    <p className="text-[11px] text-slate-300">
                      1. Open your bKash App or Dial <strong>*247#</strong> ➔ Select <strong>Send Money</strong> to Number: <span className="text-pink-400 font-mono font-black">01774745666</span>. Amount: <strong className="text-white font-mono">{I18N.formatBDT(orderTotal)}</strong>.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">Your bKash Wallet No *</label>
                        <input
                          type="text"
                          placeholder="017XXXXXXXX"
                          value={paymentPhone}
                          onChange={(e) => setPaymentPhone(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-pink-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">bKash Transaction ID (TrxID) *</label>
                        <input
                          type="text"
                          placeholder="e.g. 9H2A7K8L1M"
                          value={paymentTrxId}
                          onChange={(e) => setPaymentTrxId(e.target.value.toUpperCase())}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono uppercase focus:border-pink-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Nagad Payment */}
              <div 
                onClick={() => setPaymentMethod('Nagad')}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  paymentMethod === 'Nagad'
                    ? 'bg-slate-950 border-[#f7941d] shadow-[0_0_20px_rgba(247,148,29,0.2)]'
                    : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      value="Nagad"
                      checked={paymentMethod === 'Nagad'}
                      onChange={() => setPaymentMethod('Nagad')}
                      className="text-amber-500 focus:ring-amber-500"
                    />
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#f7941d] flex items-center justify-center font-black text-white text-[11px]">
                        N
                      </div>
                      <div>
                        <span className="text-xs font-bold text-white block">Nagad Send Money</span>
                        <span className="text-[11px] text-slate-400">Send Money to: <strong className="text-amber-400 font-mono text-xs font-black">01774745666</strong></span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-[#f7941d] bg-[#f7941d]/10 px-2.5 py-1 rounded-full border border-[#f7941d]/30">
                    Send Money Only
                  </span>
                </div>

                {paymentMethod === 'Nagad' && (
                  <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-3 animate-in fade-in duration-200">
                    <p className="text-[11px] text-slate-300">
                      1. Open your Nagad App or Dial <strong>*167#</strong> ➔ Select <strong>Send Money</strong> to Number: <span className="text-amber-400 font-mono font-black">01774745666</span>. Amount: <strong className="text-white font-mono">{I18N.formatBDT(orderTotal)}</strong>.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">Your Nagad Wallet No *</label>
                        <input
                          type="text"
                          placeholder="018XXXXXXXX"
                          value={paymentPhone}
                          onChange={(e) => setPaymentPhone(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">Nagad Transaction ID (TrxID) *</label>
                        <input
                          type="text"
                          placeholder="e.g. 7G9B2K5X8Y"
                          value={paymentTrxId}
                          onChange={(e) => setPaymentTrxId(e.target.value.toUpperCase())}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono uppercase focus:border-amber-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Card Payment */}
              <div 
                onClick={() => setPaymentMethod('Card')}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  paymentMethod === 'Card'
                    ? 'bg-slate-950 border-indigo-500/80 shadow-[0_0_20px_rgba(99,102,241,0.2)]'
                    : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      value="Card"
                      checked={paymentMethod === 'Card'}
                      onChange={() => setPaymentMethod('Card')}
                      className="text-indigo-500 focus:ring-indigo-500"
                    />
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-6 h-6 text-indigo-400" />
                      <div>
                        <span className="text-xs font-bold text-white block">Visa / Mastercard / City Bank Online Gateway</span>
                        <span className="text-[11px] text-slate-400">Instant 3D Secure Credit/Debit Card Checkout</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/30">
                    Visa / MC
                  </span>
                </div>

                {paymentMethod === 'Card' && (
                  <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-3 animate-in fade-in duration-200">
                    <div>
                      <label className="text-[11px] font-bold text-slate-300 block mb-1">Cardholder Name *</label>
                      <input
                        type="text"
                        placeholder="Name printed on card"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-300 block mb-1">Card Number *</label>
                      <input
                        type="text"
                        placeholder="4532 •••• •••• 8912"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">Expiry (MM/YY) *</label>
                        <input
                          type="text"
                          placeholder="12/28"
                          value={cardExp}
                          onChange={(e) => setCardExp(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-300 block mb-1">CVV Security Code *</label>
                        <input
                          type="password"
                          placeholder="•••"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Order Summary */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-8 bg-slate-900/80 rounded-3xl border border-slate-800 space-y-6 sticky top-28">
            <h3 className="text-xl font-black text-white border-b border-slate-800 pb-4">
              Order Summary
            </h3>

            {/* Line Items */}
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {cartItems.map((item, idx) => {
                const isCombo = Boolean(item.combo);
                const name = isCombo ? item.combo!.name : item.product!.name;
                const price = isCombo
                  ? item.combo!.combo_price
                  : item.variant?.price_override ?? item.product!.base_price ?? 0;
                return (
                  <div key={idx} className="flex items-center justify-between text-xs text-slate-300">
                    <div className="flex-1 pr-2 line-clamp-1">
                      <span className="font-bold text-white">{item.quantity}x</span> {name}
                    </div>
                    <span className="font-bold text-white">{I18N.formatBDT(price * item.quantity)}</span>
                  </div>
                );
              })}
            </div>

            {/* Gift Box Preview Line if Active */}
            {isGift && (
              <div className="p-3 bg-pink-500/10 border border-pink-500/30 rounded-2xl space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-pink-300">
                  <span className="flex items-center gap-1.5">
                    <Gift className="w-4 h-4 text-pink-400" />
                    <span>Luxury Gift Packaging Included</span>
                  </span>
                  <span>+{I18N.formatBDT(giftBoxFee)}</span>
                </div>
                {giftMsg && (
                  <p className="text-[11px] text-slate-300 italic line-clamp-2 pl-5">
                    "{giftMsg}"
                  </p>
                )}
              </div>
            )}

            {/* Coupon Code Input & Application UI */}
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span>Promo / Coupon Code</span>
                <span className="text-[10px] text-pink-400 font-extrabold">Try: EID2026</span>
              </label>
              
              {appliedCoupon ? (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/40 rounded-xl flex items-center justify-between text-xs font-bold text-emerald-300">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span>Coupon "{appliedCoupon}" Active</span>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-[11px] text-rose-400 hover:text-white cursor-pointer underline"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter code e.g. EID2026"
                    value={inputCoupon}
                    onChange={(e) => setInputCoupon(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white uppercase tracking-wider focus:outline-none focus:border-pink-500 font-mono"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer shrink-0"
                  >
                    Apply
                  </button>
                </form>
              )}

              {couponMsg && (
                <p className={`text-[11px] font-bold ${couponMsg.type === 'success' ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {couponMsg.text}
                </p>
              )}
            </div>

            {/* Cost Breakdown */}
            <div className="pt-4 border-t border-slate-800 space-y-2.5 text-xs text-slate-400">
              <div className="flex justify-between">
                <span>Cart Items Subtotal</span>
                <span className="font-bold text-white">{I18N.formatBDT(cartSubtotal)}</span>
              </div>

              {isGift && giftBoxFee > 0 && (
                <div className="flex justify-between text-pink-400 font-bold">
                  <span className="flex items-center gap-1">
                    <Gift className="w-3.5 h-3.5" />
                    <span>Gift Box & Card</span>
                  </span>
                  <span>+{I18N.formatBDT(giftBoxFee)}</span>
                </div>
              )}

              {couponDiscountBDT > 0 && (
                <div className="flex justify-between text-emerald-400 font-bold">
                  <span>Coupon Discount ({appliedCoupon})</span>
                  <span>-{I18N.formatBDT(couponDiscountBDT)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Delivery ({formData.division})</span>
                <span className="font-bold text-emerald-400">
                  {deliveryFee === 0 ? 'FREE' : I18N.formatBDT(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-slate-800 text-base font-black text-white">
                <span>Total Amount</span>
                <span className="text-gradient-neon">{I18N.formatBDT(orderTotal)}</span>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="w-full shadow-[0_0_35px_rgba(236,72,153,0.4)] font-black text-xs sm:text-sm py-4 cursor-pointer"
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <RefreshCw className="w-5 h-5 animate-spin text-cyan-300" />
                  <span>Processing Your Order...</span>
                </span>
              ) : (
                <div className="flex items-center justify-between w-full">
                  <span className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-cyan-300" />
                    <span>Place Order via {paymentMethod}</span>
                  </span>
                  <span className="bg-white/20 text-white font-mono px-3 py-1 rounded-full text-xs font-black shadow-inner">
                    {I18N.formatBDT(orderTotal)}
                  </span>
                </div>
              )}
            </Button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 text-center">
              <ShieldCheck className="w-4 h-4 text-purple-400" />
              <span>Safe & Verified Order Processing across Bangladesh</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
