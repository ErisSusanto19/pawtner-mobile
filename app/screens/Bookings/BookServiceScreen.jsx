import React, { useState, useEffect, useMemo } from "react";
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
import { useAuth } from "../../context/AuthContext";
import { usePets } from "../../context/PetContext";
import { colors } from "../../constants/colors";
import { formatRupiah } from "../../utils/formatters";
import {
  apiCheckoutBooking,
  apiCalculateBookingPrice,
} from "../../services/api";
import * as Location from "expo-location";
import { useUserLocation } from "../../context/LocationContext";
import PaymentWebViewModal from "../../components/modals/PaymentWebViewModal";
import SelectionModal from "../../components/modals/SelectionModal";
import TopBar, { headerTitleStyle } from "../../components/TopBar/TopBar";
import DateTimePickerModal from "../../components/modals/DateTimePickerModal";

const SelectionButton = ({ label, value, onPress, placeholder }) => (
  <TouchableOpacity style={styles.selectionButton} onPress={onPress}>
    <Text style={styles.selectionLabel}>{label}</Text>
    <View style={styles.selectionValueContainer}>
      <Text style={[styles.selectionValue, !value && styles.placeholderText]}>
        {value || placeholder}
      </Text>
      <Ionicons name="chevron-down" size={20} color={colors.textPrimary} />
    </View>
  </TouchableOpacity>
);

