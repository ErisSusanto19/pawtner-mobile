import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  SafeAreaView,
} from "react-native";
import TopBar from "../../components/TopBar/TopBar";
import CartIconWithBadge from "../../components/TopBar/CartIconWithBadge";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useCart } from "../../context/CartContext";
import { colors } from "../../constants/colors";
import SegmentedControl from "../../components/SegmentedControl/SegmentedControl";

const productsData = [
  {
    id: "p1",
    type: "product",
    name: "Premium Dog Food",
    price: 29.99,
    image: require("../../../assets/premium-dog-food.png"),
    rating: 4.9,
    ratingCount: 600,
    commentCount: 8,
    description: "High-quality, nutrient-rich dog food for all breeds.",
  },
  {
    id: "p2",
    type: "product",
    name: "Food Puppy",
    price: 14.99,
    image: require("../../../assets/food-puppy.png"),
    rating: 4.9,
    ratingCount: 600,
    commentCount: 8,
    description: "A refreshing bath and brush service for your furry friend.",
  },
  {
    id: "p3",
    type: "product",
    name: "Premium Dog Food",
    price: 29.99,
    image: require("../../../assets/premium-dog-food.png"),
    rating: 4.9,
    ratingCount: 600,
    commentCount: 8,
    description: "High-quality, nutrient-rich dog food for all breeds.",
  },
  {
    id: "p4",
    type: "product",
    name: "Food Puppy",
    price: 14.99,
    image: require("../../../assets/food-puppy.png"),
    rating: 4.9,
    ratingCount: 600,
    commentCount: 8,
    description: "A refreshing bath and brush service for your furry friend.",
  },
  {
    id: "p5",
    type: "product",
    name: "Premium Dog Food",
    price: 29.99,
    image: require("../../../assets/premium-dog-food.png"),
    rating: 4.9,
    ratingCount: 600,
    commentCount: 8,
    description: "High-quality, nutrient-rich dog food for all breeds.",
  },
  {
    id: "p6",
    type: "product",
    name: "Food Puppy",
    price: 14.99,
    image: require("../../../assets/food-puppy.png"),
    rating: 4.9,
    ratingCount: 600,
    commentCount: 8,
    description: "A refreshing bath and brush service for your furry friend.",
  },
  {
    id: "p7",
    type: "product",
    name: "Whiskas",
    price: 29.99,
    image: require("../../../assets/whiskas.png"),
    rating: 4.9,
    ratingCount: 600,
    commentCount: 8,
    description: "High-quality, nutrient-rich dog food for all breeds.",
  },
  {
    id: "p8",
    type: "product",
    name: "Whiskas",
    price: 14.99,
    image: require("../../../assets/whiskas.png"),
    rating: 4.9,
    ratingCount: 600,
    commentCount: 8,
    description: "A refreshing bath and brush service for your furry friend.",
  },
];

const servicesData = [
  {
    id: "s1",
    type: "service",
    name: "Full Grooming",
    price: 80.0,
    image: require("../../../assets/full-grooming.png"),
    rating: 4.9,
    ratingCount: 600,
    commentCount: 8,
    description: "High-quality, nutrient-rich dog food for all breeds.",
  },
  {
    id: "s2",
    type: "service",
    name: "Bath & Brush",
    price: 50.0,
    image: require("../../../assets/bath-brush.png"),
    rating: 4.9,
    ratingCount: 600,
    commentCount: 8,
    description: "High-quality, nutrient-rich dog food for all breeds.",
  },
  {
    id: "s3",
    type: "service",
    name: "Nail Clipping",
    price: 25.0,
    image: require("../../../assets/nail-clipping.png"),
    rating: 4.9,
    ratingCount: 600,
    commentCount: 8,
    description: "High-quality, nutrient-rich dog food for all breeds.",
  },
  {
    id: "s4",
    type: "service",
    name: "Full Grooming",
    price: 80.0,
    image: require("../../../assets/full-grooming.png"),
    rating: 4.9,
    ratingCount: 600,
    commentCount: 8,
    description: "High-quality, nutrient-rich dog food for all breeds.",
  },
  {
    id: "s5",
    type: "service",
    name: "Bath & Brush",
    price: 50.0,
    image: require("../../../assets/bath-brush.png"),
    rating: 4.9,
    ratingCount: 600,
    commentCount: 8,
    description: "High-quality, nutrient-rich dog food for all breeds.",
  },
  {
    id: "s6",
    type: "service",
    name: "Nail Clipping",
    price: 25.0,
    image: require("../../../assets/nail-clipping.png"),
    rating: 4.9,
    ratingCount: 600,
    commentCount: 8,
    description: "High-quality, nutrient-rich dog food for all breeds.",
  },
];

