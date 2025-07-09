// pawtner-mobile-develop/app/screens/Bookings/MyBookingsScreen.jsx
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useBookings } from "../../context/BookingContext";
import { colors } from "../../constants/colors";
import TopBar from "../../components/TopBar/TopBar";
import DynamicImage from "../../components/DynamicImage"; // Import DynamicImage

const formatBookingStatus = (status) => {
  switch (status?.toUpperCase()) {
    case "REQUESTED":
      return "Requested";
    case "AWAITING_PAYMENT":
      return "Awaiting Payment";
    case "CONFIRMED":
      return "Confirmed";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return status || "Unknown";
  }
};

const getStatusColor = (status) => {
  switch (status?.toUpperCase()) {
    case "COMPLETED":
      return colors.alertPositive;
    case "CANCELLED":
      return colors.alertNegative;
    case "CONFIRMED":
      return colors.accent;
    case "AWAITING_PAYMENT":
    case "REQUESTED":
      return colors.cream;
    default:
      return colors.placeholder;
  }
};

const BookingCard = ({ booking, onPress }) => (
  <TouchableOpacity style={styles.cardContainer} onPress={onPress}>
    <View style={styles.cardHeader}>
      <DynamicImage
        imageUrl={booking.service.imageUrl}
        fallbackIcon={booking.service.icon}
        style={styles.serviceImage}
        placeholderColor={booking.service.bgColor}
        iconSize={32}
      />
      <View style={styles.headerTextContainer}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {booking.service.name}
        </Text>
        <Text style={styles.cardSubtitle}>For {booking.pet}</Text>
      </View>
    </View>
    <View style={styles.divider} />
    <View style={styles.cardBody}>
      <Text style={styles.cardDetailText}>
        Date: {booking.bookingDate} at {booking.bookingTime}
      </Text>
      <View style={styles.statusRow}>
        <Text style={styles.cardDetailText}>Status:</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(booking.status) },
          ]}
        >
          <Text style={styles.statusText}>
            {formatBookingStatus(booking.status)}
          </Text>
        </View>
      </View>
    </View>
  </TouchableOpacity>
);

const MyBookingsScreen = ({ navigation }) => {
  const { bookings, isLoading, fetchBookingsForUser } = useBookings();
  const [isRefreshing, setIsRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (fetchBookingsForUser) {
        fetchBookingsForUser();
      }
    }, [fetchBookingsForUser])
  );

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchBookingsForUser();
    setIsRefreshing(false);
  }, [fetchBookingsForUser]);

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
        data={bookings}
        keyExtractor={(item) => item.id.toString()}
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
            <Ionicons
              name="calendar-outline"
              size={80}
              color={colors.placeholder}
            />
            <Text style={styles.emptyText}>You have no bookings yet.</Text>
            <Text style={styles.emptySubText}>
              Book a service for your pet to see it here.
            </Text>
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
        title="My Bookings"
        rightComponent={<View style={{ width: 40 }} />}
      />
      {renderContent()}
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
  listContainer: { padding: 20, paddingTop: 10, flexGrow: 1 },
  cardContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  serviceImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    marginRight: 16,
    backgroundColor: colors.placeholder,
  },
  headerTextContainer: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: colors.textPrimary,
  },
  cardSubtitle: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.buttonSecondaryBg,
    marginHorizontal: 16,
  },
  cardBody: {
    padding: 16,
  },
  cardDetailText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 15,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  emptyText: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 22,
    color: colors.textPrimary,
    marginTop: 16,
    textAlign: "center",
  },
  emptySubText: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
  },
});

export default MyBookingsScreen;
