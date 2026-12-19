import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, ReactNode } from 'react';
import { CartItem, Product, ProductVariant } from '../types';
import { INITIAL_PRODUCTS } from '../data/products';
import {
  AppHistoryState,
  isAppHistoryState,
  getCurrentHistoryContext,
} from '../utils/appHistory';

export interface ToastNotificationInfo {
  id: number;
  productName: string;
  variantWeight: string;
  imageUrl?: string;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product, variant: ProductVariant, quantity?: number) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, deltaOrValue: number, isAbsolute?: boolean) => void;
  clearCart: () => void;
  totalItemsCount: number;

  // Added-to-Cart Feedback Animation & Toast
  isCartBumping: boolean;
  activeToast: ToastNotificationInfo | null;
  dismissToast: () => void;
  
  // UI state for Cart Drawer
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;

  // UI state for Order Form / WhatsApp Checkout
  isOrderFormOpen: boolean;
  openOrderForm: () => void;
  closeOrderForm: () => void;
  backToCart: () => void;

  // UI state for Product Details Modal
  selectedProduct: Product | null;
  openProductModal: (product: Product) => void;
  closeProductModal: () => void;

  // UI state for Mobile Hamburger Menu
  isMobileMenuOpen: boolean;
  openMobileMenu: () => void;
  closeMobileMenu: () => void;
  toggleMobileMenu: () => void;

  // History popstate sync
  applyPopStateOverlay: (state: AppHistoryState | null) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'aarna_food_cart_v1';

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to load cart from localStorage:', e);
    }
    return [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrderFormOpen, setIsOrderFormOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Lock background page scroll while the mobile hamburger menu is open
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isMobileMenuOpen]);

  // Cart Bump Animation & Toast Notification State
  const [isCartBumping, setIsCartBumping] = useState(false);
  const [activeToast, setActiveToast] = useState<ToastNotificationInfo | null>(null);

  const dismissToast = () => setActiveToast(null);

  // Auto-dismiss toast after 3.5 seconds
  useEffect(() => {
    if (activeToast) {
      const timer = setTimeout(() => {
        setActiveToast(null);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [activeToast]);

  // Sync with LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn('Failed to save cart to localStorage:', e);
    }
  }, [items]);

  const addItem = (product: Product, variant: ProductVariant, quantity = 1) => {
    const itemKey = `${product.id}-${variant.id}`;
    
    setItems(prevItems => {
      const existingIndex = prevItems.findIndex(item => item.id === itemKey);
      if (existingIndex > -1) {
        const updated = [...prevItems];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity
        };
        return updated;
      } else {
        const newItem: CartItem = {
          id: itemKey,
          productId: product.id,
          productName: product.name,
          variantId: variant.id,
          variantWeight: variant.weight,
          pricePlaceholder: variant.pricePlaceholder,
          quantity: quantity,
          tagline: product.tagline,
          kannadaName: product.kannadaName,
          imageUrl: product.imageUrl
        };
        return [...prevItems, newItem];
      }
    });

    // Trigger cart bump animation
    setIsCartBumping(true);
    setTimeout(() => setIsCartBumping(false), 700);

    // Trigger visual toast banner feedback
    setActiveToast({
      id: Date.now(),
      productName: product.name,
      variantWeight: variant.weight,
      imageUrl: product.imageUrl,
      quantity
    });
  };

  const removeItem = (itemId: string) => {
    setItems(prev => prev.filter(item => item.id !== itemId));
  };

  const updateQuantity = (itemId: string, deltaOrValue: number, isAbsolute = false) => {
    setItems(prev => {
      return prev
        .map(item => {
          if (item.id === itemId) {
            const nextQty = isAbsolute ? deltaOrValue : item.quantity + deltaOrValue;
            return {
              ...item,
              quantity: Math.max(0, nextQty)
            };
          }
          return item;
        })
        .filter(item => item.quantity > 0);
    });
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItemsCount = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  const openCart = useCallback(() => {
    setSelectedProduct(null);
    setIsOrderFormOpen(false);
    setIsMobileMenuOpen(false);
    setIsCartOpen(true);

    if (typeof window !== 'undefined') {
      const current = window.history.state;
      const isMenuOnTop =
        isAppHistoryState(current) && current.aarna === 'modal' && current.modal === 'menu';
      const isCartOnTop =
        isAppHistoryState(current) && current.aarna === 'modal' && current.modal === 'cart';

      if (!isCartOnTop) {
        const { route, section } = getCurrentHistoryContext();
        const nextState: AppHistoryState = {
          aarna: 'modal',
          route,
          section,
          modal: 'cart',
        };
        if (isMenuOnTop) {
          window.history.replaceState(nextState, '', window.location.href);
        } else {
          window.history.pushState(nextState, '', window.location.href);
        }
      }
    }
  }, []);

  const closeCart = useCallback(() => {
    if (typeof window !== 'undefined') {
      const current = window.history.state;
      if (isAppHistoryState(current) && current.aarna === 'modal' && current.modal === 'cart') {
        window.history.back();
        return;
      }
    }
    setIsCartOpen(false);
  }, []);

  const openOrderForm = useCallback(() => {
    const openedFromCart =
      typeof window !== 'undefined' &&
      isAppHistoryState(window.history.state) &&
      window.history.state.aarna === 'modal' &&
      window.history.state.modal === 'cart';

    setIsCartOpen(false);
    setSelectedProduct(null);
    setIsOrderFormOpen(true);

    if (typeof window !== 'undefined') {
      const { route, section } = getCurrentHistoryContext();
      const nextState: AppHistoryState = {
        aarna: 'modal',
        route,
        section,
        modal: 'order',
        openedFromCart,
      };
      window.history.pushState(nextState, '', window.location.href);
    }
  }, []);

  const backToCart = useCallback(() => {
    if (typeof window !== 'undefined') {
      const current = window.history.state;
      if (isAppHistoryState(current) && current.aarna === 'modal' && current.modal === 'order' && current.openedFromCart) {
        window.history.back();
        return;
      }
    }
    setIsOrderFormOpen(false);
    setIsCartOpen(true);
  }, []);

  const closeOrderForm = useCallback(() => {
    if (typeof window !== 'undefined') {
      const current = window.history.state;
      if (isAppHistoryState(current) && current.aarna === 'modal' && current.modal === 'order') {
        window.history.go(current.openedFromCart ? -2 : -1);
        return;
      }
    }
    setIsOrderFormOpen(false);
  }, []);

  const openProductModal = useCallback((product: Product) => {
    setIsCartOpen(false);
    setIsOrderFormOpen(false);
    setIsMobileMenuOpen(false);
    setSelectedProduct(product);

    if (typeof window !== 'undefined') {
      const current = window.history.state;
      const isMenuOnTop =
        isAppHistoryState(current) && current.aarna === 'modal' && current.modal === 'menu';
      const { route, section } = getCurrentHistoryContext();
      const nextState: AppHistoryState = {
        aarna: 'modal',
        route,
        section,
        modal: 'product',
        productId: product.id,
      };
      if (isMenuOnTop) {
        window.history.replaceState(nextState, '', window.location.href);
      } else {
        window.history.pushState(nextState, '', window.location.href);
      }
    }
  }, []);

  const closeProductModal = useCallback(() => {
    if (typeof window !== 'undefined') {
      const current = window.history.state;
      if (isAppHistoryState(current) && current.aarna === 'modal' && current.modal === 'product') {
        window.history.back();
        return;
      }
    }
    setSelectedProduct(null);
  }, []);

  const openMobileMenu = useCallback(() => {
    setSelectedProduct(null);
    setIsCartOpen(false);
    setIsOrderFormOpen(false);
    setIsMobileMenuOpen(true);

    if (typeof window !== 'undefined') {
      const current = window.history.state;
      if (!(isAppHistoryState(current) && current.aarna === 'modal' && current.modal === 'menu')) {
        const { route, section } = getCurrentHistoryContext();
        const nextState: AppHistoryState = {
          aarna: 'modal',
          route,
          section,
          modal: 'menu',
        };
        window.history.pushState(nextState, '', window.location.href);
      }
    }
  }, []);

  const closeMobileMenu = useCallback(() => {
    if (typeof window !== 'undefined') {
      const current = window.history.state;
      if (isAppHistoryState(current) && current.aarna === 'modal' && current.modal === 'menu') {
        window.history.back();
        return;
      }
    }
    setIsMobileMenuOpen(false);
  }, []);

  const toggleMobileMenu = useCallback(() => {
    if (isMobileMenuOpen) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  }, [isMobileMenuOpen, openMobileMenu, closeMobileMenu]);

  const applyPopStateOverlay = useCallback((state: AppHistoryState | null) => {
    if (state && state.aarna === 'modal') {
      if (state.modal === 'menu') {
        setSelectedProduct(null);
        setIsOrderFormOpen(false);
        setIsCartOpen(false);
        setIsMobileMenuOpen(true);
        return;
      }
      if (state.modal === 'cart') {
        setSelectedProduct(null);
        setIsOrderFormOpen(false);
        setIsMobileMenuOpen(false);
        setIsCartOpen(true);
        return;
      }
      if (state.modal === 'order') {
        setSelectedProduct(null);
        setIsCartOpen(false);
        setIsMobileMenuOpen(false);
        setIsOrderFormOpen(true);
        return;
      }
      if (state.modal === 'product' && state.productId) {
        const found = INITIAL_PRODUCTS.find((p) => p.id === state.productId) || null;
        setIsCartOpen(false);
        setIsOrderFormOpen(false);
        setIsMobileMenuOpen(false);
        setSelectedProduct(found);
        return;
      }
    }

    setSelectedProduct(null);
    setIsCartOpen(false);
    setIsOrderFormOpen(false);
    setIsMobileMenuOpen(false);
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItemsCount,
        isCartBumping,
        activeToast,
        dismissToast,
        isCartOpen,
        openCart,
        closeCart,
        isOrderFormOpen,
        openOrderForm,
        closeOrderForm,
        backToCart,
        selectedProduct,
        openProductModal,
        closeProductModal,
        isMobileMenuOpen,
        openMobileMenu,
        closeMobileMenu,
        toggleMobileMenu,
        applyPopStateOverlay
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
