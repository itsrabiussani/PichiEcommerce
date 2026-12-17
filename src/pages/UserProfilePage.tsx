import React, { useState, lazy, Suspense } from 'react';
import { useAuth } from '../context/AuthContext';
import { I18N } from '../constants/i18n';
import { optimizeImageUrl } from '../lib/image';
import {
  User,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  ArrowLeft,
  LogOut,
  Navigation,
  FileText,
} from 'lucide-react';
import { Button } from '../components/ui/Button';

const PrintableReceiptModal = lazy(() =>
  import('../components/PrintableReceiptModal').then((m) => ({ default: m.PrintableReceiptModal }))
);

interface UserProfilePageProps {
  onBackToHome: () => void;
  onNavigateToTrackOrder: (orderId?: string) => void;
}

export const UserProfilePage: React.FC<UserProfilePageProps> = ({
  onBackToHome,
  onNavigateToTrackOrder,
}) => {
  const { user, userOrders, logout } = useAuth();
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<any | null>(null);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="p-8 bg-white rounded-2xl border border-[#1A1A1A]/12 space-y-4">
          <User className="w-10 h-10 text-[#9E2A2B] mx-auto" />
          <h2 className="font-serif text-2xl font-semibold text-[#1A1A1A]">Guest Account</h2>
          <p className="text-xs text-[#4A4742]">
            Sign in to view your customer profile and order history.
          </p>
          <Button variant="primary" size="md" onClick={onBackToHome} className="w-full">
            Return to Store
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-10">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#1A1A1A] bg-white border border-[#1A1A1A]/15 px-4 py-2 rounded-xl transition-colors hover:border-[#1A1A1A]/35 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <button
          type="button"
          onClick={() => {
            logout();
            onBackToHome();
          }}
          className="px-4 py-2 bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#B91C1C]/20 text-[#B91C1C] text-xs font-semibold rounded-xl transition-colors cursor-pointer inline-flex items-center gap-1.5"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="p-6 sm:p-10 rounded-3xl bg-[#F3EFE8] border border-[#1A1A1A]/10 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#1A1A1A] text-[#FAF8F5] flex items-center justify-center font-serif font-semibold text-2xl uppercase shrink-0">
            {user.name.charAt(0)}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1A1A1A]">
                {user.name}
              </h1>
              {user.isPhoneVerified && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#EDF7F2] border border-[#1F6F50]/20 text-[#1F6F50] text-[11px] font-medium inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Verified Mobile</span>
                </span>
              )}
            </div>
            <p className="text-xs text-[#767168] mt-1">
              Registered on {new Date(user.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#1A1A1A]/10 text-xs">
          <div className="p-3.5 rounded-xl bg-white border border-[#1A1A1A]/10 space-y-1">
            <span className="text-[11px] font-medium text-[#767168] inline-flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-[#9E2A2B]" aria-hidden="true" />
              <span>Email</span>
            </span>
            <p className="font-semibold text-[#1A1A1A] truncate">{user.email}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-[#1A1A1A]/10 space-y-1">
            <span className="text-[11px] font-medium text-[#767168] inline-flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-[#9E2A2B]" aria-hidden="true" />
              <span>Mobile</span>
            </span>
            <p className="font-mono font-semibold text-[#1A1A1A]">{user.phone || 'Not provided'}</p>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-[#1A1A1A]/10 space-y-1">
            <span className="text-[11px] font-medium text-[#767168] inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#9E2A2B]" aria-hidden="true" />
              <span>Division</span>
            </span>
            <p className="font-semibold text-[#1A1A1A]">{user.division} Division, BD</p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#1A1A1A]">Order History</h2>
            <p className="text-xs text-[#4A4742] mt-0.5">
              Track parcel deliveries and print official order invoices
            </p>
          </div>

          <span className="text-xs font-medium text-[#1A1A1A] bg-[#F3EFE8] border border-[#1A1A1A]/10 px-3 py-1 rounded-full tabular-nums">
            {userOrders.length} orders
          </span>
        </div>

        {userOrders.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-3">
            <ShoppingBag className="w-10 h-10 stroke-1 text-[#767168] mx-auto" />
            <h3 className="font-serif text-lg font-semibold text-[#1A1A1A]">No orders yet</h3>
            <p className="text-xs text-[#767168]">
              Your Cash on Delivery orders will appear here after checkout.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {userOrders.map((order, idx) => (
              <div
                key={idx}
                className="p-5 sm:p-6 rounded-2xl bg-white border border-[#1A1A1A]/10 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1A1A1A]/10 pb-4">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-[#767168]">Order</span>
                    <span className="font-mono font-semibold text-[#1A1A1A]">{order.orderId}</span>
                    <span className="text-[#767168]">· {order.date}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded-md bg-[#FDF5EA] border border-[#B58938]/25 text-[#9A5B13] text-[11px] font-semibold capitalize">
                      {order.status === 'pending' ? 'Awaiting Dispatch' : order.status}
                    </span>

                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => onNavigateToTrackOrder(order.orderId)}
                      icon={<Navigation className="w-3.5 h-3.5" />}
                    >
                      Track
                    </Button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {order.items.map((item, itemIdx) => (
                    <div key={itemIdx} className="flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={optimizeImageUrl(item.image, 120, 75)}
                          alt={item.name}
                          className="w-10 h-10 rounded-lg object-cover bg-[#F3EFE8] shrink-0"
                        />
                        <div className="min-w-0">
                          <h4 className="font-semibold text-[#1A1A1A] line-clamp-1">{item.name}</h4>
                          <span className="text-[11px] text-[#767168] tabular-nums">
                            Qty: {item.quantity}
                          </span>
                        </div>
                      </div>
                      <span className="font-semibold text-[#1A1A1A] tabular-nums shrink-0">
                        {I18N.formatBDT(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#1A1A1A]/10 flex items-center justify-between text-xs">
                  <div className="tabular-nums">
                    <span className="text-[#767168]">Total payable: </span>
                    <span className="text-base font-semibold text-[#1A1A1A]">
                      {I18N.formatBDT(order.total)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedReceiptOrder(order)}
                    className="text-xs font-semibold text-[#9E2A2B] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-4 h-4" aria-hidden="true" />
                    <span>View Invoice</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedReceiptOrder && (
        <Suspense fallback={null}>
          <PrintableReceiptModal
            isOpen={Boolean(selectedReceiptOrder)}
            onClose={() => setSelectedReceiptOrder(null)}
            orderId={selectedReceiptOrder.orderId}
            totalAmount={selectedReceiptOrder.total}
            customerName={user.name}
            division={selectedReceiptOrder.division}
          />
        </Suspense>
      )}
    </div>
  );
};
