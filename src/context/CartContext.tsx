import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, ProductWithVariants, ProductVariant, ComboPackage } from '../types/database';
import { I18N } from '../constants/i18n';

export interface ToastData {
  title: string;
  subtitle: string;
  image?: string;
  price?: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: ProductWithVariants, variant?: ProductVariant, quantity?: number) => void;
  addComboToCart: (combo: ComboPackage) => void;
  updateQuantity: (index: number, delta: number) => void;
  removeFromCart: (index: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  isGift: boolean;
  giftBoxFee: number;
  giftMsg: string;
  setIsGift: (val: boolean) => void;
  setGiftBoxFee: (val: number) => void;
  setGiftMsg: (msg: string) => void;
  toastMessage: string | null;
  toastData: ToastData | null;
  dismissToast: () => void;
}

const PICHIPY_CART_STORAGE_KEY = 'pichipie_cart_v1';
const PICHIPY_GIFT_STORAGE_KEY = 'pichipie_cart_gift_v1';

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(PICHIPY_CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.warn('Failed to load PichiPie cart from localStorage:', e);
      return [];
    }
  });

  const [giftState, setGiftState] = useState<{ isGift: boolean; giftBoxFee: number; giftMsg: string }>(() => {
    try {
      const saved = localStorage.getItem(PICHIPY_GIFT_STORAGE_KEY);
      return saved ? JSON.parse(saved) : { isGift: false, giftBoxFee: 0, giftMsg: '' };
    } catch {
      return { isGift: false, giftBoxFee: 0, giftMsg: '' };
    }
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastData, setToastData] = useState<ToastData | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(PICHIPY_CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (e) {
      console.warn('Failed to save PichiPie cart to localStorage:', e);
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(PICHIPY_GIFT_STORAGE_KEY, JSON.stringify(giftState));
    } catch (e) {
      console.warn('Failed to save PichiPie gift state:', e);
    }
  }, [giftState]);

  const setIsGift = (val: boolean) => {
    setGiftState((prev) => ({ ...prev, isGift: val, giftBoxFee: val ? (prev.giftBoxFee || 150) : 0 }));
  };

  const setGiftBoxFee = (fee: number) => {
    setGiftState((prev) => ({ ...prev, giftBoxFee: fee, isGift: fee > 0 }));
  };

  const setGiftMsg = (msg: string) => {
    setGiftState((prev) => ({ ...prev, giftMsg: msg }));
  };

  const showToastData = (data: ToastData) => {
    setToastData(data);
    setToastMessage(data.title);
    setTimeout(() => {
      setToastData(null);
      setToastMessage(null);
    }, 4500);
  };

  const dismissToast = () => {
    setToastData(null);
    setToastMessage(null);
  };

  const addToCart = (
    product: ProductWithVariants,
    variant?: ProductVariant,
    quantity: number = 1
  ) => {
    const selectedVariant = variant || product.variants?.[0] || {
      id: `var-${product.id}`,
      product_id: product.id,
      sku: 'DEF',
      attributes: {},
      stock_quantity: 50,
      price_override: product.base_price,
    };

    setCartItems((prev) => {
      const existingIdx = prev.findIndex((i) => i.variant?.id === selectedVariant.id);
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += quantity;
        return updated;
      }
      return [...prev, { product, variant: selectedVariant, quantity }];
    });

    const attrString = Object.values(selectedVariant.attributes || {}).join(' / ');
    const price = selectedVariant.price_override ?? product.base_price;
    showToastData({
      title: 'Added to Shopping Bag! 🛍️',
      subtitle: `${quantity}x ${product.name}${attrString ? ` (${attrString})` : ''}`,
      image: product.images?.[0] || 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb',
      price: price * quantity,
    });
  };

  const addComboToCart = (combo: ComboPackage) => {
    setCartItems((prev) => {
      const existingIdx = prev.findIndex((i) => i.combo?.id === combo.id);
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += 1;
        return updated;
      }
      return [...prev, { combo, quantity: 1 }];
    });

    showToastData({
      title: 'Combo Package Added! 🎁',
      subtitle: combo.name,
      image: combo.image_url || 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48',
      price: combo.combo_price,
    });
  };

  const updateQuantity = (index: number, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item, idx) => {
          if (idx === index) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const removeFromCart = (index: number) => {
    setCartItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((acc, i) => acc + i.quantity, 0);

  const cartSubtotal = cartItems.reduce((acc, item) => {
    if (item.combo) {
      return acc + item.combo.combo_price * item.quantity;
    }
    if (item.variant && item.product) {
      const unitPrice = item.variant.price_override ?? item.product.base_price;
      return acc + unitPrice * item.quantity;
    }
    return acc;
  }, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        addComboToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        isGift: giftState.isGift,
        giftBoxFee: giftState.giftBoxFee,
        giftMsg: giftState.giftMsg,
        setIsGift,
        setGiftBoxFee,
        setGiftMsg,
        toastMessage,
        toastData,
        dismissToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
