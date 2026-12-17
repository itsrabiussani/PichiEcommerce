import React, { useState } from 'react';
import { OrderStatus } from '../../types/database';
import { I18N } from '../../constants/i18n';
import { ShoppingBag, CheckCircle, Eye, X, MapPin } from 'lucide-react';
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
      { name: '24-Pcs Reshmi Crimson Glass Churi Set', qty: 1, price: 350 },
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
          items:
            o.items?.map((i: any) => ({
              name: i.name,
              qty: i.quantity || 1,
              price: i.price || 0,
            })) || [],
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
    setToastMsg(`Order #${orderId} updated to ${newStatus}`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === 'all') return true;
    return o.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1A1A1A] text-[#FAF8F5] px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 text-xs font-medium">
          <CheckCircle className="w-4 h-4 text-[#E7C679]" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-white rounded-2xl border border-[#1A1A1A]/10">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#9E2A2B]" aria-hidden="true" />
            <h2 className="font-serif text-xl font-semibold text-[#1A1A1A] tabular-nums">
              Customer Orders ({orders.length})
            </h2>
          </div>
          <p className="text-xs text-[#767168] mt-0.5">
            Approve dispatch, track Cash on Delivery collection, and update stages
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-[#767168]">Status</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-3 py-2 text-xs font-medium text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B] cursor-pointer"
          >
            <option value="all">All Orders ({orders.length})</option>
            <option value="pending">Pending Approval</option>
            <option value="paid">Packaging &amp; QC</option>
            <option value="fulfilled">Delivered</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#1A1A1A]/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[#1A1A1A]/10 bg-[#FAF8F5] text-[#767168] font-semibold">
                <th className="p-4">Order ID &amp; Date</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Division</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1A1A]/8">
              {filteredOrders.map((ord) => (
                <tr key={ord.id} className="hover:bg-[#FAF8F5] transition-colors">
                  <td className="p-4">
                    <span className="font-mono font-semibold text-[#1A1A1A] block">{ord.id}</span>
                    <span className="text-[11px] text-[#767168] tabular-nums">
                      {ord.createdAt}
                    </span>
                  </td>

                  <td className="p-4">
                    <span className="font-semibold text-[#1A1A1A] block">{ord.customerName}</span>
                    <span className="text-[11px] text-[#767168] font-mono">{ord.phone}</span>
                  </td>

                  <td className="p-4">
                    <span className="font-medium text-[#4A4742] inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#9E2A2B]" aria-hidden="true" />
                      <span>{ord.division}</span>
                    </span>
                  </td>

                  <td className="p-4 tabular-nums">
                    <span className="font-semibold text-[#1A1A1A] block">
                      {I18N.formatBDT(ord.total)}
                    </span>
                    <span className="text-[10px] text-[#767168]">{ord.paymentMethod}</span>
                  </td>

                  <td className="p-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                        ord.status === 'pending'
                          ? 'bg-[#FDF5EA] text-[#9A5B13] border-[#B58938]/30'
                          : ord.status === 'paid'
                          ? 'bg-[#F3EFE8] text-[#1A1A1A] border-[#1A1A1A]/15'
                          : 'bg-[#EDF7F2] text-[#1F6F50] border-[#1F6F50]/20'
                      }`}
                    >
                      {ord.status === 'pending'
                        ? 'Pending Approval'
                        : ord.status === 'paid'
                        ? 'In Packaging'
                        : 'Delivered'}
                    </span>
                  </td>

                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(ord)}
                      className="px-3 py-1.5 bg-[#FAF8F5] hover:bg-[#F3EFE8] border border-[#1A1A1A]/15 text-[#1A1A1A] text-xs font-medium rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#9E2A2B]" />
                      <span>Manage</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-[#1A1A1A]/45">
          <div className="relative w-full max-w-lg bg-white border border-[#1A1A1A]/15 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6">
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="absolute top-4 right-4 p-2 text-[#767168] hover:text-[#1A1A1A] rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[11px] font-medium text-[#9E2A2B] block">
                Logistics Control
              </span>
              <h3 className="font-serif text-xl font-semibold text-[#1A1A1A]">
                Order #{selectedOrder.id}
              </h3>
              <p className="text-xs text-[#767168]">
                {selectedOrder.customerName} ({selectedOrder.division} Division)
              </p>
            </div>

            <div className="space-y-2 p-4 rounded-xl bg-[#FAF8F5] border border-[#1A1A1A]/10 text-xs">
              <span className="font-medium text-[#767168] text-[11px] block mb-2">
                Update Dispatch Stage
              </span>

              <div className="grid grid-cols-1 gap-2">
                {[
                  { status: 'pending' as OrderStatus, label: 'Step 1: Order Confirmed (Awaiting Admin)' },
                  { status: 'paid' as OrderStatus, label: 'Step 2: Approved for Packaging & QC' },
                  { status: 'fulfilled' as OrderStatus, label: 'Step 4: Delivered & Paid' },
                ].map((opt) => {
                  const active = selectedOrder.status === opt.status;
                  return (
                    <button
                      key={opt.status}
                      type="button"
                      onClick={() => handleUpdateStatus(selectedOrder.id, opt.status)}
                      className={`p-3 rounded-xl border font-medium text-left transition-colors cursor-pointer flex items-center justify-between ${
                        active
                          ? 'bg-[#1A1A1A] border-[#1A1A1A] text-[#FAF8F5]'
                          : 'bg-white border-[#1A1A1A]/12 text-[#4A4742] hover:border-[#1A1A1A]/30'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {active && <CheckCircle className="w-4 h-4 text-[#E7C679]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end">
              <Button variant="secondary" size="sm" onClick={() => setSelectedOrder(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
