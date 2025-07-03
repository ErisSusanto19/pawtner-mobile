import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);

    const addToCart = (product) => {
        setCartItems((prevItems) => {
            const itemInCart = prevItems.find((item) => item.id === product.id);
            if (itemInCart) {
                return prevItems.map((item) =>
                    item.id === product.id
                ? { ...item, quantity: item.quantity + 1 }
                : item
                );
            } else {
                return [...prevItems, { ...product, quantity: 1, checked: true }];
            }
        });
    };

    const handleQuantityChange = (id, amount) => {
    setCartItems((prevItems) =>
        prevItems.map((item) => {
            if (item.id === id) {
            const newQuantity = item.quantity + amount;
            return { ...item, quantity: newQuantity >= 1 ? newQuantity : 1 };
            }
            return item;
        })
        );
    };

    const toggleCheckbox = (id) => {
        setCartItems((prevItems) => 
            prevItems.map((item) => 
                item.id === id ? { ...item, checked: !item.checked } : item
            )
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
        cartItemCount,
    }

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export const useCart = () => {
    return useContext(CartContext);
};