import React, { createContext, useContext, useState } from "react";

const CartContext = createContext();

export const useCart = () => {
  return useContext(CartContext);
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (item, quantity, price) => {
    setCartItems((prevItems) => {
      // --- VENDOR RESTRICTION LOGIC ---
      // 1. Check if cart is not empty and donor doesn't match
      if (prevItems.length > 0 && prevItems[0].donor._id !== item.donor._id) {
        alert(`You can only order from ${prevItems[0].donor.name} right now. Please clear your cart to order from ${item.donor.name}.`);
        return prevItems; // Return the old cart without adding the new item
      }

      // Existing logic to handle quantities
      const existingItem = prevItems.find((i) => i._id === item._id);
      if (existingItem) {
        return prevItems.map((i) =>
          i._id === item._id
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [...prevItems, { ...item, quantity, price }];
    });
  };

  const removeFromCart = (itemId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item._id !== itemId));
  };
  
  const clearCart = () => {
    setCartItems([]);
  };

  const getCartTotal = () => {
    const total = cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
    // Return a number, we will format it in the UI files
    return total;
  };

  const value = { cartItems, addToCart, removeFromCart, clearCart, getCartTotal };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};