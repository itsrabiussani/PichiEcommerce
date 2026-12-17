import React, { useState, useEffect, Suspense, lazy } from 'react';
import { LazyMotion, domAnimation } from 'framer-motion';
import { CartProvider, useCart } from './context/CartContext';
import { Header } from './components/Header';
import { HomePage } from './pages/HomePage';
import { Footer } from './components/Footer';
import { ProductWithVariants, ComboPackage } from './types/database';
import { useAuth } from './context/AuthContext';
import { I18N } from './constants/i18n';
import { optimizeImageUrl } from './lib/image';
import { ArrowLeft, CheckCircle2, ShoppingBag, X } from 'lucide-react';

// Route & Overlay Code Splitting (keeps initial storefront bundle small)
const ProductListingPage = lazy(() =>
  import('./pages/ProductListingPage').then((m) => ({ default: m.ProductListingPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const FlashSalePage = lazy(() =>
  import('./pages/FlashSalePage').then((m) => ({ default: m.FlashSalePage }))
);
const BuildCustomGiftBoxPage = lazy(() =>
  import('./pages/BuildCustomGiftBoxPage').then((m) => ({ default: m.BuildCustomGiftBoxPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const OrderConfirmationPage = lazy(() =>
  import('./pages/OrderConfirmationPage').then((m) => ({ default: m.OrderConfirmationPage }))
);
const TrackOrderPage = lazy(() =>
  import('./pages/TrackOrderPage').then((m) => ({ default: m.TrackOrderPage }))
);
const UserProfilePage = lazy(() =>
  import('./pages/UserProfilePage').then((m) => ({ default: m.UserProfilePage }))
);

const ProductDetailModal = lazy(() =>
  import('./components/ProductDetailModal').then((m) => ({ default: m.ProductDetailModal }))
);
const ComboDetailModal = lazy(() =>
  import('./components/ComboDetailModal').then((m) => ({ default: m.ComboDetailModal }))
);
const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);

const AdminAuthGate = lazy(() =>
  import('./components/AdminAuthGate').then((m) => ({ default: m.AdminAuthGate }))
);
const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

const PageFallback: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
    <div className="h-10 w-56 rounded-lg bg-[#EAE4DA] mb-6" />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="h-80 rounded-2xl bg-[#F3EFE8] border border-[#1A1A1A]/10" />
      ))}
    </div>
  </div>
);

function AppContent() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');

  const { user, openAuthModal, isAuthModalOpen } = useAuth();

  const [selectedProduct, setSelectedProduct] = useState<ProductWithVariants | null>(null);
  const [detailProductPage, setDetailProductPage] = useState<ProductWithVariants | null>(null);
  const [selectedCombo, setSelectedCombo] = useState<ComboPackage | null>(null);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);

  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    total: number;
    customerName: string;
    division: string;
  } | null>(null);

  const { addToCart, addComboToCart, toastMessage, toastData, dismissToast } = useCart();

  // Admin Access & Hash Route Sync
  useEffect(() => {
    const syncRouteFromLocation = () => {
      const href = window.location.href.toLowerCase();
      if (href.includes('#admin') || href.includes('?admin') || href.includes('/admin')) {
        setIsAdminMode(true);
        return;
      }
      const rawHash = window.location.hash.replace('#', '').toLowerCase();
      if (rawHash === 'catalog' || rawHash === 'products') {
        setActiveTab('products');
      } else if (
        rawHash === 'home' ||
        rawHash === 'flash-sale' ||
        rawHash === 'custom-gift-box' ||
        rawHash === 'track-order' ||
        rawHash === 'profile' ||
        rawHash === 'checkout'
      ) {
        setActiveTab(rawHash);
      }
    };
    syncRouteFromLocation();
    window.addEventListener('hashchange', syncRouteFromLocation);

    const handleKeyDown = (e: KeyboardEvent) => {
      const isWinKey = e.key === 'Meta' || e.key === 'Win' || e.code === 'MetaLeft' || e.code === 'MetaRight';
      if (e.ctrlKey && e.shiftKey && isWinKey) {
        e.preventDefault();
        setIsAdminMode((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('hashchange', syncRouteFromLocation);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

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

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (isCartOpen) {
        setIsCartOpen(false);
        return;
      }
      if (selectedProduct) {
        setSelectedProduct(null);
        return;
      }
      if (selectedCombo) {
        setSelectedCombo(null);
        return;
      }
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
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1A1A] flex flex-col font-sans selection:bg-[#9E2A2B] selection:text-[#FAF8F5]">
      {/* Editorial Add-to-Bag Notification Card */}
      {(toastData || toastMessage) && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 max-w-sm w-[calc(100%-3rem)] bg-white border border-[#1A1A1A]/15 rounded-2xl p-4 shadow-[0_18px_40px_-14px_rgba(26,26,26,0.18)] flex items-center gap-3.5"
        >
          {toastData?.image ? (
            <img
              src={optimizeImageUrl(toastData.image, 120, 75)}
              alt=""
              className="w-12 h-12 object-cover rounded-xl border border-[#1A1A1A]/10 shrink-0"
            />
          ) : (
            <div className="w-11 h-11 rounded-xl bg-[#1F6F50]/10 border border-[#1F6F50]/20 text-[#1F6F50] shrink-0 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-semibold text-[#1A1A1A] truncate">
                {toastData?.title || 'Added to bag'}
              </h4>
              <button
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="text-[#767168] hover:text-[#1A1A1A] p-1 rounded-lg hover:bg-[#F3EFE8] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-[11px] text-[#4A4742] line-clamp-1 mt-0.5">
              {toastData?.subtitle || toastMessage}
            </p>

            <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#1A1A1A]/10">
              {toastData?.price ? (
                <span className="text-xs font-semibold text-[#9E2A2B] tabular-nums">
                  {I18N.formatBDT(toastData.price)}
                </span>
              ) : (
                <span className="text-[11px] text-[#1F6F50] font-medium">Saved to bag</span>
              )}

              <button
                onClick={() => {
                  dismissToast();
                  setIsCartOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#1A1A1A] hover:bg-[#9E2A2B] text-[#FAF8F5] font-semibold text-[11px] rounded-lg transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-3 h-3" />
                <span>View Bag</span>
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
          setSearchQuery={(q) => {
            setSearchQuery(q);
            if (q.trim() && activeTab !== 'products') {
              changeTab('products');
            }
          }}
          onOpenCart={() => setIsCartOpen(true)}
          isAdmin={isAdminMode}
          setIsAdmin={setIsAdminMode}
          onSelectCategory={(slug) => handleNavigateToCatalog(slug)}
        />
      )}

      {/* Sub-page Back Navigation Bar */}
      {!isAdminMode && activeTab !== 'home' && (
        <div className="bg-[#F3EFE8] border-b border-[#1A1A1A]/10 px-4 sm:px-8 py-2.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <button
              onClick={handleNavigateBack}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white hover:bg-[#FAF8F5] border border-[#1A1A1A]/15 text-[#1A1A1A] text-xs font-medium transition-colors cursor-pointer group"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#9E2A2B] group-hover:-translate-x-0.5 transition-transform" />
              <span>Back</span>
            </button>

            <span className="text-xs font-medium text-[#767168] capitalize hidden sm:block">
              PichiPie Store / {activeTab.replace(/-/g, ' ')}
            </span>

            <button
              onClick={() => changeTab('home')}
              className="text-xs font-semibold text-[#9E2A2B] hover:text-[#1A1A1A] transition-colors cursor-pointer"
            >
              Store Home
            </button>
          </div>
        </div>
      )}

      {/* Main Body */}
      <main className="flex-1">
        {isAdminMode ? (
          <Suspense fallback={<PageFallback />}>
            <AdminAuthGate onExitAdmin={() => setIsAdminMode(false)}>
              <AdminDashboard />
            </AdminAuthGate>
          </Suspense>
        ) : (
          <Suspense fallback={<PageFallback />}>
            {activeTab === 'home' && (
              <HomePage
                onSelectProduct={handleSelectProduct}
                onNavigateToCatalog={handleNavigateToCatalog}
                onNavigateToFlashSale={() => changeTab('flash-sale')}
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
                onBackToHome={() => changeTab('home')}
              />
            )}

            {activeTab === 'custom-gift-box' && (
              <BuildCustomGiftBoxPage
                onNavigateHome={() => changeTab('home')}
                onOpenCart={() => setIsCartOpen(true)}
              />
            )}

            {activeTab === 'track-order' && (
              <TrackOrderPage
                onBackToHome={() => changeTab('home')}
                initialOrderId={confirmedOrder?.orderId}
              />
            )}

            {activeTab === 'profile' && (
              <UserProfilePage
                onBackToHome={() => changeTab('home')}
                onNavigateToTrackOrder={() => changeTab('track-order')}
              />
            )}

            {activeTab === 'product-detail' && detailProductPage && (
              <ProductDetailPage
                product={detailProductPage}
                onBack={() => changeTab('products')}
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
                onNavigateHome={() => changeTab('home')}
              />
            )}
          </Suspense>
        )}
      </main>

      {/* Lazy Overlays */}
      <Suspense fallback={null}>
        {selectedProduct && (
          <ProductDetailModal
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={(product, variant, qty) => addToCart(product, variant, qty)}
          />
        )}

        {selectedCombo && (
          <ComboDetailModal
            combo={selectedCombo}
            onClose={() => setSelectedCombo(null)}
            onAddComboToCart={addComboToCart}
          />
        )}

        {isCartOpen && (
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            onNavigateToCheckout={() => {
              setIsCartOpen(false);
              if (!user) {
                openAuthModal('signin');
              } else {
                changeTab('checkout');
              }
            }}
          />
        )}

        {isAuthModalOpen && !isAdminMode && <AuthModal />}
      </Suspense>

      {/* Editorial Footer */}
      {!isAdminMode && <Footer onNavigateToCatalog={handleNavigateToCatalog} />}
    </div>
  );
}

export default function App() {
  return (
    <LazyMotion features={domAnimation}>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </LazyMotion>
  );
}
