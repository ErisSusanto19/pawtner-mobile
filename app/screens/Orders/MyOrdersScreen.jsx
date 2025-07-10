// pawtner-mobile-develop/app/screens/Orders/MyOrdersScreen.jsx
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl, // Import RefreshControl
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useOrders } from "../../context/OrderContext";
import { colors } from "../../constants/colors";
import TopBar from "../../components/TopBar/TopBar";
import { formatRupiah } from "../../utils/formatters";
import PaymentWebViewModal from "../../components/modals/PaymentWebViewModal";

const formatOrderStatus = (status) => {
  switch (status?.toUpperCase()) {
    case "PENDING_PAYMENT":
      return "Awaiting Payment";
    case "PENDING":
      return "Awaiting Payment";
    case "PROCESSING":
      return "Processing";
    case "SHIPPED":
      return "Shipped";
    case "COMPLETED":
      return "Completed";
    case "SETTLEMENT":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    case "FAILED":
      return "Failed";
    default:
      return status || "Unknown";
  }
};

const getStatusColor = (status) => {
  switch (status?.toUpperCase()) {
    case "COMPLETED":
    case "SETTLEMENT":
      return colors.alertPositive;
    case "CANCELLED":
    case "FAILED":
      return colors.alertNegative;
    case "PENDING_PAYMENT":
    case "PENDING":
      return colors.cream;
    default:
      return colors.placeholder;
  }
};

const InfoRow = ({ label, value, valueStyle }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={[styles.infoValue, valueStyle]}>{value}</Text>
  </View>
);

const OrderCard = ({ order, onContinuePayment, navigation }) => (
  <View style={styles.cardContainer}>
    <View style={styles.infoSection}>
      <InfoRow
        label="Order Number"
        value={order.orderNumber}
        valueStyle={styles.orderNumberValue}
      />
      <InfoRow
        label="Date"
        value={new Date(
          order.createdAt || order.orderDate
        ).toLocaleDateString()}
      />
      <InfoRow
        label="Total"
        value={formatRupiah(order.totalAmount || order.total)}
      />
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Status</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(order.status) },
          ]}
        >
          <Text style={styles.statusText}>
            {formatOrderStatus(order.status)}
          </Text>
        </View>
      </View>
    </View>
    <View style={styles.divider} />
    <View style={styles.actionSection}>
      {order.status === "PENDING" || order.status === "PENDING_PAYMENT" ? (
        <TouchableOpacity
          style={styles.continueButton}
          onPress={() => onContinuePayment(order)}
        >
          <Text style={styles.detailsButtonText}>Pay Now</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.detailsButton}
          onPress={() =>
            navigation.navigate("OrderDetails", { orderData: order })
          }
        >
          <Text style={styles.detailsButtonText}>Details</Text>
        </TouchableOpacity>
      )}
    </View>
  </View>
);

const MyOrdersScreen = ({ navigation }) => {
  const { orders, isLoading, fetchOrdersForUser } = useOrders();
  const [isPaymentModalVisible, setPaymentModalVisible] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  React.useEffect(() => {
    if (orders) {
      console.log("My Orders:", JSON.stringify(orders, null, 2));
    }
  }, [orders]);

  useFocusEffect(
    useCallback(() => {
      fetchOrdersForUser();
    }, [fetchOrdersForUser])
  );

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchOrdersForUser();
    setIsRefreshing(false);
  }, [fetchOrdersForUser]);

  const handleContinuePayment = (order) => {
    if (order.redirectUrl) {
      setPaymentUrl(order.redirectUrl);
      setPaymentModalVisible(true);
    } else if (order.snapToken) {
      setPaymentUrl(
        `https://app.sandbox.midtrans.com/snap/v1/pay?token=${order.snapToken}`
      );
      setPaymentModalVisible(true);
    } else {
      console.error("Error: snapToken is missing for order", order.id);
      Alert.alert(
        "Payment Unavailable",
        "Payment information for this order is not available. Please contact support if the issue persists."
      );
    }
  };

  const handlePaymentResult = () => {
    setPaymentModalVisible(false);
    fetchOrdersForUser();
  };

  const sortedOrders = React.useMemo(() => {
    if (!orders) return [];
    return [...orders].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [orders]);

  const renderContent = () => {
    if (isLoading && !isRefreshing) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      );
    }
    return (
      <FlatList
        data={sortedOrders}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <OrderCard
            order={item}
            onContinuePayment={handleContinuePayment}
            navigation={navigation}
          />
        )}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>You have no orders yet.</Text>
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={[colors.accent]}
            tintColor={colors.accent}
          />
        }
      />
    );
  };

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
        title="My Orders"
        rightComponent={<View style={{ width: 40 }} />}
      />
      {renderContent()}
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
  container: { flex: 1, backgroundColor: colors.appBackground },
  backButton: {
    backgroundColor: colors.buttonSecondaryBg,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  listContainer: { padding: 20, flexGrow: 1 },
  cardContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  infoSection: {
    padding: 16,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  infoLabel: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 15,
    color: colors.textSecondary,
  },
  infoValue: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 15,
    color: colors.textPrimary,
  },
  orderNumberValue: {
    fontFamily: "Besley_600SemiBold",
    color: colors.textBrown,
    fontSize: 16,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 12,
    color: colors.textBrown,
  },
  divider: {
    height: 1,
    backgroundColor: colors.buttonSecondaryBg,
  },
  actionSection: {
    flexDirection: "row",
    justifyContent: "flex-end",
    padding: 16,
    paddingTop: 12,
  },
  detailsButton: {
    backgroundColor: colors.accent,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  continueButton: {
    backgroundColor: colors.cream,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.textBrown,
  },
  detailsButtonText: {
    color: colors.textBrown,
    fontFamily: "Nunito_700Bold",
    fontSize: 14,
  },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: {
    fontSize: 18,
    color: colors.textBrown,
    fontFamily: "Nunito_600SemiBold",
  },
});

export default MyOrdersScreen;
