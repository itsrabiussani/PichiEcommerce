import { AdminNotification } from '../types/database';

const NOTIFICATIONS_KEY = 'pichipie_admin_notifications';

let MOCK_NOTIFICATIONS: AdminNotification[] = [
  {
    id: 'notif-1',
    type: 'order',
    title: '📦 New Cash on Delivery Order',
    message: 'Nusrat Jahan placed Order #BD-10904 for ৳6,250',
    user_name: 'Nusrat Jahan',
    user_email: 'nusrat@gmail.com',
    link_tab: 'orders',
    read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 5).toISOString(), // 5 mins ago
  },
  {
    id: 'notif-2',
    type: 'signup',
    title: '👤 New Customer Registered',
    message: 'Tanvir Ahmed (tanvir.bd@gmail.com) created a new account',
    user_name: 'Tanvir Ahmed',
    user_email: 'tanvir.bd@gmail.com',
    link_tab: 'users',
    read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 18).toISOString(), // 18 mins ago
  },
  {
    id: 'notif-3',
    type: 'question',
    title: '❓ New Product Question',
    message: 'Sadia Rahman asked: "Does the Royal Katan Silk come with a blouse piece?"',
    user_name: 'Sadia Rahman',
    user_email: 'sadia@gmail.com',
    link_tab: 'reviews_questions',
    read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 42).toISOString(), // 42 mins ago
  },
  {
    id: 'notif-4',
    type: 'review',
    title: '⭐ New 5-Star Customer Review',
    message: 'Farhana Akter reviewed "Traditional Dhakai Jamdani Saree": "Exquisite quality fabric!"',
    user_name: 'Farhana Akter',
    user_email: 'farhana@gmail.com',
    link_tab: 'reviews_questions',
    read: true,
    created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
  },
];

// Initialize notifications from localStorage
try {
  const saved = localStorage.getItem(NOTIFICATIONS_KEY);
  if (saved) {
    MOCK_NOTIFICATIONS = JSON.parse(saved);
  } else {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(MOCK_NOTIFICATIONS));
  }
} catch (e) {
  console.error('Error loading notifications from localStorage:', e);
}

const saveNotificationsToStorage = () => {
  try {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(MOCK_NOTIFICATIONS));
    // Dispatch custom event for instant cross-component realtime UI sync
    window.dispatchEvent(new CustomEvent('pichipie_admin_notifications_updated'));
  } catch (e) {}
};

export const getAdminNotifications = (): AdminNotification[] => {
  return [...MOCK_NOTIFICATIONS];
};

export const getUnreadNotificationCount = (): number => {
  return MOCK_NOTIFICATIONS.filter((n) => !n.read).length;
};

export const addAdminNotification = (
  notificationData: Omit<AdminNotification, 'id' | 'created_at' | 'read'>
): AdminNotification => {
  const newNotif: AdminNotification = {
    ...notificationData,
    id: 'notif-' + Math.random().toString(36).substring(2, 9),
    read: false,
    created_at: new Date().toISOString(),
  };

  MOCK_NOTIFICATIONS.unshift(newNotif);
  saveNotificationsToStorage();
  return newNotif;
};

export const markNotificationAsRead = (id: string) => {
  const notif = MOCK_NOTIFICATIONS.find((n) => n.id === id);
  if (notif) {
    notif.read = true;
    saveNotificationsToStorage();
  }
};

export const markAllNotificationsAsRead = () => {
  MOCK_NOTIFICATIONS.forEach((n) => (n.read = true));
  saveNotificationsToStorage();
};

export const deleteNotification = (id: string) => {
  MOCK_NOTIFICATIONS = MOCK_NOTIFICATIONS.filter((n) => n.id !== id);
  saveNotificationsToStorage();
};
