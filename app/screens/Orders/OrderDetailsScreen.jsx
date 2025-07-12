import React, { useState, useEffect, useRef, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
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
import * as Location from 'expo-location';
import { colors } from "../../constants/colors";
import TopBar from "../../components/TopBar/TopBar";
import { formatRupiah } from "../../utils/formatters";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { apiGetOrderById } from "../../services/api";
import DynamicImage from "../../components/DynamicImage";
import PaymentWebViewModal from "../../components/modals/PaymentWebViewModal";
import { useOrders } from "../../context/OrderContext";

const InfoRow = ({ label, value, valueColor, isBadge }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    {isBadge ? (
      <View style={[styles.statusBadge, { backgroundColor: valueColor }]}>
        <Text style={styles.statusBadgeText}>{value}</Text>
      </View>
    ) : (
      <Text
        style={[styles.infoValue, { color: valueColor || colors.textPrimary }]}
      >
        {value}
      </Text>
    )}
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
  const [orderData, setOrderData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [geocodedDisplayAddress, setGeocodedDisplayAddress] = useState(null);
  const [isPolling, setIsPolling] = useState(false);
  const [isPaymentModalVisible, setPaymentModalVisible] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState("");
  const { token } = useAuth();
  const { removePurchasedItems } = useCart();
  const { fetchOrdersForUser } = useOrders();

  const orderId = initialOrderData?.id || routeOrderId;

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
      console.error("Error: Payment information is missing for order", order.id);
      Alert.alert(
        "Payment Unavailable",
        "Payment information for this order is not available. Please contact support if the issue persists."
      );
    }
  };

  const handlePaymentResult = () => {
    setPaymentModalVisible(false);
    fetchOrdersForUser(); // Refresh orders list
    // Optionally, refetch current order details to update status immediately
    // if the polling hasn't caught up or if polling is not active.
    if (orderId && token) {
      apiGetOrderById(orderId, token)
        .then(async (fetchedOrder) => {
          let updatedOrderData = { ...fetchedOrder };

          if (
            updatedOrderData.deliveryLatitude && updatedOrderData.deliveryLongitude
          ) {
            try {
              const geocodedAddress = await Location.reverseGeocodeAsync({
                latitude: updatedOrderData.deliveryLatitude,
                longitude: updatedOrderData.deliveryLongitude,
              });

              if (geocodedAddress && geocodedAddress.length > 0) {
                const address = geocodedAddress[0];
                const fullAddress = [
                  address.name,
                  address.street,
                  address.city,
                  address.region,
                  address.postalCode,
                  address.country,
                ]
                  .filter(Boolean)
                  .join(", ");
                setGeocodedDisplayAddress(fullAddress);
              } else {
                setGeocodedDisplayAddress(null);
              }
            } catch (geoError) {
              console.error("Reverse geocoding failed after payment result:", geoError);
              setGeocodedDisplayAddress(null);
            }
          } else {
            setGeocodedDisplayAddress(null);
          }
          setOrderData(updatedOrderData);
        })
        .catch(err => console.error("Failed to refetch order after payment result:", err));
    }
  };

  

  useEffect(() => {
    if (
      orderData &&
      (orderData.status === "SETTLEMENT" || orderData.status === "COMPLETED")
    ) {
      const purchasedItemIds = orderData.items.map((item) => item.productId);
      removePurchasedItems(purchasedItemIds);
    }
  }, [orderData?.status, removePurchasedItems]);

  useFocusEffect(
    useCallback(() => {
      const fetchOrder = async () => {
        if (!orderId || !token) {
          setIsLoading(false);
          return;
        }
        setIsLoading(true);
        try {
          const fetchedOrder = await apiGetOrderById(orderId, token);
          let updatedOrderData = { ...fetchedOrder };

          // Always attempt reverse geocoding if coordinates are available
          if (updatedOrderData.deliveryLatitude && updatedOrderData.deliveryLongitude) {
            try {
              const geocodedAddress = await Location.reverseGeocodeAsync({
                latitude: updatedOrderData.deliveryLatitude,
                longitude: updatedOrderData.deliveryLongitude,
              });

              if (geocodedAddress && geocodedAddress.length > 0) {
                const address = geocodedAddress[0];
                const fullAddress = [
                  address.name,
                  address.street,
                  address.city,
                  address.region,
                  address.postalCode,
                  address.country,
                ]
                  .filter(Boolean)
                  .join(", ");
                setGeocodedDisplayAddress(fullAddress);
              } else {
                setGeocodedDisplayAddress(null); // Clear if no geocoded address found
              }
            } catch (geoError) {
              console.error("Reverse geocoding failed for order:", geoError);
              setGeocodedDisplayAddress(null); // Clear on error
            }
          } else {
            setGeocodedDisplayAddress(null); // Clear if no coordinates
          }

          setOrderData(updatedOrderData); // Set state with the new object
          console.log("Final orderData after geocoding and state update:", JSON.stringify(updatedOrderData, null, 2));
        } catch (error) {
          Alert.alert("Error", "Could not load order details.");
        } finally {
          setIsLoading(false);
        }
      };

      fetchOrder();
    }, [orderId, token])
  );

  useEffect(() => {
    let pollInterval;

    const startPolling = async () => {
      const currentOrderId = orderId; // Use the derived orderId
      const currentToken = token;

      if (!currentOrderId || !currentToken) {
        setIsPolling(false);
        return;
      }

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

            // Perform reverse geocoding if needed for polling updates
            let polledOrderData = { ...updatedOrder }; // Create a copy

            if (
              polledOrderData.deliveryLatitude && polledOrderData.deliveryLongitude
            ) {
              try {
                const geocodedAddress = await Location.reverseGeocodeAsync({
                  latitude: polledOrderData.deliveryLatitude,
                  longitude: polledOrderData.deliveryLongitude,
                });

                if (geocodedAddress && geocodedAddress.length > 0) {
                  const address = geocodedAddress[0];
                  const fullAddress = [
                    address.name,
                    address.street,
                    address.city,
                    address.region,
                    address.postalCode,
                    address.country,
                  ]
                    .filter(Boolean)
                    .join(", ");
                  setGeocodedDisplayAddress(fullAddress);
                } else {
                  setGeocodedDisplayAddress(null);
                }
              } catch (geoError) {
                console.error("Reverse geocoding failed during polling:", geoError);
                setGeocodedDisplayAddress(null);
              }
            } else {
              setGeocodedDisplayAddress(null);
            }

            if (
              polledOrderData.status !== "PENDING" &&
              polledOrderData.status !== "PENDING_PAYMENT"
            ) {
              clearInterval(pollInterval);
              setIsPolling(false);
              setOrderData(polledOrderData); // Update with the new object
            } else {
              setOrderData(polledOrderData); // Update with the new object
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
        }, 5000);
      } else {
        setIsPolling(false);
      }
    };

    // Call startPolling when dependencies change
    startPolling();

    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [orderId, token, orderData?.status]);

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
    switch (orderData.status?.toUpperCase()) {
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
      case "PROCESSING":
        return { text: "Processing", color: colors.placeholder };
      case "SHIPPED":
        return { text: "Shipped", color: colors.accent };
      default:
        return { text: orderData.status || "Unknown", color: colors.placeholder };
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
          isBadge={true}
        />

        <DetailCard icon="location-outline" title="Shipping Address">
          {orderData.deliveryType === 'DELIVERY' ? (
            <>
              {geocodedDisplayAddress ? (
                <Text style={styles.cardText}>
                  <Text style={styles.addressLabel}>Address:</Text> {geocodedDisplayAddress}
                </Text>
              ) : null}
              {orderData.deliveryAddress && orderData.deliveryAddress !== geocodedDisplayAddress ? (
                <Text style={styles.cardText}>
                  <Text style={styles.addressLabel}>Detail Address:</Text> {orderData.deliveryAddress}
                </Text>
              ) : null}
              {orderData.deliveryAddressDetail ? (
                <Text style={styles.cardText}>
                  <Text style={styles.addressLabel}>Notes:</Text> {orderData.deliveryAddressDetail}
                </Text>
              ) : null}
              {!geocodedDisplayAddress && !orderData.deliveryAddress && !orderData.deliveryAddressDetail ? (
                <Text style={styles.cardText}>Delivery address not available.</Text>
              ) : null}
            </>
          ) : orderData.deliveryType === 'PICKUP' ? (
            <Text style={styles.cardText}>
              {orderData.businessAddress || "Pickup address not available."}
            </Text>
          ) : (
            <Text style={styles.cardText}>Not available</Text>
          )}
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
        {orderData.status === "PENDING_PAYMENT" || orderData.status === "PENDING" ? (
          <TouchableOpacity
            style={[styles.footerButton, styles.payNowButton]}
            onPress={() => handleContinuePayment(orderData)}
          >
            <Text style={styles.footerButtonText}>Pay Now</Text>
          </TouchableOpacity>
        ) : (
          <>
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
          </>
        )}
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
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  statusBadgeText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 14,
    color: colors.textBrown,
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
  addressLabel: {
    fontFamily: "Nunito_700Bold",
    color: colors.textBrown,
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
  payNowButton: {
    backgroundColor: colors.accent,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    minHeight: 58,
    justifyContent: "center",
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
