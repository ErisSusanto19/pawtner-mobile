import React, { createContext, useState, useContext, useMemo } from "react";
import { Alert } from "react-native";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (product, businessId) => {
    return new Promise((resolve, reject) => {
      const firstItemBusinessId =
        cartItems.length > 0 ? cartItems[0].businessId : null;

      if (firstItemBusinessId && firstItemBusinessId !== businessId) {
        Alert.alert(
          "Start New Cart?",
          `Your cart contains items from another shop. Do you want to clear your current cart and add this item?`,
          [
            {
              text: "Cancel",
              style: "cancel",
              onPress: () =>
                reject(new Error("User cancelled adding item from new shop.")),
            },
            {
              text: "Clear Cart & Add",
              style: "destructive",
              onPress: () => {
                setCartItems([
                  { ...product, quantity: 1, checked: true, businessId },
                ]);
                resolve();
              },
            },
          ]
        );
        return;
      }

      setCartItems((prevItems) => {
        const itemInCart = prevItems.find((item) => item.id === product.id);
        if (itemInCart) {
          return prevItems.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        } else {
          return [
            ...prevItems,
            { ...product, quantity: 1, checked: true, businessId },
          ];
        }
      });
      resolve();
    });
  };

  const handleQuantityChange = (id, amount) => {
    setCartItems((prevItems) =>
      prevItems
        .map((item) => {
          if (item.id === id) {
            const newQuantity = item.quantity + amount;
            if (newQuantity === 0) {
              return null;
            }
            return { ...item, quantity: newQuantity };
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const toggleCheckbox = (id) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const removePurchasedItems = (purchasedItemIds) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => !purchasedItemIds.includes(item.id))
    );
  };

  const cartItemCount = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }, [cartItems]);

  const handleDeleteAll = () => {
    setCartItems([]);
  };

  const value = {
    cartItems,
    addToCart,
    handleQuantityChange,
    toggleCheckbox,
    handleDeleteAll,
    removePurchasedItems,
    cartItemCount,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  return useContext(CartContext);
};
