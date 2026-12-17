import React from 'react';
import { I18N } from '../constants/i18n';
import { X, Printer, ShieldCheck, MapPin } from 'lucide-react';
import { Button } from './ui/Button';

interface PrintableReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  totalAmount: number;
  customerName: string;
  division: string;
}

export const PrintableReceiptModal: React.FC<PrintableReceiptModalProps> = ({
  isOpen,
  onClose,
  orderId,
  totalAmount,
  customerName,
  division,
}) => {
  if (!isOpen) return null;

  const handlePrintPDF = () => {
    window.print();
  };

  const isDhaka = division === 'Dhaka';
  const deliveryFee = totalAmount >= 2000 ? 0 : isDhaka ? 70 : 120;
  const subtotal = totalAmount - deliveryFee;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-[#1A1A1A]/50">
      <div className="relative w-full max-w-2xl bg-white text-[#1A1A1A] rounded-2xl shadow-2xl overflow-hidden border border-[#1A1A1A]/15 my-8">
        <div className="p-4 bg-[#1A1A1A] text-[#FAF8F5] flex items-center justify-between print:hidden">
          <span className="text-xs font-semibold">Official Order Receipt &amp; Invoice</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrintPDF}
              className="px-3 py-1.5 bg-[#9E2A2B] hover:bg-[#822021] text-[#FAF8F5] text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close receipt"
              className="p-1.5 text-[#FAF8F5]/75 hover:text-[#FAF8F5] rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-8 sm:p-10 space-y-8 print:p-0" id="printable-receipt">
          <div className="flex justify-between items-start border-b border-[#1A1A1A]/12 pb-6">
            <div>
              <h1 className="font-serif text-2xl font-semibold text-[#1A1A1A]">
                Pichi<span className="text-[#9E2A2B]">Pie</span> Store
              </h1>
              <p className="text-xs text-[#4A4742] mt-1">Dhaka Boutique &amp; Essentials</p>
              <p className="text-[11px] text-[#767168]">Dhaka, Bangladesh · Support: 09612-XXXXXX</p>
            </div>

            <div className="text-right space-y-1">
              <span className="inline-block px-2.5 py-1 bg-[#EDF7F2] text-[#1F6F50] font-semibold text-[11px] rounded-md border border-[#1F6F50]/20">
                Cash on Delivery
              </span>
              <p className="text-xs font-mono font-semibold text-[#1A1A1A]">#{orderId}</p>
              <p className="text-[11px] text-[#767168] tabular-nums">
                Date: {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 bg-[#FAF8F5] p-4 rounded-xl border border-[#1A1A1A]/10 text-xs">
            <div className="space-y-1">
              <span className="font-medium text-[#767168] text-[11px]">Customer</span>
              <p className="font-semibold text-[#1A1A1A] text-sm">
                {customerName || 'Valued Shopper'}
              </p>
              <p className="text-[#4A4742] inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#9E2A2B]" aria-hidden="true" />
                <span>{division} Division, Bangladesh</span>
              </p>
            </div>

            <div className="space-y-1 text-right">
              <span className="font-medium text-[#767168] text-[11px]">Fulfillment</span>
              <p className="font-semibold text-[#1A1A1A]">Express Cash on Delivery</p>
              <p className="text-[#4A4742]">Verified Bangladesh Stock</p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#1A1A1A]">Order Summary</h3>
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1A1A1A]/20 text-[#767168] font-semibold">
                  <th className="py-2">Description</th>
                  <th className="py-2 text-center">Qty</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1A]/10">
                <tr>
                  <td className="py-3 font-medium text-[#1A1A1A]">
                    Curated Order Package (Ref: {orderId})
                  </td>
                  <td className="py-3 text-center text-[#4A4742] tabular-nums">1</td>
                  <td className="py-3 text-right font-semibold text-[#1A1A1A] tabular-nums">
                    {I18N.formatBDT(subtotal)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="border-t border-[#1A1A1A]/12 pt-4 flex justify-end">
            <div className="w-64 space-y-2 text-xs text-[#4A4742] tabular-nums">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-[#1A1A1A]">{I18N.formatBDT(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery ({division})</span>
                <span className="font-semibold text-[#1F6F50]">
                  {deliveryFee === 0 ? 'Free' : I18N.formatBDT(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#1A1A1A] text-sm font-semibold text-[#1A1A1A]">
                <span>Total Payable</span>
                <span className="text-[#9E2A2B]">{I18N.formatBDT(totalAmount)}</span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#1A1A1A]/12 flex items-center justify-between text-xs text-[#767168]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#1F6F50]" aria-hidden="true" />
              <span>Official PichiPie Store Verification</span>
            </div>
            <span className="font-mono text-[11px] text-[#4A4742]">{orderId}</span>
          </div>
        </div>

        <div className="p-4 bg-[#FAF8F5] border-t border-[#1A1A1A]/10 flex justify-end gap-3 print:hidden">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" size="sm" onClick={handlePrintPDF}>
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Print / Save PDF</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
