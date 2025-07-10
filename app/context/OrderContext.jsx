import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
import { apiGetMyOrders } from "../services/api";
import isEqual from "lodash.isequal";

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
      const fetchedOrdersPage = await apiGetMyOrders(token);
      const newOrders = fetchedOrdersPage.content || [];
      if (!isEqual(orders, newOrders)) {
        setOrders(newOrders);
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  }, [token, user?.id]); // Use user.id for stability

  useEffect(() => {
    if (user?.id && token) {
      fetchOrdersForUser();
    } else {
      setOrders([]);
    }
  }, [user?.id, token, fetchOrdersForUser]);

  const addOrder = (orderPayload) => {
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

export const useOrders = () => useContext(OrderContext);
