import React, { createContext, useContext, useEffect, useReducer } from 'react';
import { useUser } from './UserContext';
import { addCartItemAPI, clearCartAPI, getCartAPI, updateCartItemAPI } from '../services/api';

const CartContext = createContext();

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CART': return { ...state, items: action.payload };
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });
  const { user, isLoggedIn } = useUser();

  useEffect(() => {
    if (!isLoggedIn || user?.role !== 'customer') {
      dispatch({ type: 'SET_CART', payload: [] });
      return;
    }
    getCartAPI()
      .then(cart => dispatch({ type: 'SET_CART', payload: cart.items || [] }))
      .catch(error => console.error('MongoDB cart load failed:', error.message));
  }, [isLoggedIn, user?.id]);

  const addToCart = async (item) => {
    const cart = await addCartItemAPI(item.id);
    dispatch({ type: 'SET_CART', payload: cart.items || [] });
  };

  const removeFromCart = async (id) => {
    const cart = await updateCartItemAPI(id, 0);
    dispatch({ type: 'SET_CART', payload: cart.items || [] });
  };

  const updateQuantity = async (id, quantity) => {
    const cart = await updateCartItemAPI(id, Math.max(0, quantity));
    dispatch({ type: 'SET_CART', payload: cart.items || [] });
  };

  const clearCart = async () => {
    try {
      await clearCartAPI();
    } catch (error) {
      console.error('MongoDB cart cleanup failed:', error.message);
    } finally {
      dispatch({ type: 'SET_CART', payload: [] });
    }
  };

  const getTotalPrice = () => {
    return state.items.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getTotalItems = () => {
    return state.items.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cart: state.items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalPrice,
        getTotalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    return {
      cart: [],
      addToCart: async () => {},
      removeFromCart: async () => {},
      updateQuantity: async () => {},
      clearCart: async () => {},
      getTotalPrice: () => 0,
      getTotalItems: () => 0,
    };
  }
  return context;
};