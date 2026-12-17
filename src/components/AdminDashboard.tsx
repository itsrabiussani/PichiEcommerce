import React, { useState, lazy, Suspense } from 'react';
import { AdminNotificationBell } from './AdminNotificationBell';
import {
  LayoutDashboard,
  Zap,
  Flame,
  Package,
  ShoppingBag,
  Gift,
  Tag,
  Users,
  UserCheck,
  MessageSquare,
} from 'lucide-react';

const AdminDashboardHome = lazy(() =>
  import('../pages/admin/AdminDashboardHome').then((m) => ({ default: m.AdminDashboardHome }))
);
const AdminFlashSalePage = lazy(() =>
  import('../pages/admin/AdminFlashSalePage').then((m) => ({ default: m.AdminFlashSalePage }))
);
const AdminClearancePage = lazy(() =>
  import('../pages/admin/AdminClearancePage').then((m) => ({ default: m.AdminClearancePage }))
);
const AdminProductsPage = lazy(() =>
  import('../pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminCombosPage = lazy(() =>
  import('../pages/admin/AdminCombosPage').then((m) => ({ default: m.AdminCombosPage }))
);
const AdminCategoriesPage = lazy(() =>
  import('../pages/admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminOrdersPage = lazy(() =>
  import('../pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage }))
);
const AdminReviewsQuestionsPage = lazy(() =>
  import('../pages/admin/AdminReviewsQuestionsPage').then((m) => ({
    default: m.AdminReviewsQuestionsPage,
  }))
);
const AdminCustomersPage = lazy(() =>
  import('../pages/admin/AdminCustomersPage').then((m) => ({ default: m.AdminCustomersPage }))
);
const AdminProfilePage = lazy(() =>
  import('../pages/admin/AdminProfilePage').then((m) => ({ default: m.AdminProfilePage }))
);

type AdminTab =
  | 'home'
  | 'flash'
  | 'clearance'
  | 'products'
  | 'combos'
  | 'categories'
  | 'orders'
  | 'reviews_questions'
  | 'customers'
  | 'profile';

const AdminTabFallback: React.FC = () => (
  <div className="p-8 rounded-2xl bg-white border border-[#1A1A1A]/10 space-y-4">
    <div className="h-7 w-48 bg-[#F3EFE8] rounded-lg" />
    <div className="h-40 bg-[#FAF8F5] rounded-xl" />
  </div>
);

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('home');

  const [activeAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('pichipie_active_admin_profile');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      name: 'Sultana Rahman',
      designation: 'Store Owner & Chief Administrator',
      email: 'admin@pichipie.com',
    };
  });

  const handleNavigateTab = (tab: string) => {
    if (tab === 'users') setActiveTab('customers');
    else if (tab === 'dashboard') setActiveTab('home');
    else if (tab === 'reviews_questions') setActiveTab('reviews_questions');
    else if (tab === 'orders') setActiveTab('orders');
  };

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Overview', icon: LayoutDashboard },
    { id: 'flash', label: 'Flash Sale', icon: Zap },
    { id: 'clearance', label: 'Clearance', icon: Flame },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'combos', label: 'Combos', icon: Gift },
    { id: 'categories', label: 'Categories', icon: Tag },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'reviews_questions', label: 'Reviews & Q&A', icon: MessageSquare },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'profile', label: 'Admin Profile', icon: UserCheck },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 p-6 bg-white rounded-2xl border border-[#1A1A1A]/10">
        <div className="flex items-center justify-between lg:justify-start gap-4">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#1A1A1A]">
              PichiPie Operations Console
            </h1>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className="text-xs text-[#767168]">Signed in as</span>
              <span className="text-xs font-semibold text-[#1A1A1A]">{activeAdmin.name}</span>
              <span className="px-2 py-0.5 rounded-full bg-[#EDF7F2] text-[#1F6F50] text-[10px] font-medium border border-[#1F6F50]/20">
                {activeAdmin.designation}
              </span>
            </div>
          </div>

          <div className="lg:ml-4">
            <AdminNotificationBell onNavigateTab={handleNavigateTab as any} />
          </div>
        </div>

        <nav
          aria-label="Admin sections"
          className="flex flex-wrap items-center gap-1.5 bg-[#FAF8F5] p-1.5 rounded-xl border border-[#1A1A1A]/10 text-xs font-medium w-full lg:w-auto"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#1A1A1A] text-[#FAF8F5]'
                    : 'text-[#4A4742] hover:text-[#1A1A1A] hover:bg-[#F3EFE8]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <Suspense fallback={<AdminTabFallback />}>
        {activeTab === 'home' && <AdminDashboardHome />}
        {activeTab === 'flash' && <AdminFlashSalePage />}
        {activeTab === 'clearance' && <AdminClearancePage />}
        {activeTab === 'products' && <AdminProductsPage />}
        {activeTab === 'combos' && <AdminCombosPage />}
        {activeTab === 'categories' && <AdminCategoriesPage />}
        {activeTab === 'orders' && <AdminOrdersPage />}
        {activeTab === 'reviews_questions' && <AdminReviewsQuestionsPage />}
        {activeTab === 'customers' && <AdminCustomersPage />}
        {activeTab === 'profile' && <AdminProfilePage />}
      </Suspense>
    </div>
  );
};
