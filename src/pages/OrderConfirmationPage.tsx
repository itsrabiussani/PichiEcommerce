import React, { useState, lazy, Suspense } from 'react';
import { I18N } from '../constants/i18n';
import {
  CheckCircle,
  Truck,
  Package,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Clock,
  Navigation,
  Phone,
  CheckCircle2,
  Copy,
  Check,
  FileText,
  Mail,
  Send,
} from 'lucide-react';
import { Button } from '../components/ui/Button';

const PrintableReceiptModal = lazy(() =>
  import('../components/PrintableReceiptModal').then((m) => ({ default: m.PrintableReceiptModal }))
);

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
  const trackingStep = 1;
  const [copied, setCopied] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [resendingEmail, setResendingEmail] = useState(false);

  const isDhaka = division === 'Dhaka';
  const deliveryTimeframe = isDhaka
    ? '24–48 hours (Dhaka Division)'
    : '48–72 hours (Nationwide Express)';

  const handleCopyId = () => {
    navigator.clipboard.writeText(orderId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResendEmail = () => {
    setResendingEmail(true);
    setTimeout(() => setResendingEmail(false), 1000);
  };

  const trackingStages = [
    {
      step: 1,
      title: 'Order Confirmed',
      location: 'Tezgaon Hub, Dhaka',
      time: 'Just now',
      icon: CheckCircle2,
    },
    {
      step: 2,
      title: 'Packaging & QC',
      location: 'Central Fulfillment',
      time: 'Next',
      icon: Package,
    },
    {
      step: 3,
      title: 'Regional Hub',
      location: `${division} Division Hub`,
      time: 'Scheduled',
      icon: Navigation,
    },
    {
      step: 4,
      title: 'Doorstep Delivery',
      location: `${customerName || 'Customer'}'s Address`,
      time: 'Final',
      icon: Truck,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
      <div className="p-4 rounded-2xl bg-[#EDF7F2] border border-[#1F6F50]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white border border-[#1F6F50]/20 flex items-center justify-center text-[#1F6F50] shrink-0">
            <Mail className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <span className="font-semibold text-[#1A1A1A] block">
              Order confirmation &amp; SMS dispatched
            </span>
            <p className="text-[#4A4742] mt-0.5">
              Tracking reference <strong className="font-mono text-[#1A1A1A]">#{orderId}</strong> has been recorded.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResendEmail}
          disabled={resendingEmail}
          className="px-3.5 py-2 bg-white hover:bg-[#FAF8F5] border border-[#1A1A1A]/15 text-[#1A1A1A] rounded-xl font-medium text-xs transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1.5"
        >
          <Send className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{resendingEmail ? 'Sending...' : 'Resend Summary'}</span>
        </button>
      </div>

      <div className="text-center space-y-4">
        <div className="w-16 h-16 bg-[#EDF7F2] border border-[#1F6F50]/25 rounded-2xl mx-auto flex items-center justify-center">
          <CheckCircle className="w-8 h-8 text-[#1F6F50]" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold text-[#1F6F50]">Order Confirmed</span>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#1A1A1A]">
            Thank you, {customerName || 'Valued Customer'}
          </h1>
          <p className="text-xs sm:text-sm text-[#4A4742] max-w-xl mx-auto leading-relaxed">
            Your Cash on Delivery order <strong className="font-mono text-[#1A1A1A]">{orderId}</strong> is registered in our logistics network.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button
            variant="outline"
            size="md"
            onClick={() => setIsReceiptModalOpen(true)}
            icon={<FileText className="w-4 h-4" />}
          >
            View Receipt
          </Button>

          <button
            type="button"
            onClick={handleCopyId}
            className="px-4 py-2.5 bg-white hover:bg-[#F3EFE8] border border-[#1A1A1A]/15 text-[#1A1A1A] text-xs font-semibold rounded-xl transition-colors cursor-pointer inline-flex items-center gap-2"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#1F6F50]" />
                <span className="text-[#1F6F50]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#767168]" />
                <span>Copy Tracking ID</span>
              </>
            )}
          </button>

          <Button
            variant="primary"
            size="md"
            onClick={onNavigateHome}
            icon={<ArrowRight className="w-4 h-4" />}
          >
            Continue Shopping
          </Button>
        </div>
      </div>

      <div className="p-6 sm:p-10 rounded-3xl bg-white border border-[#1A1A1A]/12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1A1A1A]/10 pb-6">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#1A1A1A]">Delivery Timeline</h2>
            <p className="text-xs text-[#767168] mt-1">
              Tracked across Bangladesh regional hubs
            </p>
          </div>

          <div className="inline-flex items-center gap-2 bg-[#FAF8F5] px-3.5 py-2 rounded-xl border border-[#1A1A1A]/10 text-xs font-medium text-[#4A4742]">
            <Clock className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
            <span>ETA: {deliveryTimeframe}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {trackingStages.map((stg) => {
            const isCompleted = trackingStep > stg.step;
            const isCurrent = trackingStep === stg.step;
            const IconComp = stg.icon;

            return (
              <div
                key={stg.step}
                className={`p-4 rounded-xl border flex flex-col justify-between space-y-3 ${
                  isCurrent
                    ? 'bg-[#FAF8F5] border-[#9E2A2B]'
                    : isCompleted
                    ? 'bg-[#EDF7F2] border-[#1F6F50]/30'
                    : 'bg-[#FAF8F5]/60 border-[#1A1A1A]/10 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                      isCurrent
                        ? 'bg-[#9E2A2B] text-[#FAF8F5]'
                        : isCompleted
                        ? 'bg-[#1F6F50] text-[#FAF8F5]'
                        : 'bg-[#EAE4DA] text-[#767168]'
                    }`}
                  >
                    <IconComp className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-medium text-[#767168] tabular-nums">
                    Step {stg.step}
                  </span>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-[#1A1A1A]">{stg.title}</h4>
                  <p className="text-[11px] text-[#4A4742] mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3 h-3 shrink-0 text-[#9E2A2B]" aria-hidden="true" />
                    <span className="truncate">{stg.location}</span>
                  </p>
                </div>

                <div className="pt-2 border-t border-[#1A1A1A]/10 flex items-center justify-between text-[10px] font-medium text-[#767168]">
                  <span>{isCurrent ? 'Active' : isCompleted ? 'Done' : 'Pending'}</span>
                  <span>{stg.time}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 rounded-xl bg-[#F3EFE8] border border-[#1A1A1A]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <Navigation className="w-4 h-4 text-[#9E2A2B] shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold text-[#1A1A1A]">
                Step 1: Order Confirmed — Tezgaon Central Hub, Dhaka
              </p>
              <p className="text-[11px] text-[#4A4742]">
                Once verified by our team, status advances to Packaging &amp; Dispatch.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#1A1A1A] shrink-0">
            <Phone className="w-3.5 h-3.5 text-[#1F6F50]" aria-hidden="true" />
            <span>09612-XXXXXX</span>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 bg-white rounded-2xl border border-[#1A1A1A]/12 space-y-4 max-w-2xl mx-auto">
        <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-3">
          <h3 className="text-sm font-semibold text-[#1A1A1A] inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#1F6F50]" aria-hidden="true" />
            <span>Order Summary</span>
          </h3>
          <button
            type="button"
            onClick={() => setIsReceiptModalOpen(true)}
            className="text-xs font-semibold text-[#9E2A2B] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Printable Invoice</span>
          </button>
        </div>

        <div className="space-y-3 text-xs text-[#4A4742]">
          <div className="flex items-center justify-between">
            <span>Tracking ID</span>
            <span className="font-mono font-semibold text-[#1A1A1A]">{orderId}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Destination</span>
            <span className="font-semibold text-[#1A1A1A]">
              {customerName || 'Customer'} ({division} Division)
            </span>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-[#1A1A1A]/10 text-sm font-semibold text-[#1A1A1A]">
            <span>Total Payable</span>
            <span className="text-xl text-[#9E2A2B] tabular-nums">
              {I18N.formatBDT(totalAmount)}
            </span>
          </div>
        </div>
      </div>

      {isReceiptModalOpen && (
        <Suspense fallback={null}>
          <PrintableReceiptModal
            isOpen={isReceiptModalOpen}
            onClose={() => setIsReceiptModalOpen(false)}
            orderId={orderId}
            totalAmount={totalAmount}
            customerName={customerName}
            division={division}
          />
        </Suspense>
      )}
    </div>
  );
};
