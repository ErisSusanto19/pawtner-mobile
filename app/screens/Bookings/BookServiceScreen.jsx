import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  Animated,
  Easing,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { usePets } from "../../context/PetContext";
import { colors } from "../../constants/colors";
import { formatRupiah } from "../../utils/formatters";
import { apiCheckoutBooking } from "../../services/api";
import { useUserLocation } from "../../context/LocationContext";
import PaymentWebViewModal from "../../components/modals/PaymentWebViewModal";
import SelectionModal from "../../components/modals/SelectionModal";
import TopBar, { headerTitleStyle } from "../../components/TopBar/TopBar";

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

const generateTimeSlots = (date, operatingHours, serviceDuration = 60) => {
  if (!date || !operatingHours) return [];
  const dayOfWeek = date.toLocaleDateString("en-US", { weekday: "long" });

  // Find the operation hours for the selected day
  const dayKey = dayOfWeek.toLowerCase();
  const dayHoursString = operatingHours[dayKey];

  if (!dayHoursString || dayHoursString.toLowerCase() === "closed") return [];

  const [openStr, closeStr] = dayHoursString.split("-");
  const [openHour, openMinute] = openStr.split(":").map(Number);
  const [closeHour, closeMinute] = closeStr.split(":").map(Number);

  const slots = [];
  let currentTime = new Date(date);
  currentTime.setHours(openHour, openMinute, 0, 0);

  const closeTime = new Date(date);
  closeTime.setHours(closeHour, closeMinute, 0, 0);

  while (currentTime < closeTime) {
    slots.push(new Date(currentTime));
    currentTime.setMinutes(currentTime.getMinutes() + serviceDuration);
  }
  return slots;
};

const BookServiceScreen = ({ route, navigation }) => {
  const { service } = route.params;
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

  const [tempDate, setTempDate] = useState(null);
  const [tempTime, setTempTime] = useState(null);

  const total = service.basePrice || 0;
  const slideAnim = useRef(new Animated.Value(500)).current;

  const petOptions = useMemo(
    () => pets?.content?.map((p) => ({ id: p.id, name: p.name })) || [],
    [pets]
  );

  const availableDates = useMemo(() => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      dates.push(d);
    }
    return dates;
  }, []);

  const timeSlots = useMemo(() => {
    return generateTimeSlots(
      tempDate,
      service.business?.operationHours,
      service.duration
    );
  }, [tempDate, service.business?.operationHours, service.duration]);

  useEffect(() => {
    if (isDateTimeModalVisible) {
      setTempDate(selectedDate);
      setTempTime(selectedTime);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
        easing: Easing.out(Easing.ease),
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 500,
        duration: 250,
        useNativeDriver: true,
        easing: Easing.in(Easing.ease),
      }).start();
    }
  }, [isDateTimeModalVisible]);

  useEffect(() => {
    if (!selectedPet && petOptions.length > 0) {
      setSelectedPet(petOptions[0]);
    }
  }, [petOptions, selectedPet]);

  const handleDateTimeConfirm = () => {
    setSelectedDate(tempDate);
    setSelectedTime(tempTime);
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
        setPaymentUrl(
          `https://app.sandbox.midtrans.com/snap/v1/pay?token=${bookingResponse.snapToken}`
        );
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

  const handlePaymentResult = ({ status }) => {
    setPaymentModalVisible(false);
    if (status === "settlement" || status === "capture") {
      navigation.replace("BookingSuccess", { bookingData: currentBooking });
    } else if (status === "pending") {
      Alert.alert(
        "Payment Pending",
        "Your booking is awaiting payment. Check status in 'My Bookings'.",
        [{ text: "OK", onPress: () => navigation.navigate("MyBookings") }]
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
          <View style={styles.addressDetails}>
            <Text style={styles.addressLine}>
              {user?.address || "No address set"}
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate("EditProfileScreen")}
            >
              <Text style={styles.changeLink}>Change</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.totalsContainer}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>{formatRupiah(total)}</Text>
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
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.confirmButton,
            (isBooking || isLocationLoading) && styles.disabledButton,
          ]}
          onPress={handleConfirmBooking}
          disabled={isBooking || isLocationLoading}
        >
          {isBooking || isLocationLoading ? (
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

      <Modal
        visible={isDateTimeModalVisible}
        onRequestClose={() => setDateTimeModalVisible(false)}
        animationType="fade"
        transparent={true}
      >
        <Pressable
          style={styles.overlay}
          onPress={() => setDateTimeModalVisible(false)}
        >
          <Animated.View
            style={[
              styles.dateTimePickerContainer,
              { transform: [{ translateY: slideAnim }] },
            ]}
          >
            <Pressable>
              <Text style={styles.modalTitle}>Select a Date</Text>
              <FlatList
                data={availableDates}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.toISOString()}
                renderItem={({ item }) => {
                  const isSelected =
                    tempDate?.toDateString() === item.toDateString();
                  return (
                    <TouchableOpacity
                      style={[
                        styles.dateChip,
                        isSelected && styles.dateChipSelected,
                      ]}
                      onPress={() => {
                        setTempDate(item);
                        setTempTime(null);
                      }}
                    >
                      <Text
                        style={[
                          styles.dateChipText,
                          isSelected && styles.dateChipTextSelected,
                        ]}
                      >
                        {item.toLocaleDateString("en-US", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        })}
                      </Text>
                    </TouchableOpacity>
                  );
                }}
                contentContainerStyle={{ paddingVertical: 10 }}
              />

              <Text style={styles.modalTitle}>Select a Time</Text>
              {tempDate ? (
                timeSlots.length > 0 ? (
                  <FlatList
                    data={timeSlots}
                    numColumns={3}
                    keyExtractor={(item) => item.toISOString()}
                    renderItem={({ item }) => {
                      const isSelected = tempTime?.getTime() === item.getTime();
                      return (
                        <TouchableOpacity
                          style={[
                            styles.timeChip,
                            isSelected && styles.timeChipSelected,
                          ]}
                          onPress={() => setTempTime(item)}
                        >
                          <Text
                            style={[
                              styles.timeChipText,
                              isSelected && styles.timeChipTextSelected,
                            ]}
                          >
                            {item.toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </Text>
                        </TouchableOpacity>
                      );
                    }}
                  />
                ) : (
                  <Text style={styles.noSlotsText}>
                    No available slots for this day.
                  </Text>
                )
              ) : (
                <Text style={styles.noSlotsText}>
                  Please select a date first.
                </Text>
              )}
              <TouchableOpacity
                style={[styles.doneButton, !tempTime && styles.disabledButton]}
                disabled={!tempTime}
                onPress={handleDateTimeConfirm}
              >
                <Text style={styles.confirmButtonText}>Done</Text>
              </TouchableOpacity>
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>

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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 25,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  addressDetails: { flex: 1 },
  addressLine: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textBrown,
    marginBottom: 4,
  },
  changeLink: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.accent,
    textDecorationLine: "underline",
    marginTop: 8,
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
