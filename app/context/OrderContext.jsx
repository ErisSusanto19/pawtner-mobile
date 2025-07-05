import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";

const initialOrdersDB = [
  {
    id: "2",
    userId: "d9b7a428-9d48-4e8c-a128-2c49a1d417a5",
    orderNumber: "#987654321",
    orderDate: "July 15, 2024",
    status: "Completed",
    shippingAddress: "789 Pine Street, Someplace, CA 90210",
    paymentMethod: "Credit Card ending in 5678",
    items: [
      {
        id: 3,
        name: "Bird Seed",
        quantity: 1,
        price: 12.99,
        icon: "leaf-outline",
      },
    ],
    total: 12.99,
    itemCount: 1,
  },
];

const OrderContext = createContext();

export const OrderProvider = ({ children }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchOrdersForUser = useCallback((userId) => {
    setIsLoading(true);
    setTimeout(() => {
      const userOrders = initialOrdersDB.filter((o) => o.userId === userId);
      setOrders(userOrders);
      setIsLoading(false);
    }, 500);
  }, []);

  useEffect(() => {
    if (user?.id) {
      fetchOrdersForUser(user.id);
    } else {
      setOrders([]);
    }
  }, [user, fetchOrdersForUser]);

  const addOrder = (orderPayload) => {
    if (!user) return null;

    const newOrder = {
      ...orderPayload,
      id: Date.now().toString(),
      userId: user.id,
    };

    initialOrdersDB.push(newOrder);
    setOrders((currentOrders) => [newOrder, ...currentOrders]);
    return newOrder;
  };

  return (
    <OrderContext.Provider value={{ orders, addOrder, isLoading }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  return useContext(OrderContext);
};
