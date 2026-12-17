import React, { useState } from 'react';
import {
  Search,
  MapPin,
  Truck,
  Package,
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Navigation,
  Phone,
} from 'lucide-react';
import { Button } from '../components/ui/Button';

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
          status: 'pending',
          customerName: 'Valued Shopper',
          division: 'Dhaka',
          total: 4800,
          date: new Date().toLocaleDateString(),
          items: ['Traditional Dhakai Jamdani Saree'],
        }
      : null
  );

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderQuery.trim()) return;

    setSearchedOrder({
      orderId: orderQuery.toUpperCase().startsWith('BD-')
        ? orderQuery.toUpperCase()
        : `BD-${orderQuery.toUpperCase()}`,
      status: 'pending',
      customerName: 'Customer',
      division: 'Dhaka',
      total: 3500,
      date: new Date().toLocaleDateString(),
      items: ['Curated BD Item'],
    });
  };

  const getStepNumber = (status: string) => {
    switch (status) {
      case 'pending':
        return 1;
      case 'processing':
        return 2;
      case 'shipped':
        return 3;
      case 'delivered':
        return 4;
      default:
        return 1;
    }
  };

  const activeStep = searchedOrder ? getStepNumber(searchedOrder.status) : 1;

  const trackingStages = [
    {
      step: 1,
      title: 'Order Confirmed',
      location: 'Tezgaon Main Hub, Dhaka',
      icon: CheckCircle2,
    },
    {
      step: 2,
      title: 'QC Inspection & Packaging',
      location: 'PichiPie Fulfillment Center',
      icon: Package,
    },
    {
      step: 3,
      title: 'Regional Transit',
      location: `${searchedOrder?.division || 'Dhaka'} Distribution Hub`,
      icon: Navigation,
    },
    {
      step: 4,
      title: 'Doorstep Delivery',
      location: 'Customer Address',
      icon: Truck,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#1A1A1A] bg-white border border-[#1A1A1A]/15 px-4 py-2 rounded-xl transition-colors hover:border-[#1A1A1A]/35 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <span className="text-xs font-medium text-[#4A4742] bg-[#F3EFE8] border border-[#1A1A1A]/10 px-3 py-1 rounded-full">
          Order Logistics Tracker
        </span>
      </div>

      <div className="p-8 sm:p-10 rounded-3xl bg-[#F3EFE8] border border-[#1A1A1A]/10 space-y-6 text-center">
        <div className="max-w-xl mx-auto space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E2A2B]">
            <Truck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bangladesh Parcel Tracking</span>
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A1A1A]">
            Track Your Order Status
          </h1>
          <p className="text-xs sm:text-sm text-[#4A4742]">
            Enter your order reference (e.g.{' '}
            <span className="font-mono font-semibold text-[#1A1A1A]">BD-849204</span>) to check verification and dispatch status.
          </p>
        </div>

        <form onSubmit={handleTrack} className="max-w-md mx-auto flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#767168] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Order ID (e.g. BD-849204)"
              value={orderQuery}
              onChange={(e) => setOrderQuery(e.target.value)}
              className="w-full bg-white border border-[#1A1A1A]/15 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B] font-mono"
            />
          </div>
          <Button type="submit" variant="primary" size="md">
            Track
          </Button>
        </form>
      </div>

      {searchedOrder && (
        <div className="p-6 sm:p-10 rounded-3xl bg-white border border-[#1A1A1A]/12 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1A1A1A]/10 pb-6">
            <div>
              <span className="text-[11px] font-medium text-[#767168] block mb-1">
                Order Reference
              </span>
              <h2 className="font-mono text-2xl font-semibold text-[#1A1A1A]">
                {searchedOrder.orderId}
              </h2>
              <p className="text-xs text-[#4A4742] mt-0.5">
                Placed on {searchedOrder.date} · {searchedOrder.division} Division
              </p>
            </div>

            <div className="inline-flex items-center gap-3 bg-[#FAF8F5] px-4 py-2.5 rounded-xl border border-[#1A1A1A]/10 shrink-0">
              <Clock className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
              <div>
                <span className="text-[10px] text-[#767168] block">Current status</span>
                <span className="text-xs font-semibold text-[#9A5B13] capitalize">
                  {searchedOrder.status === 'pending'
                    ? 'Awaiting Dispatch Approval'
                    : searchedOrder.status}
                </span>
              </div>
            </div>
          </div>

          {searchedOrder.status === 'pending' && (
            <div className="p-4 rounded-xl bg-[#FDF5EA] border border-[#B58938]/30 flex items-start gap-3 text-xs text-[#4A4742]">
              <AlertCircle className="w-5 h-5 text-[#9A5B13] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <strong className="font-semibold text-[#1A1A1A] block mb-0.5">
                  Order Received &amp; Pending Dispatch
                </strong>
                <span>
                  Your order has been recorded. Once verified by our fulfillment team, it will advance to Packaging &amp; QC.
                </span>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-[#1A1A1A]">Logistics Journey</h3>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {trackingStages.map((stg) => {
                const isCompleted = activeStep > stg.step;
                const isCurrent = activeStep === stg.step;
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

                    <div className="pt-2 border-t border-[#1A1A1A]/10 text-[10px] font-medium text-[#767168]">
                      {isCurrent ? 'Active' : isCompleted ? 'Completed' : 'Pending'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#1A1A1A]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#4A4742]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#1F6F50]" aria-hidden="true" />
              <span>Cash on Delivery Verification Protected</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#1A1A1A]">
              <Phone className="w-3.5 h-3.5 text-[#9E2A2B]" aria-hidden="true" />
              <span>Helpline: 09612-XXXXXX</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
