import React, { useState, useEffect } from 'react';
import { OrderStatus } from '../../types/database';
import { I18N } from '../../constants/i18n';
import { ShoppingBag, CheckCircle, Clock, Truck, Eye, X, MapPin, Phone, UserCheck, ShieldCheck, Sparkles, Navigation, Send } from 'lucide-react';
import { Button } from '../../components/ui/Button';

interface AdminOrder {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  division: string;
  district: string;
  upazila: string;
  streetAddress: string;
  total: number;
  paymentMethod: string;
  status: OrderStatus;
  createdAt: string;
  items: { name: string; qty: number; price: number }[];
}

const DEFAULT_MOCK_ADMIN_ORDERS: AdminOrder[] = [
  {
    id: 'BD-849204',
    customerName: 'Farhan Ahmed',
    phone: '01712345678',
    email: 'farhan.dhaka@example.com',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Dhanmondi',
    streetAddress: 'House 42, Road 10/A, Dhanmondi R/A',
    total: 4850,
    paymentMethod: 'Cash on Delivery',
    status: 'pending',
    createdAt: new Date().toISOString().split('T')[0] + ' 14:20',
    items: [
      { name: 'Traditional Dhakai Jamdani Saree Edition 1', qty: 1, price: 3500 },
      { name: '24-Pcs Reshmi Crimson Glass Churi Set', qty: 1, price: 350 }
    ],
  },
  {
    id: 'BD-904812',
    customerName: 'Nusrat Jahan',
    phone: '01819876543',
    email: 'nusrat.ctg@example.com',
    division: 'Chittagong',
    district: 'Chittagong',
    upazila: 'Agrabad',
    streetAddress: 'Flat 4B, Agrabad C/A',
    total: 7200,
    paymentMethod: 'Cash on Delivery',
    status: 'paid',
    createdAt: '2026-08-09 11:45',
    items: [{ name: 'Wedding Guest Royalty Set', qty: 1, price: 7200 }],
  },
  {
    id: 'BD-712309',
    customerName: 'Mahmud Hasan',
    phone: '01911223344',
    email: 'mahmud.sylhet@example.com',
    division: 'Sylhet',
    district: 'Sylhet',
    upazila: 'Sreemangal',
    streetAddress: 'College Road, Sreemangal',
    total: 3800,
    paymentMethod: 'Cash on Delivery',
    status: 'fulfilled',
    createdAt: '2026-08-08 09:15',
    items: [{ name: "Office Ready Men's Essentials", qty: 1, price: 3800 }],
  },
];

