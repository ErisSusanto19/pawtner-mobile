import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../../context/CartContext";
import TopBar from "../../components/TopBar/TopBar";
import { colors } from "../../constants/colors";

const CartScreen = ({ navigation }) => {
  const { cartItems, handleQuantityChange, toggleCheckbox, handleDeleteAll } =
    useCart();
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

  const handleCheckout = () => {
    const checkedItems = cartItems.filter((item) => item.checked);
    navigation.navigate("Checkout", {
      items: checkedItems,
      subtotal: subtotal,
      shipping: currentShipping,
    });
  };

  const CartItem = ({ item }) => {
    const isItemDisabled = !item.checked;

    const handleNavigateToDetail = () => {
      // Use a direct navigation call. This works because the detail screens
      // are now registered in the parent AppNavigator.
      if (item.type === "product") {
        navigation.navigate("ProductDetailScreen", { product: item });
      } else if (item.type === "service") {
        navigation.navigate("ServiceDetailScreen", { service: item });
      } else {
        console.warn("Cart item has no type, cannot navigate.", item);
      }
    };

    return (
      <View style={styles.itemContainer}>
        <TouchableOpacity
          style={[styles.checkbox, item.checked && styles.checkedCheckbox]}
          onPress={() => toggleCheckbox(item.id)}
        >
          {item.checked && <Ionicons name="checkmark" size={18} color="#fff" />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.clickableArea}
          onPress={handleNavigateToDetail}
        >
          {item.icon ? (
            <View
              style={[
                styles.itemImagePlaceholder,
                { backgroundColor: item.bgColor || colors.placeholder },
              ]}
            >
              <Ionicons name={item.icon} size={40} color={colors.iconBrown} />
            </View>
          ) : (
            <View style={styles.itemImagePlaceholder} />
          )}

          <View style={styles.itemInfo}>
            <Text style={styles.itemName} numberOfLines={2}>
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
        </TouchableOpacity>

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
      <TopBar
        leftComponent={
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        }
        centerComponent={<Text style={styles.headerTitle}>Cart</Text>}
        rightComponent={
          <TouchableOpacity onPress={handleDeleteAll}>
            <Ionicons name="trash-outline" size={24} color={colors.iconBrown} />
          </TouchableOpacity>
        }
      />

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
    backgroundColor: colors.appBackground,
  },
  backButton: {
    backgroundColor: colors.inputBackground,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.textPrimary,
    letterSpacing: 0,
  },
  shopName: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 22,
    color: colors.textBrown,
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
    borderColor: colors.accent,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  checkedCheckbox: {
    backgroundColor: colors.accent,
  },
  clickableArea: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  itemImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: colors.placeholder,
    justifyContent: "center",
    alignItems: "center",
  },
  itemInfo: {
    flex: 1,
    marginLeft: 15,
  },
  itemName: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: colors.textBrown,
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
    marginLeft: 15,
  },
  quantityButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.alertNegative,
    justifyContent: "center",
    alignItems: "center",
  },
  plusButton: {
    backgroundColor: colors.alertPositive,
  },
  disabledButton: {
    backgroundColor: colors.placeholder,
  },
  quantityButtonText: {
    color: colors.textBrown,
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
    backgroundColor: colors.emergencyBackground,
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
    color: colors.textBrown,
  },
  totalValue: {
    fontFamily: "Besley_700Bold",
    fontSize: 22,
    color: colors.textBrown,
  },
  checkoutButton: {
    backgroundColor: colors.buttonPrimaryBg,
    padding: 18,
    marginHorizontal: 20,
    marginBottom: 20,
    marginTop: 10,
    borderRadius: 15,
    alignItems: "center",
  },
  disabledCheckoutButton: {
    backgroundColor: colors.buttonSecondaryBg,
  },
  checkoutButtonText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 18,
    color: colors.textBrown,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontFamily: "Besley_700Bold",
    fontSize: 24,
    color: colors.textBrown,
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
    backgroundColor: colors.buttonPrimaryBg,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
  },
  browseButtonText: {
    fontFamily: "Nunito_700Bold",
    color: colors.textBrown,
    fontSize: 16,
  },
});

export default CartScreen;
