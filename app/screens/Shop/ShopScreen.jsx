import React, { useState, useCallback, useMemo, useEffect } from "react";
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
  ActivityIndicator,
} from "react-native";
import TopBar from "../../components/TopBar/TopBar";
import CartIconWithBadge from "../../components/TopBar/CartIconWithBadge";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useCart } from "../../context/CartContext";
import { colors } from "../../constants/colors";
import SegmentedControl from "../../components/SegmentedControl/SegmentedControl";
import SortModal from "../../components/modals/SortModal";
import ActionModal from "../../components/modals/ActionModal";
import { apiGetAllProducts, apiGetAllServices } from "../../services/api";

// const productsData = [
//   {
//     id: "p1",
//     type: "product",
//     name: "Premium Dog Food (Chicken)",
//     price: 29.99,
//     icon: "fast-food-outline",
//     bgColor: colors.alertPositive,
//     rating: 4.9,
//     ratingCount: 600,
//     distance: 5.2,
//     description: "High-quality, nutrient-rich dog food for all breeds.",
//   },
//   {
//     id: "p2",
//     type: "product",
//     name: "Specialty Puppy Food",
//     price: 14.99,
//     icon: "paw",
//     bgColor: colors.emergencyBackground,
//     rating: 4.8,
//     ratingCount: 320,
//     distance: 2.1,
//     description: "Specially formulated food for growing puppies.",
//   },
//   {
//     id: "p3",
//     type: "product",
//     name: "Whiskas Cat Food (Tuna)",
//     price: 19.99,
//     icon: "fish",
//     bgColor: colors.alertNegative,
//     rating: 4.9,
//     ratingCount: 850,
//     distance: 8.5,
//     description: "Delicious and nutritious cat food your pet will love.",
//   },
//   {
//     id: "p4",
//     type: "product",
//     name: "Durable Chew Toy for Dogs",
//     price: 9.99,
//     icon: "tennisball",
//     bgColor: colors.buttonSecondaryBg,
//     rating: 4.5,
//     ratingCount: 410,
//     distance: 2.3,
//     description: "Durable and fun chew toy for dogs.",
//   },
//   {
//     id: "p5",
//     type: "product",
//     name: "Eco-Friendly Cat Litter",
//     price: 22.5,
//     icon: "cube",
//     bgColor: colors.alertPositive,
//     rating: 4.7,
//     ratingCount: 550,
//     distance: 5.2,
//     description:
//       "Clumping cat litter made from natural, eco-friendly materials.",
//   },
//   {
//     id: "p6",
//     type: "product",
//     name: "Adjustable Dog Leash & Collar Set",
//     price: 25.99,
//     icon: "walk",
//     bgColor: colors.emergencyBackground,
//     rating: 4.6,
//     ratingCount: 200,
//     distance: 2.1,
//     description: "A stylish and secure leash and collar set for daily walks.",
//   },
// ];

// const servicesData = [
//   {
//     id: "s1",
//     type: "service",
//     name: "Full Grooming Session",
//     price: 80.0,
//     icon: "cut",
//     bgColor: colors.alertNegative,
//     rating: 4.8,
//     ratingCount: 512,
//     distance: 2.1,
//     description: "A full-body grooming session to make your pet shine.",
//   },
//   {
//     id: "s2",
//     type: "service",
//     name: "Simple Bath & Brush",
//     price: 50.0,
//     icon: "water",
//     bgColor: colors.buttonSecondaryBg,
//     rating: 4.9,
//     ratingCount: 630,
//     distance: 5.2,
//     description: "A refreshing bath and brush for a clean and happy pet.",
//   },
//   {
//     id: "s3",
//     type: "service",
//     name: "Professional Nail Clipping",
//     price: 25.0,
//     icon: "sparkles",
//     bgColor: colors.alertPositive,
//     rating: 4.7,
//     ratingCount: 450,
//     distance: 8.5,
//     description: "Safe and professional nail clipping service.",
//   },
//   {
//     id: "s4",
//     type: "service",
//     name: "Pet Sitting (per day)",
//     price: 60.0,
//     icon: "home",
//     bgColor: colors.emergencyBackground,
//     rating: 5.0,
//     ratingCount: 150,
//     distance: 2.3,
//     description: "Trustworthy pet sitting services at your home or ours.",
//   },
//   {
//     id: "s5",
//     type: "service",
//     name: "Dog Walking (30 min)",
//     price: 20.0,
//     icon: "footsteps",
//     bgColor: colors.alertNegative,
//     rating: 4.9,
//     ratingCount: 780,
//     distance: 5.2,
//     description:
//       "An energetic walk for your dog to keep them happy and healthy.",
//   },
//   {
//     id: "s6",
//     type: "service",
//     name: "Basic Veterinary Check-up",
//     price: 95.0,
//     icon: "medkit",
//     bgColor: colors.buttonSecondaryBg,
//     rating: 4.8,
//     ratingCount: 300,
//     distance: 8.5,
//     description: "A routine check-up with a professional veterinarian.",
//   },
// ];

