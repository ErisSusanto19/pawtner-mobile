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

const CheckoutScreen = ({ route }) => {
  const { items, subtotal, shipping } = route.params;
  const { user } = useAuth();
  const navigation = useNavigation();
  const {
    location: userLocation,
    checkAndRequestPermission,
    fetchUserLocation,
  } = useUserLocation();
  const { removePurchasedItems } = useCart();
  const { fetchOrdersForUser } = useOrders();

  const total = subtotal + shipping;

  const [isLoading, setIsLoading] = useState(false);
  const [isPaymentModalVisible, setPaymentModalVisible] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState("");
  const [currentOrder, setCurrentOrder] = useState(null); // DITAMBAHKAN: Untuk menyimpan data order
  const [displayAddress, setDisplayAddress] = useState("Getting address...");

  useEffect(() => {
    console.log("[CheckoutScreen] reverseGeocode useEffect triggered. Current userLocation:", userLocation, "Current user.address:", user?.address);
    const reverseGeocode = async () => {
      console.log("[CheckoutScreen] Starting reverseGeocode function.");
      // Prioritas 1: Gunakan GPS jika ada
      if (userLocation?.coords) {
        console.log("[CheckoutScreen] UserLocation coords available. Attempting reverse geocoding.");
        try {
          const geocodedAddress = await Location.reverseGeocodeAsync({
            latitude: userLocation.coords.latitude,
            longitude: userLocation.coords.longitude,
          });
          if (geocodedAddress && geocodedAddress.length > 0) {
            const address = geocodedAddress[0];
            const formattedAddress = [address.name, address.street, address.city, address.region].filter(Boolean).join(", ");
            setDisplayAddress(formattedAddress);
            console.log("[CheckoutScreen] Address set from GPS:", formattedAddress);
          } else {
            // Fallback ke alamat profil jika geocode gagal
            setDisplayAddress(user?.address || "Address not found from GPS.");
            console.log("[CheckoutScreen] Address not found from geocoding, falling back to profile address. displayAddress:", user?.address || "Address not found from GPS.");
          }
        } catch (error) {
          console.error("[CheckoutScreen] Error reverse geocoding:", error);
          // Fallback ke alamat profil jika ada error
          setDisplayAddress(user?.address || "Could not get address.");
          console.log("[CheckoutScreen] Error geocoding, falling back to profile address. displayAddress:", user?.address || "Could not get address.");
        }
      }
      // Prioritas 2: Gunakan alamat dari profil jika GPS tidak tersedia
      else if (user?.address) {
        setDisplayAddress(user.address);
        console.log("[CheckoutScreen] Address set from profile. displayAddress:", user.address);
      }
      // Jika tidak ada sama sekali
      else {
        setDisplayAddress("No address available. Please set one in your profile.");
        console.log("[CheckoutScreen] No address available. displayAddress: No address available. Please set one in your profile.");
      }
      console.log("[CheckoutScreen] Finished reverseGeocode function.");
    };

    reverseGeocode();
  }, [userLocation, user?.address]);

  const handleInitiateCheckout = async () => {
    console.log("[CheckoutScreen] handleInitiateCheckout: Initiating checkout. Current isLoading:", isLoading);
    setIsLoading(true);
    console.log("[CheckoutScreen] handleInitiateCheckout: isLoading set to true.");
    try {
      if (!userLocation?.coords) {
        Alert.alert("Location Error", "Could not determine your location. Please enable location services.");
        console.log("[CheckoutScreen] handleInitiateCheckout: Location not available. Aborting checkout.");
        setIsLoading(false);
        console.log("[CheckoutScreen] handleInitiateCheckout: isLoading set to false due to location error.");
        return;
      }
      const { latitude, longitude } = userLocation.coords;
      console.log("[CheckoutScreen] handleInitiateCheckout: Location coords:", { latitude, longitude });
      console.log("[CheckoutScreen] handleInitiateCheckout: Calling apiCheckoutOrder...");
      const orderResponse = await apiCheckoutOrder(latitude, longitude);
      console.log("[CheckoutScreen] handleInitiateCheckout: apiCheckoutOrder response received:", orderResponse);

      if (orderResponse && orderResponse.redirectUrl) {
        setCurrentOrder(orderResponse); // Simpan data order
        setPaymentUrl(orderResponse.redirectUrl);
        setPaymentModalVisible(true);
        console.log("[CheckoutScreen] handleInitiateCheckout: Payment modal set to visible. paymentUrl:", orderResponse.redirectUrl);
      } else {
        Alert.alert("Checkout Error", "Could not initiate payment. Please try again.");
        console.log("[CheckoutScreen] handleInitiateCheckout: No redirectUrl in orderResponse. OrderResponse:", orderResponse);
      }
    } catch (error) {
      Alert.alert("Checkout Error", error.message || "An unexpected error occurred.");
      console.error("[CheckoutScreen] handleInitiateCheckout: Error during checkout:", error);
    } finally {
      setIsLoading(false);
      console.log("[CheckoutScreen] handleInitiateCheckout: Loading set to false in finally block.");
    }
  };

  // DIPERBAIKI: Fungsi ini sekarang HANYA menutup modal. Tidak ada logika lain.
  // Ini memberi UX yang lebih baik jika pengguna ingin membatalkan pembayaran dan kembali ke checkout.
  const handleClosePaymentModal = () => {
    setPaymentModalVisible(false);
  };

  const handlePaymentResult = async ({ status }) => { // Jadikan fungsi ini async
    if (!currentOrder) {
      setPaymentModalVisible(false);
      return; // Ignore if no active order is being processed
    }
    if (!isPaymentModalVisible) {
      return; // Mencegah eksekusi ganda jika modal sudah ditutup
    }

    setPaymentModalVisible(false);

    if (status === "settlement" || status === "capture") {
      try {
        const purchasedItemIds = items.map((item) => item.id);
        await removePurchasedItems(purchasedItemIds); // GUNAKAN 'await' DI SINI

        Alert.alert(
          "Payment Success",
          "Your order has been successfully processed!",
          [
            {
              text: "OK",
              onPress: () => {
                fetchOrdersForUser(); // Refresh orders list
                navigation.replace("MyOrders");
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
                fetchOrdersForUser(); // Refresh orders list even on cart clear failure
                navigation.replace("MyOrders");
              },
            },
          ]
        );
      }
    } else if (status === "pending") {
      Alert.alert(
        "Waiting for Payment",
        "Your payment is pending. You can check the status in 'My Orders'."
      );
      fetchOrdersForUser(); // Refresh orders list on pending status
      navigation.replace("MyOrders"); // Navigate to MyOrders on pending
    } else { // Mencakup 'expire', 'cancel', 'deny', dll.
      Alert.alert(
        "Payment Failed",
        "Your payment could not be processed. Please try again."
      );
      fetchOrdersForUser(); // Refresh orders list on payment failure
      navigation.replace("MyOrders"); // Navigate to MyOrders on failure
    }
  };

  return (
      <SafeAreaView style={styles.container}>
        <TopBar
            leftComponent={
              <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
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
                  <DynamicImage imageUrl={item.imageUrl} style={styles.itemImage} fallbackIcon="cube-outline" />
                  <View style={styles.itemDetails}>
                    <Text style={styles.itemName} numberOfLines={2}>{item.productName}</Text>
                    <Text style={styles.itemPrice}>{formatRupiah(item.productPrice * item.quantity)}</Text>
                    <Text style={styles.itemQuantity}>Quantity: {item.quantity}</Text>
                  </View>
                </View>
            ))}
          </View>

          <Text style={styles.mainSectionTitle}>Details</Text>
          <View style={styles.summaryCardCombined}>
            <Text style={styles.cardTitleCombined}>Customer Location</Text>
            <View style={styles.addressDetailsCombined}>
              <Text style={styles.addressLineCombined} numberOfLines={3}>{displayAddress}</Text>
            </View>
            <View style={styles.locationActionsContainer}>
              <TouchableOpacity style={styles.useCurrentLocationButton} onPress={async () => { await checkAndRequestPermission(); await fetchUserLocation(); }}>
                <Ionicons name="locate-outline" size={20} color={colors.accent} />
                <Text style={styles.useCurrentLocationButtonText}>Use Current GPS</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.editLocationButton} onPress={() => navigation.navigate("Profile", { screen: "EditProfileScreen" })}>
                <Ionicons name="pencil" size={24} color={colors.accent} />
              </TouchableOpacity>
            </View>
            <View style={styles.totalsContainerCombined}>
              <View style={styles.totalRowCombined}>
                <Text style={styles.totalLabelCombined}>Subtotal</Text>
                <Text style={styles.totalValueCombined}>{formatRupiah(subtotal)}</Text>
              </View>
              <View style={styles.totalRowCombined}>
                <Text style={styles.totalLabelCombined}>Shipping Fee</Text>
                <Text style={styles.totalValueCombined}>{formatRupiah(shipping)}</Text>
              </View>
              <View style={[styles.totalRowCombined, styles.finalTotalRowCombined]}>
                <Text style={[styles.totalLabelCombined, styles.finalTotalCombinedLabel]}>Total</Text>
                <Text style={[styles.totalValueCombined, styles.finalTotalValueCombined]}>{formatRupiah(total)}</Text>
              </View>
            </View>
            <TouchableOpacity style={[styles.confirmButton, isLoading && styles.disabledButton]} onPress={handleInitiateCheckout} disabled={isLoading}>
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
  cardTitleCombined: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 20,
    color: colors.textBrown,
    marginBottom: 15,
  },
  addressDetailsCombined: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    gap: 15,
  },
  addressLineCombined: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
    flex: 1,
  },
  locationActionsContainer: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    marginBottom: 20,
  },
  useCurrentLocationButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.buttonSecondaryBg,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignSelf: "flex-start",
    gap: 5,
  },
  useCurrentLocationButtonText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.accent,
  },
  editLocationButton: {
    backgroundColor: colors.buttonSecondaryBg,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  totalsContainerCombined: {
    backgroundColor: colors.buttonSecondaryBg,
    borderRadius: 15,
    padding: 20,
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