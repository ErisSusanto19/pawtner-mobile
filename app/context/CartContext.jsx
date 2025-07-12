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
  apiRemoveItemsFromCart,
} from "../services/api";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setCart(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const cartData = await apiGetCart();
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
      if (error.status === 404) {
        setCart(null);
      } else {
        console.error("[CartContext] Failed to fetch cart:", error);
        setCart(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [user, fetchCart]);

  const updateLocalCart = (updatedCart) => {
    if (updatedCart && updatedCart.items) {
      const itemsWithChecked = updatedCart.items.map((item) => ({
        ...item,
        checked: cart?.items.find((i) => i.id === item.id)?.checked ?? true,
      }));
      setCart({ ...updatedCart, items: itemsWithChecked });
    } else {
      setCart(null);
    }
  };

  const addToCart = async (product) => {
    if (!user) return;
    try {
      const updatedCart = await apiAddToCart(
        product.id,
        1,
        product.businessId
      );
      updateLocalCart(updatedCart);
    } catch (error) {
      console.error("[CartContext] Failed to add to cart:", error);
      throw error;
    }
  };

  const adjustQuantity = async (cartItemId, amount) => {
    const item = cart?.items.find((i) => i.id === cartItemId);
    if (!item) return;
    const newQuantity = item.quantity + amount;

    try {
      if (newQuantity > 0) {
        const updatedCart = await apiUpdateCartItem(cartItemId, newQuantity);
        updateLocalCart(updatedCart);
      } else {
        await apiDeleteCartItem(cartItemId);
        await fetchCart();
      }
    } catch (error) {
      console.error("[CartContext] Failed to adjust quantity:", error);
      await fetchCart();
    }
  };

  const handleDeleteAll = async () => {
    if (!user) return;
    try {
      await apiClearCart();
      setCart(null);
    } catch (error) {
      console.error("[CartContext] Failed to clear cart:", error);
    }
  };

  const removePurchasedItems = async (purchasedItemIds) => {
    if (!purchasedItemIds || purchasedItemIds.length === 0) return;

    try {
      await apiRemoveItemsFromCart(purchasedItemIds);
      await fetchCart();
    } catch (error) {
      console.error("[CartContext] Failed to remove purchased items:", error);
      // Optionally, re-fetch cart to ensure UI consistency despite error
      await fetchCart();
      throw error; // Re-throw to be caught by the calling function if needed
    }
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
    removePurchasedItems,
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
