import React, { useState, useEffect, useRef } from 'react';
import {
  getAdminNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from '../lib/notificationStore';
import { AdminNotification } from '../types/database';
import { Bell, User, ShoppingBag, HelpCircle, Star, X, ChevronRight } from 'lucide-react';

interface AdminNotificationBellProps {
  onNavigateTab: (
    tab:
      | 'dashboard'
      | 'products'
      | 'categories'
      | 'combos'
      | 'orders'
      | 'reviews_questions'
      | 'users'
  ) => void;
}

export const AdminNotificationBell: React.FC<AdminNotificationBellProps> = ({
  onNavigateTab,
}) => {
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
    const handleUpdate = () => refreshNotifs();
    window.addEventListener('pichipie_admin_notifications_updated', handleUpdate);
    const interval = setInterval(refreshNotifs, 5000);

    return () => {
      window.removeEventListener('pichipie_admin_notifications_updated', handleUpdate);
      clearInterval(interval);
    };
  }, []);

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
    if (n.link_tab) onNavigateTab(n.link_tab);
  };

  const handleMarkAllRead = () => {
    markAllNotificationsAsRead();
    refreshNotifs();
  };

  const getNotifIcon = (type: AdminNotification['type']) => {
    switch (type) {
      case 'order':
        return <ShoppingBag className="w-4 h-4 text-[#1F6F50]" />;
      case 'signup':
        return <User className="w-4 h-4 text-[#1A1A1A]" />;
      case 'question':
        return <HelpCircle className="w-4 h-4 text-[#9E2A2B]" />;
      case 'review':
        return <Star className="w-4 h-4 text-[#B58938] fill-[#B58938]" />;
      default:
        return <Bell className="w-4 h-4 text-[#4A4742]" />;
    }
  };

  const formatTimeAgo = (dateStr: string) => {
    const diffMin = Math.floor((Date.now() - new Date(dateStr).getTime()) / (1000 * 60));
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Admin notifications"
        className="relative p-2.5 rounded-xl bg-[#FAF8F5] border border-[#1A1A1A]/15 hover:border-[#1A1A1A]/35 text-[#1A1A1A] transition-colors cursor-pointer"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 bg-[#9E2A2B] text-[#FAF8F5] text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center tabular-nums">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2.5 w-80 sm:w-96 bg-white border border-[#1A1A1A]/15 rounded-2xl shadow-xl z-50 overflow-hidden">
          <div className="p-4 bg-[#FAF8F5] border-b border-[#1A1A1A]/10 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#1A1A1A]">Activity Notifications</h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="text-[11px] font-medium text-[#9E2A2B] hover:underline cursor-pointer"
                >
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close notifications"
                className="text-[#767168] hover:text-[#1A1A1A] p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-[#1A1A1A]/10">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#767168] space-y-2">
                <Bell className="w-7 h-7 mx-auto opacity-50" />
                <p>No recent notifications.</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleNotificationClick(n)}
                  className={`p-3.5 transition-colors cursor-pointer flex items-start gap-3 hover:bg-[#FAF8F5] ${
                    !n.read ? 'bg-[#FDF5EA]/60 border-l-2 border-[#9E2A2B]' : 'opacity-75'
                  }`}
                >
                  <div className="p-2 rounded-lg bg-[#F3EFE8] border border-[#1A1A1A]/10 shrink-0 mt-0.5">
                    {getNotifIcon(n.type)}
                  </div>

                  <div className="flex-1 space-y-0.5 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-semibold text-[#1A1A1A] truncate">{n.title}</h4>
                      <span className="text-[10px] text-[#767168] shrink-0 tabular-nums">
                        {formatTimeAgo(n.created_at)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#4A4742] leading-relaxed line-clamp-2">
                      {n.message}
                    </p>
                  </div>

                  <ChevronRight className="w-4 h-4 text-[#767168] shrink-0 self-center" />
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
