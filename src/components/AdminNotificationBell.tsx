import React, { useState, useEffect, useRef } from 'react';
import {
  getAdminNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from '../lib/notificationStore';
import { AdminNotification } from '../types/database';
import {
  Bell,
  CheckCircle2,
  User,
  ShoppingBag,
  HelpCircle,
  Star,
  X,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

interface AdminNotificationBellProps {
  onNavigateTab: (tab: 'dashboard' | 'products' | 'categories' | 'combos' | 'orders' | 'reviews_questions' | 'users') => void;
}

export const AdminNotificationBell: React.FC<AdminNotificationBellProps> = ({ onNavigateTab }) => {
  const [notifications, setNotifications] = useState<AdminNotification[]>(getAdminNotifications());
  const [unreadCount, setUnreadCount] = useState<number>(getUnreadNotificationCount());
  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const refreshNotifs = () => {
    setNotifications(getAdminNotifications());
    setUnreadCount(getUnreadNotificationCount());
  };

  useEffect(() => {
    refreshNotifs();

    const handleUpdate = () => {
      refreshNotifs();
    };

    window.addEventListener('pichipie_admin_notifications_updated', handleUpdate);
    // Also poll every 3 seconds for active admin tab
    const interval = setInterval(refreshNotifs, 3000);

    return () => {
      window.removeEventListener('pichipie_admin_notifications_updated', handleUpdate);
      clearInterval(interval);
    };
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (n: AdminNotification) => {
    markNotificationAsRead(n.id);
    refreshNotifs();
    setIsOpen(false);

    if (n.link_tab) {
      onNavigateTab(n.link_tab);
    }
  };

  const handleMarkAllRead = () => {
    markAllNotificationsAsRead();
    refreshNotifs();
  };

  const getNotifIcon = (type: AdminNotification['type']) => {
    switch (type) {
      case 'order':
        return <ShoppingBag className="w-4 h-4 text-emerald-400" />;
      case 'signup':
        return <User className="w-4 h-4 text-purple-400" />;
      case 'question':
        return <HelpCircle className="w-4 h-4 text-cyan-400" />;
      case 'review':
        return <Star className="w-4 h-4 text-amber-400 fill-amber-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-pink-400" />;
    }
  };

  const formatTimeAgo = (dateStr: string) => {
    const time = new Date(dateStr).getTime();
    const now = Date.now();
    const diffMin = Math.floor((now - time) / (1000 * 60));

    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      
      {/* Bell Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-pink-500/50 text-slate-300 hover:text-white transition-all cursor-pointer shadow-lg group"
        aria-label="Realtime Admin Notifications"
      >
        <Bell className="w-5 h-5 text-slate-300 group-hover:text-pink-400 transition-colors" />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full border-2 border-slate-950 shadow-lg min-w-[20px] text-center animate-bounce">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Notifications Drawer Popover */}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-slate-950 border border-purple-500/30 rounded-3xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200">
          
          {/* Popover Header */}
          <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-pink-400 animate-pulse" />
              <h3 className="text-sm font-black text-white">Realtime Activity Notifications</h3>
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-[10px] font-bold text-pink-400 hover:text-pink-300 transition-colors cursor-pointer"
                >
                  Mark all read
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-96 overflow-y-auto divide-y divide-slate-900">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 space-y-2">
                <Bell className="w-8 h-8 text-slate-700 mx-auto" />
                <p>No recent activity notifications.</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleNotificationClick(n)}
                  className={`p-4 transition-all cursor-pointer flex items-start gap-3 hover:bg-slate-900/80 ${
                    !n.read ? 'bg-slate-900/40 border-l-2 border-pink-500' : 'opacity-75'
                  }`}
                >
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 shrink-0 mt-0.5">
                    {getNotifIcon(n.type)}
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black text-white leading-snug">{n.title}</h4>
                      <span className="text-[10px] text-slate-500 font-mono shrink-0">
                        {formatTimeAgo(n.created_at)}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-300 leading-relaxed font-sans line-clamp-2">
                      {n.message}
                    </p>
                  </div>

                  <ChevronRight className="w-4 h-4 text-slate-600 shrink-0 self-center" />
                </div>
              ))
            )}
          </div>

          {/* Popover Footer */}
          <div className="p-3 bg-slate-900/60 border-t border-slate-900 text-center">
            <span className="text-[10px] text-slate-500 font-bold">
              ⚡ Realtime Event Stream Active
            </span>
          </div>

        </div>
      )}

    </div>
  );
};
