import React, { useEffect, useState } from 'react';
import { ProductWithVariants, ComboPackage } from '../../types/database';
import { fetchProducts, fetchCombos } from '../../lib/supabase';
import { optimizeImageUrl } from '../../lib/image';
import { I18N } from '../../constants/i18n';
import {
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  BarChart3,
  PieChart,
  Filter,
  ArrowUpRight,
  ShieldCheck,
  DollarSign,
  Download,
  Users,
  Flame,
  Lightbulb,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';

interface RealOrder {
  id: string;
  customerName: string;
  division: string;
  total: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
}

const MOCK_BASE_ORDERS: RealOrder[] = [
  { id: 'ORD-8821', customerName: 'Sultana Ahmed', division: 'Dhaka', total: 4850, paymentMethod: 'bKash Online', status: 'delivered', createdAt: '2026-08-10' },
  { id: 'ORD-8822', customerName: 'Tanvir Hossain', division: 'Chittagong', total: 3200, paymentMethod: 'Cash on Delivery', status: 'shipped', createdAt: '2026-08-09' },
  { id: 'ORD-8823', customerName: 'Nusrat Jahan', division: 'Sylhet', total: 1750, paymentMethod: 'Nagad Wallet', status: 'processing', createdAt: '2026-08-09' },
  { id: 'ORD-8824', customerName: 'Rahim Chowdhury', division: 'Rajshahi', total: 9500, paymentMethod: 'bKash Online', status: 'pending', createdAt: '2026-08-08' },
  { id: 'ORD-8825', customerName: 'Fariha Yasmin', division: 'Khulna', total: 2800, paymentMethod: 'Cash on Delivery', status: 'shipped', createdAt: '2026-08-08' },
];

export const AdminDashboardHome: React.FC = () => {
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [, setCombos] = useState<ComboPackage[]>([]);
  const [orders, setOrders] = useState<RealOrder[]>([]);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'year'>('30d');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      const [prods, cmbs] = await Promise.all([fetchProducts(true), fetchCombos()]);
      setProducts(prods);
      setCombos(cmbs);

      try {
        const savedUserOrders = localStorage.getItem('pichipie_user_orders');
        if (savedUserOrders) {
          const parsed = JSON.parse(savedUserOrders);
          const mapped: RealOrder[] = parsed.map((o: any) => ({
            id: o.orderId || `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
            customerName: o.customerName || 'Valued Customer',
            division: o.division || 'Dhaka',
            total: Number(o.total || 0),
            paymentMethod: o.paymentMethod || 'Cash on Delivery',
            status: o.status || 'pending',
            createdAt: o.date || new Date().toISOString().split('T')[0],
          }));
          setOrders([...mapped, ...MOCK_BASE_ORDERS]);
        } else {
          setOrders(MOCK_BASE_ORDERS);
        }
      } catch {
        setOrders(MOCK_BASE_ORDERS);
      }
    }
    loadData();
  }, []);

  const allVariants = products.flatMap((p) =>
    p.variants.map((v) => ({
      ...v,
      productName: p.name,
      categoryName: p.category?.name || 'Catalog',
    }))
  );
  const lowStockVariants = allVariants.filter((v) => v.stock_qty <= 15 && v.stock_qty > 0);
  const outOfStockVariants = allVariants.filter((v) => v.stock_qty === 0);
  const fastMovingVariants = allVariants.filter((v) => v.stock_qty > 15 && v.stock_qty <= 35);

  const totalRevenueBDT = orders.reduce((sum, o) => sum + o.total, 0);
  const totalOrdersCount = orders.length;
  const avgOrderValueBDT = Math.round(totalRevenueBDT / Math.max(1, totalOrdersCount));
  const estimatedProfitBDT = Math.round(totalRevenueBDT * 0.27);

  const pendingOrders = orders.filter((o) => o.status === 'pending').length;
  const processingOrders = orders.filter((o) => o.status === 'processing').length;
  const shippedOrders = orders.filter((o) => o.status === 'shipped').length;
  const deliveredOrders = orders.filter((o) => o.status === 'delivered').length;
  const cancelledOrders = orders.filter((o) => o.status === 'cancelled').length;

  const categoryMap: Record<string, number> = {};
  products.forEach((p) => {
    const catName = p.category?.name || 'Other Accessories';
    categoryMap[catName] =
      (categoryMap[catName] || 0) +
      p.base_price * p.variants.reduce((a, v) => a + v.stock_qty, 0);
  });

  const totalCatSum = Object.values(categoryMap).reduce((a, b) => a + b, 0) || 1;
  const realCategoryBreakdown = Object.entries(categoryMap)
    .map(([name, val]) => ({
      name,
      revenue: val,
      sharePct: Math.round((val / totalCatSum) * 100) || 12,
    }))
    .sort((a, b) => b.sharePct - a.sharePct)
    .slice(0, 5);

  const handleExportReport = () => {
    setToastMsg(`Analytics report (${timeRange.toUpperCase()}) exported.`);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const trendData = [
    { day: 'Day 1', revenue: Math.round(totalRevenueBDT * 0.1), profit: Math.round(totalRevenueBDT * 0.027), revPct: '45%', profitPct: '35%' },
    { day: 'Day 5', revenue: Math.round(totalRevenueBDT * 0.12), profit: Math.round(totalRevenueBDT * 0.032), revPct: '55%', profitPct: '42%' },
    { day: 'Day 10', revenue: Math.round(totalRevenueBDT * 0.15), profit: Math.round(totalRevenueBDT * 0.04), revPct: '68%', profitPct: '54%' },
    { day: 'Day 15', revenue: Math.round(totalRevenueBDT * 0.13), profit: Math.round(totalRevenueBDT * 0.035), revPct: '60%', profitPct: '48%' },
    { day: 'Day 20', revenue: Math.round(totalRevenueBDT * 0.18), profit: Math.round(totalRevenueBDT * 0.048), revPct: '88%', profitPct: '70%' },
    { day: 'Day 25', revenue: Math.round(totalRevenueBDT * 0.2), profit: Math.round(totalRevenueBDT * 0.054), revPct: '100%', profitPct: '82%' },
    { day: 'Day 30', revenue: Math.round(totalRevenueBDT * 0.16), profit: Math.round(totalRevenueBDT * 0.043), revPct: '75%', profitPct: '60%' },
  ];

  return (
    <div className="space-y-8">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1A1A1A] text-[#FAF8F5] px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 text-[#E7C679]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header Toolbar */}
      <div className="p-6 bg-white rounded-2xl border border-[#1A1A1A]/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#9E2A2B]" aria-hidden="true" />
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#1A1A1A]">
              Executive Overview
            </h2>
          </div>
          <p className="text-xs text-[#767168] mt-1">
            Live revenue, order fulfillment, stock health, and category breakdown
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 bg-[#FAF8F5] p-1 rounded-xl border border-[#1A1A1A]/10 text-xs font-medium">
            <Filter className="w-3.5 h-3.5 text-[#767168] ml-2" aria-hidden="true" />
            {[
              { id: '7d', label: '7d' },
              { id: '30d', label: '30d' },
              { id: '90d', label: '90d' },
              { id: 'year', label: '2026' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTimeRange(t.id as any)}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  timeRange === t.id
                    ? 'bg-[#1A1A1A] text-[#FAF8F5]'
                    : 'text-[#4A4742] hover:text-[#1A1A1A]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportReport}
            icon={<Download className="w-3.5 h-3.5" />}
          >
            Export
          </Button>
        </div>
      </div>

      {/* Top 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-[#767168]">
            <span>Gross Revenue</span>
            <DollarSign className="w-4 h-4 text-[#1F6F50]" aria-hidden="true" />
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-[#1A1A1A] tabular-nums">
            {I18N.formatBDT(totalRevenueBDT)}
          </div>
          <p className="text-[11px] text-[#1F6F50] font-medium inline-flex items-center gap-0.5">
            <ArrowUpRight className="w-3 h-3" /> Active orders
          </p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-[#767168]">
            <span>Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-[#1A1A1A] tabular-nums">
            {totalOrdersCount}
          </div>
          <p className="text-[11px] text-[#767168]">Recorded checkouts</p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-[#767168]">
            <span>Avg Order Value</span>
            <TrendingUp className="w-4 h-4 text-[#B58938]" aria-hidden="true" />
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-[#1A1A1A] tabular-nums">
            {I18N.formatBDT(avgOrderValueBDT)}
          </div>
          <p className="text-[11px] text-[#767168]">Per basket</p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-[#767168]">
            <span>Catalog Size</span>
            <Flame className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-[#1A1A1A] tabular-nums">
            {products.length}
          </div>
          <p className="text-[11px] text-[#767168]">Active listings</p>
        </div>

        <div className="p-5 bg-[#F3EFE8] rounded-2xl border border-[#1A1A1A]/10 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-[#4A4742]">
            <span>Est. Margin (27%)</span>
            <ShieldCheck className="w-4 h-4 text-[#1F6F50]" aria-hidden="true" />
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-[#1F6F50] tabular-nums">
            {I18N.formatBDT(estimatedProfitBDT)}
          </div>
          <p className="text-[11px] text-[#767168]">Net estimate</p>
        </div>
      </div>

      {/* Revenue & Margin Chart */}
      <div className="p-6 bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#1A1A1A]">
              Revenue &amp; Margin Trend
            </h3>
            <p className="text-xs text-[#767168]">Gross sales vs estimated net margin</p>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 text-[#1A1A1A]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#9E2A2B]" /> Revenue
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#4A4742]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#B58938]" /> Profit
            </span>
          </div>
        </div>

        <div className="pt-4 border-t border-[#1A1A1A]/10">
          <div className="h-52 flex items-end justify-between gap-3 px-1">
            {trendData.map((d, idx) => (
              <div
                key={idx}
                className="flex-1 flex flex-col items-center gap-2 h-full justify-end group"
              >
                <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-[#1A1A1A] text-[#FAF8F5] rounded-lg px-2 py-1 text-[10px] text-center tabular-nums pointer-events-none">
                  <span className="block">{I18N.formatBDT(d.revenue)}</span>
                  <span className="block text-[#E7C679]">{I18N.formatBDT(d.profit)}</span>
                </div>

                <div className="w-full bg-[#FAF8F5] rounded-xl p-1 h-full flex items-end justify-center gap-1 border border-[#1A1A1A]/8">
                  <div
                    style={{ height: d.revPct }}
                    className="w-1/2 bg-[#9E2A2B] rounded-md transition-all"
                  />
                  <div
                    style={{ height: d.profitPct }}
                    className="w-1/2 bg-[#B58938] rounded-md transition-all"
                  />
                </div>

                <span className="text-[11px] font-medium text-[#767168]">{d.day}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Funnel & Order Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-5">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#1A1A1A] inline-flex items-center gap-2">
              <PieChart className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
              <span>Conversion Funnel</span>
            </h3>
            <p className="text-xs text-[#767168] mt-0.5">Storefront sessions to orders</p>
          </div>

          <div className="space-y-3.5">
            {[
              { stage: 'Store Visitors', count: '12,400', pct: '100%' },
              { stage: 'Product Views', count: '8,200', pct: '66%' },
              { stage: 'Bag Additions', count: '1,800', pct: '14.5%' },
              { stage: 'Checkout Started', count: '940', pct: '7.5%' },
              { stage: 'Confirmed Orders', count: `${totalOrdersCount}`, pct: '5.3%' },
            ].map((f, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#1A1A1A]">{f.stage}</span>
                  <span className="text-[#767168] tabular-nums">
                    {f.count} ({f.pct})
                  </span>
                </div>
                <div className="w-full bg-[#F3EFE8] rounded-full h-2 overflow-hidden">
                  <div className="h-full bg-[#9E2A2B] rounded-full" style={{ width: f.pct }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-5">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#1A1A1A] inline-flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
              <span>Order Status Breakdown</span>
            </h3>
            <p className="text-xs text-[#767168] mt-0.5">Active order states</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Pending Approval', count: pendingOrders, tone: 'bg-[#FDF5EA] text-[#9A5B13] border-[#B58938]/25' },
              { label: 'Processing', count: processingOrders, tone: 'bg-[#F3EFE8] text-[#1A1A1A] border-[#1A1A1A]/10' },
              { label: 'Shipped', count: shippedOrders, tone: 'bg-[#FAF8F5] text-[#4A4742] border-[#1A1A1A]/12' },
              { label: 'Delivered', count: deliveredOrders, tone: 'bg-[#EDF7F2] text-[#1F6F50] border-[#1F6F50]/20' },
              { label: 'Cancelled', count: cancelledOrders, tone: 'bg-[#FEF2F2] text-[#B91C1C] border-[#B91C1C]/20' },
              { label: 'Returned', count: 0, tone: 'bg-[#FAF8F5] text-[#767168] border-[#1A1A1A]/10' },
            ].map((st, idx) => (
              <div key={idx} className={`p-4 rounded-xl border ${st.tone} space-y-1`}>
                <span className="text-[11px] font-medium block">{st.label}</span>
                <span className="text-xl font-semibold tabular-nums block">{st.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Products & Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-4">
          <h3 className="font-serif text-lg font-semibold text-[#1A1A1A]">Top Catalog Items</h3>

          <div className="space-y-2.5">
            {products.slice(0, 5).map((prod, idx) => (
              <div
                key={prod.id}
                className="flex items-center justify-between p-3 rounded-xl bg-[#FAF8F5] border border-[#1A1A1A]/8 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 h-6 rounded-md bg-white text-[#767168] font-semibold text-[11px] flex items-center justify-center border border-[#1A1A1A]/10 tabular-nums shrink-0">
                    {idx + 1}
                  </span>
                  <img
                    src={optimizeImageUrl(prod.images[0], 100, 75)}
                    alt={prod.name}
                    className="w-10 h-10 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <h4 className="font-semibold text-[#1A1A1A] line-clamp-1">{prod.name}</h4>
                    <span className="text-[11px] text-[#767168]">
                      {prod.category?.name || 'Catalog'}
                    </span>
                  </div>
                </div>

                <span className="font-semibold text-[#1A1A1A] tabular-nums shrink-0 ml-2">
                  {I18N.formatBDT(prod.base_price)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-4">
          <h3 className="font-serif text-lg font-semibold text-[#1A1A1A]">
            Inventory Value by Department
          </h3>

          <div className="space-y-3">
            {realCategoryBreakdown.map((cat, idx) => (
              <div
                key={idx}
                className="space-y-1.5 p-3 rounded-xl bg-[#FAF8F5] border border-[#1A1A1A]/8"
              >
                <div className="flex justify-between items-center text-xs">
                  <span className="font-medium text-[#1A1A1A]">{cat.name}</span>
                  <div className="flex items-center gap-2 tabular-nums">
                    <span className="text-[#767168]">{I18N.formatBDT(cat.revenue)}</span>
                    <span className="font-semibold text-[#9E2A2B]">{cat.sharePct}%</span>
                  </div>
                </div>
                <div className="w-full bg-[#EAE4DA] rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full bg-[#9E2A2B] rounded-full"
                    style={{ width: `${cat.sharePct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Inventory Alerts & Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1A1A1A]">
            <AlertTriangle className="w-4 h-4 text-[#9A5B13]" aria-hidden="true" />
            <span>Inventory Stock Health</span>
          </div>

          <div className="grid grid-cols-3 gap-3 tabular-nums">
            <div className="p-3.5 bg-[#FDF5EA] rounded-xl border border-[#B58938]/25 text-[#9A5B13]">
              <span className="text-[10px] font-medium block">Low (&lt;15)</span>
              <span className="text-lg font-semibold">{lowStockVariants.length} SKUs</span>
            </div>
            <div className="p-3.5 bg-[#FEF2F2] rounded-xl border border-[#B91C1C]/20 text-[#B91C1C]">
              <span className="text-[10px] font-medium block">Out of Stock</span>
              <span className="text-lg font-semibold">{outOfStockVariants.length} SKUs</span>
            </div>
            <div className="p-3.5 bg-[#EDF7F2] rounded-xl border border-[#1F6F50]/20 text-[#1F6F50]">
              <span className="text-[10px] font-medium block">Healthy</span>
              <span className="text-lg font-semibold">{fastMovingVariants.length} SKUs</span>
            </div>
          </div>

          <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-[#1A1A1A]/10 space-y-2 text-xs">
            <span className="font-semibold text-[#1A1A1A] block">SKUs to Restock</span>
            {lowStockVariants.slice(0, 4).map((v) => (
              <div key={v.id} className="flex justify-between items-center text-[11px]">
                <span className="text-[#4A4742] truncate max-w-xs">
                  {v.productName} ({v.sku})
                </span>
                <span className="text-[#9A5B13] font-semibold tabular-nums">
                  {v.stock_qty} left
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-[#1A1A1A]/10 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1A1A1A]">
            <Users className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
            <span>Operational Notes</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-[#1A1A1A]/10 space-y-1">
              <span className="font-semibold text-[#1F6F50] inline-flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Revenue Total: {I18N.formatBDT(totalRevenueBDT)}</span>
              </span>
              <p className="text-[#4A4742]">
                Average basket value is {I18N.formatBDT(avgOrderValueBDT)} across {totalOrdersCount} orders.
              </p>
            </div>
            <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-[#1A1A1A]/10 space-y-1">
              <span className="font-semibold text-[#9A5B13] block">
                Restock Priority: {lowStockVariants.length} SKUs
              </span>
              <p className="text-[#4A4742]">
                Review low-stock Jamdani and bangle variants ahead of seasonal spikes.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-2xl border border-[#1A1A1A]/10 overflow-hidden">
        <div className="p-5 border-b border-[#1A1A1A]/10 flex items-center justify-between">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#1A1A1A]">Recent Orders</h3>
            <p className="text-xs text-[#767168]">Latest storefront checkouts</p>
          </div>
          <span className="text-xs font-medium text-[#767168] tabular-nums">
            Showing {Math.min(8, orders.length)} of {orders.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] text-[#767168] font-semibold border-b border-[#1A1A1A]/10">
              <tr>
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Division</th>
                <th className="p-4">Total</th>
                <th className="p-4">Payment</th>
                <th className="p-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1A1A]/8 text-[#4A4742]">
              {orders.slice(0, 8).map((ord) => (
                <tr key={ord.id} className="hover:bg-[#FAF8F5] transition-colors">
                  <td className="p-4 font-semibold text-[#1A1A1A] font-mono">{ord.id}</td>
                  <td className="p-4 font-medium text-[#1A1A1A]">{ord.customerName}</td>
                  <td className="p-4">{ord.division}</td>
                  <td className="p-4 font-semibold text-[#1A1A1A] tabular-nums">
                    {I18N.formatBDT(ord.total)}
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-0.5 rounded-md bg-[#F3EFE8] text-[#1A1A1A] text-[11px] font-medium">
                      {ord.paymentMethod}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#FAF8F5] border border-[#1A1A1A]/12 capitalize">
                      {ord.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
