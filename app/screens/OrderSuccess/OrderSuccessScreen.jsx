import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { formatRupiah } from "../../utils/formatters";
import { apiGetOrderById } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const colors = {
  background: "#F8F9FA",
  textPrimary: "#495057",
  textSecondary: "#6F4E37",
  textMuted: "#6c757d",
  accent: "#E98074",
  buttonSecondary: "#E0E6EB",
  iconBg: "#E9ECEF",
  detailsButton: "#C3D3E0",
};

const InfoRow = ({ iconName, title, value, valueColor }) => (
  <View style={styles.infoRow}>
    <View style={styles.iconContainer}>
      <Ionicons name={iconName} size={24} color={colors.textSecondary} />
    </View>
    <View style={styles.textContainer}>
      <Text style={styles.infoTitle}>{title}</Text>
      <Text
        style={[styles.infoValue, { color: valueColor || colors.textPrimary }]}
      >
        {value}
      </Text>
    </View>
  </View>
);

const OrderSuccessScreen = ({ route, navigation }) => {
  const { order_id, orderData: initialOrderData } = route.params;
  const [orderData, setOrderData] = useState(initialOrderData);
  const [loading, setLoading] = useState(!initialOrderData);
  const [error, setError] = useState(null);
  const { token } = useAuth();

  useEffect(() => {
    const fetchAndPollOrderStatus = async (currentOrderId) => {
      if (!token) {
        setError("Authentication token not found.");
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const order = await apiGetOrderById(currentOrderId, token);
        setOrderData(order);

        // If status is pending, start polling
        if (order.status === "pending" || order.status === "created") {
          const pollInterval = setInterval(async () => {
            try {
              const updatedOrder = await apiGetOrderById(currentOrderId, token);
              if (
                updatedOrder.status !== "pending" &&
                updatedOrder.status !== "created"
              ) {
                clearInterval(pollInterval);
                setOrderData(updatedOrder);
              }
            } catch (pollError) {
              console.error("Polling error:", pollError);
              // Stop polling on error
              clearInterval(pollInterval);
            }
          }, 5000); // Poll every 5 seconds

          // Stop polling after a timeout (e.g., 1 minute)
          setTimeout(() => {
            clearInterval(pollInterval);
          }, 60000);
        }
      } catch (err) {
        console.error("Failed to fetch order details:", err);
        setError("Failed to load order details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (order_id) {
      fetchAndPollOrderStatus(order_id);
    } else if (initialOrderData) {
      // If we have initial data but it might be stale (e.g., from a previous screen)
      // We can re-fetch to get the latest status
      fetchAndPollOrderStatus(initialOrderData.id);
    } else {
      setError("Order ID not found.");
      setLoading(false);
    }
  }, [order_id, initialOrderData, token]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.loadingText}>Verifying order status...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.homeButton}
            onPress={() => navigation.navigate("Main", { screen: "Home" })}
          >
            <Text style={styles.homeButtonText}>Go to Home</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!orderData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>No order data available.</Text>
          <TouchableOpacity
            style={styles.homeButton}
            onPress={() => navigation.navigate("Main", { screen: "Home" })}
          >
            <Text style={styles.homeButtonText}>Go to Home</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const getStatusInfo = () => {
    switch (orderData.status) {
      case "settlement":
        return {
          title: "Thank you for your order!",
          subtitle: "Your order has been placed and is being processed.",
          color: colors.accent,
        };
      case "pending":
        return {
          title: "Order Pending",
          subtitle:
            "Your payment is pending. We will update the status once payment is confirmed.",
          color: "#FFA500",
        };
      case "failed":
        return {
          title: "Order Failed",
          subtitle: "There was an issue with your payment. Please try again.",
          color: "#FF0000",
        };
      default:
        return {
          title: "Order Received",
          subtitle: "We have received your order.",
          color: colors.textPrimary,
        };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Image
          source={require("../../../assets/pawtner-logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.mainTitle}>{statusInfo.title}</Text>
        <Text style={styles.subtitle}>{statusInfo.subtitle}</Text>

        <InfoRow
          iconName="pricetag-outline"
          title="Order Number"
          value={orderData.orderNumber}
          valueColor={statusInfo.color}
        />
        <InfoRow
          iconName="chatbox-ellipses-outline"
          title="Order Amount"
          value={formatRupiah(orderData.total)}
          valueColor={statusInfo.color}
        />
        <InfoRow
          iconName="bus-outline"
          title="Order Status"
          value={orderData.status}
          valueColor={statusInfo.color}
        />
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.homeButton}
          onPress={() => navigation.navigate("Main", { screen: "Home" })}
        >
          <Text style={styles.homeButtonText}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.detailsButton}
          onPress={() =>
            navigation.replace("OrderDetails", { orderId: orderData.id })
          }
        >
          <Text style={styles.detailsButtonText}>Order details</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "space-between",
  },
  content: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  logo: {
    width: 200,
    height: 60,
    marginBottom: 40,
    marginTop: 50,
  },
  mainTitle: {
    fontFamily: "Besley_700Bold",
    fontSize: 28,
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: 16,
  },
  subtitle: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 40,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: 25,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 15,
    backgroundColor: colors.iconBg,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 20,
  },
  textContainer: {
    flex: 1,
  },
  infoTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: colors.textSecondary,
  },
  infoValue: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    marginTop: 2,
    color: colors.textPrimary,
  },
  footer: {
    flexDirection: "row",
    padding: 20,
    justifyContent: "space-between",
    marginBottom: 100,
  },
  homeButton: {
    flex: 1,
    backgroundColor: colors.accent,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginRight: 10,
  },
  homeButtonText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textSecondary,
  },
  detailsButton: {
    flex: 1,
    backgroundColor: colors.detailsButton,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginLeft: 10,
  },
  detailsButtonText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textSecondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontFamily: "Nunito_600SemiBold",
    color: colors.textPrimary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  errorText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 18,
    color: "red",
    textAlign: "center",
    marginBottom: 20,
  },
});

export default OrderSuccessScreen;
