import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useBookings } from "../../context/BookingContext"; // <-- Import the hook

const colors = {
  background: "#F8F9FA",
  textPrimary: "#495057",
  textSecondary: "#6F4E37",
  accent: "#E98074",
  cardBg: "#FFFFFF",
  shadow: "#000000",
  backButtonBackground: "#E9ECEF",
};

const BookingCard = ({ booking, onPress }) => (
  <TouchableOpacity style={styles.cardContainer} onPress={onPress}>
    <View style={styles.cardHeader}>
      <Text style={styles.bookingNumber}>{booking.bookingNumber}</Text>
      <Text style={styles.bookingDate}>
        {booking.bookingDate.split(",")[0]}
      </Text>
    </View>
    <View style={styles.cardBody}>
      <Text style={styles.bodyText}>Service: {booking.service.name}</Text>
      <Text style={styles.bodyText}>Total: ${booking.total.toFixed(2)}</Text>
    </View>
    <View style={styles.cardFooter}>
      <Text style={[styles.status, styles.statusConfirmed]}>
        {booking.status}
      </Text>
      <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
    </View>
  </TouchableOpacity>
);

const MyBookingsScreen = ({ navigation }) => {
  const { bookings } = useBookings(); // Get bookings from context

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Bookings</Text>
        <View style={{ width: 40 }} />
      </View>
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <BookingCard
            booking={item}
            onPress={() =>
              navigation.navigate("BookingDetails", { bookingData: item })
            }
          />
        )}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>You have no bookings yet.</Text>
          </View>
        }
      />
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
    paddingVertical: 15,
    paddingTop: 10,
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
    color: colors.textPrimary,
    fontFamily: "Besley_600SemiBold",
  },
  listContainer: { paddingHorizontal: 20, paddingTop: 10 },
  cardContainer: {
    backgroundColor: colors.cardBg,
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  bookingNumber: {
    fontFamily: "Besley_700Bold",
    fontSize: 18,
    color: colors.textSecondary,
  },
  bookingDate: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textPrimary,
  },
  cardBody: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  bodyText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  status: { fontFamily: "Nunito_700Bold", fontSize: 16 },
  statusConfirmed: { color: colors.accent },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50,
  },
  emptyText: {
    fontSize: 18,
    color: colors.textSecondary,
    fontFamily: "Nunito_600SemiBold",
  },
});

export default MyBookingsScreen;