export const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<AdminOrder[]>(() => {
    try {
      const savedUserOrders = localStorage.getItem('pichipie_user_orders');
      if (savedUserOrders) {
        const parsed = JSON.parse(savedUserOrders);
        const mapped: AdminOrder[] = parsed.map((o: any) => ({
          id: o.orderId || `BD-${Math.floor(100000 + Math.random() * 900000)}`,
          customerName: o.customerName || 'Valued Customer',
          phone: o.phone || '017XXXXXXXX',
          email: o.email || 'customer@pichipie.com',
          division: o.division || 'Dhaka',
          district: 'Dhaka',
          upazila: 'Dhanmondi',
          streetAddress: 'Address Registered on File',
          total: o.total || 0,
          paymentMethod: 'Cash on Delivery',
          status: o.status || 'pending',
          createdAt: o.date || new Date().toISOString().split('T')[0],
          items: o.items?.map((i: any) => ({ name: i.name, qty: i.quantity || 1, price: i.price || 0 })) || [],
        }));
        return [...mapped, ...DEFAULT_MOCK_ADMIN_ORDERS];
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_MOCK_ADMIN_ORDERS;
  });

  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleUpdateStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, status: newStatus } : ord))
    );
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
    setToastMsg(`Order #${orderId} status updated to ${newStatus.toUpperCase()}!`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === 'all') return true;
    return o.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      
      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-emerald-950 via-slate-900 to-cyan-950 border border-emerald-500/50 p-4 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-bold text-emerald-300 animate-bounce">
          <Sparkles className="w-5 h-5 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-slate-900/90 rounded-3xl border border-slate-800 shadow-xl animated-border-hover">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-pink-400" />
            <h2 className="text-xl font-black text-white">Live Customer Orders ({orders.length})</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Approve dispatch, manage Cash on Delivery collection & update BD courier stages</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400">Filter Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-pink-500 cursor-pointer"
          >
            <option value="all">All Orders ({orders.length})</option>
            <option value="pending">Pending Admin Approval</option>
            <option value="paid">Packaging & QC</option>
            <option value="fulfilled">Delivered & Collected</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-slate-900/80 rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950 text-slate-400 font-bold uppercase tracking-wider">
                <th className="p-4">Order ID & Date</th>
                <th className="p-4">Customer Details</th>
                <th className="p-4">Division Hub</th>
                <th className="p-4">Total Amount (BDT)</th>
                <th className="p-4">Logistics Status</th>
                <th className="p-4 text-right">Admin Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredOrders.map((ord) => (
                <tr key={ord.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-4">
                    <span className="font-mono font-black text-cyan-300 block">{ord.id}</span>
                    <span className="text-[10px] text-slate-500">{ord.createdAt}</span>
                  </td>

                  <td className="p-4">
                    <span className="font-bold text-white block">{ord.customerName}</span>
                    <span className="text-[11px] text-slate-400 font-mono">{ord.phone}</span>
                  </td>

                  <td className="p-4">
                    <span className="font-bold text-slate-300 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-pink-400" />
                      <span>{ord.division} Division</span>
                    </span>
                  </td>

                  <td className="p-4">
                    <span className="font-black text-white text-sm text-gradient-neon">
                      {I18N.formatBDT(ord.total)}
                    </span>
                    <span className="block text-[10px] text-amber-400 font-bold">Cash on Delivery</span>
                  </td>

                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                      ord.status === 'pending'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse'
                        : ord.status === 'paid'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {ord.status === 'pending' ? 'Step 1: Pending Approval' : ord.status === 'paid' ? 'Step 2: In Packaging' : 'Step 4: Delivered'}
                    </span>
                  </td>

                  <td className="p-4 text-right">
                    <button
                      onClick={() => setSelectedOrder(ord)}
                      className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-pink-500/40 text-slate-200 text-xs font-bold rounded-xl transition-all cursor-pointer inline-flex items-center gap-1 animated-border-hover"
                    >
                      <Eye className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Manage Order</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MANAGE ORDER MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-slate-900 border border-purple-500/30 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6">
            
            <button
              onClick={() => setSelectedOrder(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest block">ADMIN LOGISTICS CONTROL</span>
              <h3 className="text-xl font-black text-white">Manage Order #{selectedOrder.id}</h3>
              <p className="text-xs text-slate-400">Customer: {selectedOrder.customerName} ({selectedOrder.division} Division)</p>
            </div>

            {/* Change Status Buttons */}
            <div className="space-y-2 p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs">
              <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] block mb-2">Update Parcel Dispatch Stage:</span>
              
              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={() => handleUpdateStatus(selectedOrder.id, 'pending')}
                  className={`p-3 rounded-xl border font-bold text-left transition-all cursor-pointer flex items-center justify-between ${
                    selectedOrder.status === 'pending'
                      ? 'bg-amber-950/80 border-amber-500/60 text-amber-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <span>Step 1: Order Confirmed (Awaiting Admin)</span>
                  {selectedOrder.status === 'pending' && <CheckCircle className="w-4 h-4 text-amber-400" />}
                </button>

                <button
                  onClick={() => handleUpdateStatus(selectedOrder.id, 'paid')}
                  className={`p-3 rounded-xl border font-bold text-left transition-all cursor-pointer flex items-center justify-between ${
                    selectedOrder.status === 'paid'
                      ? 'bg-cyan-950/80 border-cyan-500/60 text-cyan-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <span>Step 2: Approved for Packaging & QC</span>
                  {selectedOrder.status === 'paid' && <CheckCircle className="w-4 h-4 text-cyan-400" />}
                </button>

                <button
                  onClick={() => handleUpdateStatus(selectedOrder.id, 'fulfilled')}
                  className={`p-3 rounded-xl border font-bold text-left transition-all cursor-pointer flex items-center justify-between ${
                    selectedOrder.status === 'fulfilled'
                      ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <span>Step 4: Doorstep Courier Delivered & Paid</span>
                  {selectedOrder.status === 'fulfilled' && <CheckCircle className="w-4 h-4 text-emerald-400" />}
                </button>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <Button variant="secondary" size="sm" onClick={() => setSelectedOrder(null)}>
                Close Panel
              </Button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
