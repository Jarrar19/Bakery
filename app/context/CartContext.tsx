"use client";

import { createContext, useContext, useState, useEffect } from "react";

// 1. Define and export the Shape of a Product in the Cart
export type CartProduct = {
  id: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
  category: string;
  description?: string | null;
  inStock?: boolean;
  popular?: boolean;
};

// 2. Define what the Context provides to the rest of the app
export type CartContextType = {
  items: CartProduct[];
  cartCount: number;
  addToCart: (product: Omit<CartProduct, "quantity"> & { quantity?: number }) => void;
  removeFromCart: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartProduct[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load cart from LocalStorage on startup
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("bakery_cart");
      if (savedCart) {
        setItems(JSON.parse(savedCart));
      }
    } catch (e) {
      console.error("Failed to parse cart", e);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // Save cart to LocalStorage whenever it changes (after initial load)
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem("bakery_cart", JSON.stringify(items));
    }
  }, [items, isInitialized]);

  const addToCart = (product: Omit<CartProduct, "quantity"> & { quantity?: number }) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + (product.quantity || 1) } : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: Number(product.price),
          image: product.image,
          quantity: product.quantity || 1,
          category: product.category || "Bakery",
          description: product.description,
          inStock: product.inStock !== false,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        cartCount,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}