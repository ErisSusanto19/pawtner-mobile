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

  // --- MODIFICATION: Accept the full product object ---
  const addToCart = async (product) => {
    if (!token) return;
    try {
      // The API call uses only the IDs it needs
      const updatedCart = await apiAddToCart(
        product.id,
        1,
        product.businessId,
        token
      );

      // Now, enrich the API response with the imageUrl for the UI
      const itemsWithDetails = updatedCart.items.map((cartItem) => {
        // Find the original product to get its image, or use a fallback
        const originalProduct =
          cartItem.productId === product.id ? product : {};
        return {
          ...cartItem,
          checked: true,
          // Add the imageUrl and icon for DynamicImage
          imageUrl: originalProduct.imageUrl || null,
          icon: originalProduct.icon || "cube-outline",
        };
      });

      setCart({ ...updatedCart, items: itemsWithDetails });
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
      const updatedCart = await apiUpdateCartItem(
        cartItemId,
        newQuantity,
        token
      );
      // We need to re-fetch to get all image URLs correctly, or just update the one item
      // For performance, let's just update the local state
      const newItems = cart.items.map((i) =>
        i.id === cartItemId
          ? {
              ...i,
              quantity: newQuantity,
              subTotal: i.productPrice * newQuantity,
            }
          : i
      );
      setCart((prev) => ({ ...prev, items: newItems }));
    } else {
      await apiDeleteCartItem(cartItemId, token);
      setCart((prevCart) => ({
        ...prevCart,
        items: prevCart.items.filter((item) => item.id !== cartItemId),
      }));
    }
  };

  const handleDeleteAll = async () => {
    if (!token) return;
    try {
      // The backend should handle clearing carts for multiple businesses
      await apiClearCart(token);
      setCart(null);
    } catch (error) {
      console.error("Failed to clear cart:", error);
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
