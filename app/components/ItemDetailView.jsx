import React from "react";
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../constants/colors";
import { formatRupiah } from "../utils/formatters";
import DynamicImage from "./DynamicImage";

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

const ItemDetailView = ({ item, ctaButton }) => {
  if (!item) {
    return null;
  }
  return (
    <View style={styles.container}>
      <View>
        <DynamicImage
          imageUrl={item.imageUrl}
          fallbackIcon={item.icon || "storefront"}
          style={styles.imageContainer}
          placeholderColor={item.bgColor || colors.placeholder}
          iconSize={120}
        />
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
                Rating{" "}
                <Text style={styles.countText}>({item.ratingCount})</Text>
              </Text>
              <StarRating rating={item.rating} />
            </View>
            <View style={styles.commentsColumn}>
              <Text style={styles.label}>
                Comments{" "}
                <Text style={styles.countText}>({item.ratingCount})</Text>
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
  },
  description: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  priceSection: { marginTop: 16 },
  label: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  countText: { color: colors.textSecondary, fontStyle: "italic" },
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
  commentsColumn: { alignItems: "flex-end" },
  starContainer: { flexDirection: "row" },
  viewAll: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textLink,
    textDecorationLine: "underline",
  },
  footer: { paddingHorizontal: 20, backgroundColor: colors.appBackground },
});

export default ItemDetailView;