const sortOptions = {
  distance_asc: { label: "Recommended (Nearest)" },
  rating_desc: { label: "Rating (High to Low)" },
  name_asc: { label: "Name (A-Z)" },
  name_desc: { label: "Name (Z-A)" },
  price_asc: { label: "Price (Low to High)" },
  price_desc: { label: "Price (High to Low)" },
};

const ProductCard = ({ item, onPress }) => (
  <TouchableOpacity style={styles.cardContainer} onPress={onPress}>
    <View
      style={[styles.cardIconPlaceholder, { backgroundColor: item.bgColor }]}
    >
      <Ionicons name={item.icon} size={60} color={colors.iconBrown} />
    </View>
    <View style={styles.cardInfoContainer}>
      <Text style={styles.cardTitle} numberOfLines={2} ellipsizeMode="tail">
        {item.name}
      </Text>
      <Text style={styles.cardPrice}>${(item.price || 0).toFixed(2)}</Text>
    </View>
  </TouchableOpacity>
);

const ShopScreen = ({ navigation }) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const { cartItemCount } = useCart();
  const [isSortModalVisible, setSortModalVisible] = useState(false);
  const [sortOption, setSortOption] = useState("distance_asc");

  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isErrorModalVisible, setErrorModalVisible] = useState(false);

  const fetchData = useCallback(async () => {
    if (!isRefreshing) {
      setIsLoading(true);
    }
    setError(null);
    setErrorModalVisible(false);

    try {
      const [productsResponse, servicesResponse] = await Promise.all([
        apiGetAllProducts(),
        apiGetAllServices(),
      ]);
      setProducts(productsResponse.content || []);
      setServices(servicesResponse.content || []);
    } catch (e) {
      const errorMessage = e.message || "Failed to fetch data. Please try again.";
      setError(errorMessage);
      setErrorModalVisible(true);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isRefreshing]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchData();
  }, [fetchData]);

  // const displayedData = useMemo(() => {
  // let data = [];
  // switch (activeFilter) {
    //   case "Products":
    //     data = productsData;
    //     break;
    //   case "Services":
    //     data = servicesData;
    //     break;
    //   case "All":
    //   default:
    //     data = [...productsData, ...servicesData];
    // }
    
    const displayedData = useMemo(() => {
    const normalizedServices = services.map(service => ({
      ...service,
      price: service.basePrice, 
    }));

    let data = [];
    
    switch (activeFilter) {
      case "Products":
        data = products;
        break;
      case "Services":
        data = normalizedServices; 
        break;
      case "All":
      default:
        data = [...products, ...normalizedServices]; 
    }

    let filteredData = data;
    if (searchQuery) {
      filteredData = data.filter((item) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    const sortedData = [...filteredData].sort((a, b) => {
        switch (sortOption) {
            case "name_asc": return a.name.localeCompare(b.name);
            case "name_desc": return b.name.localeCompare(a.name);
            case "price_asc": return (a.price || 0) - (b.price || 0);
            case "price_desc": return (b.price || 0) - (a.price || 0);
            case "rating_desc": return (b.rating || 0) - (a.rating || 0);
            case "distance_asc":
            default:
                return (a.distance || 0) - (b.distance || 0);
        }
    });

    return sortedData;
}, [activeFilter, searchQuery, sortOption, products, services]);
    // const sortedData = [...filteredData].sort((a, b) => {
    //   switch (sortOption) {
    //     case "name_asc":
    //       sortedData.sort((a, b) => a.name.localeCompare(b.name));
    //       break;
    //     case "name_desc":
    //       sortedData.sort((a, b) => b.name.localeCompare(a.name));
    //       break;
    //     case "price_asc":
    //       sortedData.sort((a, b) => a.price - b.price);
    //       break;
    //     case "price_desc":
    //       sortedData.sort((a, b) => b.price - a.price);
    //       break;
    //     case "rating_desc":
    //       sortedData.sort((a, b) => b.rating - a.rating);
    //       break;
    //     case "distance_asc":
    //       sortedData.sort((a, b) => a.distance - b.distance);
    //       break;
    //     default:
    //       sortedData.sort((a, b) => a.distance - b.distance);
    //       break;
    //   }
    // });


  const handleNotificationPress = () => {
    navigation.navigate("NotificationScreen");
  };

  const handleCartPress = () => {
    navigation.navigate("Cart");
  };

  const handleProductPress = (item) => {
    if (item.stockQuantity !== undefined) {
      navigation.navigate("ProductDetailScreen", { product: item });
    } else {
      navigation.navigate("ServiceDetailScreen", { service: item });
    }
  };

  const handleSelectSort = (option) => {
    setSortOption(option);
    setSortModalVisible(false);
  };

  const renderContent = () => {
    if (isLoading && !isRefreshing) {
        return <ActivityIndicator style={styles.loader} size="large" color={colors.accent}/>
    }

      return (
        <FlatList
            data={displayedData}
            renderItem={({ item }) => (
            <ProductCard item={item} onPress={() => handleProductPress(item)} />
            )}
            keyExtractor={(item) => item.id.toString()}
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
    );
  }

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
          <TouchableOpacity
            style={styles.sortButton}
            onPress={() => setSortModalVisible(true)}
          >
            <Ionicons
              name="swap-vertical-outline"
              size={18}
              color={colors.textSecondary}
            />
            <Text style={styles.sortButtonText}>Sort</Text>
          </TouchableOpacity>
        </View>
      </View>

      {renderContent()}

      {/* <FlatList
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
      /> */}
      <SortModal
        isVisible={isSortModalVisible}
        onClose={() => setSortModalVisible(false)}
        onSelectSort={handleSelectSort}
        currentSortOption={sortOption}
        sortOptions={sortOptions}
      />

      <ActionModal
        isVisible={isErrorModalVisible}
        onClose={() => setErrorModalVisible(false)}
        title="Connection Error"
        message={error || "An unexpected error occurred."}
        buttons={[
          {
            text: "Close",
            style: "secondary",
            onPress: () => setErrorModalVisible(false),
          },
          {
            text: "Try Again",
            style: "primary",
            color: colors.alertPositive,
            onPress: () => {
              setErrorModalVisible(false);
              fetchData();
            },
          },
        ]}
      />
    </SafeAreaView>
  );
};

export default ShopScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
    marginTop: 30,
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
    flexDirection: "row",
    backgroundColor: colors.buttonSecondaryBg,
    paddingHorizontal: 15,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderColor: colors.inputBorder,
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
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  cardIconPlaceholder: {
    width: "100%",
    height: 120,
    borderRadius: 8,
    marginBottom: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  cardInfoContainer: {
    flex: 1,
    justifyContent: "space-between",
  },
  cardTitle: {
    fontFamily: "Nunito_700Bold",
    fontSize: 15,
    color: colors.textPrimary,
    lineHeight: 20,
    minHeight: 40,
  },
  cardPrice: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
});
