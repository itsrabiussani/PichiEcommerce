import React from 'react';
import { I18N } from '../constants/i18n';
import { X, Printer, Download, Mail, CheckCircle2, ShieldCheck, Sparkles, MapPin, Phone } from 'lucide-react';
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
  const deliveryFee = totalAmount >= 2000 ? 0 : (isDhaka ? 70 : 120);
  const subtotal = totalAmount - deliveryFee;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      
      <div className="relative w-full max-w-2xl bg-white text-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-200 my-8">
        
        {/* Modal Controls (Hidden during print) */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-pink-400" />
            <span className="text-xs font-black">Official Customer Tax Receipt & Invoice</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintPDF}
              className="px-3 py-1.5 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white text-xs font-black rounded-xl flex items-center gap-1.5 shadow-md cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Download PDF / Print</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PRINTABLE INVOICE CONTENT */}
        <div className="p-8 sm:p-10 space-y-8 print:p-0" id="printable-receipt">
          
          {/* Header & Logo */}
          <div className="flex justify-between items-start border-b border-slate-200 pb-6">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center text-white font-black text-sm">
                  P
                </div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  PichiPie <span className="text-pink-600">BD</span>
                </h1>
              </div>
              <p className="text-xs text-slate-500 mt-1">Premium Fashion & Lifestyle E-Commerce</p>
              <p className="text-[11px] text-slate-400">Dhaka, Bangladesh • Hotline: 09612-XXXXXX</p>
            </div>

            <div className="text-right space-y-1">
              <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 font-extrabold text-xs rounded-full border border-emerald-200">
                PAID VIA CASH ON DELIVERY
              </span>
              <p className="text-xs font-mono font-bold text-slate-700">INVOICE #{orderId}</p>
              <p className="text-[11px] text-slate-500">Date: {new Date().toLocaleDateString()}</p>
            </div>
          </div>

          {/* Customer & Delivery Information */}
          <div className="grid grid-cols-2 gap-6 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
            <div className="space-y-1">
              <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Customer Details</span>
              <p className="font-black text-slate-900 text-sm">{customerName || 'Valued Shopper'}</p>
              <p className="text-slate-600 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-pink-500" /> Destination: {division} Division, Bangladesh
              </p>
            </div>

            <div className="space-y-1 text-right">
              <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Logistics Information</span>
              <p className="font-bold text-slate-800">Method: Express Cash on Delivery</p>
              <p className="text-slate-600">Verification: 100% Authentic BD Stock</p>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="space-y-3">
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Order Item Details</h3>
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-slate-300 text-slate-500 uppercase tracking-wider font-bold">
                  <th className="py-2">Item Description</th>
                  <th className="py-2 text-center">Qty</th>
                  <th className="py-2 text-right">Amount (BDT)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="py-3 font-bold text-slate-800">
                    Curated Premium Package Items (Tracking ID: {orderId})
                  </td>
                  <td className="py-3 text-center font-bold text-slate-700">1 Package</td>
                  <td className="py-3 text-right font-black text-slate-900">{I18N.formatBDT(subtotal)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Cost Summary Breakdown */}
          <div className="border-t border-slate-200 pt-4 flex justify-end">
            <div className="w-64 space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Items Subtotal:</span>
                <span className="font-bold text-slate-800">{I18N.formatBDT(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Charge ({division}):</span>
                <span className="font-bold text-emerald-600">
                  {deliveryFee === 0 ? 'FREE' : I18N.formatBDT(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t-2 border-slate-900 text-sm font-black text-slate-900">
                <span>Total COD Payable:</span>
                <span className="text-pink-600">{I18N.formatBDT(totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Barcode & Stamp Footer */}
          <div className="pt-6 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>Official PichiPie Order Verification Stamp</span>
            </div>
            <div className="text-right">
              <div className="font-mono text-xs font-black tracking-widest text-slate-800">
                ||||| ||| |||||| |||| |||
              </div>
              <span className="text-[10px] text-slate-400">{orderId}</span>
            </div>
          </div>

        </div>

        {/* Bottom Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 print:hidden">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close Receipt
          </Button>
          <Button variant="primary" size="sm" onClick={handlePrintPDF}>
            <Printer className="w-4 h-4" /> Download Official Receipt (PDF)
          </Button>
        </div>

      </div>

    </div>
  );
};
