import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { formatRupiah } from "../../utils/formatters";
import { apiCheckoutOrder } from "../../services/api";
import PaymentWebViewModal from "../../components/modals/PaymentWebViewModal";
import TopBar, { headerTitleStyle } from "../../components/TopBar/TopBar";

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
  const { user, token } = useAuth();
  const { removePurchasedItems } = useCart();
  const total = subtotal + shipping;
  const [isLoading, setIsLoading] = useState(false);
  const [isPaymentModalVisible, setPaymentModalVisible] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState("");
  const [currentOrder, setCurrentOrder] = useState(null);

  const handleInitiateCheckout = async () => {
    if (!items || items.length === 0) {
      Alert.alert("Error", "Your cart is empty.");
      return;
    }

    const businessId = items[0].businessId;
    if (!businessId) {
      Alert.alert(
        "Error",
        "Cannot identify the shop for this order. Please try again."
      );
      return;
    }

    setIsLoading(true);
    try {
      // This call is correct. It sends the businessId and the user's token.
      const orderResponse = await apiCheckoutOrder(businessId, token);
      if (orderResponse && orderResponse.snapToken) {
        setCurrentOrder(orderResponse);
        setPaymentUrl(
          `https://app.sandbox.midtrans.com/snap/v1/pay?token=${orderResponse.snapToken}`
        );
        setPaymentModalVisible(true);
      } else {
        Alert.alert(
          "Checkout Error",
          "Could not initiate payment. Please try again."
        );
      }
    } catch (error) {
      Alert.alert(
        "Checkout Error",
        error.message || "An unexpected error occurred."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaymentResult = ({ status }) => {
    setPaymentModalVisible(false);
    if (status === "settlement" || status === "capture") {
      const purchasedItemIds = items.map((item) => item.id);
      removePurchasedItems(purchasedItemIds);
      navigation.replace("OrderSuccess", { orderData: currentOrder });
    } else if (status === "pending") {
      Alert.alert(
        "Payment Pending",
        "You can check the status in 'My Orders'.",
        [{ text: "OK", onPress: () => navigation.navigate("MyOrders") }]
      );
    } else {
      Alert.alert(
        "Payment Failed",
        "Your payment could not be completed. Please try again.",
        [{ text: "OK" }]
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <TopBar
        leftComponent={
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.iconGray} />
          </TouchableOpacity>
        }
        centerComponent={<Text style={headerTitleStyle}>Checkout</Text>}
        rightComponent={<View style={{ width: 40 }} />}
      />
      <ScrollView>
        <View style={styles.content}>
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
                  {formatRupiah(item.price * item.quantity)}
                </Text>
              </View>
            ))}
          </View>
          <Text style={styles.sectionTitle}>Shipping Address</Text>
          <View style={styles.card}>
            <View style={styles.addressDetails}>
              <Text style={styles.addressLine}>
                {user?.address || "No address on file"}
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate("EditProfileScreen")}
              >
                <Text style={styles.changeLink}>Change</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => navigation.navigate("EditProfileScreen")}
            >
              <Ionicons name="pencil" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <View style={styles.totalsContainer}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal</Text>
              <Text style={styles.totalValue}>{formatRupiah(subtotal)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Shipping</Text>
              <Text style={styles.totalValue}>{formatRupiah(shipping)}</Text>
            </View>
            <View style={[styles.totalRow, styles.finalTotalRow]}>
              <Text style={[styles.totalLabel, styles.finalTotalLabel]}>
                Total
              </Text>
              <Text style={[styles.totalValue, styles.finalTotalValue]}>
                {formatRupiah(total)}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.checkoutButton, isLoading && styles.disabledButton]}
          onPress={handleInitiateCheckout}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.checkoutButtonText}>Checkout</Text>
          )}
        </TouchableOpacity>
      </View>
      <PaymentWebViewModal
        isVisible={isPaymentModalVisible}
        paymentUrl={paymentUrl}
        onClose={() => setPaymentModalVisible(false)}
        onPaymentResult={handlePaymentResult}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  backButton: {
    backgroundColor: "#EDEDED",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  content: { paddingHorizontal: 20, paddingBottom: 20 },
  sectionTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.textPrimary,
    marginBottom: 20,
  },
  orderSummaryContainer: { marginBottom: 30 },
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
  addressDetails: { flex: 1 },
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
    marginTop: 8,
  },
  editButton: { marginLeft: 10 },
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
  footer: { padding: 20 },
  checkoutButton: {
    backgroundColor: colors.accent,
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
    minHeight: 58,
    justifyContent: "center",
  },
  checkoutButtonText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 18,
    color: "white",
  },
  disabledButton: { backgroundColor: "#C8CDD0" },
});

export default CheckoutScreen;
