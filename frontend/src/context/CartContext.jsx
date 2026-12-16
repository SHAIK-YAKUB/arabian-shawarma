import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getMenuItemById } from '../data/menuData';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'arabian_shawarma_cart_v2';

const buildCartKey = (itemId, customization = {}) => {
  const spice = customization.spiceLevel || 'Standard';
  const garlic = customization.garlicSauce || 'Standard';
  const note = (customization.notes || '').trim();
  return `${itemId}__${spice}__${garlic}__${note}`;
};

/**
 * Reconciles persisted cart entries against the centralized confirmed menu
 * so removed items never linger and prices always match menuData.js.
 */
const hydrateStoredCart = () => {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => {
        const canonical = getMenuItemById(entry.id);
        if (!canonical) return null;
        return {
          ...entry,
          name: canonical.name,
          price: canonical.price,
          image: canonical.image,
          categoryLabel: canonical.categoryLabel,
          quantity: Math.max(1, Number(entry.quantity) || 1),
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(hydrateStoredCart);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [items]);

  const addItem = (menuItem, quantity = 1, customization = {}) => {
    const canonical = getMenuItemById(menuItem.id) || menuItem;
    const cartKey = buildCartKey(canonical.id, customization);
    setItems((prev) => {
      const existing = prev.find((entry) => entry.cartKey === cartKey);
      if (existing) {
        return prev.map((entry) =>
          entry.cartKey === cartKey
            ? { ...entry, price: canonical.price, quantity: entry.quantity + quantity }
            : entry
        );
      }
      return [
        ...prev,
        {
          cartKey,
          id: canonical.id,
          name: canonical.name,
          price: canonical.price,
          image: canonical.image,
          categoryLabel: canonical.categoryLabel,
          quantity,
          customization: {
            spiceLevel: customization.spiceLevel || null,
            garlicSauce: customization.garlicSauce || null,
            notes: (customization.notes || '').trim() || null,
          },
        },
      ];
    });
  };

  const updateQuantity = (cartKey, nextQuantity) => {
    if (nextQuantity <= 0) {
      removeItem(cartKey);
      return;
    }
    setItems((prev) =>
      prev.map((entry) =>
        entry.cartKey === cartKey ? { ...entry, quantity: nextQuantity } : entry
      )
    );
  };

  const removeItem = (cartKey) => {
    setItems((prev) => prev.filter((entry) => entry.cartKey !== cartKey));
  };

  const clearCart = () => setItems([]);

  const summary = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return { itemCount, subtotal };
  }, [items]);

  const value = {
    items,
    itemCount: summary.itemCount,
    subtotal: summary.subtotal,
    isDrawerOpen,
    openDrawer: () => setIsDrawerOpen(true),
    closeDrawer: () => setIsDrawerOpen(false),
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
