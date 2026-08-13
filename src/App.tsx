import React, { useState, useEffect } from 'react';
import { CartProvider, useCart } from './context/CartContext';
import { Header } from './components/Header';
import { HomePage } from './pages/HomePage';
import { ProductListingPage } from './pages/ProductListingPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { FlashSalePage } from './pages/FlashSalePage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { UserProfilePage } from './pages/UserProfilePage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ComboDetailModal } from './components/ComboDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { BuildCustomGiftBoxPage } from './pages/BuildCustomGiftBoxPage';
import { AdminAuthGate } from './components/AdminAuthGate';
import { AdminDashboard } from './components/AdminDashboard';
import { ProductWithVariants, ComboPackage } from './types/database';
import { useAuth } from './context/AuthContext';
import { I18N } from './constants/i18n';
import { Sparkles, Heart, ArrowLeft } from 'lucide-react';

function AppContent() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { user, openAuthModal } = useAuth();
  
  const [selectedProduct, setSelectedProduct] = useState<ProductWithVariants | null>(null);
  const [detailProductPage, setDetailProductPage] = useState<ProductWithVariants | null>(null);
  const [selectedCombo, setSelectedCombo] = useState<ComboPackage | null>(null);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);

  // Order confirmation state
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    total: number;
    customerName: string;
    division: string;
  } | null>(null);

  const { addToCart, addComboToCart, toastMessage, toastData, dismissToast } = useCart();

  // Secure Admin Access Triggers (#admin URL route or Ctrl + Shift + Win / A hotkey)
  useEffect(() => {
    const checkAdminRoute = () => {
      const href = window.location.href.toLowerCase();
      if (href.includes('#admin') || href.includes('?admin') || href.includes('/admin')) {
        setIsAdminMode(true);
      }
    };
    checkAdminRoute();
    window.addEventListener('hashchange', checkAdminRoute);

    const handleKeyDown = (e: KeyboardEvent) => {
      // Hotkey: Ctrl + Shift + Win only
      const isWinKey = e.key === 'Meta' || e.key === 'Win' || e.code === 'MetaLeft' || e.code === 'MetaRight';

      if (e.ctrlKey && e.shiftKey && isWinKey) {
        e.preventDefault();
        setIsAdminMode((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('hashchange', checkAdminRoute);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Sync tab with browser history & URL hash & scroll to top
  const changeTab = (newTab: string, pushToHistory = true) => {
    setActiveTab(newTab);
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (pushToHistory) {
      window.history.pushState({ tab: newTab }, '', `#${newTab}`);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeTab]);

  // Browser Back Button (popstate listener)
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      // 1. Close cart drawer if open
      if (isCartOpen) {
        setIsCartOpen(false);
        return;
      }
      // 2. Close quick product modal if open
      if (selectedProduct) {
        setSelectedProduct(null);
        return;
      }
      // 3. Close combo modal if open
      if (selectedCombo) {
        setSelectedCombo(null);
        return;
      }

      // 4. Navigate tab back
      const target = e.state?.tab || window.location.hash.replace('#', '') || 'home';
      setActiveTab(target);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isCartOpen, selectedProduct, selectedCombo]);

  const handleNavigateBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      changeTab('home');
    }
  };

  const handleNavigateToCatalog = (catSlug?: string) => {
    setSelectedCategorySlug(catSlug);
    changeTab('products');
  };

  const handleOrderSuccess = (orderId: string, total: number, customerName: string, division: string) => {
    setConfirmedOrder({ orderId, total, customerName, division });
    changeTab('confirmation');
  };

  const handleSelectProduct = (product: ProductWithVariants) => {
    setDetailProductPage(product);
    changeTab('product-detail');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-pink-500 selection:text-white">
      
      {/* Ultra-Modern Add to Cart Notification Card */}
      {(toastData || toastMessage) && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-slate-900/95 backdrop-blur-xl border border-pink-500/40 rounded-3xl p-4 shadow-[0_20px_50px_rgba(236,72,153,0.25)] flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-300">
          {toastData?.image ? (
            <img
              src={toastData.image}
              alt="Added product"
              className="w-12 h-12 object-cover rounded-2xl border border-pink-500/30 shrink-0 shadow-md"
            />
          ) : (
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 p-0.5 shrink-0 shadow-md">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-pink-400 animate-pulse" />
              </div>
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black text-white truncate">
                {toastData?.title || 'Notification'}
              </h4>
              <button
                onClick={dismissToast}
                className="text-slate-400 hover:text-white text-xs font-bold p-1 rounded-full hover:bg-slate-800 transition-colors"
              >
                ✕
              </button>
            </div>

            <p className="text-[11px] text-slate-300 font-bold line-clamp-1 mt-0.5">
              {toastData?.subtitle || toastMessage}
            </p>

            <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-800/80">
              {toastData?.price ? (
                <span className="text-xs font-black text-pink-400">{I18N.formatBDT(toastData.price)}</span>
              ) : (
                <span className="text-[10px] text-emerald-400 font-bold">● Item Saved</span>
              )}

              <button
                onClick={() => {
                  dismissToast();
                  setIsCartOpen(true);
                }}
                className="px-2.5 py-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black text-[10px] rounded-xl shadow-sm transition-all cursor-pointer"
              >
                View Bag 🛒
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Header (Hidden in Admin Mode for full isolation) */}
      {!isAdminMode && (
        <Header
          activeTab={activeTab}
          setActiveTab={(tab) => {
            if (tab === 'products') setSelectedCategorySlug(undefined);
            changeTab(tab);
          }}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenCart={() => setIsCartOpen(true)}
          isAdmin={isAdminMode}
          setIsAdmin={setIsAdminMode}
          onSelectCategory={(slug) => handleNavigateToCatalog(slug)}
        />
      )}

      {/* Global Sticky Back Navigation Bar (Visible on sub-pages when not home) */}
      {!isAdminMode && activeTab !== 'home' && (
        <div className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 sm:px-8 py-2 flex items-center justify-between sticky top-16 z-30 shadow-md">
          <button
            onClick={handleNavigateBack}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-white text-xs font-bold transition-all cursor-pointer shadow-sm group"
          >
            <ArrowLeft className="w-4 h-4 text-pink-400 group-hover:-translate-x-1 transition-transform" />
            <span>Back to Previous Page</span>
          </button>

          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider hidden sm:block">
            PichiPie Store • {activeTab.replace('-', ' ')}
          </span>

          <button
            onClick={() => changeTab('home')}
            className="text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
          >
            Go to Store Home 🏠
          </button>
        </div>
      )}

      {/* Main Body */}
      <main className="flex-1">
        {isAdminMode ? (
          <AdminAuthGate onExitAdmin={() => setIsAdminMode(false)}>
            <AdminDashboard />
          </AdminAuthGate>
        ) : (
          <>
            {activeTab === 'home' && (
              <HomePage
                onSelectProduct={handleSelectProduct}
                onNavigateToCatalog={handleNavigateToCatalog}
                onNavigateToFlashSale={() => setActiveTab('flash-sale')}
              />
            )}

            {activeTab === 'products' && (
              <ProductListingPage
                onSelectProduct={handleSelectProduct}
                initialCategorySlug={selectedCategorySlug}
              />
            )}

            {activeTab === 'flash-sale' && (
              <FlashSalePage
                onSelectProduct={handleSelectProduct}
                onBackToHome={() => setActiveTab('home')}
              />
            )}

            {activeTab === 'custom-gift-box' && (
              <BuildCustomGiftBoxPage
                onNavigateHome={() => setActiveTab('home')}
                onOpenCart={() => setIsCartOpen(true)}
              />
            )}

            {activeTab === 'track-order' && (
              <TrackOrderPage
                onBackToHome={() => setActiveTab('home')}
                initialOrderId={confirmedOrder?.orderId}
              />
            )}

            {activeTab === 'profile' && (
              <UserProfilePage
                onBackToHome={() => setActiveTab('home')}
                onNavigateToTrackOrder={(id) => {
                  setActiveTab('track-order');
                }}
              />
            )}

            {activeTab === 'product-detail' && detailProductPage && (
              <ProductDetailPage
                product={detailProductPage}
                onBack={() => setActiveTab('products')}
                onViewComboDetail={(c) => setSelectedCombo(c)}
              />
            )}

            {activeTab === 'checkout' && (
              <CheckoutPage
                onOrderSuccess={handleOrderSuccess}
                onNavigateToCart={() => setIsCartOpen(true)}
              />
            )}

            {activeTab === 'confirmation' && confirmedOrder && (
              <OrderConfirmationPage
                orderId={confirmedOrder.orderId}
                totalAmount={confirmedOrder.total}
                customerName={confirmedOrder.customerName}
                division={confirmedOrder.division}
                onNavigateHome={() => setActiveTab('home')}
              />
            )}
          </>
        )}
      </main>

      {/* Product Detail Quick Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(product, variant, qty) => addToCart(product, variant, qty)}
      />

      {/* Combo Detail Modal */}
      <ComboDetailModal
        combo={selectedCombo}
        onClose={() => setSelectedCombo(null)}
        onAddComboToCart={addComboToCart}
      />

      {/* Cart Slide-over Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onNavigateToCheckout={() => {
          setIsCartOpen(false);
          if (!user) {
            openAuthModal('signin');
          } else {
            setActiveTab('checkout');
          }
        }}
      />

      {/* Global User Sign In / OTP Auth Modal */}
      <AuthModal />

      {/* Modern Short Footer (Hidden in Admin Mode) */}
      {!isAdminMode && <Footer onNavigateToCatalog={handleNavigateToCatalog} />}
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <AppContent />
    </CartProvider>
  );
}