const BookServiceScreen = ({ route, navigation }) => {
  const { service } = route.params;
  console.log(
    "Service object in BookServiceScreen:",
    JSON.stringify(service, null, 2)
  );
  const { user, token } = useAuth();
  const { pets, isLoading: isLoadingPets } = usePets();
  const { location: userLocation, isLoading: isLocationLoading } =
    useUserLocation();

  const [selectedPet, setSelectedPet] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  const [isPetModalVisible, setPetModalVisible] = useState(false);
  const [isDateTimeModalVisible, setDateTimeModalVisible] = useState(false);
  const [isPaymentModalVisible, setPaymentModalVisible] = useState(false);

  const [isBooking, setIsBooking] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState("");
  const [currentBooking, setCurrentBooking] = useState(null);
  const [isCalculatingPrice, setIsCalculatingPrice] = useState(false);

  const [calculatedTotal, setCalculatedTotal] = useState(
    service.basePrice || 0
  );
  const [displayAddress, setDisplayAddress] = useState("Getting address...");

  const shippingFee = calculatedTotal - (service.basePrice || 0);

  const petOptions = useMemo(
    () => pets?.content?.map((p) => ({ id: p.id, name: p.name })) || [],
    [pets]
  );

  useEffect(() => {
    if (!selectedPet && petOptions.length > 0) {
      setSelectedPet(petOptions[0]);
    }
  }, [petOptions, selectedPet]);

  useEffect(() => {
    const reverseGeocode = async () => {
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
              address.postalCode,
              address.country,
            ]
              .filter(Boolean)
              .join(", ");
            setDisplayAddress(formattedAddress);
          } else {
            setDisplayAddress("Address not found.");
          }
        } catch (error) {
          console.error("Error reverse geocoding:", error);
          setDisplayAddress("Could not get address.");
        } finally {
          // setIsLoading(false); // This line was commented out in the original code
        }
      } else {
        setDisplayAddress("Getting address...");
      }
    };

    reverseGeocode();
  }, [userLocation]);

  useEffect(() => {
    const calculatePrice = async () => {
      if (
        selectedPet &&
        selectedDate &&
        selectedTime &&
        userLocation?.coords &&
        token
      ) {
        setIsCalculatingPrice(true);
        try {
          const priceCalculationResponse = await apiCalculateBookingPrice(
            service.id,
            userLocation.coords.latitude,
            userLocation.coords.longitude,
            token
          );
          setCalculatedTotal(priceCalculationResponse.totalPrice);
        } catch (error) {
          console.error("Error calculating price:", error);
          Alert.alert(
            "Error",
            "Could not calculate shipping fee. Please try again."
          );
          setCalculatedTotal(service.basePrice || 0);
        } finally {
          setIsCalculatingPrice(false);
        }
      } else {
        setCalculatedTotal(service.basePrice || 0);
      }
    };

    calculatePrice();
  }, [
    selectedPet,
    selectedDate,
    selectedTime,
    userLocation,
    service.id,
    service.basePrice,
    token,
  ]);

  const handleDateTimeConfirm = (date, time) => {
    setSelectedDate(date);
    setSelectedTime(time);
    setDateTimeModalVisible(false);
  };

  const handleConfirmBooking = async () => {
    if (!selectedPet || !selectedDate || !selectedTime) {
      Alert.alert(
        "Incomplete Information",
        "Please select a pet, date, and time."
      );
      return;
    }
    if (!userLocation && !isLocationLoading) {
      Alert.alert(
        "Location Error",
        "Could not get your location. Please ensure location services are enabled and try again."
      );
      return;
    }
    if (isLocationLoading) {
      Alert.alert("Please Wait", "Getting your location...");
      return;
    }

    setIsBooking(true);
    const bookingPayload = {
      petId: selectedPet.id,
      serviceId: service.id,
      startTime: selectedTime.toISOString(),
      endTime: new Date(
        selectedTime.getTime() + (service.duration || 60) * 60 * 1000
      ).toISOString(),
      latitude: userLocation.coords.latitude,
      longitude: userLocation.coords.longitude,
    };

    try {
      const bookingResponse = await apiCheckoutBooking(bookingPayload, token);
      if (bookingResponse?.snapToken) {
        setCurrentBooking(bookingResponse);
        const paymentRedirectUrl =
          bookingResponse.redirectUrl ||
          `https://app.sandbox.midtrans.com/snap/v1/pay?token=${bookingResponse.snapToken}`;
        setPaymentUrl(paymentRedirectUrl);
        console.log("Midtrans Payment URL for Booking:", paymentRedirectUrl);
        setPaymentModalVisible(true);
      } else {
        Alert.alert(
          "Booking Error",
          "Could not initiate payment. The service may be at full capacity for the selected time."
        );
      }
    } catch (error) {
      Alert.alert(
        "Booking Failed",
        error.message || "An unexpected error occurred. Please try again."
      );
    } finally {
      setIsBooking(false);
    }
  };

  const handleClosePaymentModal = () => {
    setPaymentModalVisible(false);
    if (currentBooking?.id) {
      // Navigate to BookingDetails to allow it to fetch the latest status
      navigation.replace("BookingDetails", { bookingId: currentBooking.id });
    } else {
      // Fallback if currentBooking is not set, navigate to MyBookings
      navigation.navigate("MyBookings");
    }
  };

  const handlePaymentResult = ({ status }) => {
    setPaymentModalVisible(false);
    switch (status) {
      case "settlement":
      case "capture":
        Alert.alert("Payment Success", "Your booking has been confirmed.");
        navigation.replace("BookingDetails", { bookingId: currentBooking.id });
        break;
      case "pending":
        Alert.alert(
          "Payment Pending",
          "Your booking is awaiting payment. Please complete the payment to confirm your booking.",
          [{ text: "OK", onPress: () => navigation.navigate("MyBookings") }]
        );
        break;
      case "completed_on_midtrans":
      case "timeout":
        Alert.alert(
          "Payment Status Pending",
          "Your payment status is still pending. Please check 'My Bookings' for updates.",
          [{ text: "OK", onPress: () => navigation.navigate("MyBookings") }]
        );
        break;
      case "expire":
      case "cancel":
      case "deny":
        Alert.alert(
          "Payment Failed",
          "Your payment could not be completed. Please try again."
        );
        break;
      default:
        Alert.alert(
          "Unknown Payment Status",
          "An unknown payment status was received. Please check 'My Bookings' for updates.",
          [{ text: "OK", onPress: () => navigation.navigate("MyBookings") }]
        );
        break;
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
        centerComponent={<Text style={headerTitleStyle}>Book Service</Text>}
        rightComponent={<View style={{ width: 40 }} />}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.summaryCard}>
          <View style={styles.summaryTextContainer}>
            <Text style={styles.summaryShopName}>
              {service.business?.name || "Pet Service"}
            </Text>
            <Text style={styles.summaryServiceName}>{service.name}</Text>
            <Text style={styles.summaryPrice}>
              {formatRupiah(service.basePrice)}
            </Text>
          </View>
          <View
            style={[
              styles.summaryImagePlaceholder,
              { backgroundColor: service.bgColor || colors.placeholder },
            ]}
          >
            <Ionicons
              name={service.icon || "star"}
              size={40}
              color={colors.iconBrown}
            />
          </View>
        </View>

        <SelectionButton
          label="Select Pet"
          value={selectedPet?.name}
          placeholder={isLoadingPets ? "Loading pets..." : "Choose a pet"}
          onPress={() => setPetModalVisible(true)}
        />

        <SelectionButton
          label="Select Date & Time"
          value={
            selectedDate && selectedTime
              ? `${selectedDate.toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })} at ${selectedTime.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}`
              : ""
          }
          placeholder="Choose date and time"
          onPress={() => setDateTimeModalVisible(true)}
        />

        <Text style={styles.sectionTitle}>Customer Location</Text>
        <View style={styles.addressCard}>
          <View style={styles.addressButtonsRow}>
            <TouchableOpacity
              onPress={async () => {
                await fetchLocation();
              }}
              style={styles.actionButton}
            >
              <Text style={styles.actionButtonText}>Use Current Location</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate("EditProfileScreen")}
              style={styles.actionButton}
            >
              <Ionicons name="create-outline" size={18} color={colors.accent} />
            </TouchableOpacity>
          </View>
          <View style={styles.addressDetails}>
            <Text style={styles.addressLine}>{displayAddress}</Text>
            <Text style={styles.addressLineSmall}>
              (Based on your phone's GPS)
            </Text>
          </View>
        </View>

        <View style={styles.totalsContainer}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>
              {formatRupiah(service.basePrice || 0)}
            </Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Shipping Fee</Text>
            <Text style={styles.totalValue}>
              {formatRupiah(shippingFee > 0 ? shippingFee : 0)}
            </Text>
          </View>
          <View style={[styles.totalRow, styles.finalTotalRow]}>
            <Text style={[styles.totalLabel, styles.finalTotalLabel]}>
              Total
            </Text>
            <Text style={[styles.totalValue, styles.finalTotalValue]}>
              {formatRupiah(calculatedTotal)}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.confirmButton,
            (isBooking || isLocationLoading || isCalculatingPrice) &&
              styles.disabledButton,
          ]}
          onPress={handleConfirmBooking}
          disabled={isBooking || isLocationLoading || isCalculatingPrice}
        >
          {isBooking || isLocationLoading || isCalculatingPrice ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.confirmButtonText}>Proceed to Payment</Text>
          )}
        </TouchableOpacity>
      </View>

      <SelectionModal
        isVisible={isPetModalVisible}
        onClose={() => setPetModalVisible(false)}
        onSelect={(pet) => {
          setSelectedPet(pet);
          setPetModalVisible(false);
        }}
        options={petOptions}
        title="Select a Pet"
        selectedValue={selectedPet?.id}
      />

      <DateTimePickerModal
        isVisible={isDateTimeModalVisible}
        onClose={() => setDateTimeModalVisible(false)}
        onConfirm={handleDateTimeConfirm}
        initialDate={selectedDate}
        initialTime={selectedTime}
        operatingHours={service.business?.operationHours}
        serviceDuration={service.duration}
      />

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
  scrollContent: { paddingHorizontal: 20, paddingBottom: 20 },
  summaryCard: {
    flexDirection: "row",
    backgroundColor: colors.appBackground,
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    alignItems: "center",
  },
  summaryTextContainer: { flex: 1 },
  summaryShopName: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 20,
    color: colors.textBrown,
  },
  summaryServiceName: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
    marginTop: 4,
  },
  summaryPrice: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.accent,
    marginTop: 4,
  },
  summaryImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginLeft: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  selectionButton: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    marginBottom: 20,
  },
  selectionLabel: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  selectionValueContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  selectionValue: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  placeholderText: {
    color: colors.textSecondary,
    fontFamily: "Nunito_400Regular",
  },
  sectionTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.textBrown,
    marginBottom: 15,
  },
  addressCard: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 20,
    flexDirection: "column",
    alignItems: "flex-start",
    marginBottom: 25,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  addressButtonsRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
    marginBottom: 15,
  },
  addressDetails: {
    paddingTop: 10,
  },
  addressLine: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textBrown,
    marginBottom: 4,
  },
  addressLineSmall: {
    fontFamily: "Nunito_400Regular",
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  actionButton: {
    paddingVertical: 10,
    paddingHorizontal: 32,
    borderRadius: 8,
    backgroundColor: colors.buttonSecondaryBg,
    marginRight: 10,
  },
  actionButtonText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.accent,
  },
  totalsContainer: {
    backgroundColor: colors.buttonSecondaryBg,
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
    fontSize: 18,
    color: colors.textPrimary,
  },
  finalTotalLabel: {
    fontFamily: "Besley_700Bold",
    fontSize: 22,
    color: colors.textBrown,
  },
  totalValue: {
    fontFamily: "Nunito_700Bold",
    fontSize: 18,
    color: colors.textPrimary,
  },
  finalTotalValue: {
    fontFamily: "Besley_700Bold",
    fontSize: 24,
    color: colors.textBrown,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderColor: "#e9ecef",
    backgroundColor: colors.appBackground,
  },
  confirmButton: {
    backgroundColor: colors.accent,
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
  },
  confirmButtonText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 18,
    color: "white",
  },
  disabledButton: {
    backgroundColor: colors.buttonSecondaryBg,
  },
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  dateTimePickerContainer: {
    backgroundColor: colors.appBackground,
    padding: 20,
    paddingBottom: 40,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "70%",
  },
  modalTitle: {
    fontFamily: "Besley_700Bold",
    fontSize: 20,
    color: colors.textBrown,
    marginBottom: 10,
    marginTop: 10,
    textAlign: "center",
  },
  dateChip: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    backgroundColor: colors.buttonSecondaryBg,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  dateChipSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  dateChipText: {
    fontFamily: "Nunito_600SemiBold",
    color: colors.textPrimary,
  },
  dateChipTextSelected: {
    color: "white",
    fontFamily: "Nunito_700Bold",
  },
  timeChip: {
    flex: 1,
    margin: 5,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.buttonSecondaryBg,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  timeChipSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  timeChipText: {
    fontFamily: "Nunito_700Bold",
    color: colors.textPrimary,
  },
  timeChipTextSelected: {
    color: "white",
  },
  noSlotsText: {
    textAlign: "center",
    fontFamily: "Nunito_400Regular",
    color: colors.textSecondary,
    paddingVertical: 30,
  },
  doneButton: {
    backgroundColor: colors.accent,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },
});

export default BookServiceScreen;
