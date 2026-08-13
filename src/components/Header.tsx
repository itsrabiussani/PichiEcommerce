import React, { useState, useRef, useEffect } from 'react';
import { I18N } from '../constants/i18n';
import { useCart } from '../context/CartContext';
import { Sparkles, ShoppingBag, Search, ShieldCheck, MapPin, Truck, User, ChevronDown, LogOut, Package, CheckCircle2, Gift } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenCart: () => void;
  isAdmin: boolean;
  setIsAdmin: (val: boolean) => void;
  onSelectCategory?: (categorySlug?: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  onOpenCart,
  isAdmin,
  setIsAdmin,
  onSelectCategory,
}) => {
  const { cartCount } = useCart();
  const { user, openAuthModal, logout } = useAuth();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const categoryRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
      if (categoryRef.current && !categoryRef.current.contains(event.target as Node)) {
        setIsCategoryMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-md border-b border-purple-500/20">
      
      {/* Top Bangladesh Delivery Announcement Ribbon */}
      <div className="bg-gradient-to-r from-slate-950 via-purple-950/70 to-slate-950 border-b border-pink-500/20 py-1 px-4 text-slate-200 flex items-center justify-between text-[11px] sm:text-xs font-semibold tracking-tight shadow-inner">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-2 overflow-hidden">
          
          {/* Left Micro-Badge */}
          <div className="hidden sm:flex items-center gap-1.5 shrink-0 bg-pink-500/10 border border-pink-500/25 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-pink-300">
            <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-ping" />
            <Truck className="w-3 h-3 text-pink-400" />
            <span>NATIONWIDE EXPRESS</span>
          </div>

          {/* Center Announcement Text */}
          <div className="flex items-center justify-center gap-1.5 w-full sm:w-auto text-center mx-auto truncate">
            <span className="font-extrabold text-white">Free Cash on Delivery</span>
            <span className="text-slate-400 text-[10px] sm:text-xs">•</span>
            <span className="text-slate-300">Orders over</span>
            <span className="px-1.5 py-0.5 bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-500/30 rounded text-pink-300 font-black text-[11px]">৳2,000</span>
            <span className="hidden md:inline text-slate-300 font-normal">across all 8 Divisions in Bangladesh</span>
          </div>

          {/* Right Micro-Badge */}
          <div className="hidden md:flex items-center gap-1 shrink-0 text-[10px] font-extrabold text-cyan-300 bg-cyan-950/80 border border-cyan-500/30 px-2.5 py-0.5 rounded-full">
            <MapPin className="w-3 h-3 text-cyan-400" />
            <span>64 DISTRICTS</span>
          </div>

        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <div
          onClick={() => {
            setActiveTab('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-3 cursor-pointer group shrink-0"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 via-purple-600 to-pink-500 p-0.5 shadow-lg shadow-purple-600/30 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-pink-400 group-hover:rotate-12 transition-transform" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-1">
              <span>Pichi</span>
              <span className="text-gradient-neon">Pie</span>
            </h1>
            <p className="text-[10px] font-extrabold text-cyan-400 tracking-wider uppercase">
              Bangladesh Store
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-md hidden md:block">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search Sarees, Churi, Makeup, Watches, Chargers in BDT..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-full pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
            />
          </div>
        </div>

        {/* Navigation Actions */}
        <div className="flex items-center gap-3">
          
          <nav className="hidden lg:flex items-center gap-1 bg-slate-900/80 p-1 rounded-2xl border border-slate-800 text-xs font-bold">
            {/* Categories Mega Dropdown Button */}
            <div className="relative" ref={categoryRef}>
              <button
                onClick={() => setIsCategoryMenuOpen(!isCategoryMenuOpen)}
                className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 font-extrabold cursor-pointer ${
                  isCategoryMenuOpen || activeTab === 'products'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>Categories</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isCategoryMenuOpen ? 'rotate-180 text-pink-300' : ''}`} />
              </button>

              {/* Categories Mega-Menu Dropdown Panel */}
              {isCategoryMenuOpen && (
                <div className="absolute top-full left-0 mt-3 w-[580px] bg-slate-950/95 backdrop-blur-2xl border border-purple-500/40 rounded-3xl p-6 shadow-[0_20px_60px_rgba(0,0,0,0.8)] z-50 animate-in fade-in slide-in-from-top-3 duration-200">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                    <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-pink-400" />
                      <span>Browse Store Categories</span>
                    </h4>
                    <button
                      onClick={() => {
                        setIsCategoryMenuOpen(false);
                        if (onSelectCategory) onSelectCategory(undefined);
                        else setActiveTab('products');
                      }}
                      className="text-[11px] font-extrabold text-pink-400 hover:text-white transition-colors cursor-pointer"
                    >
                      View All Products →
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-5">
                    {/* Women Section */}
                    <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2">
                      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                        <span className="text-sm">👩</span>
                        <h5 className="text-xs font-black text-pink-300">Women's Fashion & Beauty</h5>
                      </div>
                      <div className="space-y-1 text-xs">
                        <button
                          onClick={() => {
                            setIsCategoryMenuOpen(false);
                            if (onSelectCategory) onSelectCategory('saree');
                          }}
                          className="w-full text-left py-1 text-slate-300 hover:text-pink-400 font-medium transition-colors cursor-pointer flex items-center justify-between"
                        >
                          <span>Sarees & Ethnic Wear</span>
                          <span className="text-[10px] text-slate-500 font-mono">Jamdani/Katan</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsCategoryMenuOpen(false);
                            if (onSelectCategory) onSelectCategory('churi');
                          }}
                          className="w-full text-left py-1 text-slate-300 hover:text-pink-400 font-medium transition-colors cursor-pointer flex items-center justify-between"
                        >
                          <span>Reshmi Glass Churi</span>
                          <span className="text-[10px] text-slate-500 font-mono">Bangles</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsCategoryMenuOpen(false);
                            if (onSelectCategory) onSelectCategory('lipstick');
                          }}
                          className="w-full text-left py-1 text-slate-300 hover:text-pink-400 font-medium transition-colors cursor-pointer flex items-center justify-between"
                        >
                          <span>Lipsticks & Cosmetics</span>
                          <span className="text-[10px] text-slate-500 font-mono">Matte/Velvet</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsCategoryMenuOpen(false);
                            if (onSelectCategory) onSelectCategory('womens-clothing');
                          }}
                          className="w-full text-left py-1 text-slate-300 hover:text-pink-400 font-medium transition-colors cursor-pointer"
                        >
                          <span>Women's Apparel & Dresses</span>
                        </button>
                      </div>
                    </div>

                    {/* Men Section */}
                    <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2">
                      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                        <span className="text-sm">👨</span>
                        <h5 className="text-xs font-black text-cyan-300">Men's Fashion & Lifestyle</h5>
                      </div>
                      <div className="space-y-1 text-xs">
                        <button
                          onClick={() => {
                            setIsCategoryMenuOpen(false);
                            if (onSelectCategory) onSelectCategory('mens-clothing');
                          }}
                          className="w-full text-left py-1 text-slate-300 hover:text-cyan-400 font-medium transition-colors cursor-pointer flex items-center justify-between"
                        >
                          <span>Men's Shirts & Panjabi</span>
                          <span className="text-[10px] text-slate-500 font-mono">Linen/Cotton</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsCategoryMenuOpen(false);
                            if (onSelectCategory) onSelectCategory('watches');
                          }}
                          className="w-full text-left py-1 text-slate-300 hover:text-cyan-400 font-medium transition-colors cursor-pointer flex items-center justify-between"
                        >
                          <span>Luxury Watches</span>
                          <span className="text-[10px] text-slate-500 font-mono">Steel/Leather</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsCategoryMenuOpen(false);
                            if (onSelectCategory) onSelectCategory('belts');
                          }}
                          className="w-full text-left py-1 text-slate-300 hover:text-cyan-400 font-medium transition-colors cursor-pointer"
                        >
                          <span>Leather Belts & Wallets</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsCategoryMenuOpen(false);
                            if (onSelectCategory) onSelectCategory('sunglasses');
                          }}
                          className="w-full text-left py-1 text-slate-300 hover:text-cyan-400 font-medium transition-colors cursor-pointer"
                        >
                          <span>Sunglasses & Optics</span>
                        </button>
                      </div>
                    </div>

                    {/* Tech Section */}
                    <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2">
                      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                        <span className="text-sm">⚡</span>
                        <h5 className="text-xs font-black text-amber-300">Tech & Appliances</h5>
                      </div>
                      <div className="space-y-1 text-xs">
                        <button
                          onClick={() => {
                            setIsCategoryMenuOpen(false);
                            if (onSelectCategory) onSelectCategory('chargers');
                          }}
                          className="w-full text-left py-1 text-slate-300 hover:text-amber-400 font-medium transition-colors cursor-pointer flex items-center justify-between"
                        >
                          <span>Fast GaN Chargers</span>
                          <span className="text-[10px] text-slate-500 font-mono">65W Type-C</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsCategoryMenuOpen(false);
                            if (onSelectCategory) onSelectCategory('fans');
                          }}
                          className="w-full text-left py-1 text-slate-300 hover:text-amber-400 font-medium transition-colors cursor-pointer flex items-center justify-between"
                        >
                          <span>Rechargeable Fans</span>
                          <span className="text-[10px] text-slate-500 font-mono">Silent USB</span>
                        </button>
                      </div>
                    </div>

                    {/* Combos & Gifts Section */}
                    <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2">
                      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                        <span className="text-sm">🎁</span>
                        <h5 className="text-xs font-black text-purple-300">Gift Packages & Combos</h5>
                      </div>
                      <div className="space-y-1 text-xs">
                        <button
                          onClick={() => {
                            setIsCategoryMenuOpen(false);
                            setActiveTab('custom-gift-box');
                          }}
                          className="w-full text-left py-1 text-slate-300 hover:text-purple-400 font-medium transition-colors cursor-pointer flex items-center justify-between"
                        >
                          <span>Custom Gift Box Builder</span>
                          <span className="text-[10px] text-amber-400 font-bold">Build Your Own</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsCategoryMenuOpen(false);
                            if (onSelectCategory) onSelectCategory('festive-combos');
                          }}
                          className="w-full text-left py-1 text-slate-300 hover:text-purple-400 font-medium transition-colors cursor-pointer"
                        >
                          <span>Festive Combo Packages</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveTab('track-order')}
              className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 font-extrabold cursor-pointer ${
                activeTab === 'track-order'
                  ? 'bg-gradient-to-r from-cyan-600 to-purple-600 text-white shadow-lg border border-cyan-400/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Truck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Track Order</span>
            </button>
            <button
              onClick={() => setActiveTab('flash-sale')}
              className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 font-extrabold cursor-pointer ${
                activeTab === 'flash-sale'
                  ? 'bg-gradient-to-r from-red-600 via-pink-600 to-purple-600 text-white shadow-lg shadow-pink-600/30 border border-pink-400/40'
                  : 'bg-gradient-to-r from-red-500/20 via-pink-500/20 to-purple-500/20 border border-red-500/30 text-pink-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
              <span>Flash Sale ⚡</span>
            </button>
            <button
              onClick={() => setActiveTab('custom-gift-box')}
              className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 font-extrabold cursor-pointer ${
                activeTab === 'custom-gift-box'
                  ? 'bg-gradient-to-r from-amber-600 via-pink-500 to-rose-600 text-white shadow-lg border border-amber-400/40'
                  : 'bg-gradient-to-r from-amber-500/10 to-pink-500/10 border border-amber-500/20 text-amber-400 hover:text-white'
              }`}
            >
              <Gift className="w-3.5 h-3.5 text-amber-300" />
              <span>Gift Box 🎁</span>
            </button>
          </nav>

          {/* USER PROFESSIONAL PROFILE PILL & DROPDOWN MENU */}
          {user ? (
            <div className="relative" ref={dropdownRef}>
              
              {/* Profile Trigger Button */}
              <button
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className={`flex items-center gap-2.5 px-3 py-1.5 rounded-2xl transition-all cursor-pointer border shadow-lg ${
                  activeTab === 'profile' || isProfileMenuOpen
                    ? 'bg-gradient-to-r from-purple-950 via-slate-900 to-pink-950 border-pink-400 text-white shadow-pink-600/20'
                    : 'bg-slate-900 border-slate-800 text-slate-200 hover:border-pink-500/50 hover:text-white'
                }`}
              >
                <div className="relative">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-cyan-400 via-purple-500 to-pink-500 p-0.5 flex items-center justify-center font-black text-xs text-white uppercase shadow-md">
                    <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center">
                      {user.name.charAt(0)}
                    </div>
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-slate-950" />
                </div>

                <div className="text-left hidden sm:block">
                  <div className="text-xs font-black leading-none text-white truncate max-w-[90px]">
                    {user.name.split(' ')[0]}
                  </div>
                  <span className="text-[9px] font-bold text-emerald-400 block mt-0.5">Verified User</span>
                </div>

                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isProfileMenuOpen ? 'rotate-180 text-pink-400' : ''}`} />
              </button>

              {/* PROFESSIONAL PROFILE DROPDOWN MENU */}
              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-slate-900/95 backdrop-blur-xl border border-purple-500/30 rounded-3xl shadow-2xl overflow-hidden z-50 p-2 space-y-1">
                  
                  {/* Dropdown User Info Header */}
                  <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-white truncate">{user.name}</span>
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    </div>
                    <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                    <p className="text-[10px] font-mono text-cyan-300 font-bold">{user.phone}</p>
                  </div>

                  {/* Dropdown Menu Action Items */}
                  <button
                    onClick={() => {
                      setActiveTab('profile');
                      setIsProfileMenuOpen(false);
                    }}
                    className="w-full p-2.5 rounded-xl hover:bg-purple-950/60 text-left text-xs font-bold text-slate-200 hover:text-pink-300 transition-all flex items-center gap-2.5 cursor-pointer"
                  >
                    <User className="w-4 h-4 text-pink-400" />
                    <span>My Customer Profile</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('profile');
                      setIsProfileMenuOpen(false);
                    }}
                    className="w-full p-2.5 rounded-xl hover:bg-purple-950/60 text-left text-xs font-bold text-slate-200 hover:text-cyan-300 transition-all flex items-center gap-2.5 cursor-pointer"
                  >
                    <Package className="w-4 h-4 text-cyan-400" />
                    <span>Order History & Receipts</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('track-order');
                      setIsProfileMenuOpen(false);
                    }}
                    className="w-full p-2.5 rounded-xl hover:bg-purple-950/60 text-left text-xs font-bold text-slate-200 hover:text-emerald-300 transition-all flex items-center gap-2.5 cursor-pointer"
                  >
                    <Truck className="w-4 h-4 text-emerald-400" />
                    <span>Track Live Parcel</span>
                  </button>

                  <div className="pt-1 border-t border-slate-800">
                    <button
                      onClick={() => {
                        logout();
                        setIsProfileMenuOpen(false);
                        setActiveTab('home');
                      }}
                      className="w-full p-2.5 rounded-xl hover:bg-rose-500/10 text-left text-xs font-bold text-rose-400 hover:text-rose-300 transition-all flex items-center gap-2.5 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-rose-400" />
                      <span>Sign Out</span>
                    </button>
                  </div>

                </div>
              )}

            </div>
          ) : (
            <button
              onClick={() => openAuthModal('signin')}
              className="px-3.5 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-xs font-black text-white rounded-2xl transition-all cursor-pointer flex items-center gap-1.5 shadow-lg shadow-purple-600/30 active:scale-95"
            >
              <User className="w-4 h-4" />
              <span>Sign In / Register</span>
            </button>
          )}

          {/* Shopping Cart Button */}
          <button
            onClick={onOpenCart}
            className="relative p-2.5 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white rounded-2xl shadow-lg shadow-purple-600/20 transition-all active:scale-95 flex items-center justify-center cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-pink-500 text-white text-[10px] font-black rounded-full flex items-center justify-center ring-2 ring-slate-950 animate-pulse">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
