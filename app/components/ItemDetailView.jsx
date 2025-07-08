import React from "react";
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../constants/colors";
import { formatRupiah } from "../utils/formatters";

const StarRating = ({ rating = 0 }) => {
  const totalStars = 5;
  const fullStars = Math.floor(rating);
  const emptyStars = totalStars - Math.ceil(rating);
  const halfStar = rating % 1 !== 0;

  return (
    <View style={styles.starContainer}>
      {[...Array(fullStars)].map((_, i) => (
        <Ionicons
          key={`full_${i}`}
          name="star"
          size={20}
          color={colors.accent}
        />
      ))}
      {halfStar && (
        <Ionicons name="star-half-sharp" size={20} color={colors.accent} />
      )}
      {[...Array(emptyStars)].map((_, i) => (
        <Ionicons
          key={`empty_${i}`}
          name="star-outline"
          size={20}
          color={colors.iconBrown}
        />
      ))}
    </View>
  );
};

const ItemDetailView = ({ item, ctaButton }) => {
  if (!item) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View>
        <View
          style={[
            styles.imageContainer,
            { backgroundColor: item.bgColor || colors.placeholder },
          ]}
        >
          {item.imageUrl ? (
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.itemImage}
              resizeMode="cover"
            />
          ) : (
            <Ionicons
              name={item.icon || "storefront"}
              size={120}
              color={colors.iconBrown}
            />
          )}
        </View>

        <View style={styles.detailsContainer}>
          <Text style={styles.title}>{item.name}</Text>
          <Text style={styles.description}>{item.description}</Text>
          <View style={styles.priceSection}>
            <Text style={styles.label}>Price</Text>
            <Text style={styles.price}>{formatRupiah(item.price)}</Text>
          </View>
          <View style={styles.reviewRow}>
            <View>
              <Text style={styles.label}>
                Rating <Text style={styles.countText}>{item.ratingCount}</Text>
              </Text>
              <StarRating rating={item.rating} />
            </View>
            <View style={styles.commentsColumn}>
              <Text style={styles.label}>
                Comments{" "}
                <Text style={styles.countText}>{item.ratingCount}</Text>
              </Text>
              <TouchableOpacity>
                <Text style={styles.viewAll}>View all</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
      <SafeAreaView style={styles.footer}>{ctaButton}</SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
    justifyContent: "space-between",
  },
  imageContainer: {
    height: 250,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    marginHorizontal: 24,
    marginTop: 10,
    overflow: 'hidden',
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  detailsContainer: {
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  title: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.textBrown,
  },
  description: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  priceSection: {
    marginTop: 16,
  },
  label: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  countText: {
    color: colors.textSecondary,
    fontStyle: "italic",
  },
  price: {
    fontFamily: "Besley_500Medium",
    fontSize: 22,
    color: colors.textBrown,
  },
  reviewRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginTop: 16,
  },
  commentsColumn: {
    alignItems: "flex-end",
  },
  starContainer: {
    flexDirection: "row",
  },
  viewAll: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textLink,
    textDecorationLine: "underline",
  },
  footer: {
    paddingHorizontal: 20,
    backgroundColor: colors.appBackground,
  },
});

export default ItemDetailView;