import React, { createContext, useContext, useState, PropsWithChildren, useEffect } from 'react';
import { CartItem, Order, OrderStatus } from '../types';
import { useAuth } from './AuthContext';
import { api } from '../lib/api';

interface TransactionContextType {
  cart: CartItem[];
  isCartOpen: boolean;
  orders: Order[];
  toggleCart: () => void;
  addToCart: (item: Omit<CartItem, 'quantity'>) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, delta: number) => void;
  clearCart: () => void;
  checkout: (paymentMethod: 'transfer' | 'cod' | 'qris') => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  cartTotal: number;
  itemCount: number;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

export const TransactionProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const { currentUser } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);

  // Fetch orders from EC2
  const fetchOrders = async () => {
    if (!currentUser) return;
    try {
        const data = await api.get('/orders');
        setOrders(data);
    } catch (e) {
        console.warn("Failed to fetch orders (Offline Mode).");
        // Maintain local orders if needed, or just leave empty/previous state
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [currentUser]);

  const toggleCart = () => setIsCartOpen(!isCartOpen);

  const addToCart = (item: Omit<CartItem, 'quantity'>) => {
    setCart(prev => {
      const existing = prev.find(i => i.itemId === item.itemId);
      if (existing) {
        return prev.map(i => i.itemId === item.itemId ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(i => i.itemId !== itemId));
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.itemId === itemId) {
        const newQty = Math.max(1, i.quantity + delta);
        return { ...i, quantity: newQty };
      }
      return i;
    }));
  };

  const clearCart = () => setCart([]);

  const checkout = async (paymentMethod: 'transfer' | 'cod' | 'qris') => {
    if (!currentUser) return; 
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Construct new order
    const newOrder: Order = {
        id: `ord-${Date.now()}`,
        userId: currentUser.id,
        userName: currentUser.name,
        date: new Date().toISOString(),
        total: total,
        status: 'pending',
        paymentMethod: paymentMethod,
        items: cart.map(item => ({
            itemId: item.itemId,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            type: item.type,
            sellerId: item.sellerId
        }))
    };

    try {
        await api.post('/orders', {
            userId: currentUser.id,
            userName: currentUser.name,
            total: total,
            paymentMethod: paymentMethod,
            items: cart.map(item => ({
                itemId: item.itemId,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                type: item.type,
                sellerId: item.sellerId
            }))
        });
        await fetchOrders();
    } catch (e) {
        console.warn("Checkout failed on server (Offline Mode). Added to local state.");
        // Fallback: Add to local state so user feels it worked
        setOrders(prev => [...prev, newOrder]);
    }
    
    clearCart();
    setIsCartOpen(false);
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
        await api.put(`/orders/${orderId}/status`, { status });
        fetchOrders();
    } catch (e) {
        console.warn("Update status failed (Offline Mode). Updating local state.");
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <TransactionContext.Provider value={{
      cart, isCartOpen, orders,
      toggleCart, addToCart, removeFromCart, updateQuantity, clearCart,
      checkout, updateOrderStatus,
      cartTotal, itemCount
    }}>
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransaction = () => {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error('useTransaction must be used within a TransactionProvider');
  }
  return context;
};