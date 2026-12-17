import React, { createContext, useContext, useState, useEffect } from 'react';
import { validateBDPhone } from '../constants/bangladeshData';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  isPhoneVerified: boolean;
  division: string;
  district?: string;
  role?: 'customer' | 'admin';
  created_at: string;
}

export interface UserOrder {
  orderId: string;
  date: string;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  division: string;
  items: { name: string; price: number; quantity: number; image?: string }[];
}

interface AuthContextType {
  user: UserProfile | null;
  userOrders: UserOrder[];
  isAuthModalOpen: boolean;
  openAuthModal: (mode?: 'signin' | 'signup') => void;
  closeAuthModal: () => void;
  authMode: 'signin' | 'signup';
  setAuthMode: (mode: 'signin' | 'signup') => void;
  login: (email: string, phone: string) => boolean;
  signup: (data: { name: string; email: string; phone: string; division: string }) => { success: boolean; error?: string };
  verifyPhoneOTP: (otp: string) => boolean;
  addOrderToHistory: (order: UserOrder) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY_USER = 'pichipie_user';
const STORAGE_KEY_ORDERS = 'pichipie_user_orders';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USER);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [userOrders, setUserOrders] = useState<UserOrder[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ORDERS);
      return saved ? JSON.parse(saved) : [
        {
          orderId: 'BD-849204',
          date: '2026-08-10',
          total: 4850,
          status: 'pending',
          division: 'Dhaka',
          items: [
            { name: 'Traditional Dhakai Jamdani Saree Edition 1', price: 3500, quantity: 1, image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80' },
            { name: '24-Pcs Reshmi Crimson Glass Churi Set', price: 350, quantity: 1, image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80' }
          ]
        }
      ];
    } catch {
      return [];
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY_USER);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(userOrders));
  }, [userOrders]);

  const openAuthModal = (mode: 'signin' | 'signup' = 'signin') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const login = (email: string, phone: string) => {
    // Quick Demo Sign In
    const mockUser: UserProfile = {
      id: `usr-${Date.now()}`,
      name: email.split('@')[0] || 'Valued Customer',
      email: email || 'customer@pichipie.com',
      phone: phone || '',
      isPhoneVerified: true,
      division: 'Dhaka',
      created_at: new Date().toISOString(),
    };
    setUser(mockUser);
    closeAuthModal();
    return true;
  };

  const signup = (data: { name: string; email: string; phone: string; division: string }) => {
    if (!validateBDPhone(data.phone)) {
      return { success: false, error: 'Please enter a valid 11-digit Bangladesh phone number (e.g., 01712345678)' };
    }

    const newUser: UserProfile = {
      id: `usr-${Date.now()}`,
      name: data.name,
      email: data.email,
      phone: data.phone,
      isPhoneVerified: false, // Must verify with OTP
      division: data.division || 'Dhaka',
      created_at: new Date().toISOString(),
    };
    setUser(newUser);

    // Trigger Realtime Admin Notification
    try {
      import('../lib/notificationStore').then(({ addAdminNotification }) => {
        addAdminNotification({
          type: 'signup',
          title: '👤 New Customer Registered',
          message: `${data.name} (${data.email}) created a new account from ${data.division || 'Dhaka'}`,
          user_name: data.name,
          user_email: data.email,
          link_tab: 'users',
          target_id: newUser.id,
        });
      });
    } catch (e) { }

    return { success: true };
  };

  const verifyPhoneOTP = (otp: string) => {
    // Demo OTP code is 1234 or any 4 digit code
    if (otp.length === 4 && user) {
      const updatedUser = { ...user, isPhoneVerified: true };
      setUser(updatedUser);
      return true;
    }
    return false;
  };

  const addOrderToHistory = (order: UserOrder) => {
    setUserOrders((prev) => [order, ...prev]);
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userOrders,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        authMode,
        setAuthMode,
        login,
        signup,
        verifyPhoneOTP,
        addOrderToHistory,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
