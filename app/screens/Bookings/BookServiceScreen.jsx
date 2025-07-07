import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useBookings } from "../../context/BookingContext";
import { useAuth } from "../../context/AuthContext";
import { usePets } from "../../context/PetContext";
import { colors } from "../../constants/colors";
import ActionModal from "../../components/modals/ActionModal";
import { formatRupiah } from "../../utils/formatters"; 

const BookServiceScreen = ({ route, navigation }) => {
  const { service } = route.params;
  const { user } = useAuth();
  const { pets, isLoading: isLoadingPets, error: petsError } = usePets();
  const { addBooking } = useBookings();

  const [selectedPet, setSelectedPet] = useState(null);
  const [isPetModalVisible, setPetModalVisible] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const total = service.basePrice || 0;

  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date(new Date().getTime() + 60 * 60 * 1000));

  useEffect(() => {
    if (!selectedPet && pets && pets.length > 0) {
      setSelectedPet(pets[0]);
    }
  }, [pets]);

  const handleConfirmBooking = async () => {
    if (!selectedPet) {
      Alert.alert("No Pet Selected", "Please select a pet for this service.");
      return;
    }
    
    setIsBooking(true);
    
    const bookingPayload = {
        petId: selectedPet.id,
        serviceId: service.id,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString()
    };

    try {
      const newBooking = await addBooking(bookingPayload);
      navigation.replace("BookingSuccess", { bookingData: newBooking });
    } catch (error) {
      Alert.alert("Booking Failed", error.message || "Something went wrong.");
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book Service</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.summaryCard}>
          <View style={styles.summaryTextContainer}>
            <Text style={styles.summaryShopName}>{service.businessName || "Pet Shop"}</Text>
            <Text style={styles.summaryServiceName}>{service.name}</Text>
            <Text style={styles.summaryPrice}>{formatRupiah(service.basePrice)}</Text>
          </View>
          <View
            style={[
              styles.summaryImagePlaceholder,
              { backgroundColor: service.bgColor },
            ]}
          >
            <Ionicons name={service.icon || 'star'} size={40} color={colors.iconBrown} />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Select Pet</Text>
        <TouchableOpacity 
          style={styles.dropdown} 
          onPress={() => setPetModalVisible(!isPetModalVisible)}
          disabled={isLoadingPets || !pets?.content?.length}
        >
          <Text style={styles.dropdownText}>
            {isLoadingPets ? "Loading pets..." : selectedPet ? selectedPet.name : "No pets available"}
          </Text>
          <Ionicons 
            name={isPetModalVisible ? "chevron-up" : "chevron-down"}
            size={20} 
            color={colors.textPrimary} 
          />
        </TouchableOpacity>

        {isPetModalVisible && (
          <View style={styles.dropdownListContainer}>
            {pets?.content?.map(pet => (
              <TouchableOpacity
                  key={pet.id}
                  style={styles.petOption}
                  onPress={() => {
                      setSelectedPet(pet);
                      setPetModalVisible(false); // Tutup dropdown setelah memilih
                  }}
              >
                  <Text style={styles.petOptionText}>{pet.name}</Text>
                  {selectedPet?.id === pet.id && <Ionicons name="checkmark-circle" size={24} color={colors.accent}/>}
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.sectionTitle}>Pick a date and time</Text>
        <View style={styles.inputContainer}>
          <TextInput
            placeholder="MM / DD / YYYY"
            style={styles.input}
            placeholderTextColor={colors.textSecondary}
          />
          <Ionicons
            name="calendar-outline"
            size={24}
            color={colors.textBrown}
            style={styles.inputIcon}
          />
        </View>
        <View style={styles.inputContainer}>
          <TextInput
            placeholder="HH : MM"
            style={styles.input}
            placeholderTextColor={colors.textSecondary}
          />
          <Ionicons
            name="time-outline"
            size={24}
            color={colors.textBrown}
            style={styles.inputIcon}
          />
        </View>

        <Text style={styles.sectionTitle}>Customer Location</Text>
        <View style={styles.card}>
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
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => navigation.navigate("EditProfileScreen")}
          >
            <Ionicons name="pencil" size={20} color={colors.textBrown} />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Payment Method</Text>
        <View style={styles.paymentMethodContainer}>
          <View style={styles.paymentIconContainer}>
            <Ionicons name="card" size={24} color={colors.textBrown} />
          </View>
          <View>
            <Text style={styles.paymentText}>Debit/Credit Card</Text>
            <Text style={styles.paymentSubtext}>ending in 1234</Text>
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
          style={[styles.confirmButton, isBooking && styles.disabledButton]}
          onPress={handleConfirmBooking}
          disabled={isBooking}
        >
          {isBooking ? (
              <ActivityIndicator color="#fff"/>
          ) : (
            <Text style={styles.confirmButtonText}>Confirm booking</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.appBackground },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
  },
  backButton: {
    backgroundColor: colors.buttonSecondaryBg,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontFamily: "Besley_700Bold",
    fontSize: 26,
    color: colors.textBrown,
  },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 20 },
  summaryCard: {
    flexDirection: "row",
    backgroundColor: colors.appBackground,
    padding: 15,
    borderRadius: 12,
    marginBottom: 25,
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
  sectionTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.textBrown,
    marginBottom: 15,
  },
  dropdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.appBackground,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 14,
    marginBottom: 25,
  },
  dropdownText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.appBackground,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    marginBottom: 15,
  },
  input: {
    flex: 1,
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  inputIcon: { paddingHorizontal: 15 },
  card: {
    backgroundColor: colors.appBackground,
    borderRadius: 15,
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 25,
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
  editButton: { marginLeft: 10 },
  paymentMethodContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
  },
  paymentIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: colors.inputBackground,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  paymentText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textBrown,
  },
  paymentSubtext: {
    fontFamily: "Nunito_400Regular",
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
  petOption: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 15,
      borderBottomWidth: 1,
      borderBottomColor: '#eee',
  },
  petOptionText: {
      fontFamily: 'Nunito_600SemiBold',
      fontSize: 18,
  },
  noPetsText: {
      textAlign: 'center',
      padding: 20,
      fontFamily: 'Nunito_400Regular',
      fontSize: 16,
      color: colors.textMuted
  },
  disabledButton: {
      backgroundColor: colors.buttonSecondaryBg,
  },
  dropdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.appBackground,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 14,
  },
  dropdownText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  dropdownListContainer: {
    backgroundColor: colors.appBackground,
    borderColor: colors.inputBorder,
    borderWidth: 1,
    borderTopWidth: 0,
    borderRadius: 8,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    marginTop: -2,
    paddingTop: 5,
    marginBottom: 25,
  },
  petOption: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 15,
      paddingHorizontal: 15,
      borderBottomWidth: 1,
      borderBottomColor: '#eee',
  },
  petOptionText: {
      fontFamily: 'Nunito_600SemiBold',
      fontSize: 18,
  },
  noPetsText: {
      textAlign: 'center',
      padding: 20,
      fontFamily: 'Nunito_400Regular',
      fontSize: 16,
      color: colors.textMuted
  },
});

export default BookServiceScreen;
