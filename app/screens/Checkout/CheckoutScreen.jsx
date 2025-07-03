import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useOrders } from "../../context/OrderContext"; // <-- IMPORT THE HOOK

const colors = {
  background: "#F8F9FA",
  textPrimary: "#495057",
  textSecondary: "#6F4E37",
  textMuted: "#ADB5BD",
  accent: "#E98074",
  cardBg: "#E0E6EB",
  iconGray: "#5A4239",
};

const CheckoutScreen = ({ route, navigation }) => {
  const { items, subtotal, shipping } = route.params;
  const { addOrder } = useOrders(); // <-- GET THE addOrder FUNCTION
  const total = subtotal + shipping;

  const handleFinalCheckout = () => {
    // Create the full new order object
    const newOrder = {
      id: Date.now().toString(), // Unique ID for the new order
      orderNumber: `#${Math.floor(100000000 + Math.random() * 900000000)}`,
      orderDate: "July 26, 2024",
      status: "Completed",
      shippingAddress: "456 Oak Avenue, Anytown, CA 91234",
      paymentMethod: "Credit Card ending in 1234",
      items: items.map((item) => ({
        ...item,
        // Add images based on name for the details screen
        image:
          item.name === "Dog Food"
            ? require("../../../assets/pawtner-logo.png")
            : require("../../../assets/pawtner-logo.png"),
      })),
      total: total,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    };

    // Add the new order to our global state
    addOrder(newOrder);

    // Navigate to the success screen, passing the new order data
    navigation.replace("OrderSuccess", { orderData: newOrder });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.iconGray} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Checkout</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.content}>
          {/* Order Summary */}
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.orderSummaryContainer}>
            {items.map((item) => (
              <View key={item.id} style={styles.orderItem}>
                <View>
                  <Text style={styles.itemName}>
                    {item.name}
                    {item.size && ` - ${item.size}`}
                  </Text>
                  <Text style={styles.itemQuantity}>
                    Quantity: {item.quantity}
                  </Text>
                </View>
                <Text style={styles.itemPrice}>
                  ${(item.price * item.quantity).toFixed(2)}
                </Text>
              </View>
            ))}
          </View>

          {/* Shipping Address */}
          <Text style={styles.sectionTitle}>Shipping Address</Text>
          <View style={styles.card}>
            <View style={styles.addressDetails}>
              <Text style={styles.addressLine}>
                456 Oak Avenue, Anytown, CA 91234
              </Text>
              <TouchableOpacity>
                <Text style={styles.changeLink}>Change</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.editButton}>
              <Ionicons name="pencil" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Payment Method */}
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <View style={styles.paymentMethodContainer}>
            <View style={styles.paymentIconContainer}>
              <Ionicons name="card" size={24} color={colors.textSecondary} />
            </View>
            <View>
              <Text style={styles.paymentText}>Debit/Credit Card</Text>
              <Text style={styles.paymentSubtext}>ending in 1234</Text>
            </View>
          </View>

          {/* Totals */}
          <View style={styles.totalsContainer}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal</Text>
              <Text style={styles.totalValue}>${subtotal.toFixed(2)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Shipping</Text>
              <Text style={styles.totalValue}>${shipping.toFixed(2)}</Text>
            </View>
            <View style={[styles.totalRow, styles.finalTotalRow]}>
              <Text style={[styles.totalLabel, styles.finalTotalLabel]}>
                Total
              </Text>
              <Text style={[styles.totalValue, styles.finalTotalValue]}>
                ${total.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
      {/* Checkout Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.checkoutButton}
          onPress={handleFinalCheckout}
        >
          <Text style={styles.checkoutButtonText}>Checkout</Text>
        </TouchableOpacity>
      </View>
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
    paddingBottom: 20,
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
  content: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.textPrimary,
    marginBottom: 20,
  },
  orderSummaryContainer: {
    marginBottom: 30,
  },
  orderItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 15,
  },
  itemName: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textSecondary,
  },
  itemQuantity: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textMuted,
  },
  itemPrice: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textSecondary,
  },
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: 15,
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 30,
  },
  addressDetails: {
    flex: 1,
  },
  addressLine: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  changeLink: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.textPrimary,
    textDecorationLine: "underline",
    marginBottom: 8,
  },
  addressCity: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textPrimary,
  },
  editButton: {
    marginLeft: 10,
  },
  paymentMethodContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 30,
  },
  paymentIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: "#E9ECEF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  paymentText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textSecondary,
  },
  paymentSubtext: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.accent,
  },
  totalsContainer: {
    backgroundColor: colors.cardBg,
    borderRadius: 15,
    padding: 20,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  finalTotalRow: {
    borderTopWidth: 1,
    borderColor: "#C8CDD0",
    paddingTop: 15,
    marginBottom: 0,
  },
  totalLabel: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  finalTotalLabel: {
    fontFamily: "Besley_700Bold",
    fontSize: 22,
    color: colors.textSecondary,
  },
  totalValue: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  finalTotalValue: {
    fontFamily: "Besley_700Bold",
    fontSize: 24,
    color: colors.textSecondary,
  },
  footer: {
    padding: 20,
  },
  checkoutButton: {
    backgroundColor: colors.accent,
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
  },
  checkoutButtonText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 18,
    color: "white",
  },
});

export default CheckoutScreen;
