import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useNavigation } from "@react-navigation/native";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { useUserLocation } from "../../context/LocationContext";
import { useOrders } from "../../context/OrderContext";
import { formatRupiah } from "../../utils/formatters";
import { apiCheckoutOrder } from "../../services/api";
import PaymentWebViewModal from "../../components/modals/PaymentWebViewModal";
import TopBar, { headerTitleStyle } from "../../components/TopBar/TopBar";
import { colors } from "../../constants/colors";
import DynamicImage from "../../components/DynamicImage";
import AddressSelector from "../../components/AddressSelector";

const CheckoutScreen = ({ route }) => {
  const { items, subtotal, shipping, business } = route.params;

  const { user } = useAuth();
  const navigation = useNavigation();
  const {
    location: userLocation,
    checkAndRequestPermission,
    fetchUserLocation,
  } = useUserLocation();
  const { removePurchasedItems } = useCart();
  const { fetchOrdersForUser } = useOrders();

  const [isLoading, setIsLoading] = useState(false);
  const [isPaymentModalVisible, setPaymentModalVisible] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState("");
  const [currentOrder, setCurrentOrder] = useState(null);
  const [displayAddress, setDisplayAddress] = useState("Getting address...");
  const [deliveryType, setDeliveryType] = useState("DELIVERY");
  const [selectedDeliveryLocationType, setSelectedDeliveryLocationType] =
    useState("CURRENT_GPS");
  const [deliveryAddressDetail, setDeliveryAddressDetail] = useState("");
  const [pickupBusiness, setPickupBusiness] = useState(null);
  const [isPickupAvailable, setIsPickupAvailable] = useState(false);

  const effectiveShippingFee = deliveryType === "PICKUP" ? 0 : shipping;
  const effectiveTotal = subtotal + effectiveShippingFee;

  useEffect(() => {
    const updateDisplayAddress = async () => {
      if (deliveryType === "PICKUP") {
        setDisplayAddress(
          pickupBusiness?.businessAddress || "Pickup address not available."
        );
        return;
      }

      if (selectedDeliveryLocationType === "CURRENT_GPS") {
        if (userLocation?.coords) {
          try {
            const geocodedAddress = await Location.reverseGeocodeAsync({
              latitude: userLocation.coords.latitude,
              longitude: userLocation.coords.longitude,
            });
            if (geocodedAddress && geocodedAddress.length > 0) {
              const address = geocodedAddress[0];
              const formattedAddress = [
                address.name,
                address.street,
                address.city,
                address.region,
              ]
                .filter(Boolean)
                .join(", ");
              setDisplayAddress(formattedAddress);
            } else {
              setDisplayAddress(user?.address || "Address not found from GPS.");
            }
          } catch (error) {
            console.error("[CheckoutScreen] Error reverse geocoding:", error);
            setDisplayAddress(user?.address || "Could not get address.");
          }
        } else if (user?.address) {
          setDisplayAddress(user.address);
        } else {
          setDisplayAddress(
            "No address available. Please set one in your profile."
          );
        }
      } else if (selectedDeliveryLocationType === "HOME_ADDRESS") {
        setDisplayAddress(
          user?.address ||
            "Home address not available. Please set one in your profile."
        );
      }
    };

    updateDisplayAddress();
  }, [
    userLocation,
    user?.address,
    deliveryType,
    selectedDeliveryLocationType,
    pickupBusiness,
  ]);

  useEffect(() => {
    if (business) {
      setPickupBusiness(business);
      setIsPickupAvailable(true);
    } else {
      setPickupBusiness(null);
      setIsPickupAvailable(false);
    }
  }, [business]);

  const handleInitiateCheckout = async () => {
    setIsLoading(true);

    let payload = {
      deliveryType: deliveryType,
      deliveryAddressDetail: deliveryAddressDetail,
    };

    if (deliveryType === "DELIVERY") {
      let currentLat = null;
      let currentLon = null;

      if (selectedDeliveryLocationType === "CURRENT_GPS") {
        if (!userLocation?.coords) {
          Alert.alert(
            "Location Error",
            "Could not determine your current GPS location. Please enable location services."
          );
          setIsLoading(false);
          return;
        }
        currentLat = userLocation.coords.latitude;
        currentLon = userLocation.coords.longitude;
      } else if (selectedDeliveryLocationType === "HOME_ADDRESS") {
        if (!user?.address) {
          Alert.alert(
            "Address Error",
            "Your home address is not set. Please set it in your profile."
          );
          setIsLoading(false);
          return;
        }
        if (!userLocation?.coords) {
          Alert.alert(
            "Location Error",
            "Could not determine coordinates for your home address. Please use current GPS or update your profile address with coordinates."
          );
          setIsLoading(false);
          return;
        }
        currentLat = userLocation.coords.latitude;
        currentLon = userLocation.coords.longitude;
      }

      payload = {
        ...payload,
        deliveryLocationType: selectedDeliveryLocationType,
        deliveryLatitude: currentLat,
        deliveryLongitude: currentLon,
      };
    } else if (deliveryType === "PICKUP") {
      if (!pickupBusiness?.businessId) {
        Alert.alert(
          "Pickup Error",
          "Pickup location is not available or selected."
        );
        setIsLoading(false);
        return;
      }
      payload = {
        ...payload,
        pickupBusinessId: pickupBusiness.businessId,
        pickupLatitude: pickupBusiness.latitude,
        pickupLongitude: pickupBusiness.longitude,
      };
    }

    try {
      const orderResponse = await apiCheckoutOrder(payload);
      if (orderResponse && orderResponse.redirectUrl) {
        setCurrentOrder(orderResponse);
        setPaymentUrl(orderResponse.redirectUrl);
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
      console.error(
        "[CheckoutScreen] handleInitiateCheckout: Error during checkout:",
        error
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleClosePaymentModal = () => {
    setPaymentModalVisible(false);
  };

  const handlePaymentResult = async ({ status }) => {
    if (!currentOrder || !isPaymentModalVisible) {
      setPaymentModalVisible(false);
      return;
    }
    setPaymentModalVisible(false);

    if (status === "settlement" || status === "capture") {
      try {
        const purchasedItemIds = items.map((item) => item.id);
        await removePurchasedItems(purchasedItemIds);

        Alert.alert(
          "Payment Success",
          "Your order has been successfully processed!",
          [
            {
              text: "OK",
              onPress: () => {
                fetchOrdersForUser();
                navigation.replace("OrderSuccess", { orderData: currentOrder });
              },
            },
          ]
        );
      } catch (error) {
        console.error("Error after successful payment:", error);
        Alert.alert(
          "Order Update Failed",
          "Your payment was successful, but we couldn't clear your cart. Please check your orders.",
          [
            {
              text: "OK",
              onPress: () => {
                fetchOrdersForUser();
                navigation.replace("OrderSuccess", { orderData: currentOrder });
              },
            },
          ]
        );
      }
    } else {
      Alert.alert(
        `Payment ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        "Please check the status in 'My Orders'.",
        [
          {
            text: "OK",
            onPress: () => {
              fetchOrdersForUser();
              navigation.replace("MyOrders");
            },
          },
        ]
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
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        }
        centerComponent={<Text style={headerTitleStyle}>Checkout</Text>}
        rightComponent={<View style={{ width: 40 }} />}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.mainSectionTitle}>Order Summary</Text>
        <View style={styles.orderSummaryContainer}>
          {items.map((item) => (
            <View key={item.id} style={styles.orderItem}>
              <DynamicImage
                imageUrl={item.imageUrl}
                style={styles.itemImage}
                fallbackIcon="cube-outline"
              />
              <View style={styles.itemDetails}>
                <Text style={styles.itemName} numberOfLines={2}>
                  {item.productName}
                </Text>
                <Text style={styles.itemPrice}>
                  {formatRupiah(item.productPrice * item.quantity)}
                </Text>
                <Text style={styles.itemQuantity}>
                  Quantity: {item.quantity}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.mainSectionTitle}>Details</Text>
        <View style={styles.summaryCardCombined}>
          <AddressSelector
            deliveryType={deliveryType}
            setDeliveryType={setDeliveryType}
            selectedDeliveryLocationType={selectedDeliveryLocationType}
            setSelectedDeliveryLocationType={setSelectedDeliveryLocationType}
            deliveryAddressDetail={deliveryAddressDetail}
            setDeliveryAddressDetail={setDeliveryAddressDetail}
            displayAddress={displayAddress}
            isPickupAvailable={isPickupAvailable}
            pickupBusiness={pickupBusiness}
            onUseCurrentGps={async () => {
              await checkAndRequestPermission();
              await fetchUserLocation();
            }}
            onEditAddress={() => navigation.navigate("EditProfileScreen")}
          />

          <View style={styles.totalsContainerCombined}>
            <View style={styles.totalRowCombined}>
              <Text style={styles.totalLabelCombined}>Subtotal</Text>
              <Text style={styles.totalValueCombined}>
                {formatRupiah(subtotal)}
              </Text>
            </View>
            <View style={styles.totalRowCombined}>
              <Text style={styles.totalLabelCombined}>Shipping Fee</Text>
              <Text style={styles.totalValueCombined}>
                {formatRupiah(effectiveShippingFee)}
              </Text>
            </View>
            <View
              style={[styles.totalRowCombined, styles.finalTotalRowCombined]}
            >
              <Text
                style={[
                  styles.totalLabelCombined,
                  styles.finalTotalCombinedLabel,
                ]}
              >
                Total
              </Text>

              <Text
                style={[
                  styles.totalValueCombined,
                  styles.finalTotalValueCombined,
                ]}
              >
                {formatRupiah(effectiveTotal)}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.confirmButton, isLoading && styles.disabledButton]}
            onPress={handleInitiateCheckout}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.confirmButtonText}>Proceed to Payment</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      <PaymentWebViewModal
        isVisible={isPaymentModalVisible}
        paymentUrl={paymentUrl}
        onClose={handleClosePaymentModal}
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
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  mainSectionTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.textBrown,
    marginBottom: 15,
    marginTop: 10,
  },
  orderSummaryContainer: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    marginBottom: 20,
  },
  orderItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 5,
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: colors.placeholder,
  },
  itemDetails: {
    flex: 1,
    marginLeft: 12,
  },
  itemName: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  itemPrice: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  itemQuantity: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  summaryCardCombined: {
    backgroundColor: "white",
    borderRadius: 15,
    padding: 20,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  totalsContainerCombined: {
    backgroundColor: colors.buttonSecondaryBg,
    borderRadius: 15,
    padding: 20,
    marginTop: 20,
  },
  totalRowCombined: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  finalTotalRowCombined: {
    borderTopWidth: 1,
    borderColor: "#C8CDD0",
    paddingTop: 15,
    marginBottom: 0,
  },
  totalLabelCombined: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  finalTotalCombinedLabel: {
    fontFamily: "Besley_700Bold",
    fontSize: 22,
    color: colors.textBrown,
  },
  totalValueCombined: {
    fontFamily: "Nunito_700Bold",
    fontSize: 18,
    color: colors.textPrimary,
  },
  finalTotalValueCombined: {
    fontFamily: "Besley_700Bold",
    fontSize: 24,
    color: colors.textBrown,
  },
  confirmButton: {
    marginTop: 20,
    backgroundColor: colors.accent,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    minHeight: 58,
    justifyContent: "center",
  },
  confirmButtonText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 18,
    color: "white",
  },
  disabledButton: {
    backgroundColor: colors.buttonSecondaryBg,
  },
});

export default CheckoutScreen;
