import React from 'react';
import { CreditCard } from 'lucide-react';

interface FooterProps {
  onNavigateToCatalog?: (catSlug?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateToCatalog }) => {
  return (
    <footer className="bg-[#F3EFE8] border-t border-[#1A1A1A]/10 py-10 text-[#4A4742] text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-[#1A1A1A]/10">
          <div className="space-y-1">
            <span className="font-serif text-xl font-semibold text-[#1A1A1A] block">
              Pichi<span className="text-[#9E2A2B]">Pie</span>
            </span>
            <p className="text-xs text-[#767168]">
              Dhaka heritage textiles, curated beauty, menswear, and daily essentials.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            {[
              { label: 'Dhakai Sarees', slug: 'saree' },
              { label: 'Glass Churi', slug: 'churi' },
              { label: 'Cosmetics', slug: 'lipstick' },
              { label: "Men's Wear", slug: 'mens-clothing' },
              { label: 'Fast Chargers', slug: 'chargers' },
            ].map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => onNavigateToCatalog?.(item.slug)}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#1A1A1A]/10 hover:border-[#9E2A2B]/40 text-[#1A1A1A] hover:text-[#9E2A2B] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          <div className="flex flex-wrap items-center gap-2 text-[#4A4742]">
            <span className="text-[#767168] font-medium inline-flex items-center gap-1.5 mr-1">
              <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Payment options:</span>
            </span>
            {['bKash', 'Nagad', 'Rocket', 'Cash on Delivery'].map((method) => (
              <span
                key={method}
                className="px-2.5 py-1 rounded-md bg-white border border-[#1A1A1A]/10 text-[#1A1A1A] font-medium"
              >
                {method}
              </span>
            ))}
          </div>

          <p className="text-[#767168]">
            © 2026 PichiPie Store. Nationwide delivery across Bangladesh.
          </p>
        </div>
      </div>
    </footer>
  );
};
