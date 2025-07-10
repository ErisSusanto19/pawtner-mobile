import React, { useState, useEffect, useRef } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import TopBar from "../../components/TopBar/TopBar";
import { formatRupiah } from "../../utils/formatters";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { apiGetOrderById } from "../../services/api";
import DynamicImage from "../../components/DynamicImage";

const InfoRow = ({ label, value, valueColor }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text
      style={[styles.infoValue, { color: valueColor || colors.textPrimary }]}
    >
      {value}
    </Text>
  </View>
);

const DetailCard = ({ icon, title, children }) => (
  <View style={styles.card}>
    <View style={styles.cardHeader}>
      <Ionicons name={icon} size={22} color={colors.textBrown} />
      <Text style={styles.cardTitle}>{title}</Text>
    </View>
    <View style={styles.cardContent}>{children}</View>
  </View>
);

const OrderDetailsScreen = ({ route, navigation }) => {
  const { orderId: routeOrderId, orderData: initialOrderData } = route.params;
  const [orderData, setOrderData] = useState(initialOrderData);
  const [isLoading, setIsLoading] = useState(!initialOrderData);
  const [isPolling, setIsPolling] = useState(false);
  const { token } = useAuth();
  const { removePurchasedItems } = useCart();

  const orderId = initialOrderData?.id || routeOrderId;

  console.log(
    "OrderData in OrderDetailsScreen:",
    JSON.stringify(orderData, null, 2)
  );

  useEffect(() => {
    if (
      orderData &&
      (orderData.status === "SETTLEMENT" || orderData.status === "COMPLETED")
    ) {
      const purchasedItemIds = orderData.items.map((item) => item.productId);
      removePurchasedItems(purchasedItemIds);
    }
  }, [orderData?.status, removePurchasedItems]);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderId || !token) {
        setIsLoading(false);
        return;
      }
      // No need to set loading to true here if we already have initial data
      try {
        const fetchedOrder = await apiGetOrderById(orderId, token);
        setOrderData(fetchedOrder);
      } catch (error) {
        Alert.alert("Error", "Could not load order details.");
      } finally {
        setIsLoading(false);
      }
    };

    // Fetch data if we don't have it, or if only the ID was passed
    if (!orderData || !orderData.items) {
      fetchOrder();
    }
  }, [orderId, token]);

  useEffect(() => {
    let pollInterval;

    const startPolling = async () => {
      const currentOrderId = initialOrderData?.id; // Use initialOrderData.id directly
      const currentToken = token;

      if (!currentOrderId || !currentToken) {
        setIsPolling(false); // Ensure polling is off if no ID/token
        return;
      }

      // Only start polling if the current order status is PENDING or PENDING_PAYMENT
      if (
        orderData &&
        (orderData.status === "PENDING" ||
          orderData.status === "PENDING_PAYMENT")
      ) {
        setIsPolling(true);

        pollInterval = setInterval(async () => {
          try {
            const updatedOrder = await apiGetOrderById(
              currentOrderId,
              currentToken
            );
            if (
              updatedOrder.status !== "PENDING" &&
              updatedOrder.status !== "PENDING_PAYMENT"
            ) {
              // Stop polling if status changes
              clearInterval(pollInterval);
              setIsPolling(false);
              setOrderData(updatedOrder); // Update state, this will cause a re-render, but the interval is cleared
            } else {
              // Update orderData even if still pending, to reflect any other changes
              setOrderData(updatedOrder);
            }
          } catch (err) {
            console.error("Polling error:", err);
            clearInterval(pollInterval);
            setIsPolling(false);
            Alert.alert(
              "Error",
              "Could not update order details during polling."
            );
          }
        }, 5000); // Poll every 5 seconds
      } else {
        setIsPolling(false); // Ensure polling is off if status is not pending
      }
    };

    // Clear any existing interval when dependencies change or component unmounts
    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [initialOrderData?.id, token, orderData?.status]);

  if (isLoading || !orderData) {
    return (
      <SafeAreaView style={styles.container}>
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      </SafeAreaView>
    );
  }

  const getStatusDisplay = () => {
    if (isPolling) {
      return { text: "Verifying Payment...", color: colors.cream };
    }
    switch (orderData.status) {
      case "SETTLEMENT":
      case "COMPLETED":
        return { text: "Completed", color: colors.alertPositive };
      case "PENDING_PAYMENT":
      case "PENDING":
        return { text: "Awaiting Payment", color: colors.cream };
      case "CANCELLED":
        return { text: "Cancelled", color: colors.alertNegative };
      case "FAILED":
        return { text: "Failed", color: colors.alertNegative };
      default:
        return { text: orderData.status, color: colors.placeholder };
    }
  };

  const statusDisplay = getStatusDisplay();

  const subtotal = orderData.items.reduce(
    (sum, item) => sum + (item.pricePerUnit || item.price) * item.quantity,
    0
  );
  const shipping = orderData.totalAmount - subtotal;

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
        title="Details"
        rightComponent={<View style={{ width: 40 }} />}
      />

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <InfoRow
          label="Order Number"
          value={orderData.orderNumber}
          valueColor={colors.textBrown}
        />
        <InfoRow
          label="Order Date"
          value={new Date(orderData.createdAt).toLocaleDateString()}
        />
        <InfoRow
          label="Status"
          value={statusDisplay.text}
          valueColor={statusDisplay.color}
        />

        <DetailCard icon="location-outline" title="Shipping Address">
          <Text style={styles.cardText}>
            {orderData.customer?.address || "Not available"}
          </Text>
        </DetailCard>

        <DetailCard icon="card-outline" title="Payment Method">
          <Text style={styles.cardText}>
            {orderData.paymentMethod || "Awaiting Payment"}
          </Text>
        </DetailCard>

        <DetailCard icon="list-outline" title="Order Summary">
          <InfoRow
            label="Store Name"
            value={orderData.businessName || "N/A"}
            valueColor={colors.textBrown}
          />
          {orderData.items.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={styles.itemIcon}>
                <DynamicImage
                  imageUrl={item.imageUrl}
                  fallbackIcon={item.icon || "cube-outline"}
                  style={styles.itemImage}
                  iconSize={24}
                  iconColor={colors.iconBrown}
                />
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.productName}</Text>
                <Text style={styles.itemDetail}>Quantity: {item.quantity}</Text>
              </View>
              <Text style={styles.itemPrice}>
                {formatRupiah(item.pricePerUnit || item.price)}
              </Text>
            </View>
          ))}
          <View style={styles.summarySection}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>{formatRupiah(subtotal)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Shipping</Text>
              <Text style={styles.summaryValue}>
                {formatRupiah(shipping > 0 ? shipping : 0)}
              </Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>
                {formatRupiah(orderData.totalAmount)}
              </Text>
            </View>
          </View>
        </DetailCard>
      </ScrollView>
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.footerButton}
          onPress={() => navigation.navigate("Main", { screen: "Shop" })}
        >
          <Text style={styles.footerButtonText}>Shop More</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.footerButton, styles.secondaryFooterButton]}
          onPress={() => navigation.navigate("Main", { screen: "Home" })}
        >
          <Text style={[styles.footerButtonText, styles.secondaryButtonText]}>
            Go Home
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  backButton: {
    backgroundColor: colors.buttonSecondaryBg,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 120,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  infoLabel: {
    fontFamily: "Besley_500Medium",
    fontSize: 18,
    color: colors.textPrimary,
  },
  infoValue: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 18,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: colors.buttonSecondaryBg,
    paddingBottom: 12,
    marginBottom: 12,
  },
  cardTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 20,
    color: colors.textBrown,
    marginLeft: 10,
  },
  cardContent: {},
  cardText: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  itemIcon: {
    marginRight: 15,
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: colors.buttonSecondaryBg,
    justifyContent: "center",
    alignItems: "center",
  },
  itemImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: colors.buttonSecondaryBg,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  itemDetail: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textSecondary,
  },
  itemPrice: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  summarySection: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: colors.buttonSecondaryBg,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  summaryLabel: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.buttonSecondaryBg,
  },
  totalLabel: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: colors.textPrimary,
  },
  totalValue: {
    fontFamily: "Besley_700Bold",
    fontSize: 18,
    color: colors.textBrown,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: colors.appBackground,
    flexDirection: "row",
    justifyContent: "space-around",
  },
  footerButton: {
    backgroundColor: colors.accent,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignItems: "center",
    flex: 1,
    marginHorizontal: 5,
  },
  secondaryFooterButton: {
    backgroundColor: colors.buttonSecondaryBg,
  },
  footerButtonText: {
    fontFamily: "Nunito_700Bold",
    color: "white",
    fontSize: 16,
  },
  secondaryButtonText: {
    color: colors.textPrimary,
  },
});

export default OrderDetailsScreen;
