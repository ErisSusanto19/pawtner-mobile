import React, {
  createContext,
  useState,
  useContext,
  useMemo,
  useEffect,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
import {
  apiGetCart,
  apiAddToCart,
  apiUpdateCartItem,
  apiDeleteCartItem,
  apiClearCart,
} from "../services/api";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [cart, setCart] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCart = useCallback(async () => {
    if (!token) {
      setCart(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const cartData = await apiGetCart(token);
      if (cartData && cartData.items) {
        const itemsWithChecked = cartData.items.map((item) => ({
          ...item,
          checked: true,
        }));
        setCart({ ...cartData, items: itemsWithChecked });
      } else {
        setCart(null);
      }
    } catch (error) {
      console.error("Failed to fetch cart:", error);
      setCart(null);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchCart();
  }, [token, fetchCart]);

  const addToCart = async (product) => {
    if (!token) return;
    try {
      // The API returns the entire updated cart, which becomes our new state.
      const updatedCart = await apiAddToCart(
        product.id,
        1, // Default quantity to add
        product.businessId,
        token
      );
      // Ensure new items are also checked by default
      const itemsWithChecked = updatedCart.items.map((item) => ({
        ...item,
        checked: true,
      }));
      setCart({ ...updatedCart, items: itemsWithChecked });
    } catch (error) {
      console.error("Failed to add to cart:", error);
      throw error;
    }
  };

  const adjustQuantity = async (cartItemId, amount) => {
    const item = cart?.items.find((i) => i.id === cartItemId);
    if (!item) return;
    const newQuantity = item.quantity + amount;

    if (newQuantity > 0) {
      // API returns the updated cart, ensuring consistency
      const updatedCart = await apiUpdateCartItem(
        cartItemId,
        newQuantity,
        token
      );
      const itemsWithChecked = updatedCart.items.map((item) => ({
        ...item,
        checked: cart.items.find((i) => i.id === item.id)?.checked || true, // Preserve checked state
      }));
      setCart({ ...updatedCart, items: itemsWithChecked });
    } else {
      // If quantity is 0 or less, delete the item
      await apiDeleteCartItem(cartItemId, token);
      // Optimistically remove from local state before a full refetch
      setCart((prevCart) => {
        if (!prevCart) return null;
        return {
          ...prevCart,
          items: prevCart.items.filter((item) => item.id !== cartItemId),
        };
      });
      // Optionally, you can call fetchCart() here for perfect consistency
    }
  };

  const handleDeleteAll = async () => {
    if (!token) return;
    try {
      await apiClearCart(token);
      setCart(null); // Clear local state
    } catch (error) {
      console.error("Failed to clear cart:", error);
    }
  };

  const removePurchasedItems = (purchasedItemIds) => {
    setCart((prevCart) => {
      if (!prevCart) return null;
      const remainingItems = prevCart.items.filter(
        (item) => !purchasedItemIds.includes(item.id)
      );
      if (remainingItems.length === 0) {
        return null;
      }
      return { ...prevCart, items: remainingItems };
    });
  };

  const toggleCheckbox = (itemId) => {
    setCart((prevCart) => {
      if (!prevCart) return null;
      const newItems = prevCart.items.map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item
      );
      return { ...prevCart, items: newItems };
    });
  };

  const cartItemCount = useMemo(() => {
    if (!cart?.items) return 0;
    return cart.items.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const value = {
    cart,
    addToCart,
    adjustQuantity,
    handleDeleteAll,
    removePurchasedItems, // Expose this function
    cartItemCount,
    isLoading,
    fetchCart,
    toggleCheckbox,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  return useContext(CartContext);
};
