import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { createPichiPieCheckout } from '../lib/supabase';
import { addAdminNotification } from '../lib/notificationStore';
import {
  BD_DIVISIONS,
  BD_DISTRICTS,
  BD_UPAZILAS,
  validateBDPhone,
} from '../constants/bangladeshData';
import { I18N } from '../constants/i18n';
import {
  ShieldCheck,
  Truck,
  AlertTriangle,
  ArrowLeft,
  MapPin,
  Clock,
  CreditCard,
  RefreshCw,
  Lock,
  Gift,
} from 'lucide-react';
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

  useEffect(() => {
    try {
      localStorage.setItem('pichipie_saved_user_address', JSON.stringify(formData));
    } catch {}
  }, [formData]);

  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'Cash on Delivery' | 'bKash' | 'Nagad' | 'Card'>(
    'Cash on Delivery'
  );
  const [paymentTrxId, setPaymentTrxId] = useState('');
  const [paymentPhone, setPaymentPhone] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExp, setCardExp] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [inputCoupon, setInputCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(
    null
  );

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = inputCoupon.trim().toUpperCase();
    if (!code) return;

    if (code === 'EID2026') {
      setAppliedCoupon('EID2026');
      setCouponMsg({ text: 'EID2026 applied: 15% off subtotal', type: 'success' });
    } else if (code === 'PICHIPIE10') {
      setAppliedCoupon('PICHIPIE10');
      setCouponMsg({ text: 'PICHIPIE10 applied: 10% off subtotal', type: 'success' });
    } else if (code === 'SPECIAL20') {
      setAppliedCoupon('SPECIAL20');
      setCouponMsg({ text: 'SPECIAL20 applied: 20% off subtotal', type: 'success' });
    } else if (code === 'FREESHIP') {
      setAppliedCoupon('FREESHIP');
      setCouponMsg({ text: 'FREESHIP applied: free delivery', type: 'success' });
    } else {
      setCouponMsg({
        text: 'Invalid code. Try EID2026, PICHIPIE10, or FREESHIP.',
        type: 'error',
      });
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setInputCoupon('');
    setCouponMsg(null);
  };

  let couponDiscountBDT = 0;
  if (appliedCoupon === 'EID2026') couponDiscountBDT = Math.round(cartSubtotal * 0.15);
  else if (appliedCoupon === 'PICHIPIE10') couponDiscountBDT = Math.round(cartSubtotal * 0.1);
  else if (appliedCoupon === 'SPECIAL20') couponDiscountBDT = Math.round(cartSubtotal * 0.2);

  const totalGiftBoxFee = isGift ? giftBoxFee : 0;
  const baseDeliveryFee = cartSubtotal >= 2000 ? 0 : 120;
  const deliveryFee = appliedCoupon === 'FREESHIP' ? 0 : baseDeliveryFee;
  const orderTotal = Math.max(0, cartSubtotal + totalGiftBoxFee - couponDiscountBDT + deliveryFee);

  const isDhakaDivision = formData.division === 'Dhaka';
  const deliveryEstimate = isDhakaDivision
    ? '2–3 business days (Dhaka Division)'
    : '3–5 business days (Nationwide Express)';

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="p-8 sm:p-10 bg-white rounded-2xl border border-[#1A1A1A]/12 space-y-5">
          <div className="w-12 h-12 rounded-xl bg-[#F3EFE8] border border-[#1A1A1A]/10 mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5 text-[#9E2A2B]" />
          </div>

          <h2 className="font-serif text-2xl font-semibold text-[#1A1A1A]">Sign in to checkout</h2>
          <p className="text-xs text-[#4A4742] leading-relaxed">
            Sign in or register with your email and Bangladesh mobile number to complete Cash on Delivery checkout and track parcels.
          </p>

          <Button
            variant="primary"
            size="lg"
            onClick={() => openAuthModal('signin')}
            className="w-full"
            icon={<Lock className="w-4 h-4" />}
          >
            Sign In / Register
          </Button>

          <button
            type="button"
            onClick={onNavigateToCart}
            className="text-xs font-medium text-[#767168] hover:text-[#1A1A1A] cursor-pointer block mx-auto"
          >
            Return to Shopping Bag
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

    const validation = validateBDPhone(formData.phone);
    if (!validation.isValid) {
      setPhoneError(validation.message || 'Invalid Bangladesh phone number');
      setErrorMsg('Please enter a valid 11-digit Bangladesh mobile number.');
      return;
    }

    if ((paymentMethod === 'bKash' || paymentMethod === 'Nagad') && !paymentTrxId.trim()) {
      setErrorMsg(`Please enter your ${paymentMethod} Transaction ID (TrxID).`);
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
      addOrderToHistory({
        orderId: result.orderId,
        date: new Date().toISOString().split('T')[0],
        total: orderTotal,
        status: 'pending',
        division: formData.division,
        items: cartItems.map((i) => ({
          name: i.combo ? i.combo.name : i.product?.name || 'Item',
          price: i.combo
            ? i.combo.combo_price
            : i.variant?.price_override ?? i.product?.base_price ?? 0,
          quantity: i.quantity,
          image: (i.combo ? i.combo.image_url : i.product?.images[0]) || undefined,
        })),
      });

      try {
        addAdminNotification({
          type: 'order',
          title: 'New Order Placed',
          message: `${formData.name} placed Order #${result.orderId} for ৳${orderTotal.toLocaleString('en-BD')}`,
          user_name: formData.name,
          user_email: formData.email,
          link_tab: 'orders',
          target_id: result.orderId,
        });
      } catch {}

      clearCart();
      onOrderSuccess(result.orderId, orderTotal, formData.name, formData.division);
    } else {
      setErrorMsg(result.error || 'Checkout failed. Please check item availability.');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="p-8 bg-white rounded-2xl border border-[#1A1A1A]/12 space-y-4">
          <AlertTriangle className="w-10 h-10 text-[#9E2A2B] mx-auto" />
          <h2 className="font-serif text-2xl font-semibold text-[#1A1A1A]">Your bag is empty</h2>
          <p className="text-xs text-[#4A4742]">Add items or combo sets before proceeding to checkout.</p>
          <Button variant="primary" size="md" onClick={onNavigateToCart}>
            Return to Bag
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <button
        type="button"
        onClick={onNavigateToCart}
        className="text-xs font-medium text-[#4A4742] hover:text-[#1A1A1A] inline-flex items-center gap-1.5 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Bag</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Delivery & Payment */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 sm:p-8 bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[#9E2A2B] text-xs font-semibold">
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>Bangladesh Delivery Details</span>
              </span>
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1A1A1A] mt-1">
                {I18N.checkout.title}
              </h1>
              <p className="text-xs text-[#4A4742] mt-1">{I18N.checkout.subtitle}</p>
            </div>

            {errorMsg && (
              <div className="p-4 bg-[#FEF2F2] border border-[#B91C1C]/25 rounded-xl flex items-start gap-3 text-xs text-[#B91C1C]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold block">Checkout Error</strong>
                  <span>{errorMsg}</span>
                </div>
              </div>
            )}

            <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-[#1A1A1A] block mb-1.5">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Tariqul Islam"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3.5 py-2.5 text-xs text-[#1A1A1A] placeholder-[#767168] focus:border-[#9E2A2B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[#1A1A1A] block mb-1.5">
                    Mobile Number (BD +880)
                  </label>
                  <input
                    required
                    type="tel"
                    placeholder="01712345678"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    onBlur={handlePhoneBlur}
                    className={`w-full bg-[#FAF8F5] border rounded-xl px-3.5 py-2.5 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none font-mono ${
                      phoneError ? 'border-[#B91C1C]' : 'border-[#1A1A1A]/15 focus:border-[#9E2A2B]'
                    }`}
                  />
                  {phoneError && (
                    <span className="text-[11px] font-medium text-[#B91C1C] mt-1 block">
                      {phoneError}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#1A1A1A] block mb-1.5">
                  Email Address <span className="text-[#767168] font-normal">(Optional)</span>
                </label>
                <input
                  type="email"
                  placeholder="tariqul@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3.5 py-2.5 text-xs text-[#1A1A1A] placeholder-[#767168] focus:border-[#9E2A2B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-medium text-[#1A1A1A] block mb-1.5">
                    Division
                  </label>
                  <select
                    value={formData.division}
                    onChange={(e) => handleDivisionChange(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3 py-2.5 text-xs text-[#1A1A1A] focus:border-[#9E2A2B] focus:outline-none cursor-pointer"
                  >
                    {BD_DIVISIONS.map((div) => (
                      <option key={div} value={div}>
                        {div}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#1A1A1A] block mb-1.5">
                    District
                  </label>
                  <select
                    value={formData.district}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3 py-2.5 text-xs text-[#1A1A1A] focus:border-[#9E2A2B] focus:outline-none cursor-pointer"
                  >
                    {(BD_DISTRICTS[formData.division] || ['Dhaka']).map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#1A1A1A] block mb-1.5">
                    Upazila / Area
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Dhanmondi"
                    value={formData.upazila}
                    onChange={(e) => setFormData({ ...formData, upazila: e.target.value })}
                    className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3.5 py-2.5 text-xs text-[#1A1A1A] focus:border-[#9E2A2B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-[#1A1A1A] block mb-1.5">
                    Street Address &amp; House No
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="House 42, Road 10/A, Area"
                    value={formData.street_address}
                    onChange={(e) => setFormData({ ...formData, street_address: e.target.value })}
                    className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3.5 py-2.5 text-xs text-[#1A1A1A] focus:border-[#9E2A2B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[#1A1A1A] block mb-1.5">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    placeholder="1209"
                    value={formData.postal_code}
                    onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
                    className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3.5 py-2.5 text-xs text-[#1A1A1A] focus:border-[#9E2A2B] focus:outline-none font-mono"
                  />
                </div>
              </div>
            </form>
          </div>

          <div className="p-4 bg-[#F3EFE8] border border-[#1A1A1A]/10 rounded-xl flex items-center gap-3 text-xs">
            <Clock className="w-4 h-4 text-[#9E2A2B] shrink-0" aria-hidden="true" />
            <div>
              <span className="font-semibold text-[#1A1A1A] block">Estimated Delivery</span>
              <span className="text-[#4A4742]">{deliveryEstimate}</span>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="p-6 sm:p-8 bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-[#1A1A1A]">Payment Method</h2>
              <span className="text-[11px] font-medium text-[#1F6F50] bg-[#EDF7F2] border border-[#1F6F50]/20 px-3 py-1 rounded-full inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Verified Checkout</span>
              </span>
            </div>

            <div className="space-y-3">
              {/* Cash on Delivery */}
              <div
                onClick={() => setPaymentMethod('Cash on Delivery')}
                className={`p-4 rounded-xl border transition-colors cursor-pointer ${
                  paymentMethod === 'Cash on Delivery'
                    ? 'bg-[#FAF8F5] border-[#9E2A2B]'
                    : 'bg-white border-[#1A1A1A]/12 hover:border-[#1A1A1A]/25'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'Cash on Delivery'}
                      onChange={() => setPaymentMethod('Cash on Delivery')}
                      className="accent-[#9E2A2B]"
                    />
                    <div>
                      <span className="text-xs font-semibold text-[#1A1A1A] block">
                        Cash on Delivery
                      </span>
                      <span className="text-[11px] text-[#767168]">
                        Pay in cash when your parcel arrives
                      </span>
                    </div>
                  </div>
                  <Truck className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
                </div>
              </div>

              {/* bKash */}
              <div
                onClick={() => setPaymentMethod('bKash')}
                className={`p-4 rounded-xl border transition-colors cursor-pointer ${
                  paymentMethod === 'bKash'
                    ? 'bg-[#FAF8F5] border-[#e2136e]'
                    : 'bg-white border-[#1A1A1A]/12 hover:border-[#1A1A1A]/25'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'bKash'}
                      onChange={() => setPaymentMethod('bKash')}
                      className="accent-[#e2136e]"
                    />
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-md bg-[#e2136e] flex items-center justify-center font-bold text-white text-[11px]">
                        bK
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-[#1A1A1A] block">
                          bKash Send Money
                        </span>
                        <span className="text-[11px] text-[#767168]">
                          Account: <strong className="font-mono text-[#1A1A1A]">01774745666</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {paymentMethod === 'bKash' && (
                  <div className="mt-4 pt-3 border-t border-[#1A1A1A]/10 space-y-3">
                    <p className="text-[11px] text-[#4A4742]">
                      Send <strong className="font-mono text-[#1A1A1A]">{I18N.formatBDT(orderTotal)}</strong> via bKash Send Money to{' '}
                      <strong className="font-mono text-[#1A1A1A]">01774745666</strong>, then enter your TrxID below.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Sender bKash Wallet (017...)"
                        value={paymentPhone}
                        onChange={(e) => setPaymentPhone(e.target.value)}
                        className="w-full bg-white border border-[#1A1A1A]/15 rounded-lg px-3 py-2 text-xs text-[#1A1A1A] focus:border-[#e2136e] focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Transaction ID (TrxID)"
                        value={paymentTrxId}
                        onChange={(e) => setPaymentTrxId(e.target.value.toUpperCase())}
                        className="w-full bg-white border border-[#1A1A1A]/15 rounded-lg px-3 py-2 text-xs text-[#1A1A1A] font-mono uppercase focus:border-[#e2136e] focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Nagad */}
              <div
                onClick={() => setPaymentMethod('Nagad')}
                className={`p-4 rounded-xl border transition-colors cursor-pointer ${
                  paymentMethod === 'Nagad'
                    ? 'bg-[#FAF8F5] border-[#d97706]'
                    : 'bg-white border-[#1A1A1A]/12 hover:border-[#1A1A1A]/25'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'Nagad'}
                      onChange={() => setPaymentMethod('Nagad')}
                      className="accent-[#d97706]"
                    />
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-md bg-[#f7941d] flex items-center justify-center font-bold text-white text-[11px]">
                        N
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-[#1A1A1A] block">
                          Nagad Send Money
                        </span>
                        <span className="text-[11px] text-[#767168]">
                          Account: <strong className="font-mono text-[#1A1A1A]">01774745666</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {paymentMethod === 'Nagad' && (
                  <div className="mt-4 pt-3 border-t border-[#1A1A1A]/10 space-y-3">
                    <p className="text-[11px] text-[#4A4742]">
                      Send <strong className="font-mono text-[#1A1A1A]">{I18N.formatBDT(orderTotal)}</strong> via Nagad Send Money to{' '}
                      <strong className="font-mono text-[#1A1A1A]">01774745666</strong>, then enter your TrxID below.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Sender Nagad Wallet (018...)"
                        value={paymentPhone}
                        onChange={(e) => setPaymentPhone(e.target.value)}
                        className="w-full bg-white border border-[#1A1A1A]/15 rounded-lg px-3 py-2 text-xs text-[#1A1A1A] focus:border-[#d97706] focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Transaction ID (TrxID)"
                        value={paymentTrxId}
                        onChange={(e) => setPaymentTrxId(e.target.value.toUpperCase())}
                        className="w-full bg-white border border-[#1A1A1A]/15 rounded-lg px-3 py-2 text-xs text-[#1A1A1A] font-mono uppercase focus:border-[#d97706] focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Card */}
              <div
                onClick={() => setPaymentMethod('Card')}
                className={`p-4 rounded-xl border transition-colors cursor-pointer ${
                  paymentMethod === 'Card'
                    ? 'bg-[#FAF8F5] border-[#1A1A1A]'
                    : 'bg-white border-[#1A1A1A]/12 hover:border-[#1A1A1A]/25'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'Card'}
                      onChange={() => setPaymentMethod('Card')}
                      className="accent-[#1A1A1A]"
                    />
                    <div className="flex items-center gap-2.5">
                      <CreditCard className="w-5 h-5 text-[#4A4742]" aria-hidden="true" />
                      <div>
                        <span className="text-xs font-semibold text-[#1A1A1A] block">
                          Visa / Mastercard
                        </span>
                        <span className="text-[11px] text-[#767168]">
                          Credit or debit card payment
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {paymentMethod === 'Card' && (
                  <div className="mt-4 pt-3 border-t border-[#1A1A1A]/10 space-y-3">
                    <input
                      type="text"
                      placeholder="Cardholder Name"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      className="w-full bg-white border border-[#1A1A1A]/15 rounded-lg px-3 py-2 text-xs text-[#1A1A1A] focus:border-[#1A1A1A] focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Card Number"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full bg-white border border-[#1A1A1A]/15 rounded-lg px-3 py-2 text-xs text-[#1A1A1A] font-mono focus:border-[#1A1A1A] focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="MM/YY"
                        value={cardExp}
                        onChange={(e) => setCardExp(e.target.value)}
                        className="w-full bg-white border border-[#1A1A1A]/15 rounded-lg px-3 py-2 text-xs text-[#1A1A1A] font-mono focus:border-[#1A1A1A] focus:outline-none"
                      />
                      <input
                        type="password"
                        placeholder="CVV"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full bg-white border border-[#1A1A1A]/15 rounded-lg px-3 py-2 text-xs text-[#1A1A1A] font-mono focus:border-[#1A1A1A] focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 sm:p-8 bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-5 sticky top-24">
            <h2 className="font-serif text-xl font-semibold text-[#1A1A1A] border-b border-[#1A1A1A]/10 pb-4">
              Order Summary
            </h2>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {cartItems.map((item, idx) => {
                const isCombo = Boolean(item.combo);
                const name = isCombo ? item.combo!.name : item.product!.name;
                const price = isCombo
                  ? item.combo!.combo_price
                  : item.variant?.price_override ?? item.product!.base_price ?? 0;
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between text-xs text-[#4A4742] gap-3"
                  >
                    <div className="flex-1 line-clamp-1">
                      <span className="font-semibold text-[#1A1A1A] tabular-nums">
                        {item.quantity}x
                      </span>{' '}
                      {name}
                    </div>
                    <span className="font-semibold text-[#1A1A1A] tabular-nums shrink-0">
                      {I18N.formatBDT(price * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            {isGift && (
              <div className="p-3 bg-[#F3EFE8] border border-[#1A1A1A]/10 rounded-xl space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-[#9E2A2B]">
                  <span className="inline-flex items-center gap-1.5">
                    <Gift className="w-4 h-4" aria-hidden="true" />
                    <span>Gift Packaging</span>
                  </span>
                  <span className="tabular-nums">+{I18N.formatBDT(giftBoxFee)}</span>
                </div>
                {giftMsg && (
                  <p className="text-[11px] text-[#4A4742] line-clamp-2 pl-5">{giftMsg}</p>
                )}
              </div>
            )}

            <div className="pt-2 border-t border-[#1A1A1A]/10 space-y-2">
              <div className="text-xs font-medium text-[#1A1A1A] flex items-center justify-between">
                <span>Promo Code</span>
                <span className="text-[11px] text-[#767168]">Try EID2026</span>
              </div>

              {appliedCoupon ? (
                <div className="p-2.5 bg-[#EDF7F2] border border-[#1F6F50]/25 rounded-lg flex items-center justify-between text-xs font-medium text-[#1F6F50]">
                  <span>Coupon {appliedCoupon} active</span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-[11px] text-[#B91C1C] cursor-pointer underline"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Code (e.g. EID2026)"
                    value={inputCoupon}
                    onChange={(e) => setInputCoupon(e.target.value)}
                    className="flex-1 bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3 py-2 text-xs text-[#1A1A1A] uppercase tracking-wider focus:outline-none focus:border-[#9E2A2B] font-mono"
                  />
                  <Button type="submit" variant="secondary" size="sm">
                    Apply
                  </Button>
                </form>
              )}

              {couponMsg && (
                <p
                  className={`text-[11px] font-medium ${
                    couponMsg.type === 'success' ? 'text-[#1F6F50]' : 'text-[#B91C1C]'
                  }`}
                >
                  {couponMsg.text}
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-[#1A1A1A]/10 space-y-2 text-xs text-[#4A4742] tabular-nums">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-[#1A1A1A]">
                  {I18N.formatBDT(cartSubtotal)}
                </span>
              </div>

              {isGift && giftBoxFee > 0 && (
                <div className="flex justify-between text-[#9E2A2B] font-medium">
                  <span>Gift Packaging</span>
                  <span>+{I18N.formatBDT(giftBoxFee)}</span>
                </div>
              )}

              {couponDiscountBDT > 0 && (
                <div className="flex justify-between text-[#1F6F50] font-medium">
                  <span>Discount ({appliedCoupon})</span>
                  <span>-{I18N.formatBDT(couponDiscountBDT)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Delivery ({formData.division})</span>
                <span className="font-semibold text-[#1F6F50]">
                  {deliveryFee === 0 ? 'Free' : I18N.formatBDT(deliveryFee)}
                </span>
              </div>

              <div className="flex justify-between pt-3 border-t border-[#1A1A1A]/12 text-base font-semibold text-[#1A1A1A]">
                <span>Total</span>
                <span className="text-[#9E2A2B]">{I18N.formatBDT(orderTotal)}</span>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="w-full"
            >
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Placing Order...</span>
                </span>
              ) : (
                <span className="inline-flex items-center justify-between w-full gap-3">
                  <span className="inline-flex items-center gap-2">
                    <Lock className="w-4 h-4" aria-hidden="true" />
                    <span>Place Order ({paymentMethod})</span>
                  </span>
                  <span className="tabular-nums font-semibold">{I18N.formatBDT(orderTotal)}</span>
                </span>
              )}
            </Button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-[#767168]">
              <ShieldCheck className="w-4 h-4 text-[#1F6F50]" aria-hidden="true" />
              <span>Verified order processing across Bangladesh</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
