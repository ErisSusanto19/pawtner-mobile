import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../constants/colors";
import { formatRupiah } from "../utils/formatters";
import DynamicImage from "./DynamicImage";
import ReviewsModal from "./modals/ReviewsModal";

const StarRating = ({ rating = 0 }) => (
  <View style={styles.starContainer}>
    {[...Array(Math.floor(rating))].map((_, i) => (
      <Ionicons key={`full_${i}`} name="star" size={20} color={colors.accent} />
    ))}
    {rating % 1 !== 0 && (
      <Ionicons name="star-half-sharp" size={20} color={colors.accent} />
    )}
    {[...Array(5 - Math.ceil(rating))].map((_, i) => (
      <Ionicons
        key={`empty_${i}`}
        name="star-outline"
        size={20}
        color={colors.iconBrown}
      />
    ))}
  </View>
);

const StockStatus = ({ quantity }) => {
  let statusText = "In Stock";
  let statusColor = colors.alertPositive;
  if (quantity <= 0) {
    statusText = "Out of Stock";
    statusColor = colors.alertNegative;
  } else if (quantity < 10) {
    statusText = "Limited Stock";
    statusColor = colors.cream;
  }
  return (
    <View style={[styles.stockBadge, { backgroundColor: statusColor }]}>
      <Text style={styles.stockText}>{statusText}</Text>
    </View>
  );
};

const ServiceAvailability = ({ capacity, isActive }) => {
  let statusText = `Open for Bookings`;
  let statusColor = colors.alertPositive;
  if (!isActive) {
    statusText = "Not Available";
    statusColor = colors.alertNegative;
  } else if (capacity > 0 && capacity < 5) {
    statusText = `Limited Slots (${capacity} left today)`;
    statusColor = colors.cream;
  } else if (capacity === 0) {
    statusText = "Fully Booked Today";
    statusColor = colors.alertNegative;
  }
  return (
    <View style={[styles.stockBadge, { backgroundColor: statusColor }]}>
      <Text style={styles.stockText}>{statusText}</Text>
    </View>
  );
};

const ItemDetailView = ({
  item,
  onScroll,
  ctaButton,
  navigation,
  onReviewSubmitted,
}) => {
  const [isReviewsModalVisible, setReviewsModalVisible] = useState(false);
  const [reviews, setReviews] = useState(item.reviews || []);

  const handleBusinessPress = () => {
    if (navigation && item.businessId) {
      navigation.navigate("Business", { businessId: item.businessId });
    } else {
      console.warn("Navigation or businessId is missing.");
    }
  };

  const handleLocalReviewUpdate = (newReview) => {
    setReviews([newReview, ...reviews]);
    item.reviewCount = (item.reviewCount || 0) + 1;
  };


  return (
    <>
      <Animated.ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContentContainer}
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        <DynamicImage
          imageUrl={item.imageUrl}
          fallbackIcon={
            item.icon ||
            (item.type === "product" ? "cube-outline" : "star-outline")
          }
          style={styles.imageContainer}
          placeholderColor={item.bgColor || colors.placeholder}
          iconSize={120}
        />
        <View style={styles.detailsContainer}>
          <Text style={styles.title}>{item.name}</Text>

          {item.businessName && (
            <TouchableOpacity onPress={handleBusinessPress}>
              <Text style={styles.businessName}>by {item.businessName}</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.description}>{item.description}</Text>

          <View style={styles.availabilitySection}>
            <View>
              <Text style={styles.label}>Availability</Text>
              {item.type === "service" ? (
                <ServiceAvailability
                  capacity={item.stockQuantity}
                  isActive={item.isActive}
                />
              ) : (
                <StockStatus quantity={item.stockQuantity} />
              )}
            </View>
            <View style={styles.priceContainer}>
              <Text style={styles.label}>Price</Text>
              <Text style={styles.price}>{formatRupiah(item.price)}</Text>
            </View>
          </View>

          <View style={styles.reviewSection}>
            <View style={styles.reviewItem}>
              <Text style={styles.label}>
                Rating
                <Text style={styles.countText}> ({item.reviewCount || 0})</Text>
              </Text>
              <StarRating rating={item.averageRating || 0} />
            </View>

            <View style={[styles.reviewItem, { marginTop: 16 }]}>
              <Text style={styles.label}>
                Comments{" "}
                <Text style={styles.countText}>({reviews.length})</Text>
              </Text>
              <TouchableOpacity onPress={() => setReviewsModalVisible(true)}>
                <Text style={styles.viewAll}>View all</Text>
              </TouchableOpacity>
            </View>
          </View>
          {ctaButton}
        </View>
      </Animated.ScrollView>

      <ReviewsModal
        isVisible={isReviewsModalVisible}
        onClose={() => setReviewsModalVisible(false)}
        reviews={reviews}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.appBackground },
  scrollContentContainer: { paddingBottom: 120 },
  imageContainer: {
    height: 250,
    borderRadius: 20,
    marginHorizontal: 24,
    marginTop: 10,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  detailsContainer: { paddingHorizontal: 24, paddingTop: 20 },
  title: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.textBrown,
    marginBottom: 4,
  },
  businessName: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textLink,
    textDecorationLine: "underline",
    marginBottom: 12,
  },
  description: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  availabilitySection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderColor: colors.buttonSecondaryBg,
  },
  priceContainer: { marginTop: 16 },
  label: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  countText: {
    color: colors.textSecondary,
    fontFamily: "Nunito_400Regular",
    fontStyle: "italic",
  },
  price: {
    fontFamily: "Besley_500Medium",
    fontSize: 22,
    color: colors.textBrown,
  },
  reviewSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderColor: colors.buttonSecondaryBg,
  },
  reviewItem: {},
  starContainer: { flexDirection: "row", marginTop: 4 },
  viewAll: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textLink,
    textDecorationLine: "underline",
    marginTop: 4,
  },
  stockBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  stockText: {
    fontFamily: "Nunito_700Bold",
    color: colors.textBrown,
    fontSize: 12,
  },
});

export default ItemDetailView;