const ProductCard = ({ item, onPress }) => (
  <TouchableOpacity style={styles.cardContainer} onPress={onPress}>
    <Image source={item.image} style={styles.cardImage} />
    <Text style={styles.cardTitle} numberOfLines={1}>
      {item.name}
    </Text>
    <Text style={styles.cardPrice}>${item.price.toFixed(2)}</Text>
  </TouchableOpacity>
);

const ShopScreen = ({ navigation }) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const { cartItemCount } = useCart();

  const displayedData = useMemo(() => {
    let data = [];
    switch (activeFilter) {
      case "Products":
        data = productsData;
        break;
      case "Services":
        data = servicesData;
        break;
      case "All":
      default:
        data = [...productsData, ...servicesData];
    }
    if (!searchQuery) {
      return data;
    }
    return data.filter((item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [activeFilter, searchQuery]);

  const handleNotificationPress = () => {
    navigation.navigate("NotificationScreen");
  };

  const handleCartPress = () => {
    navigation.navigate("Cart");
  };

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 2000);
  }, []);

  const handleProductPress = (item) => {
    if (item.type === "product") {
      navigation.navigate("ProductDetailScreen", { product: item });
    } else if (item.type === "service") {
      navigation.navigate("ServiceDetailScreen", { service: item });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <TopBar
        leftComponent={
          <Image
            source={require("../../../assets/pawtner-logo.png")}
            style={styles.logo}
          />
        }
        rightComponent={
          <View style={styles.navIcons}>
            <TouchableOpacity onPress={handleNotificationPress}>
              <Ionicons
                name="notifications-outline"
                size={26}
                color={colors.iconBrown}
              />
            </TouchableOpacity>
            <CartIconWithBadge
              onPress={handleCartPress}
              itemCount={cartItemCount}
            />
          </View>
        }
      />
      <View style={styles.headerContentContainer}>
        <View style={styles.greetingContainer}>
          <Text style={styles.greetingHeader}>Treats for your Buddy!</Text>
        </View>

        <View style={styles.searchBarContainer}>
          <Ionicons
            name="search-outline"
            size={20}
            color={colors.textSecondary}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="dry foods, toys, obedience, grooming, etc..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.filterRow}>
          <View style={styles.segmentedControlContainer}>
            <SegmentedControl
              segments={["All", "Products", "Services"]}
              onFilterChange={setActiveFilter}
            />
          </View>
          <TouchableOpacity style={styles.sortButton}>
            <Text style={styles.sortButtonText}>A-Z</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={displayedData}
        renderItem={({ item }) => (
          <ProductCard item={item} onPress={() => handleProductPress(item)} />
        )}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContentContainer}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={[colors.accent]}
            tintColor={colors.accent}
          />
        }
      />
    </SafeAreaView>
  );
};

export default ShopScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  headerContentContainer: {
    paddingHorizontal: 20,
    backgroundColor: colors.appBackground,
    paddingBottom: 10,
  },
  logo: {
    width: 127,
    height: 36,
    resizeMode: "contain",
  },
  navIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  greetingContainer: {
    marginTop: 10,
    marginBottom: 5,
  },
  greetingHeader: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.textPrimary,
    letterSpacing: 0,
  },
  searchBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.appBackground,
    borderColor: colors.inputBorder,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 15,
    marginBottom: 5,
    borderWidth: 1,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    color: colors.textPrimary,
    marginLeft: 10,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
    marginBottom: 5,
  },
  segmentedControlContainer: {
    flex: 1,
  },
  sortButton: {
    backgroundColor: colors.buttonSecondaryBg,
    paddingHorizontal: 20,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  sortButtonText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 15,
    color: colors.textSecondary,
  },
  listContentContainer: {
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  cardContainer: {
    flex: 1,
    margin: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 10,
    alignItems: "flex-start",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  cardImage: {
    width: "100%",
    height: 120,
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: colors.placeholder,
  },
  cardTitle: {
    fontFamily: "Nunito_700Bold",
    fontSize: 15,
    color: colors.textPrimary,
  },
  cardPrice: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
});
