import React from 'react';
import { Sparkles, Heart, CreditCard } from 'lucide-react';

interface FooterProps {
  onNavigateToCatalog?: (catSlug?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateToCatalog }) => {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 py-6 sm:py-8 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Top Row: Brand & Micro Quick Nav Links */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-900/80">
          
          {/* Logo & Tagline */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 via-purple-600 to-pink-500 p-0.5 shadow-md shadow-purple-600/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-pink-400" />
              </div>
            </div>
            <div>
              <span className="text-base font-black text-white">
                Pichi<span className="text-gradient-neon">Pie</span>
              </span>
              <span className="text-[11px] font-medium text-slate-400 block sm:inline sm:ml-2 sm:border-l sm:border-slate-800 sm:pl-2">
                Bangladesh’s Premier Lifestyle & Heritage Store
              </span>
            </div>
          </div>

          {/* Micro Category Nav Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-extrabold text-slate-300">
            <button
              onClick={() => onNavigateToCatalog?.('saree')}
              className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 hover:border-pink-500/50 hover:text-white transition-all cursor-pointer"
            >
              Dhakai Sarees
            </button>
            <button
              onClick={() => onNavigateToCatalog?.('churi')}
              className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 hover:border-pink-500/50 hover:text-white transition-all cursor-pointer"
            >
              Churi Bangles
            </button>
            <button
              onClick={() => onNavigateToCatalog?.('lipstick')}
              className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 hover:border-pink-500/50 hover:text-white transition-all cursor-pointer"
            >
              Velvet Cosmetics
            </button>
            <button
              onClick={() => onNavigateToCatalog?.('mens-clothing')}
              className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 hover:border-cyan-500/50 hover:text-white transition-all cursor-pointer"
            >
              Men's Wear
            </button>
            <button
              onClick={() => onNavigateToCatalog?.('chargers')}
              className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 hover:border-purple-500/50 hover:text-white transition-all cursor-pointer"
            >
              Fast Chargers
            </button>
          </div>

        </div>

        {/* Bottom Row: Payment Micro Badges & Copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          
          {/* Payment Micro Badges */}
          <div className="flex flex-wrap items-center gap-2 text-slate-400">
            <span className="text-slate-500 font-semibold flex items-center gap-1">
              <CreditCard className="w-3.5 h-3.5 text-cyan-400" /> Accepted:
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-pink-400 font-extrabold">bKash</span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-amber-400 font-extrabold">Nagad</span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-purple-400 font-extrabold">Rocket</span>
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-400 font-extrabold">Cash on Delivery</span>
          </div>

          {/* Copyright & Made in BD */}
          <div className="flex items-center gap-4 text-slate-500 font-medium">
            <span>© 2026 PichiPie Store.</span>
            <div className="flex items-center gap-1 text-slate-400">
              <span>Made with</span>
              <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500" />
              <span>in BD</span>
            </div>
          </div>

        </div>

      </div>
    </footer>
  );
};
