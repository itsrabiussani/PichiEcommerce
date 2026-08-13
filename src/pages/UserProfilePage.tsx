import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { I18N } from '../constants/i18n';
import { User, Phone, Mail, MapPin, ShieldCheck, ShoppingBag, Clock, ArrowLeft, LogOut, CheckCircle2, Navigation, FileText, Sparkles, Truck } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { PrintableReceiptModal } from '../components/PrintableReceiptModal';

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
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
        <div className="p-8 bg-slate-900 rounded-3xl border border-slate-800 space-y-4">
          <User className="w-12 h-12 text-pink-400 mx-auto" />
          <h2 className="text-2xl font-black text-white">Guest Account</h2>
          <p className="text-xs text-slate-400">Please sign in to view your profile and order history.</p>
          <Button variant="primary" size="md" onClick={onBackToHome} className="w-full">
            Return to Store
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-10">
      
      {/* Top Header Controls */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBackToHome}
          className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white bg-slate-900 border border-slate-800 hover:border-pink-500/50 px-4 py-2 rounded-xl transition-all shadow-md cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <button
          onClick={() => {
            logout();
            onBackToHome();
          }}
          className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 hover:text-rose-200 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* USER PROFILE HEADER CARD */}
      <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-slate-900 via-purple-950/60 to-slate-950 border border-purple-500/30 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 via-purple-600 to-pink-500 p-0.5 shadow-xl shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-white font-black text-2xl uppercase">
                {user.name.charAt(0)}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-white">{user.name}</h1>
                {user.isPhoneVerified && (
                  <span className="px-3 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-black flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>VERIFIED BD MOBILE</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1">Customer Account • Registered on {new Date(user.created_at).toLocaleDateString()}</p>
            </div>
          </div>

        </div>

        {/* User Info Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800/80 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase">
              <Mail className="w-3.5 h-3.5 text-pink-400" /> Email Address
            </span>
            <p className="font-bold text-white truncate">{user.email}</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase">
              <Phone className="w-3.5 h-3.5 text-cyan-400" /> Mobile Phone
            </span>
            <p className="font-mono font-bold text-cyan-300">{user.phone}</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase">
              <MapPin className="w-3.5 h-3.5 text-purple-400" /> Primary Division
            </span>
            <p className="font-bold text-white">{user.division} Division, BD</p>
          </div>
        </div>
      </div>

      {/* ORDER HISTORY & PARCEL TRACKING SECTION */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-pink-400" />
              <h2 className="text-2xl font-black text-white">Order History & Tracking</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Track live parcel delivery and download official PDF tax receipts</p>
          </div>

          <span className="text-xs font-black text-cyan-400 bg-cyan-950/80 border border-cyan-500/30 px-3 py-1 rounded-full">
            {userOrders.length} Total Orders
          </span>
        </div>

        {userOrders.length === 0 ? (
          <div className="p-12 text-center bg-slate-900/60 rounded-3xl border border-slate-800 space-y-3">
            <ShoppingBag className="w-12 h-12 stroke-1 text-slate-600 mx-auto" />
            <h3 className="text-base font-black text-white">No Orders Placed Yet</h3>
            <p className="text-xs text-slate-400">Your past Cash on Delivery orders will appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {userOrders.map((order, idx) => (
              <div
                key={idx}
                className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-purple-500/40 shadow-xl transition-all space-y-4"
              >
                {/* Order Top Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">Order Ref:</span>
                      <span className="text-sm font-mono font-black text-cyan-300">{order.orderId}</span>
                      <span className="text-xs text-slate-500">• {order.date}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/30 text-amber-300 text-xs font-black capitalize">
                      ● {order.status === 'pending' ? 'Order Confirmed (Awaiting Admin)' : order.status}
                    </span>

                    <button
                      onClick={() => onNavigateToTrackOrder(order.orderId)}
                      className="px-3 py-1.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-black rounded-xl shadow-md cursor-pointer flex items-center gap-1 hover:from-purple-500 hover:to-pink-500 transition-all"
                    >
                      <Navigation className="w-3.5 h-3.5 text-cyan-300" />
                      <span>Track Parcel</span>
                    </button>
                  </div>
                </div>

                {/* Items Purchased List */}
                <div className="space-y-2">
                  {order.items.map((item, itemIdx) => (
                    <div key={itemIdx} className="flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'}
                          alt={item.name}
                          className="w-10 h-10 rounded-xl object-cover border border-slate-800 shrink-0"
                        />
                        <div>
                          <h4 className="font-bold text-white line-clamp-1">{item.name}</h4>
                          <span className="text-[11px] text-slate-400">Qty: {item.quantity}</span>
                        </div>
                      </div>
                      <span className="font-black text-white">{I18N.formatBDT(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>

                {/* Bottom Total & Actions */}
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-400">Total COD Amount: </span>
                    <span className="text-base font-black text-white text-gradient-neon">{I18N.formatBDT(order.total)}</span>
                  </div>

                  <button
                    onClick={() => setSelectedReceiptOrder(order)}
                    className="text-xs font-bold text-pink-400 hover:text-pink-300 flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Download PDF Receipt</span>
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* PRINTABLE RECEIPT MODAL */}
      {selectedReceiptOrder && (
        <PrintableReceiptModal
          isOpen={Boolean(selectedReceiptOrder)}
          onClose={() => setSelectedReceiptOrder(null)}
          orderId={selectedReceiptOrder.orderId}
          totalAmount={selectedReceiptOrder.total}
          customerName={user.name}
          division={selectedReceiptOrder.division}
        />
      )}

    </div>
  );
};
