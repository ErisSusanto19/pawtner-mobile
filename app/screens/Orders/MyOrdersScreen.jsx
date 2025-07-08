import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useOrders } from "../../context/OrderContext";
import { colors } from "../../constants/colors";
import TopBar, { headerTitleStyle } from "../../components/TopBar/TopBar";
import { formatRupiah } from "../../utils/formatters";
import PaymentWebViewModal from "../../components/modals/PaymentWebViewModal";

const OrderCard = (
  { order, onContinuePayment, navigation } // Add navigation prop
) => (
  <View style={styles.cardContainer}>
    <View
      style={[
        styles.cardIcon,
        { backgroundColor: getStatusColor(order.status) },
      ]}
    />
    <View style={styles.cardInfo}>
      <Text style={styles.cardTitle}>{order.orderNumber}</Text>
      <Text style={styles.cardDetail}>Status: {order.status}</Text>
      <Text style={styles.cardDetail}>
        Total: {formatRupiah(order.totalAmount)}
      </Text>
      <Text style={styles.cardDetail}>
        Date: {new Date(order.createdAt).toLocaleDateString()}
      </Text>
    </View>
    {order.status === "PENDING" ? (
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
);

const getStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case "completed":
      return colors.alertPositive;
    case "cancelled":
      return colors.alertNegative;
    case "pending":
      return colors.cream; // THIS IS THE FIX
    default:
      return colors.placeholder;
  }
};

const MyOrdersScreen = ({ navigation }) => {
  const { orders, isLoading, fetchOrdersForUser } = useOrders();
  const [isPaymentModalVisible, setPaymentModalVisible] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState("");

  const handleContinuePayment = (order) => {
    if (order.snapToken) {
      setPaymentUrl(
        `https://app.sandbox.midtrans.com/snap/v1/pay?token=${order.snapToken}`
      );
      setPaymentModalVisible(true);
    } else {
      Alert.alert(
        "Error",
        "Payment information for this order is unavailable."
      );
    }
  };

  const handlePaymentResult = () => {
    setPaymentModalVisible(false);
    if (fetchOrdersForUser) {
      fetchOrdersForUser();
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      );
    }
    return (
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        // Pass navigation to OrderCard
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
  listContainer: { paddingHorizontal: 20, paddingTop: 10, flexGrow: 1 },
  cardContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  cardIcon: { width: 60, height: 60, borderRadius: 8, marginRight: 15 },
  cardInfo: { flex: 1 },
  cardTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  cardDetail: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  detailsButton: {
    backgroundColor: colors.accent,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: "center",
  },
  continueButton: {
    backgroundColor: colors.cream,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: "center",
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
