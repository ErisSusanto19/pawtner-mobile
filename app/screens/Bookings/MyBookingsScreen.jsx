import React, { useCallback, useState, useEffect, useMemo } from "react";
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
import TopBar, { headerTitleStyle } from "../../components/TopBar/TopBar";
import DynamicImage from "../../components/DynamicImage";
import { formatRupiah } from "../../utils/formatters";
import PaymentWebViewModal from "../../components/modals/PaymentWebViewModal";

const formatBookingStatus = (status) => {
  switch (status?.toUpperCase()) {
    case "REQUESTED":
      return "Requested";
    case "PENDING_APPROVAL":
      return "Pending Approval";
    case "AWAITING_PAYMENT":
    case "PENDING_PAYMENT":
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
    case "PENDING_PAYMENT":
    case "REQUESTED": // Assuming REQUESTED also means awaiting payment initially or similar visual status
      return colors.cream;
    case "PENDING_APPROVAL":
      return colors.placeholder; // Or another appropriate color for pending approval
    default:
      return colors.placeholder;
  }
};

const BookingCard = ({ booking, onContinuePayment, navigation }) => (
  <TouchableOpacity
    style={styles.cardContainer}
    onPress={() => {
      if (booking.status !== "AWAITING_PAYMENT") {
        navigation.navigate("BookingDetails", { bookingId: booking.id });
      }
    }}
  >
    <View style={styles.cardHeader}>
      <DynamicImage
        imageUrl={booking.serviceImageUrl}
        fallbackIcon={booking.service?.icon || 'storefront-outline'}
        style={styles.serviceImage}
        placeholderColor={booking.service?.bgColor}
        iconSize={32}
      />
      <View style={styles.headerTextContainer}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {booking.serviceName}
        </Text>
        <Text style={styles.cardSubtitle}>For {booking.petName}</Text>
      </View>
    </View>
    <View style={styles.divider} />
    <View style={styles.cardBody}>
      <Text style={styles.cardDetailText}>
        Booking No: {booking.bookingNumber || "N/A"}
      </Text>
      <Text style={styles.cardDetailText}>
        Business: {booking.businessName || "N/A"}
      </Text>
      <Text style={styles.cardDetailText}>
        Date: {new Date(booking.startTime).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} at{" "}
        {new Date(booking.startTime).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </Text>
      <Text style={styles.cardDetailText}>
        Total: {formatRupiah(booking.totalPrice || 0)}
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
    {(booking.status === "AWAITING_PAYMENT" || booking.status === "PENDING_PAYMENT") && (
      <>
        <View style={styles.divider} />
        <View style={styles.actionSection}>
          <TouchableOpacity
            style={styles.continueButton}
            onPress={() => onContinuePayment(booking)}
          >
            <Text style={styles.detailsButtonText}>Pay Now</Text>
          </TouchableOpacity>
        </View>
      </>
    )}
  </TouchableOpacity>
);

const MyBookingsScreen = ({ navigation }) => {
  const { bookings, isLoading, fetchBookingsForUser } = useBookings();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isPaymentModalVisible, setPaymentModalVisible] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState("");
  const [currentBooking, setCurrentBooking] = useState(null);

  useFocusEffect(
    useCallback(() => {
      console.log("MyBookingsScreen focused, fetching bookings.");
      fetchBookingsForUser();
    }, [fetchBookingsForUser])
  );

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchBookingsForUser();
    setIsRefreshing(false);
  }, [fetchBookingsForUser]);

  const handleContinuePayment = (booking) => {
    const url = booking.redirectUrl || (booking.snapToken ? `https://app.sandbox.midtrans.com/snap/v1/pay?token=${booking.snapToken}` : null);
    if (url) {
      setPaymentUrl(url);
      setCurrentBooking(booking);
      setPaymentModalVisible(true);
    } else {
      console.error("Error: Payment information is missing for booking", booking.id);
      Alert.alert(
        "Payment Unavailable",
        "Payment information for this booking is not available. Please contact support."
      );
    }
  };

  const handlePaymentResult = () => {
    setPaymentModalVisible(false);
    fetchBookingsForUser(); // Refresh bookings after payment attempt
    if (currentBooking) {
      navigation.navigate("BookingDetails", { bookingId: currentBooking.id });
    }
  };

  const sortedBookings = useMemo(() => {
    if (!bookings) return [];
    return [...bookings].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [bookings]);
  
  const handleClosePaymentModal = () => {
    setPaymentModalVisible(false);
    fetchBookingsForUser();
    if (currentBooking) {
        navigation.navigate("BookingDetails", { bookingId: currentBooking.id });
    }
  };

  const renderContent = () => {
    if (isLoading && !isRefreshing && bookings.length === 0) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      );
    }
    return (
      <FlatList
        data={sortedBookings} // Use the already sorted bookings from context
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
            <BookingCard
              booking={item}
              onContinuePayment={handleContinuePayment}
              navigation={navigation}
            />
        )}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          !isLoading && (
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
          )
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
  
  const memoizedLeftComponent = useMemo(
    () => (
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
      </TouchableOpacity>
    ),
    [navigation]
  );

  const memoizedCenterComponent = useMemo(
    () => <Text style={headerTitleStyle}>My Bookings</Text>,
    []
  );

  const memoizedRightComponent = useMemo(
    () => <View style={{ width: 40 }} />,
    []
  );

  return (
    <SafeAreaView style={styles.container}>
      <TopBar
        leftComponent={memoizedLeftComponent}
        centerComponent={memoizedCenterComponent}
        rightComponent={memoizedRightComponent}
      />
      {renderContent()}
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
  actionSection: {
    flexDirection: "row",
    justifyContent: "flex-end",
    padding: 16,
    paddingTop: 12,
  },
  detailsButton: {
    backgroundColor: colors.accent,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  continueButton: {
    backgroundColor: colors.cream,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.textBrown,
  },
  detailsButtonText: {
    color: colors.textBrown,
    fontFamily: "Nunito_700Bold",
    fontSize: 14,
  },
});

export default MyBookingsScreen;
