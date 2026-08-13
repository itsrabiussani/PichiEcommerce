import React from 'react';
import { ComboPackage } from '../types/database';
import { I18N } from '../constants/i18n';
import { Sparkles, ShoppingBag, Gift, Eye, CheckCircle2, PackageCheck } from 'lucide-react';
import { motion } from 'framer-motion';

interface ComboPackageCardProps {
  combo: ComboPackage;
  onAddComboToCart: (combo: ComboPackage) => void;
  onViewComboDetail?: (combo: ComboPackage) => void;
}

export const ComboPackageCard: React.FC<ComboPackageCardProps> = ({
  combo,
  onAddComboToCart,
  onViewComboDetail,
}) => {
  const savings = combo.original_price - combo.combo_price;
  const itemsList = combo.included_items || [
    'Premium Heritage Saree',
    'Reshmi Glass Churi Set',
    'Matte Velvet Liquid Lipstick'
  ];

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="group rounded-3xl bg-gradient-to-b from-slate-900/90 via-slate-900/80 to-slate-950 border border-purple-500/30 hover:border-pink-500/80 transition-all duration-500 shadow-2xl hover:shadow-[0_12px_40px_rgba(236,72,153,0.3)] flex flex-col justify-between overflow-hidden relative animated-border-hover"
    >
      
      {/* Top Floating Badge */}
      {combo.badge_text && (
        <div className="absolute top-3 left-3 z-10 bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-lg flex items-center gap-1.5 border border-white/20">
          <Sparkles className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
          <span>{combo.badge_text}</span>
        </div>
      )}

      {/* Image Container with Hover Overlay */}
      <div
        onClick={() => onViewComboDetail && onViewComboDetail(combo)}
        className="relative aspect-video overflow-hidden bg-slate-950 cursor-pointer"
      >
        <img
          src={combo.image_url || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'}
          alt={combo.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
        
        {/* Count Overlay Badge */}
        <div className="absolute bottom-3 right-3 bg-slate-950/90 backdrop-blur-md px-3 py-1 rounded-xl border border-white/10 text-[10px] font-black text-cyan-300 flex items-center gap-1 shadow-md">
          <PackageCheck className="w-3.5 h-3.5 text-cyan-400" />
          <span>{itemsList.length} Items Included</span>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-[10px] text-pink-400 font-black tracking-wider uppercase">
            <Gift className="w-3.5 h-3.5 text-purple-400" />
            <span>Complete Bundle Offer</span>
          </div>

          <h3
            onClick={() => onViewComboDetail && onViewComboDetail(combo)}
            className="text-base sm:text-lg font-black text-white group-hover:text-pink-300 transition-colors cursor-pointer leading-tight"
          >
            {combo.name}
          </h3>

          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {combo.description}
          </p>

          {/* WHAT'S INSIDE THIS BUNDLE CHECKLIST */}
          <div className="pt-2 space-y-1.5 bg-slate-950/80 p-3 rounded-2xl border border-slate-800/80">
            <p className="text-[10px] font-black text-cyan-300 uppercase tracking-widest flex items-center gap-1">
              <PackageCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>What's Inside This Bundle:</span>
            </p>
            <ul className="space-y-1">
              {itemsList.map((item, idx) => (
                <li key={idx} className="flex items-start gap-1.5 text-xs font-semibold text-slate-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="line-clamp-1">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Price & Call To Action Row */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-black text-white text-gradient-neon">
                {I18N.formatBDT(combo.combo_price)}
              </span>
              <span className="text-xs font-semibold text-slate-500 line-through">
                {I18N.formatBDT(combo.original_price)}
              </span>
            </div>
            {savings > 0 && (
              <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-[10px] font-black text-emerald-300 bg-emerald-950/80 border border-emerald-500/30">
                Save {I18N.formatBDT(savings)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {onViewComboDetail && (
              <button
                onClick={() => onViewComboDetail(combo)}
                className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer"
                title="View Bundle Details"
              >
                <Eye className="w-4 h-4 text-cyan-400" />
              </button>
            )}

            <button
              onClick={() => onAddComboToCart(combo)}
              className="px-4 py-2.5 bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 hover:from-pink-400 hover:to-cyan-400 text-white text-xs font-black rounded-xl shadow-lg shadow-pink-600/25 transition-all flex items-center gap-1.5 active:scale-95 whitespace-nowrap border border-white/10 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" /> Add Bundle
            </button>
          </div>
        </div>

      </div>
    </motion.div>
  );
};
