import React from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Icon from "react-native-vector-icons/FontAwesome5";

const colors = {
  background: "#F8F9FA",
  textPrimary: "#6F4E37",
  textValue: "#495057",
  accent: "#E98074",
  headerText: "#495057",
  backButtonBackground: "#E9ECEF",
  iconBg: "#E9ECEF",
};

const BookingDetailsScreen = ({ route, navigation }) => {
  const { bookingData } = route.params;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.headerText} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Booking Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.section}>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Booking Number</Text>
            <Text style={styles.value}>{bookingData.bookingNumber}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Booking Date</Text>
            <Text style={styles.value}>{bookingData.bookingDate}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Booking Time</Text>
            <Text style={styles.value}>{bookingData.bookingTime}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Status</Text>
            <Text style={styles.value}>{bookingData.status}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Pet</Text>
          <Text style={[styles.value, styles.addressValue]}>
            {bookingData.pet}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Client Address</Text>
          <Text style={[styles.value, styles.addressValue]}>
            {bookingData.clientAddress}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Payment Method</Text>
          <Text style={[styles.value, styles.addressValue]}>
            {bookingData.paymentMethod}
          </Text>
        </View>

        <View style={styles.summarySection}>
          <Text style={styles.label}>Service Summary</Text>
          <View style={styles.itemContainer}>
            <View style={styles.itemIconContainer}>
              <Icon name="cut" size={22} color={colors.textPrimary} />
            </View>
            <View>
              <Text style={styles.itemName}>Service</Text>
              <Text style={styles.itemDetail}>{bookingData.service.name}</Text>
            </View>
          </View>
          <View style={styles.itemContainer}>
            <View style={styles.itemIconContainer}>
              <Icon name="clock" size={22} color={colors.textPrimary} />
            </View>
            <View>
              <Text style={styles.itemName}>Duration</Text>
              <Text style={styles.itemDetail}>
                ${bookingData.service.price.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
  },
  backButton: {
    backgroundColor: colors.backButtonBackground,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 28,
    color: colors.headerText,
    fontFamily: "Besley_600SemiBold",
  },
  scrollContainer: { paddingHorizontal: 20, paddingBottom: 20 },
  section: { marginBottom: 24 },
  summarySection: { marginTop: 8 },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  label: {
    fontSize: 22,
    fontFamily: "Besley_500Medium",
    color: colors.textPrimary,
  },
  value: {
    fontSize: 16,
    fontFamily: "Nunito_600SemiBold",
    color: colors.accent,
    textAlign: "right",
  },
  addressValue: { textAlign: "left", marginTop: 6, lineHeight: 22 },
  itemContainer: { flexDirection: "row", alignItems: "center", marginTop: 20 },
  itemIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: colors.iconBg,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  itemName: {
    fontSize: 18,
    fontFamily: "Besley_600SemiBold",
    color: colors.textValue,
    marginBottom: 4,
  },
  itemDetail: {
    fontSize: 16,
    fontFamily: "Nunito_400Regular",
    color: colors.textPrimary,
  },
});

export default BookingDetailsScreen;
