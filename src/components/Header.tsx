import React, { useState, useRef, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import {
  ShoppingBag,
  Search,
  ShieldCheck,
  MapPin,
  Truck,
  User,
  ChevronDown,
  LogOut,
  Package,
  Gift,
  Menu,
  X,
  Zap,
  Sparkles,
} from 'lucide-react';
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
  setIsAdmin,
  onSelectCategory,
}) => {
  const { cartCount } = useCart();
  const { user, openAuthModal, logout } = useAuth();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const categoryRef = useRef<HTMLDivElement>(null);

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

  const navigateCategory = (slug?: string) => {
    setIsCategoryMenuOpen(false);
    setIsMobileMenuOpen(false);
    if (onSelectCategory) onSelectCategory(slug);
    else setActiveTab('products');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 border-b border-[#1A1A1A]/10">
      {/* Top Bangladesh Delivery Ribbon */}
      <div className="bg-[#1A1A1A] text-[#FAF8F5] py-1.5 px-4 text-[11px] sm:text-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[#E7C679] font-medium shrink-0">
            <Truck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Nationwide Express</span>
          </span>

          <p className="text-center mx-auto truncate font-medium">
            Free Cash on Delivery on orders over{' '}
            <span className="font-semibold text-[#E7C679] tabular-nums">৳2,000</span>{' '}
            <span className="hidden md:inline text-[#FAF8F5]/75">across all 8 divisions of Bangladesh</span>
          </p>

          <span className="hidden md:inline-flex items-center gap-1 text-[#FAF8F5]/80 font-medium shrink-0">
            <MapPin className="w-3.5 h-3.5 text-[#E7C679]" aria-hidden="true" />
            <span>64 Districts</span>
          </span>
        </div>
      </div>

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Mobile Menu Trigger + Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((v) => !v)}
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
            className="lg:hidden p-2 rounded-lg border border-[#1A1A1A]/15 text-[#1A1A1A] hover:bg-[#F3EFE8] transition-colors cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('home');
              setIsMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-left cursor-pointer group"
          >
            <span className="font-serif text-2xl font-semibold tracking-tight text-[#1A1A1A] block leading-none">
              Pichi<span className="text-[#9E2A2B]">Pie</span>
            </span>
            <span className="text-[10px] font-medium text-[#767168] tracking-wide block mt-0.5">
              Dhaka Boutique &amp; Essentials
            </span>
          </button>
        </div>

        {/* Search Input */}
        <div className="flex-1 max-w-md hidden md:block">
          <div className="relative">
            <Search className="w-4 h-4 text-[#767168] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search products"
              placeholder="Search sarees, bangles, cosmetics, watches, chargers"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-[#1A1A1A]/12 rounded-xl pl-10 pr-4 py-2 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B] transition-colors"
            />
          </div>
        </div>

        {/* Desktop Nav + Account + Bag */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1 text-xs font-medium">
            {/* Categories Mega Dropdown */}
            <div className="relative" ref={categoryRef}>
              <button
                type="button"
                onClick={() => setIsCategoryMenuOpen(!isCategoryMenuOpen)}
                aria-expanded={isCategoryMenuOpen}
                className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                  isCategoryMenuOpen || activeTab === 'products'
                    ? 'bg-[#1A1A1A] text-[#FAF8F5]'
                    : 'text-[#4A4742] hover:text-[#1A1A1A] hover:bg-[#F3EFE8]'
                }`}
              >
                <span>Collections</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isCategoryMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isCategoryMenuOpen && (
                <div className="absolute top-full left-0 mt-2.5 w-[560px] bg-white border border-[#1A1A1A]/15 rounded-2xl p-6 shadow-[0_24px_48px_-16px_rgba(26,26,26,0.18)] z-50">
                  <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-3 mb-4">
                    <h4 className="font-serif text-base font-semibold text-[#1A1A1A]">
                      Shop by Department
                    </h4>
                    <button
                      type="button"
                      onClick={() => navigateCategory(undefined)}
                      className="text-xs font-semibold text-[#9E2A2B] hover:text-[#1A1A1A] transition-colors cursor-pointer"
                    >
                      View all products
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#1A1A1A]/8 space-y-2">
                      <h5 className="text-xs font-semibold text-[#9E2A2B] border-b border-[#1A1A1A]/10 pb-2">
                        Women&apos;s Fashion &amp; Beauty
                      </h5>
                      <div className="space-y-1 text-xs">
                        {[
                          { label: 'Sarees & Ethnic Wear', meta: 'Jamdani / Katan', slug: 'saree' },
                          { label: 'Reshmi Glass Churi', meta: 'Bangles', slug: 'churi' },
                          { label: 'Lipsticks & Cosmetics', meta: 'Matte / Velvet', slug: 'lipstick' },
                          { label: "Women's Apparel", meta: 'Kurti / Dresses', slug: 'womens-clothing' },
                        ].map((item) => (
                          <button
                            key={item.slug}
                            type="button"
                            onClick={() => navigateCategory(item.slug)}
                            className="w-full text-left py-1 text-[#4A4742] hover:text-[#9E2A2B] transition-colors cursor-pointer flex items-center justify-between"
                          >
                            <span>{item.label}</span>
                            <span className="text-[10px] text-[#767168]">{item.meta}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#1A1A1A]/8 space-y-2">
                      <h5 className="text-xs font-semibold text-[#1A1A1A] border-b border-[#1A1A1A]/10 pb-2">
                        Men&apos;s Fashion &amp; Accessories
                      </h5>
                      <div className="space-y-1 text-xs">
                        {[
                          { label: 'Shirts & Panjabi', meta: 'Linen / Cotton', slug: 'mens-clothing' },
                          { label: 'Luxury Watches', meta: 'Steel / Leather', slug: 'watches' },
                          { label: 'Leather Belts & Wallets', meta: 'Full-grain', slug: 'belts' },
                          { label: 'Sunglasses & Optics', meta: 'UV400', slug: 'sunglasses' },
                        ].map((item) => (
                          <button
                            key={item.slug}
                            type="button"
                            onClick={() => navigateCategory(item.slug)}
                            className="w-full text-left py-1 text-[#4A4742] hover:text-[#9E2A2B] transition-colors cursor-pointer flex items-center justify-between"
                          >
                            <span>{item.label}</span>
                            <span className="text-[10px] text-[#767168]">{item.meta}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#1A1A1A]/8 space-y-2">
                      <h5 className="text-xs font-semibold text-[#1A1A1A] border-b border-[#1A1A1A]/10 pb-2">
                        Tech &amp; Lifestyle
                      </h5>
                      <div className="space-y-1 text-xs">
                        {[
                          { label: 'Fast GaN Chargers', meta: '65W Type-C', slug: 'chargers' },
                          { label: 'Rechargeable Fans', meta: 'Silent USB', slug: 'fans' },
                          { label: 'Desk & Ambient Lights', meta: 'Solar / LED', slug: 'lights' },
                        ].map((item) => (
                          <button
                            key={item.slug}
                            type="button"
                            onClick={() => navigateCategory(item.slug)}
                            className="w-full text-left py-1 text-[#4A4742] hover:text-[#9E2A2B] transition-colors cursor-pointer flex items-center justify-between"
                          >
                            <span>{item.label}</span>
                            <span className="text-[10px] text-[#767168]">{item.meta}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#1A1A1A]/8 space-y-2">
                      <h5 className="text-xs font-semibold text-[#8A6420] border-b border-[#1A1A1A]/10 pb-2">
                        Gift Boxes &amp; Combos
                      </h5>
                      <div className="space-y-1 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setIsCategoryMenuOpen(false);
                            setActiveTab('custom-gift-box');
                          }}
                          className="w-full text-left py-1 text-[#4A4742] hover:text-[#9E2A2B] transition-colors cursor-pointer flex items-center justify-between"
                        >
                          <span>Custom Gift Box Builder</span>
                          <span className="text-[10px] text-[#9E2A2B] font-semibold">Custom</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateCategory('festive-combos')}
                          className="w-full text-left py-1 text-[#4A4742] hover:text-[#9E2A2B] transition-colors cursor-pointer"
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
              type="button"
              onClick={() => setActiveTab('track-order')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'track-order'
                  ? 'bg-[#1A1A1A] text-[#FAF8F5]'
                  : 'text-[#4A4742] hover:text-[#1A1A1A] hover:bg-[#F3EFE8]'
              }`}
            >
              <Truck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Track Order</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('flash-sale')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'flash-sale'
                  ? 'bg-[#9E2A2B] text-[#FAF8F5]'
                  : 'text-[#9E2A2B] hover:bg-[#9E2A2B]/8'
              }`}
            >
              <Zap className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Flash Sale</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('custom-gift-box')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'custom-gift-box'
                  ? 'bg-[#1A1A1A] text-[#FAF8F5]'
                  : 'text-[#4A4742] hover:text-[#1A1A1A] hover:bg-[#F3EFE8]'
              }`}
            >
              <Gift className="w-3.5 h-3.5 text-[#B58938]" aria-hidden="true" />
              <span>Gift Box</span>
            </button>
          </nav>

          {/* Profile or Sign In */}
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                aria-expanded={isProfileMenuOpen}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white border border-[#1A1A1A]/15 hover:border-[#1A1A1A]/30 text-[#1A1A1A] transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-[#1A1A1A] text-[#FAF8F5] flex items-center justify-center font-semibold text-xs uppercase">
                  {user.name.charAt(0)}
                </div>

                <div className="text-left hidden sm:block">
                  <div className="text-xs font-semibold leading-none text-[#1A1A1A] truncate max-w-[90px]">
                    {user.name.split(' ')[0]}
                  </div>
                  <span className="text-[10px] text-[#1F6F50] font-medium block mt-0.5">
                    Account
                  </span>
                </div>

                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#767168] transition-transform ${
                    isProfileMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-[#1A1A1A]/15 rounded-2xl shadow-[0_20px_40px_-14px_rgba(26,26,26,0.18)] overflow-hidden z-50 p-2 space-y-1">
                  <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#1A1A1A]/8 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-[#1A1A1A] truncate">{user.name}</span>
                      <ShieldCheck className="w-3.5 h-3.5 text-[#1F6F50] shrink-0" aria-hidden="true" />
                    </div>
                    <p className="text-[11px] text-[#767168] truncate">{user.email}</p>
                    {user.phone && (
                      <p className="text-[11px] font-mono text-[#4A4742]">{user.phone}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('profile');
                      setIsProfileMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 rounded-lg hover:bg-[#F3EFE8] text-left text-xs font-medium text-[#1A1A1A] transition-colors flex items-center gap-2.5 cursor-pointer"
                  >
                    <User className="w-4 h-4 text-[#767168]" />
                    <span>Customer Profile</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('profile');
                      setIsProfileMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 rounded-lg hover:bg-[#F3EFE8] text-left text-xs font-medium text-[#1A1A1A] transition-colors flex items-center gap-2.5 cursor-pointer"
                  >
                    <Package className="w-4 h-4 text-[#767168]" />
                    <span>Order History</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('track-order');
                      setIsProfileMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 rounded-lg hover:bg-[#F3EFE8] text-left text-xs font-medium text-[#1A1A1A] transition-colors flex items-center gap-2.5 cursor-pointer"
                  >
                    <Truck className="w-4 h-4 text-[#767168]" />
                    <span>Track Parcel</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsAdmin(true);
                      setIsProfileMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 rounded-lg hover:bg-[#F3EFE8] text-left text-xs font-medium text-[#4A4742] transition-colors flex items-center gap-2.5 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-[#B58938]" />
                    <span>Admin Console</span>
                  </button>

                  <div className="pt-1 border-t border-[#1A1A1A]/10">
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setIsProfileMenuOpen(false);
                        setActiveTab('home');
                      }}
                      className="w-full px-3 py-2 rounded-lg hover:bg-[#FEF2F2] text-left text-xs font-medium text-[#B91C1C] transition-colors flex items-center gap-2.5 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('signin')}
              className="px-3 sm:px-3.5 py-2 bg-white hover:bg-[#F3EFE8] border border-[#1A1A1A]/15 text-xs font-semibold text-[#1A1A1A] rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign In</span>
            </button>
          )}

          {/* Bag Button */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag, ${cartCount} items`}
            className="relative px-3 py-2 bg-[#1A1A1A] hover:bg-[#9E2A2B] text-[#FAF8F5] rounded-xl transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline text-xs font-semibold">Bag</span>
            {cartCount > 0 && (
              <span className="px-1.5 py-0.5 min-w-[1.25rem] text-center bg-[#FAF8F5] text-[#1A1A1A] text-[10px] font-bold rounded-full tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-[#1A1A1A]/10 bg-[#FAF8F5] px-4 py-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#767168] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search products"
              placeholder="Search sarees, bangles, tech..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-[#1A1A1A]/12 rounded-xl pl-9 pr-3 py-2.5 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-medium">
            <button
              type="button"
              onClick={() => navigateCategory(undefined)}
              className="p-2.5 rounded-xl bg-white border border-[#1A1A1A]/10 text-left text-[#1A1A1A] cursor-pointer"
            >
              All Collections
            </button>
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                setActiveTab('flash-sale');
              }}
              className="p-2.5 rounded-xl bg-[#9E2A2B]/10 border border-[#9E2A2B]/20 text-left text-[#9E2A2B] font-semibold cursor-pointer"
            >
              Flash Sale
            </button>
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                setActiveTab('custom-gift-box');
              }}
              className="p-2.5 rounded-xl bg-white border border-[#1A1A1A]/10 text-left text-[#1A1A1A] cursor-pointer"
            >
              Custom Gift Box
            </button>
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                setActiveTab('track-order');
              }}
              className="p-2.5 rounded-xl bg-white border border-[#1A1A1A]/10 text-left text-[#1A1A1A] cursor-pointer"
            >
              Track Order
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
