import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const initialCartItems = [
  {
    id: 1,
    name: "Dog Food",
    size: "5lb Bag",
    price: 12.99,
    quantity: 1,
    checked: true,
  },
  {
    id: 2,
    name: "Catnip Toy",
    price: 8.5,
    quantity: 1,
    checked: true,
  },
  {
    id: 3,
    name: "Bird Seed",
    size: "2lb Bag",
    price: 15.0,
    quantity: 1,
    checked: true,
  },
  {
    id: 4,
    name: "Fish Flakes",
    price: 5.99,
    quantity: 1,
    checked: true,
  },
];

const colors = {
  background: "#F8F9FA",
  textPrimary: "#495057",
  textSecondary: "#ADB5BD",
  brown: "#6F4E37",
  salmon: "#E98074",
  lightRed: "#FCE8E6",
  lightGreen: "#E6F4EA",
  summaryBg: "#E0E6EB",
  iconGray: "#5A4239",
  placeholderBg: "#E9ECEF",
  disabled: "#CED4DA",
};

const CartScreen = ({ navigation }) => {
  const [cartItems, setCartItems] = useState(initialCartItems);
  const [subtotal, setSubtotal] = useState(0);
  const baseShipping = 0.75;

  const isCheckoutDisabled = subtotal === 0;
  const currentShipping = isCheckoutDisabled ? 0 : baseShipping;

  useEffect(() => {
    const newSubtotal = cartItems.reduce((acc, item) => {
      if (item.checked) {
        return acc + item.price * item.quantity;
      }
      return acc;
    }, 0);
    setSubtotal(newSubtotal);
  }, [cartItems]);

  const handleQuantityChange = (id, amount) => {
    setCartItems(
      cartItems.map((item) => {
        if (item.id === id && item.checked) {
          const newQuantity = item.quantity + amount;
          if (newQuantity < 1) {
            return { ...item, checked: false, quantity: 0 };
          }
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
  };

  const handleCheckout = () => {
    const checkedItems = cartItems.filter((item) => item.checked);
    navigation.navigate("Checkout", {
      items: checkedItems,
      subtotal: subtotal,
      shipping: currentShipping,
    });
  };

  const toggleCheckbox = (id) => {
    setCartItems(
      cartItems.map((item) => {
        if (item.id === id) {
          const isNowChecked = !item.checked;
          const newQuantity = isNowChecked ? 1 : 0;
          return { ...item, checked: isNowChecked, quantity: newQuantity };
        }
        return item;
      })
    );
  };

  const handleDeleteAll = () => {
    setCartItems([]);
  };

  const CartItem = ({ item }) => {
    const isItemDisabled = !item.checked;

    return (
      <View style={styles.itemContainer}>
        <TouchableOpacity
          style={[styles.checkbox, item.checked && styles.checkedCheckbox]}
          onPress={() => toggleCheckbox(item.id)}
        >
          {item.checked && <Ionicons name="checkmark" size={18} color="#fff" />}
        </TouchableOpacity>
        <View style={styles.itemImagePlaceholder} />
        <View style={styles.itemInfo}>
          <Text style={styles.itemName}>
            {item.name}
            {item.size && ` - ${item.size}`}
          </Text>
          {item.checked && (
            <Text style={styles.itemTotalPrice}>
              ${(item.price * item.quantity).toFixed(2)}
            </Text>
          )}
          <Text style={styles.itemSinglePrice}>${item.price.toFixed(2)}</Text>
        </View>
        <View style={styles.quantityContainer}>
          <TouchableOpacity
            style={[
              styles.quantityButton,
              isItemDisabled && styles.disabledButton,
            ]}
            onPress={() => handleQuantityChange(item.id, -1)}
            disabled={isItemDisabled}
          >
            <Text style={styles.quantityButtonText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.quantityText}>{item.quantity}</Text>
          <TouchableOpacity
            style={[
              styles.quantityButton,
              styles.plusButton,
              isItemDisabled && styles.disabledButton,
            ]}
            onPress={() => handleQuantityChange(item.id, 1)}
            disabled={isItemDisabled}
          >
            <Text style={styles.quantityButtonText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const EmptyCartView = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
      <Text style={styles.emptySubtitle}>
        Looks like you haven't added anything yet. Go ahead and explore our
        products!
      </Text>
      <TouchableOpacity
        style={styles.browseButton}
        onPress={() => navigation.navigate("Main", { screen: "Shop" })}
      >
        <Text style={styles.browseButtonText}>Browse Products</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.iconGray} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cart</Text>
        <TouchableOpacity onPress={handleDeleteAll}>
          <Ionicons name="trash-outline" size={24} color={colors.brown} />
        </TouchableOpacity>
      </View>

      {/* Conditional rendering: show cart items or empty view */}
      {cartItems.length > 0 ? (
        <>
          <Text style={styles.shopName}>Joe&Co. Petshop</Text>
          <ScrollView contentContainerStyle={styles.scrollContainer}>
            {cartItems.map((item) => (
              <CartItem key={item.id} item={item} />
            ))}
          </ScrollView>
          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Shipping</Text>
              <Text style={styles.summaryValue}>
                ${currentShipping.toFixed(2)}
              </Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>
                ${(subtotal + currentShipping).toFixed(2)}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[
              styles.checkoutButton,
              isCheckoutDisabled && styles.disabledCheckoutButton,
            ]}
            disabled={isCheckoutDisabled}
            onPress={handleCheckout}
          >
            <Text style={styles.checkoutButtonText}>Buy</Text>
          </TouchableOpacity>
        </>
      ) : (
        <EmptyCartView />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },
  backButton: {
    backgroundColor: "#EDEDED",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontFamily: "Besley_700Bold",
    fontSize: 28,
    color: colors.textPrimary,
  },
  shopName: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 22,
    color: colors.brown,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  scrollContainer: {
    paddingHorizontal: 20,
  },
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.salmon,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  checkedCheckbox: {
    backgroundColor: colors.salmon,
  },
  itemImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: colors.placeholderBg,
    borderWidth: 1,
    borderColor: colors.textSecondary,
  },
  itemInfo: {
    flex: 1,
    marginLeft: 15,
  },
  itemName: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: colors.brown,
    marginBottom: 4,
  },
  itemTotalPrice: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  itemSinglePrice: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textSecondary,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  quantityButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.lightRed,
    justifyContent: "center",
    alignItems: "center",
  },
  plusButton: {
    backgroundColor: colors.lightGreen,
  },
  disabledButton: {
    backgroundColor: colors.disabled,
  },
  quantityButtonText: {
    color: colors.brown,
    fontSize: 20,
    lineHeight: 22,
    fontWeight: "bold",
  },
  quantityText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 18,
    color: colors.textPrimary,
    marginHorizontal: 15,
  },
  summaryContainer: {
    backgroundColor: colors.summaryBg,
    padding: 20,
    paddingBottom: 10,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginHorizontal: 10,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  summaryLabel: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  summaryValue: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: colors.textSecondary,
  },
  totalLabel: {
    fontFamily: "Besley_700Bold",
    fontSize: 20,
    color: colors.brown,
  },
  totalValue: {
    fontFamily: "Besley_700Bold",
    fontSize: 22,
    color: colors.brown,
  },
  checkoutButton: {
    backgroundColor: colors.salmon,
    padding: 18,
    marginHorizontal: 20,
    marginBottom: 20,
    marginTop: 10,
    borderRadius: 15,
    alignItems: "center",
  },
  disabledCheckoutButton: {
    backgroundColor: colors.disabled,
  },
  checkoutButtonText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 18,
    color: "#fff",
  },
  // New Empty Cart styles
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontFamily: "Besley_700Bold",
    fontSize: 24,
    color: colors.brown,
    textAlign: "center",
    marginBottom: 10,
  },
  emptySubtitle: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: 30,
  },
  browseButton: {
    backgroundColor: colors.salmon,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
  },
  browseButtonText: {
    fontFamily: "Nunito_700Bold",
    color: "#fff",
    fontSize: 16,
  },
});

export default CartScreen;
