import React, { useState, useEffect, useCallback } from "react";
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
import * as Location from "expo-location";
import { colors } from "../../constants/colors";
import TopBar from "../../components/TopBar/TopBar";
import { useAuth } from "../../context/AuthContext";
import { apiGetBookingById, apiAddReview } from "../../services/api";
import { formatRupiah, formatBookingDateTime } from "../../utils/formatters";
import AddReviewModal from "../../components/modals/AddReviewModal";
import { getReviewedIds, addReviewedId } from "../../utils/reviewHelper";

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

const BookingDetailsScreen = ({ route, navigation }) => {
  const { bookingData: initialBookingData, bookingId: routeBookingId } =
    route.params;
  const [bookingData, setBookingData] = useState(initialBookingData || null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [geocodedDisplayAddress, setGeocodedDisplayAddress] = useState(null);
  const { token } = useAuth();
  const [isReviewModalVisible, setReviewModalVisible] = useState(false);
  const [selectedItemForReview, setSelectedItemForReview] = useState(null);
  const [hasBeenReviewed, setHasBeenReviewed] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const bookingId = initialBookingData?.id || routeBookingId;

  const handleOpenReviewModal = () => {
    if (!bookingData) return;
    const reviewDetails = {
      id: bookingData.serviceId,
      reviewType: "service",
      serviceName: `Review for ${bookingData.serviceName}`,
      date: new Date(bookingData.startTime).toLocaleDateString(),
      image: bookingData.serviceImageUrl
        ? { uri: bookingData.serviceImageUrl }
        : null,
      serviceId: bookingData.serviceId,
    };
    setSelectedItemForReview(reviewDetails);
    setReviewModalVisible(true);
  };

  const handleCloseReviewModal = () => {
    setReviewModalVisible(false);
    setSelectedItemForReview(null);
  };

  const handleSubmitReview = async ({ rating, comment }) => {
    if (!selectedItemForReview) return;

    const serviceId = selectedItemForReview.serviceId;
    setIsSubmittingReview(true);

    const payload = {
      rating,
      comment,
      serviceId: serviceId,
    };

    try {
      await apiAddReview(payload);
      Alert.alert("Success", "Thank you for your review!");
      await addReviewedId(serviceId);
      setHasBeenReviewed(true);
      handleCloseReviewModal();
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to submit review.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const getStatusDisplay = (status) => {
    switch (status?.toUpperCase()) {
      case "REQUESTED":
        return { text: "Requested", color: colors.cream };
      case "PENDING_APPROVAL":
        return { text: "Pending Approval", color: colors.placeholder };
      case "AWAITING_PAYMENT":
      case "PENDING_PAYMENT":
        return { text: "Awaiting Payment", color: colors.cream };
      case "CONFIRMED":
        return { text: "Confirmed", color: colors.accent };
      case "COMPLETED":
        return { text: "Completed", color: colors.alertPositive };
      case "CANCELLED":
        return { text: "Cancelled", color: colors.alertNegative };
      case "REJECTED":
        return { text: "Rejected", color: colors.alertNegative };
      default:
        return { text: status || "Unknown", color: colors.placeholder };
    }
  };

  useFocusEffect(
    useCallback(() => {
      const fetchBookingAndReviews = async () => {
        if (!bookingId || !token) {
          setError("Booking ID or token not available.");
          setIsLoading(false);
          return;
        }

        setIsLoading(true);
        try {
          const fetchedData = await apiGetBookingById(bookingId, token);

          const reviewedIds = await getReviewedIds();
          if (reviewedIds.has(fetchedData.serviceId)) {
            setHasBeenReviewed(true);
          } else {
            setHasBeenReviewed(false);
          }

          if (fetchedData.deliveryLatitude && fetchedData.deliveryLongitude) {
            const geocodedAddress = await Location.reverseGeocodeAsync({
              latitude: fetchedData.deliveryLatitude,
              longitude: fetchedData.deliveryLongitude,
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
            }
          }
          setBookingData(fetchedData);
          setError(null);
        } catch (err) {
          setError("Failed to load booking details. Please try again.");
        } finally {
          setIsLoading(false);
        }
      };
      fetchBookingAndReviews();
    }, [bookingId, token])
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.loadingText}>Loading booking details...</Text>
      </SafeAreaView>
    );
  }
  if (error) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            setError(null);
            setIsLoading(true);
            if (bookingId && token) {
              setBookingData(null);
            }
          }}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }
  if (!bookingData) {
    return (
      <SafeAreaView style={styles.noDataContainer}>
        <Text style={styles.noDataText}>No booking data available.</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const statusDisplay = getStatusDisplay(bookingData.status);
  const isBookingCompleted = bookingData.status === "COMPLETED";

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
          label="Booking Number"
          value={bookingData.bookingNumber}
          valueColor={colors.textBrown}
        />
        <InfoRow
          label="Booking Date"
          value={formatBookingDateTime(bookingData.startTime)}
        />
        <InfoRow
          label="Status"
          value={statusDisplay.text}
          valueColor={statusDisplay.color}
          isBadge={true}
        />
        <InfoRow
          label="Total Price"
          value={formatRupiah(bookingData.totalPrice || 0)}
          valueColor={colors.textBrown}
        />
        <DetailCard icon="paw-outline" title="Pet">
          <Text style={styles.cardText}>{bookingData.pet?.name || "N/A"}</Text>
          <Text style={styles.cardText}>
            Species: {bookingData.pet?.species || "N/A"}
          </Text>
          <Text style={styles.cardText}>
            Breed: {bookingData.pet?.breed || "N/A"}
          </Text>
        </DetailCard>
        <DetailCard
          icon="location-outline"
          title={
            bookingData.deliveryType === "PICKUP"
              ? "Pickup Location"
              : "Delivery Address"
          }
        >
          {bookingData.deliveryType === "DELIVERY" ? (
            <>
              {geocodedDisplayAddress ? (
                <Text style={styles.cardText}>
                  <Text style={styles.addressLabel}>Address:</Text>{" "}
                  {geocodedDisplayAddress}
                </Text>
              ) : null}
              {bookingData.deliveryAddress &&
              bookingData.deliveryAddress !== geocodedDisplayAddress ? (
                <Text style={styles.cardText}>
                  <Text style={styles.addressLabel}>Detail Address:</Text>{" "}
                  {bookingData.deliveryAddress}
                </Text>
              ) : null}
              {bookingData.deliveryAddressDetail ? (
                <Text style={styles.cardText}>
                  <Text style={styles.addressLabel}>Notes:</Text>{" "}
                  {bookingData.deliveryAddressDetail}
                </Text>
              ) : null}
              {!geocodedDisplayAddress &&
              !bookingData.deliveryAddress &&
              !bookingData.deliveryAddressDetail ? (
                <Text style={styles.cardText}>
                  Delivery address not available.
                </Text>
              ) : null}
            </>
          ) : bookingData.deliveryType === "PICKUP" ? (
            <Text style={styles.cardText}>
              {bookingData.businessAddress || "Pickup address not available."}
            </Text>
          ) : (
            <Text style={styles.cardText}>Not available</Text>
          )}
        </DetailCard>
        <DetailCard icon="list-outline" title="Service Summary">
          {bookingData.serviceName ? (
            <>
              <InfoRow
                label="Service Name"
                value={bookingData.serviceName || "N/A"}
              />
              <InfoRow
                label="Price"
                value={formatRupiah(bookingData.totalPrice || 0)}
              />
            </>
          ) : (
            <Text style={styles.cardText}>Service details not available.</Text>
          )}
          {isBookingCompleted && (
            <TouchableOpacity
              style={[
                styles.reviewButton,
                (hasBeenReviewed || isSubmittingReview) &&
                  styles.disabledButton,
              ]}
              onPress={handleOpenReviewModal}
              disabled={hasBeenReviewed || isSubmittingReview}
            >
              {isSubmittingReview ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Ionicons
                    name={hasBeenReviewed ? "checkmark-circle" : "star-outline"}
                    size={20}
                    color="white"
                  />
                  <Text style={styles.reviewButtonText}>
                    {hasBeenReviewed ? "Review Submitted" : "Leave a Review"}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </DetailCard>
      </ScrollView>
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.footerButton}
          onPress={() => navigation.navigate("Main", { screen: "Shop" })}
        >
          <Text style={styles.footerButtonText}>Book More</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.footerButton, styles.secondaryFooterButton]}
          onPress={() => navigation.navigate("Main", { screen: "Home" })}
        >
          <Text style={[styles.footerButtonText, styles.secondaryButtonText]}>
            Go Home
          </Text>
        </TouchableOpacity>
      </View>
      {selectedItemForReview && (
        <AddReviewModal
          visible={isReviewModalVisible}
          onClose={handleCloseReviewModal}
          onSubmit={handleSubmitReview}
          orderDetails={selectedItemForReview}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.appBackground },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.appBackground,
  },
  loadingText: {
    marginTop: 10,
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.appBackground,
    padding: 20,
  },
  errorText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.alertNegative,
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: colors.accent,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
  },
  retryButtonText: {
    fontFamily: "Nunito_700Bold",
    color: "white",
    fontSize: 16,
  },
  noDataContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.appBackground,
  },
  noDataText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 20,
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
    paddingHorizontal: 20,
    paddingBottom: 100,
    paddingTop: 20,
  },
  infoRow: { flexDirection: "row", marginBottom: 8, alignItems: "center" },
  infoLabel: {
    fontFamily: "Besley_500Medium",
    fontSize: 18,
    color: colors.textPrimary,
    width: 150,
  },
  infoValue: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 18,
    flex: 1,
    flexWrap: "wrap",
    width: 0,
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
  addressLabel: { fontFamily: "Nunito_700Bold", color: colors.textBrown },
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
  secondaryFooterButton: { backgroundColor: colors.buttonSecondaryBg },
  footerButtonText: {
    fontFamily: "Nunito_700Bold",
    color: "white",
    fontSize: 16,
  },
  secondaryButtonText: { color: colors.textPrimary },
  reviewButton: {
    flexDirection: "row",
    backgroundColor: colors.accent,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.buttonSecondaryBg,
    paddingTop: 20,
  },
  reviewButtonText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: "white",
    marginLeft: 10,
  },
  disabledButton: { backgroundColor: colors.buttonSecondaryBg, opacity: 0.7 },
});

export default BookingDetailsScreen;
