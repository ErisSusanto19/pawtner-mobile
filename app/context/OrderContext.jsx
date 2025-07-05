import React, { createContext, useState, useContext } from "react";

const initialOrders = [
  {
    id: "2",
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
        image: require("../../assets/pawtner-logo.png"),
        icon: "leaf-outline",
      },
    ],
    total: 12.99,
    itemCount: 1,
  },
];

const OrderContext = createContext();

export const OrderProvider = ({ children }) => {
  const [orders, setOrders] = useState(initialOrders);

  const addOrder = (newOrder) => {
    setOrders((prevOrders) => [newOrder, ...prevOrders]);
  };

  return (
    <OrderContext.Provider value={{ orders, addOrder }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  return useContext(OrderContext);
};
