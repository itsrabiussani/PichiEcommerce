import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { I18N } from '../constants/i18n';
import { Search, MapPin, Truck, Package, ShieldCheck, Clock, CheckCircle2, AlertCircle, ArrowLeft, Navigation, Phone } from 'lucide-react';

interface TrackOrderPageProps {
  onBackToHome: () => void;
  initialOrderId?: string;
}

export const TrackOrderPage: React.FC<TrackOrderPageProps> = ({
  onBackToHome,
  initialOrderId,
}) => {
  const [orderQuery, setOrderQuery] = useState(initialOrderId || '');
  const [searchedOrder, setSearchedOrder] = useState<any | null>(
    initialOrderId
      ? {
          orderId: initialOrderId,
          status: 'pending', // Initial status awaiting admin approval
          customerName: 'Valued Shopper',
          division: 'Dhaka',
          total: 4800,
          date: new Date().toLocaleDateString(),
          items: ['Traditional Dhakai Jamdani Saree']
        }
      : null
  );

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderQuery.trim()) return;

    // Search or create tracking mockup for queried order
    setSearchedOrder({
      orderId: orderQuery.toUpperCase().startsWith('BD-') ? orderQuery.toUpperCase() : `BD-${orderQuery.toUpperCase()}`,
      status: 'pending', // Awaiting Admin Approval
      customerName: 'Customer',
      division: 'Dhaka',
      total: 3500,
      date: new Date().toLocaleDateString(),
      items: ['Curated BD Item']
    });
  };

  const getStepNumber = (status: string) => {
    switch (status) {
      case 'pending': return 1;
      case 'processing': return 2;
      case 'shipped': return 3;
      case 'delivered': return 4;
      default: return 1;
    }
  };

  const activeStep = searchedOrder ? getStepNumber(searchedOrder.status) : 1;

  const trackingStages = [
    {
      step: 1,
      title: 'Order Confirmed',
      statusName: 'Awaiting Admin Approval',
      location: 'Tezgaon Main Hub, Dhaka',
      desc: 'Order placed by user. Awaiting admin dispatch verification.',
      icon: CheckCircle2,
    },
    {
      step: 2,
      title: 'QC Inspection & Packaging',
      statusName: 'Processing',
      location: 'PichiPie Central Fulfilment Center',
      desc: 'Admin approved dispatch. Quality check and sealing in progress.',
      icon: Package,
    },
    {
      step: 3,
      title: 'Dispatched to Regional Hub',
      statusName: 'Shipped',
      location: `${searchedOrder?.division || 'Dhaka'} Distribution Warehouse`,
      desc: 'In transit with courier partner to destination city.',
      icon: Navigation,
    },
    {
      step: 4,
      title: 'Out for Doorstep Delivery',
      statusName: 'Delivered',
      location: 'Customer Address',
      desc: 'Rider assigned for Cash on Delivery collection.',
      icon: Truck,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBackToHome}
          className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white bg-slate-900 border border-slate-800 hover:border-pink-500/50 px-4 py-2 rounded-xl transition-all shadow-md cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
        <span className="text-xs font-black text-cyan-400 bg-cyan-950/80 border border-cyan-500/30 px-3.5 py-1 rounded-full">
          📦 REAL-TIME LOGISTICS TRACKER
        </span>
      </div>

      {/* Search Order Bar */}
      <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-slate-900 via-purple-950/60 to-slate-950 border border-purple-500/30 shadow-2xl space-y-6 text-center">
        <div className="max-w-xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black text-pink-400 bg-pink-950/80 border border-pink-500/40 shadow-md">
            <Truck className="w-3.5 h-3.5 text-cyan-400" />
            <span>TRACK YOUR BANGLADESH PARCEL</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white">Track Your Order Status</h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Enter your Order ID (e.g. <span className="text-cyan-300 font-mono">BD-849204</span>) or Phone Number to check live admin approval & packaging status.
          </p>
        </div>

        <form onSubmit={handleTrack} className="max-w-md mx-auto flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Enter Order ID (e.g. BD-849204)..."
              value={orderQuery}
              onChange={(e) => setOrderQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-11 pr-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 font-mono font-bold"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white text-xs font-black rounded-2xl shadow-lg transition-all active:scale-95 cursor-pointer shrink-0"
          >
            Track Parcel
          </button>
        </form>
      </div>

      {/* Searched Order Tracker Display */}
      {searchedOrder && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 sm:p-10 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-8"
        >
          {/* Order Header Summary */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest block mb-1">LIVE LOGISTICS STATUS</span>
              <h2 className="text-2xl font-black text-white font-mono">{searchedOrder.orderId}</h2>
              <p className="text-xs text-slate-400 mt-0.5">Placed on {searchedOrder.date} • Destination: {searchedOrder.division} Division</p>
            </div>

            <div className="flex items-center gap-3 bg-slate-950 px-4 py-2.5 rounded-2xl border border-slate-800 shrink-0">
              <Clock className="w-4 h-4 text-pink-400" />
              <div>
                <span className="text-[10px] text-slate-400 block font-bold">Admin Status</span>
                <span className="text-xs font-black text-amber-400 capitalize">
                  {searchedOrder.status === 'pending' ? '⏳ Order Placed (Awaiting Admin Approval)' : searchedOrder.status}
                </span>
              </div>
            </div>
          </div>

          {/* Admin Approval Notice Banner */}
          {searchedOrder.status === 'pending' && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs text-amber-200">
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong className="font-extrabold text-amber-300 block mb-0.5">Order Received & Awaiting Admin Approval</strong>
                <span>Your order has been recorded. Once the admin approves & dispatches it, status will advance to Packaging & QC.</span>
              </div>
            </div>
          )}

          {/* 4-Step Logistics Timeline */}
          <div className="space-y-6">
            <h3 className="text-xs font-black text-white uppercase tracking-wider">Logistics Journey</h3>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
              {trackingStages.map((stg) => {
                const isCompleted = activeStep > stg.step;
                const isCurrent = activeStep === stg.step;
                const IconComp = stg.icon;

                return (
                  <div
                    key={stg.step}
                    className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                      isCurrent
                        ? 'bg-slate-950 border-pink-500/80 shadow-[0_0_20px_rgba(236,72,153,0.2)]'
                        : isCompleted
                        ? 'bg-slate-950/80 border-emerald-500/40 text-slate-300'
                        : 'bg-slate-950/40 border-slate-800 text-slate-600 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                        isCurrent
                          ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md'
                          : isCompleted
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'bg-slate-900 text-slate-600'
                      }`}>
                        <IconComp className="w-4 h-4" />
                      </div>
                      <span className="text-[9px] font-black uppercase text-slate-400">Step {stg.step}</span>
                    </div>

                    <div>
                      <h4 className={`text-xs font-black ${isCurrent ? 'text-white' : isCompleted ? 'text-slate-200' : 'text-slate-600'}`}>
                        {stg.title}
                      </h4>
                      <p className="text-[10px] text-cyan-400 mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{stg.location}</span>
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-800 text-[9px] font-bold text-slate-400">
                      {isCurrent ? '● Active' : isCompleted ? '✓ Done' : 'Pending Admin'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery Protection Banner */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Cash on Delivery Verification Protected</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
              <Phone className="w-3.5 h-3.5 text-pink-400" />
              <span>Helpline: 09612-XXXXXX</span>
            </div>
          </div>

        </motion.div>
      )}

    </div>
  );
};
