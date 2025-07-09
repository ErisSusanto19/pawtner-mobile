// pawtner-mobile-develop/app/context/OrderContext.jsx
import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
import { apiGetMyOrders } from "../services/api"; // Correctly import the API function

const OrderContext = createContext();

export const OrderProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchOrdersForUser = useCallback(async () => {
    if (!user || !token) {
      setOrders([]);
      return;
    }
    setIsLoading(true);
    try {
      // --- THIS IS NOW A LIVE API CALL ---
      const fetchedOrdersPage = await apiGetMyOrders(token);
      setOrders(fetchedOrdersPage.content || []);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    if (user?.id && token) {
      fetchOrdersForUser();
    } else {
      setOrders([]);
    }
  }, [user, token, fetchOrdersForUser]);

  const addOrder = (orderPayload) => {
    // This function is for optimistic UI updates after checkout, if needed.
    // The source of truth will be the next fetch.
    if (!user) return null;
    setOrders((currentOrders) => [orderPayload, ...currentOrders]);
    return orderPayload;
  };

  return (
    <OrderContext.Provider
      value={{ orders, addOrder, isLoading, fetchOrdersForUser }}
    >
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  return useContext(OrderContext);
};
