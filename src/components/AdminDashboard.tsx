import React, { useState } from 'react';
import { AdminDashboardHome } from '../pages/admin/AdminDashboardHome';
import { AdminFlashSalePage } from '../pages/admin/AdminFlashSalePage';
import { AdminClearancePage } from '../pages/admin/AdminClearancePage';
import { AdminProductsPage } from '../pages/admin/AdminProductsPage';
import { AdminCombosPage } from '../pages/admin/AdminCombosPage';
import { AdminCategoriesPage } from '../pages/admin/AdminCategoriesPage';
import { AdminOrdersPage } from '../pages/admin/AdminOrdersPage';
import { AdminCustomersPage } from '../pages/admin/AdminCustomersPage';
import { AdminProfilePage } from '../pages/admin/AdminProfilePage';
import { AdminReviewsQuestionsPage } from '../pages/admin/AdminReviewsQuestionsPage';
import { AdminNotificationBell } from './AdminNotificationBell';
import { LayoutDashboard, Zap, Flame, Package, ShoppingBag, Gift, Tag, Users, Sparkles, UserCheck, MessageSquare } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    'home' | 'flash' | 'clearance' | 'products' | 'combos' | 'categories' | 'orders' | 'reviews_questions' | 'customers' | 'profile'
  >('home');

  // Read active admin profile dynamically
  const [activeAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('pichipie_active_admin_profile');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      name: 'Sultana Rahman',
      designation: '👑 Chief Executive Admin & Store Owner',
      email: 'admin@pichipie.com',
    };
  });

  const handleNavigateTab = (tab: string) => {
    if (tab === 'users') {
      setActiveTab('customers');
    } else if (tab === 'dashboard') {
      setActiveTab('home');
    } else if (tab === 'reviews_questions') {
      setActiveTab('reviews_questions');
    } else if (tab === 'orders') {
      setActiveTab('orders');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Admin Control Bar & Active Profile Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 p-6 bg-slate-900/90 rounded-3xl border border-purple-500/30 shadow-2xl animated-border-hover">
        <div className="flex items-center justify-between lg:justify-start gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-pink-400" />
              <h1 className="text-2xl font-black text-white">PichiPie Admin Control Center</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1.5">
              <span className="text-xs font-bold text-slate-300">Logged in as:</span>
              <span className="text-xs font-black text-white">{activeAdmin.name}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold border border-emerald-500/40">
                {activeAdmin.designation}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">({activeAdmin.email})</span>
            </div>
          </div>

          {/* Realtime Notification Bell */}
          <div className="lg:ml-4">
            <AdminNotificationBell onNavigateTab={handleNavigateTab as any} />
          </div>
        </div>

        {/* Responsive Multi-Row Wrap Tab Navigation Bar */}
        <nav className="flex flex-wrap items-center gap-2 bg-slate-950 p-2 rounded-2xl border border-slate-800 text-xs font-bold w-full lg:w-auto">
          <button
            onClick={() => setActiveTab('home')}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer animated-border-hover ${
              activeTab === 'home'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-600/30 border border-pink-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" /> Overview
          </button>

          <button
            onClick={() => setActiveTab('flash')}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer animated-border-hover ${
              activeTab === 'flash'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-600/30 border border-pink-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" /> Flash Sale ⚡
          </button>

          <button
            onClick={() => setActiveTab('clearance')}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer animated-border-hover ${
              activeTab === 'clearance'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-600/30 border border-pink-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-rose-400" /> Clearance 💥
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer animated-border-hover ${
              activeTab === 'products'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-600/30 border border-pink-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Package className="w-3.5 h-3.5" /> Products
          </button>

          <button
            onClick={() => setActiveTab('combos')}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer animated-border-hover ${
              activeTab === 'combos'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-600/30 border border-pink-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Gift className="w-3.5 h-3.5 text-pink-400" /> Combos
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer animated-border-hover ${
              activeTab === 'categories'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-600/30 border border-pink-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Tag className="w-3.5 h-3.5 text-cyan-400" /> Categories
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer animated-border-hover ${
              activeTab === 'orders'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-600/30 border border-pink-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5 text-amber-400" /> Orders
          </button>

          <button
            onClick={() => setActiveTab('reviews_questions')}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer animated-border-hover ${
              activeTab === 'reviews_questions'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-600/30 border border-pink-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-pink-400" /> Reviews & Q&A ⭐
          </button>

          <button
            onClick={() => setActiveTab('customers')}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer animated-border-hover ${
              activeTab === 'customers'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-600/30 border border-pink-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Customers
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer animated-border-hover ${
              activeTab === 'profile'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-600/30 border border-pink-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5 text-emerald-400" /> Admin Profile 👤
          </button>
        </nav>
      </div>

      {/* View Sub-Pages */}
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

    </div>
  );
};
