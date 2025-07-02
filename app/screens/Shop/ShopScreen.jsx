import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import TopBar from "../../components/TopBar/TopBar";
import Ionicons from "react-native-vector-icons/Ionicons";

const { width } = Dimensions.get("window");
const CONTENT_WIDTH = width - 40;

// Palet warna dari kode Anda
const colors = {
  appBackground: "#F8F9FA",
  primaryText: "#495057",
  secondaryText: "#ADB5BD",
  searchBarBackground: "#E9ECEF",
  activeFilterBackground: "#E98074",
  inactiveFilterBackground: "#E9ECEF",
  white: "#FFFFFF",
  accent: "#E98074",
  buttonText: "#6F4E37",
  iconBrown: "#6F4E37",
};

// --- Dummy Data ---
const mockData = [
  {
    id: "1",
    name: "Full Grooming",
    price: "$80",
    image: require("../../../assets/food-puppy.png"),
  },
  {
    id: "2",
    name: "Bath & Brush",
    price: "$50",
    image: require("../../../assets/food-puppy.png"),
  },
  {
    id: "3",
    name: "Full Grooming",
    price: "$80",
    image: require("../../../assets/food-puppy.png"),
  },
  {
    id: "4",
    name: "Nail Clipping",
    price: "$25",
    image: require("../../../assets/food-puppy.png"),
  },
  {
    id: "5",
    name: "Nail Clipping",
    price: "$25",
    image: require("../../../assets/food-puppy.png"),
  },
  {
    id: "6",
    name: "Nail Clipping",
    price: "$25",
    image: require("../../../assets/food-puppy.png"),
  },
  {
    id: "7",
    name: "Nail Clipping",
    price: "$25",
    image: require("../../../assets/food-puppy.png"),
  },
  {
    id: "8",
    name: "Nail Clipping",
    price: "$25",
    image: require("../../../assets/food-puppy.png"),
  },
  {
    id: "9",
    name: "Nail Clipping",
    price: "$25",
    image: require("../../../assets/food-puppy.png"),
  },
  {
    id: "10",
    name: "Nail Clipping",
    price: "$25",
    image: require("../../../assets/food-puppy.png"),
  },
  {
    id: "11",
    name: "Nail Clipping",
    price: "$25",
    image: require("../../../assets/food-puppy.png"),
  },
  {
    id: "12",
    name: "Nail Clipping",
    price: "$25",
    image: require("../../../assets/food-puppy.png"),
  },
];

// Komponen Header untuk FlatList (termasuk filter dan sorting)
const ShopScreenHeader = ({ activeFilter, setActiveFilter }) => (
  <>
    <View style={styles.greetingContainer}>
      <Text style={styles.greetingHeader}>Treats for your Buddy!</Text>
    </View>

    <View style={styles.searchBarContainer}>
      <Ionicons name="search-outline" size={20} color={colors.secondaryText} />
      <TextInput
        style={styles.searchInput}
        placeholder="dry foods, toys, obedience, grooming, etc..."
        placeholderTextColor={colors.secondaryText}
      />
    </View>

    <View style={styles.filterContainer}>
      {["All", "Products", "Services"].map((item) => (
        <TouchableOpacity
          key={item}
          style={[
            styles.filterButton,
            activeFilter === item
              ? styles.activeFilterButton
              : styles.inactiveFilterButton,
          ]}
          onPress={() => setActiveFilter(item)}
        >
          <Text
            style={
              activeFilter === item
                ? styles.activeFilterText
                : styles.inactiveFilterText
            }
          >
            {item}
          </Text>
        </TouchableOpacity>
      ))}
    </View>

    <TouchableOpacity style={styles.sortContainer}>
      <Text style={styles.sortText}>Name A-Z</Text>
      <Ionicons name="swap-vertical" size={18} color={colors.primaryText} />
    </TouchableOpacity>
  </>
);

// Komponen untuk setiap kartu produk
const ProductCard = ({ item }) => (
  <View style={styles.cardContainer}>
    <Image source={item.image} style={styles.cardImage} />
    <Text style={styles.cardTitle}>{item.name}</Text>
    <Text style={styles.cardPrice}>{item.price}</Text>
  </View>
);

const ShopScreen = ({ navigation }) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState("Services");

  const handleNotificationPress = () => {
    console.log("Navigate to Notifications");
  };
  const handleCartPress = () => {
    navigation.navigate("Cart");
    console.log("Navigate to Cart");
  };
  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 2000);
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.topBarWrapper}>
        <TopBar
          onNotificationPress={handleNotificationPress}
          onCartPress={handleCartPress}
        />
      </View>
      <FlatList
        data={mockData}
        renderItem={({ item }) => <ProductCard item={item} />}
        keyExtractor={(item) => item.id}
        numColumns={2}
        ListHeaderComponent={
          <ShopScreenHeader
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContentContainer}
        columnWrapperStyle={styles.columnWrapper}
        onRefresh={onRefresh}
        refreshing={isRefreshing}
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
  topBarWrapper: {
    paddingHorizontal: 20,
    backgroundColor: colors.appBackground,
  },
  listContentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  greetingContainer: {
    marginTop: 10,
    marginBottom: 10,
  },
  greetingHeader: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.primaryText,
  },
  searchBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.searchBarBackground,
    borderColor: colors.secondaryText,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 15,
    marginBottom: 20,
    borderWidth: 1,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Nunito_400Regular",
    color: colors.primaryText,
    marginLeft: 10,
  },
  filterContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: "center",
    marginHorizontal: 4,
  },
  activeFilterButton: {
    backgroundColor: colors.activeFilterBackground,
  },
  inactiveFilterButton: {
    backgroundColor: colors.inactiveFilterBackground,
  },
  activeFilterText: {
    color: colors.buttonText,
    fontFamily: "Nunito_700Bold",
  },
  inactiveFilterText: {
    color: colors.primaryText,
    fontFamily: "Nunito_600SemiBold",
  },
  sortContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.inactiveFilterBackground,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  sortText: {
    fontFamily: "Nunito_600SemiBold",
    color: colors.primaryText,
  },
  cardContainer: {
    width: (CONTENT_WIDTH - 25) / 2,
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 10,
    alignItems: "flex-start",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    marginBottom: 15,
  },
  cardImage: {
    width: "100%",
    height: 120,
    borderRadius: 8,
    marginBottom: 10,
  },
  cardTitle: {
    fontFamily: "Nunito_700Bold",
    fontSize: 15,
    color: colors.primaryText,
  },
  cardPrice: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.secondaryText,
    marginTop: 4,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
});
