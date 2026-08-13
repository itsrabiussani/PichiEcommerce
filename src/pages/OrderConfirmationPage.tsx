import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { I18N } from '../constants/i18n';
import { CheckCircle, Truck, Package, ArrowRight, ShieldCheck, Sparkles, MapPin, Clock, Navigation, Phone, CheckCircle2, Copy, Check, FileText, Mail, Send, Download } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { PrintableReceiptModal } from '../components/PrintableReceiptModal';

interface OrderConfirmationPageProps {
  orderId: string;
  totalAmount: number;
  customerName: string;
  division?: string;
  onNavigateHome: () => void;
}

export const OrderConfirmationPage: React.FC<OrderConfirmationPageProps> = ({
  orderId,
  totalAmount,
  customerName,
  division = 'Dhaka',
  onNavigateHome,
}) => {
  // Authoritative Order Status: Step 1 (Order Confirmed, Awaiting Admin Dispatch Approval)
  const trackingStep = 1;
  const [copied, setCopied] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [emailToastSent, setEmailToastSent] = useState(true);
  const [resendingEmail, setResendingEmail] = useState(false);

  const isDhaka = division === 'Dhaka';
  const deliveryTimeframe = isDhaka
    ? '24 - 48 Hours (Inside Dhaka Division)'
    : '48 - 72 Hours (Outside Dhaka Express Courier)';

  const handleCopyId = () => {
    navigator.clipboard.writeText(orderId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResendEmail = () => {
    setResendingEmail(true);
    setTimeout(() => {
      setResendingEmail(false);
      setEmailToastSent(true);
    }, 1200);
  };

  const trackingStages = [
    {
      step: 1,
      title: 'Order Confirmed',
      statusTag: 'Awaiting Admin Approval',
      location: 'Tezgaon Main Hub, Dhaka',
      time: 'Just Now',
      desc: 'Order verified & Cash on Delivery recorded. Awaiting admin dispatch approval.',
      icon: CheckCircle2,
    },
    {
      step: 2,
      title: 'Packaging & QC',
      statusTag: 'Pending Dispatch',
      location: 'PichiPie Central Fulfilment Center',
      time: 'Next Stage',
      desc: 'Quality inspection & tamper-proof sealing in progress after admin approval.',
      icon: Package,
    },
    {
      step: 3,
      title: 'Regional Warehouse',
      statusTag: 'In Transit',
      location: `${division} Division Hub`,
      time: 'Scheduled',
      desc: 'Package routed to regional logistics hub for fast delivery.',
      icon: Navigation,
    },
    {
      step: 4,
      title: 'Doorstep Courier Delivery',
      statusTag: 'Cash Collection',
      location: `${customerName || 'Customer'}'s Address`,
      time: 'Final Stage',
      desc: 'Cash on Delivery rider assigned for doorstep delivery.',
      icon: Truck,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-10 relative overflow-hidden">
      
      {/* Background Ambient Spotlights */}
      <div className="absolute top-0 right-10 w-96 h-96 bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-purple-500/10 rounded-full blur-[140px] pointer-events-none" />

      {/* INSTANT CONFIRMATION EMAIL & SMS NOTIFICATION BANNER */}
      {emailToastSent && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-cyan-950 border border-emerald-500/40 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs relative z-20"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
              <Mail className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-white text-sm">Confirmation Email & SMS Dispatched!</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                  Instant Live Update
                </span>
              </div>
              <p className="text-slate-300 mt-0.5">
                An official order summary with Tracking Reference <strong className="text-cyan-300 font-mono">#{orderId}</strong> has been sent to your email & SMS.
              </p>
            </div>
          </div>

          <button
            onClick={handleResendEmail}
            disabled={resendingEmail}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 hover:text-white rounded-xl font-bold text-xs transition-all active:scale-95 cursor-pointer shrink-0 flex items-center gap-1.5"
          >
            <Send className={`w-3.5 h-3.5 ${resendingEmail ? 'animate-spin' : ''}`} />
            <span>{resendingEmail ? 'Sending...' : 'Resend Email'}</span>
          </button>
        </motion.div>
      )}

      {/* Top Success Celebration Badge */}
      <div className="text-center space-y-4 relative z-10">
        <div className="relative inline-block mx-auto">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="w-24 h-24 bg-gradient-to-tr from-emerald-500 via-cyan-500 to-purple-600 p-1 rounded-3xl mx-auto shadow-2xl shadow-emerald-500/30"
          >
            <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center">
              <CheckCircle className="w-12 h-12 text-emerald-400" />
            </div>
          </motion.div>

          <Sparkles className="w-6 h-6 text-cyan-400 absolute -top-2 -left-4 animate-bounce" />
          <Sparkles className="w-5 h-5 text-pink-400 absolute -bottom-1 -right-3 animate-pulse" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-black text-emerald-400 uppercase tracking-widest inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5" /> ORDER CONFIRMED & RECORDED
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Thank You, {customerName || 'Valued Customer'}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
            Your Cash on Delivery order reference <strong className="text-cyan-300 font-mono">{orderId}</strong> is live in our Bangladesh logistics tracking network.
          </p>
        </div>

        {/* Quick Action Toolbar (Download PDF Receipt / Copy ID / Continue Shopping) */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button
            variant="neon"
            size="md"
            onClick={() => setIsReceiptModalOpen(true)}
            className="shadow-lg cursor-pointer font-black"
          >
            <FileText className="w-4 h-4" />
            <span>Download Receipt</span>
          </Button>

          <button
            onClick={handleCopyId}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-slate-200 text-xs font-black rounded-2xl shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-2"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400">Tracking ID Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-cyan-400" />
                <span>Copy Tracking Code</span>
              </>
            )}
          </button>

          <Button
            variant="primary"
            size="md"
            onClick={onNavigateHome}
            className="shadow-xl shadow-pink-600/30 cursor-pointer font-black"
          >
            <span>Continue Shopping 🛍️</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* AUTHORITATIVE LOGISTICS TRACKER BOARD */}
      <div className="p-6 sm:p-10 rounded-3xl bg-slate-900/90 border border-purple-500/30 shadow-2xl space-y-8 relative z-10">
        
        {/* Tracker Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-pink-400" />
              <h2 className="text-xl font-black text-white">Live Package Tracker</h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">Official status tracked across Bangladesh logistics hubs</p>
          </div>

          <div className="flex items-center gap-2 bg-slate-950 px-3.5 py-2 rounded-2xl border border-slate-800 text-xs font-bold text-slate-300">
            <Clock className="w-4 h-4 text-pink-400" />
            <span>Delivery: {deliveryTimeframe}</span>
          </div>
        </div>

        {/* 4-Step Animated Timeline Progress Bar (System Authoritative) */}
        <div className="relative pt-4">
          
          {/* Progress Connecting Line */}
          <div className="hidden md:block absolute top-12 left-10 right-10 h-1 bg-slate-800 z-0">
            <motion.div
              className="h-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-pink-500"
              initial={{ width: '0%' }}
              animate={{ width: `${((trackingStep - 1) / 3) * 100}%` }}
              transition={{ duration: 0.8 }}
            />
          </div>

          {/* Stages Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative z-10">
            {trackingStages.map((stg) => {
              const isCompleted = trackingStep > stg.step;
              const isCurrent = trackingStep === stg.step;
              const IconComp = stg.icon;

              return (
                <div
                  key={stg.step}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 relative overflow-hidden ${
                    isCurrent
                      ? 'bg-slate-950 border-pink-500/80 shadow-[0_0_25px_rgba(236,72,153,0.25)] scale-[1.02] animated-border-hover'
                      : isCompleted
                      ? 'bg-slate-950/60 border-emerald-500/40 text-slate-300'
                      : 'bg-slate-950/40 border-slate-800 text-slate-500 opacity-60'
                  }`}
                >
                  {/* Step Icon Badge */}
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-all ${
                        isCurrent
                          ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg shadow-pink-500/40'
                          : isCompleted
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'bg-slate-900 text-slate-500 border border-slate-800'
                      }`}
                    >
                      <IconComp className="w-5 h-5" />
                    </div>

                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400">
                      Step {stg.step}
                    </span>
                  </div>

                  {/* Stage Title & Info */}
                  <div className="space-y-1">
                    <h4 className={`text-xs font-black ${isCurrent ? 'text-white' : isCompleted ? 'text-slate-200' : 'text-slate-500'}`}>
                      {stg.title}
                    </h4>
                    <p className="text-[10px] font-semibold text-cyan-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{stg.location}</span>
                    </p>
                  </div>

                  {/* Stage Status Tag */}
                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-bold">
                    <span className={isCurrent ? 'text-pink-400 animate-pulse' : isCompleted ? 'text-emerald-400' : 'text-slate-500'}>
                      {isCurrent ? '● Active (Awaiting Admin)' : isCompleted ? '✓ Completed' : 'Pending Admin'}
                    </span>
                    <span className="text-slate-400">{stg.time}</span>
                  </div>

                </div>
              );
            })}
          </div>

        </div>

        {/* Official Status Notice Banner */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shrink-0">
              <Navigation className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-cyan-300 block">CURRENT LOGISTICS LOCATION</span>
              <p className="font-bold text-white">
                Step 1: Order Confirmed — <span className="text-pink-300">Tezgaon Central Hub, Dhaka</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Your order is registered. Once verified by our logistics admin, status will automatically advance to Packaging & Dispatch.
              </p>
            </div>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-bold text-slate-300 shrink-0 flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-emerald-400" />
            <span>Delivery Helpline: 09612-XXXXXX</span>
          </div>
        </div>

      </div>

      {/* ORDER DETAILS RECEIPT CARD */}
      <div className="p-6 sm:p-8 bg-slate-900/80 rounded-3xl border border-slate-800 space-y-4 max-w-2xl mx-auto shadow-2xl relative z-10">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-pink-400" /> Official Order Receipt
          </h3>

          <button
            onClick={() => setIsReceiptModalOpen(true)}
            className="text-xs font-bold text-pink-400 hover:text-pink-300 flex items-center gap-1 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>View Printable PDF</span>
          </button>
        </div>

        <div className="space-y-3 text-xs text-slate-300">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-medium">Tracking Number</span>
            <span className="font-mono font-bold text-cyan-300">{orderId}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-medium">Delivery Destination</span>
            <span className="font-bold text-white">{customerName || 'Customer'} ({division} Division)</span>
          </div>

          <div className="flex items-center justify-between border-t border-slate-800/80 pt-3">
            <span className="text-slate-400 font-medium">Payment Mode</span>
            <span className="font-black text-amber-400 bg-amber-950/80 border border-amber-500/30 px-3 py-0.5 rounded-full text-[11px]">
              Cash on Delivery (Pending)
            </span>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-sm font-black text-white">
            <span>Total Payable Amount</span>
            <span className="text-2xl font-black text-white text-gradient-neon">
              {I18N.formatBDT(totalAmount)}
            </span>
          </div>
        </div>
      </div>

      {/* CTA Button */}
      <div className="text-center pt-4 relative z-10">
        <Button
          variant="primary"
          size="lg"
          onClick={onNavigateHome}
          className="shadow-xl shadow-purple-600/30 cursor-pointer"
        >
          <span>Continue Shopping at PichiPie</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>

      {/* PRINTABLE PDF / IMAGE RECEIPT MODAL */}
      <PrintableReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        orderId={orderId}
        totalAmount={totalAmount}
        customerName={customerName}
        division={division}
      />

    </div>
  );
};
